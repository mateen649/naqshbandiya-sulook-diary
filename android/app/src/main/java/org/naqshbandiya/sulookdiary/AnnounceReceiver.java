package org.naqshbandiya.sulookdiary;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import androidx.core.content.ContextCompat;

/** Fired by the exact alarm at the end of a sabaq; hands over to the announcement service. */
public class AnnounceReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        SharedPreferences p = context.getSharedPreferences(AnnounceService.PREFS, Context.MODE_PRIVATE);
        p.edit().putLong("lastAlarm", System.currentTimeMillis()).putString("alarmErr", "").apply();
        Intent svc = new Intent(context, AnnounceService.class);
        if (intent.getExtras() != null) svc.putExtras(intent.getExtras());
        try {
            ContextCompat.startForegroundService(context, svc);
        } catch (Exception e) {
            // record why Android refused, then try a plain start as a fallback
            p.edit().putString("alarmErr", e.getClass().getSimpleName() + ": " + e.getMessage()).apply();
            try { context.startService(svc); } catch (Exception e2) {
                p.edit().putString("alarmErr", e.getClass().getSimpleName() + " / " + e2.getClass().getSimpleName() + ": " + e2.getMessage()).apply();
            }
        }
    }
}
