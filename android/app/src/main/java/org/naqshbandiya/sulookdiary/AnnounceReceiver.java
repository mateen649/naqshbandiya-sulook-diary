package org.naqshbandiya.sulookdiary;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import androidx.core.content.ContextCompat;

/** Fired by the exact alarm at the end of a sabaq; hands over to the announcement service. */
public class AnnounceReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        Intent svc = new Intent(context, AnnounceService.class);
        if (intent.getExtras() != null) svc.putExtras(intent.getExtras());
        ContextCompat.startForegroundService(context, svc);
    }
}
