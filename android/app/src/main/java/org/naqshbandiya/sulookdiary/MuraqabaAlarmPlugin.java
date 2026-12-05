package org.naqshbandiya.sulookdiary;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

/** Schedules the end-of-sabaq announcements as exact alarms that work with the screen locked. */
@CapacitorPlugin(name = "MuraqabaAlarm")
public class MuraqabaAlarmPlugin extends Plugin {
    private static final int BASE = 7000, MAX = 40;

    private PendingIntent pending(int i, Intent extras, int flag) {
        Intent it = new Intent(getContext(), AnnounceReceiver.class);
        it.setAction("org.naqshbandiya.sulookdiary.ANNOUNCE." + i);
        if (extras != null && extras.getExtras() != null) it.putExtras(extras.getExtras());
        return PendingIntent.getBroadcast(getContext(), BASE + i, it, flag | PendingIntent.FLAG_IMMUTABLE);
    }

    private void cancelAll() {
        AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        for (int i = 0; i < MAX; i++) {
            PendingIntent pi = pending(i, null, PendingIntent.FLAG_NO_CREATE);
            if (pi != null) { am.cancel(pi); pi.cancel(); }
        }
    }

    private boolean exactAllowed(AlarmManager am) {
        return Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        try {
            cancelAll();
            JSArray items = call.getArray("items");
            String mode = call.getString("mode", "ur");
            AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
            Intent launch = getContext().getPackageManager().getLaunchIntentForPackage(getContext().getPackageName());
            PendingIntent show = launch == null ? null : PendingIntent.getActivity(getContext(), 1, launch, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            int n = Math.min(items.length(), MAX), done = 0;
            String method = "";
            long first = 0;
            for (int i = 0; i < n; i++) {
                JSONObject o = items.getJSONObject(i);
                Intent x = new Intent();
                x.putExtra("ur", o.optString("ur", ""));
                x.putExtra("hi", o.optString("hi", ""));
                x.putExtra("en", o.optString("en", ""));
                x.putExtra("title", o.optString("title", ""));
                x.putExtra("mode", mode);
                x.putExtra("voice", call.getString("voice", ""));
                PendingIntent pi = pending(i, x, PendingIntent.FLAG_UPDATE_CURRENT);
                long at = o.getLong("at");
                if (first == 0) first = at;
                if (exactAllowed(am) && show != null) { am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), pi); method = "alarmClock"; }
                else if (exactAllowed(am)) { am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); method = "exact"; }
                else { am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); method = "inexact"; }
                done++;
            }
            getContext().getSharedPreferences(AnnounceService.PREFS, Context.MODE_PRIVATE).edit()
                .putInt("scheduled", done).putLong("firstAt", first).putString("method", method).putString("schedErr", "").apply();
            JSObject r = new JSObject();
            r.put("exact", exactAllowed(am));
            call.resolve(r);
        } catch (Exception e) {
            getContext().getSharedPreferences(AnnounceService.PREFS, Context.MODE_PRIVATE).edit()
                .putInt("scheduled", 0).putString("schedErr", e.getClass().getSimpleName() + ": " + e.getMessage()).apply();
            call.reject(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        try { cancelAll(); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); }
    }

    /** Plays the same bell and announcement now, for the test button. */
    @PluginMethod
    public void test(PluginCall call) {
        try {
            Intent svc = new Intent(getContext(), AnnounceService.class);
            svc.putExtra("ur", call.getString("ur", ""));
            svc.putExtra("hi", call.getString("hi", ""));
            svc.putExtra("en", call.getString("en", ""));
            svc.putExtra("title", call.getString("title", ""));
            svc.putExtra("mode", call.getString("mode", "ur"));
            svc.putExtra("voice", call.getString("voice", ""));
            ContextCompat.startForegroundService(getContext(), svc);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    /** Urdu and Hindi voices installed on this phone, so the person can pick one (e.g. a man's voice). */
    @PluginMethod
    public void voices(PluginCall call) {
        final TextToSpeech[] holder = new TextToSpeech[1];
        holder[0] = new TextToSpeech(getContext(), status -> {
            JSArray arr = new JSArray();
            try {
                TextToSpeech t = holder[0];
                if (status == TextToSpeech.SUCCESS && t != null && t.getVoices() != null) {
                    for (Voice v : t.getVoices()) {
                        String lang = v.getLocale().getLanguage();
                        if (!lang.equals("ur") && !lang.equals("hi")) continue;
                        boolean notInstalled = v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED);
                        JSObject o = new JSObject();
                        o.put("name", v.getName());
                        o.put("lang", v.getLocale().toLanguageTag());
                        o.put("network", v.isNetworkConnectionRequired());
                        o.put("installed", !notInstalled);
                        arr.put(o);
                    }
                }
            } catch (Exception ignored) {}
            JSObject r = new JSObject();
            r.put("voices", arr);
            call.resolve(r);
            try { if (holder[0] != null) holder[0].shutdown(); } catch (Exception ignored) {}
        });
    }

    @PluginMethod
    public void status(PluginCall call) {
        SharedPreferences p = getContext().getSharedPreferences(AnnounceService.PREFS, Context.MODE_PRIVATE);
        AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        JSObject r = new JSObject();
        r.put("voice", p.getString("lastVoice", ""));
        r.put("error", p.getString("lastError", ""));
        r.put("at", p.getLong("lastAt", 0));
        r.put("lastStart", p.getLong("lastStart", 0));
        r.put("lastAlarm", p.getLong("lastAlarm", 0));
        r.put("alarmErr", p.getString("alarmErr", ""));
        r.put("scheduled", p.getInt("scheduled", 0));
        r.put("firstAt", p.getLong("firstAt", 0));
        r.put("method", p.getString("method", ""));
        r.put("schedErr", p.getString("schedErr", ""));
        // is our alarm the next alarm clock Android knows about?
        AlarmManager.AlarmClockInfo next = am.getNextAlarmClock();
        r.put("nextAlarmClock", next == null ? 0 : next.getTriggerTime());
        r.put("sdk", Build.VERSION.SDK_INT);
        r.put("exact", exactAllowed(am));
        call.resolve(r);
    }

    @PluginMethod
    public void openExactSettings(PluginCall call) {
        try {
            if (Build.VERSION.SDK_INT >= 31) {
                Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(i);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }
}
