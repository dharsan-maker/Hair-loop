package com.dharsan.hairloop;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ScreenLogPlugin.class);
        registerPlugin(OngoingPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
