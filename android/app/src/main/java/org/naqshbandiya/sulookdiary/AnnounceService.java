package org.naqshbandiya.sulookdiary;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import java.util.Locale;

/**
 * Rings the bell once, then speaks "muraqaba ... ka waqt khatm ho chuka hai".
 * Runs as a short foreground service so it works with the screen locked,
 * and plays on the alarm stream so it is heard when the phone is on silent.
 * Voice order: Urdu, then Hindi (reads the same sentence), then English.
 */
public class AnnounceService extends Service implements TextToSpeech.OnInitListener {
    static final String PREFS = "muraqaba_alarms";
    static final String CH_PLAY = "muraqaba_play";
    static final String CH_DONE = "muraqaba_done";

    private final Handler handler = new Handler(Looper.getMainLooper());
    private TextToSpeech tts;
    private MediaPlayer player;
    private PowerManager.WakeLock wakeLock;
    private boolean ttsInit = false, ttsReady = false, bellDone = false, finished = false, speaking = false;
    private String ur = "", hi = "", en = "", title = "", mode = "ur", voiceName = "";
    private int attempt = 0;
    private final AudioAttributes alarmAudio = new AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build();

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        // a new announcement: forget everything from the previous one (the service may be reused)
        handler.removeCallbacksAndMessages(null);
        try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Exception ignored) {}
        try { if (player != null) player.release(); } catch (Exception ignored) {}
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        tts = null; player = null; wakeLock = null;
        ttsInit = false; ttsReady = false; bellDone = false; finished = false; speaking = false; attempt = 0;
        ur = ""; hi = ""; en = ""; title = ""; mode = "ur"; voiceName = "";
        getSharedPreferences(PREFS, MODE_PRIVATE).edit().putLong("lastStart", System.currentTimeMillis()).apply();
        if (intent != null) {
            ur = str(intent, "ur"); hi = str(intent, "hi"); en = str(intent, "en");
            title = str(intent, "title"); mode = str(intent, "mode"); voiceName = str(intent, "voice");
            if (mode.isEmpty()) mode = "ur";
            if (title.isEmpty()) title = ur.isEmpty() ? en : ur;
        }
        channels();
        Notification n = new NotificationCompat.Builder(this, CH_PLAY)
            .setSmallIcon(R.drawable.ic_stat_notify)
            .setContentTitle(title)
            .setContentText(en)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOngoing(true)
            .build();
        int type = Build.VERSION.SDK_INT >= 29 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK : 0;
        ServiceCompat.startForeground(this, 4401, n, type);

        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sulook:announce");
        wakeLock.acquire(60000);

        if (!"off".equals(mode)) tts = new TextToSpeech(this, this);
        playBell();
        handler.postDelayed(this::finish, 45000); // safety stop
        return START_NOT_STICKY;
    }

    private static String str(Intent i, String k) { String v = i.getStringExtra(k); return v == null ? "" : v; }

    private void channels() {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        NotificationChannel play = new NotificationChannel(CH_PLAY, "Muraqaba announcement", NotificationManager.IMPORTANCE_LOW);
        play.setSound(null, null);
        nm.createNotificationChannel(play);
        NotificationChannel done = new NotificationChannel(CH_DONE, "Muraqaba sabaq ended", NotificationManager.IMPORTANCE_DEFAULT);
        done.setSound(null, null);
        nm.createNotificationChannel(done);
    }

    private void playBell() {
        try {
            player = new MediaPlayer();
            player.setAudioAttributes(alarmAudio);
            AssetFileDescriptor afd = getResources().openRawResourceFd(R.raw.bell);
            player.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
            afd.close();
            player.setOnCompletionListener(mp -> { bellDone = true; maybeSpeak(); });
            player.setOnErrorListener((mp, what, extra) -> { bellDone = true; maybeSpeak(); return true; });
            player.prepare();
            player.start();
        } catch (Exception e) {
            bellDone = true;
            maybeSpeak();
        }
    }

    @Override
    public void onInit(int status) {
        if (finished) return;
        ttsInit = true;
        ttsReady = status == TextToSpeech.SUCCESS;
        if (!ttsReady) save("", "speech engine not available (" + status + ")");
        maybeSpeak();
    }

    private void maybeSpeak() {
        if (!bellDone || speaking || finished) return;
        if ("off".equals(mode)) { finish(); return; }
        if (tts == null || !ttsInit) return;   // speech engine still starting
        if (!ttsReady) { finish(); return; }
        speaking = true;
        tts.setAudioAttributes(alarmAudio);
        tts.setSpeechRate(0.85f);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override public void onStart(String id) {}
            @Override public void onDone(String id) { handler.post(() -> finish()); }
            @Override public void onError(String id) { handler.post(() -> tryNext()); }
            @Override public void onError(String id, int code) { handler.post(() -> tryNext()); }
        });
        tryNext();
    }

    // try each voice in order until one speaks
    private void tryNext() {
        String[][] order = "en".equals(mode)
            ? new String[][] { { "en-US", en } }
            : new String[][] { { "ur-PK", ur }, { "ur-IN", ur }, { "ur", ur }, { "hi-IN", hi }, { "en-US", en } };
        while (attempt < order.length) {
            String tag = order[attempt][0], text = order[attempt][1];
            attempt++;
            if (text == null || text.isEmpty()) continue;
            Locale loc = Locale.forLanguageTag(tag);
            int avail = tts.isLanguageAvailable(loc);
            if (avail < TextToSpeech.LANG_AVAILABLE) continue;
            int set = tts.setLanguage(loc);
            if (set < TextToSpeech.LANG_AVAILABLE) continue;
            pickVoice(loc);
            Bundle p = new Bundle();
            p.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1f);
            int r = tts.speak(text, TextToSpeech.QUEUE_FLUSH, p, "sabaq");
            if (r == TextToSpeech.SUCCESS) { save(tag, ""); return; }
        }
        save("", "no installed voice could speak");
        finish();
    }

    // the voice the person chose in Profile (for example a man's Urdu voice), if it is for this language
    private void pickVoice(Locale loc) {
        if (voiceName.isEmpty()) return;
        try {
            if (tts.getVoices() == null) return;
            for (Voice v : tts.getVoices()) {
                if (v.getName().equals(voiceName) && v.getLocale().getLanguage().equals(loc.getLanguage())) { tts.setVoice(v); return; }
            }
        } catch (Exception ignored) {}
    }

    private void save(String voice, String err) {
        SharedPreferences.Editor e = getSharedPreferences(PREFS, MODE_PRIVATE).edit();
        e.putString("lastVoice", voice).putString("lastError", err).putLong("lastAt", System.currentTimeMillis()).apply();
    }

    private void finish() {
        if (finished) return;
        finished = true;
        handler.removeCallbacksAndMessages(null);
        try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Exception ignored) {}
        try { if (player != null) player.release(); } catch (Exception ignored) {}
        // leave a quiet note in the notification shade
        try {
            Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
            PendingIntent pi = open == null ? null : PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            NotificationCompat.Builder b = new NotificationCompat.Builder(this, CH_DONE)
                .setSmallIcon(R.drawable.ic_stat_notify).setContentTitle(title).setContentText(en).setAutoCancel(true);
            if (pi != null) b.setContentIntent(pi);
            ((NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE)).notify(4402, b.build());
        } catch (Exception ignored) {}
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
        try { if (wakeLock != null && wakeLock.isHeld()) wakeLock.release(); } catch (Exception ignored) {}
        stopSelf();
    }

    @Override
    public void onDestroy() {
        if (!finished) finish();
        super.onDestroy();
    }
}
