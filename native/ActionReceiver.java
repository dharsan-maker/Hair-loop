package com.dharsan.hairloop;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

/*
 * Fires when the user taps an action button INSIDE a notification
 * (e.g. "I'm awake" / "I'm going to bed"). It never starts
 * MainActivity, so the app is not opened — exactly like answering
 * or declining a phone call from the lock screen.
 *
 * It just appends the tapped action to a small queue in
 * SharedPreferences. Next time the app is actually opened, the JS
 * side (cloud.js -> readPendingActions) reads and clears that
 * queue and applies it to today's data.
 */
public class ActionReceiver extends BroadcastReceiver {
    public static final String EXTRA_ACTION = "hl_action";
    public static final String EXTRA_NOTIF_ID = "hl_notif_id";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String action = intent.getStringExtra(EXTRA_ACTION);
        int notifId = intent.getIntExtra(EXTRA_NOTIF_ID, -1);
        if (action == null) return;

        SharedPreferences sp = ctx.getSharedPreferences("hl_actions", Context.MODE_PRIVATE);
        String existing = sp.getString("queue", "");
        String entry = action + ":" + System.currentTimeMillis();
        String updated = existing.isEmpty() ? entry : existing + "," + entry;
        sp.edit().putString("queue", updated).apply();

        // Swap the ongoing notification for a quiet confirmation instead
        // of leaving stale action buttons, and without opening anything.
        if (notifId != -1) {
            NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) nm.cancel(notifId);
        }
    }
}
