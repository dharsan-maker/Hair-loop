package com.dharsan.hairloop;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.PowerManager;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/*
 * Screen-usage / app-usage tracking has been removed on purpose:
 * PACKAGE_USAGE_STATS cannot be granted through a normal runtime
 * dialog (Android routes it through a special Settings screen), and
 * a free, trustworthy hair/habit app should not ask for it. Sleep
 * detection in the app now relies only on the user's own taps
 * ("I am going to bed" / "I am awake") and the bedtime/wake time
 * they set, never on background usage data.
 *
 * This plugin now only reports/sets battery-optimization status
 * (so reminders keep firing) and opens the app's own settings page.
 */
@CapacitorPlugin(name = "ScreenLog")
public class ScreenLogPlugin extends Plugin {

    @PluginMethod
    public void batteryState(PluginCall call) {
        PowerManager pm = (PowerManager) getContext().getSystemService(Context.POWER_SERVICE);
        JSObject o = new JSObject();
        o.put("ok", pm.isIgnoringBatteryOptimizations(getContext().getPackageName()));
        call.resolve(o);
    }

    @PluginMethod
    public void allowBattery(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
        i.setData(Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    @PluginMethod
    public void appSettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }
}
