package org.naqshbandiya.sulookdiary;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PdfSharePlugin.class);
        registerPlugin(MuraqabaAlarmPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
