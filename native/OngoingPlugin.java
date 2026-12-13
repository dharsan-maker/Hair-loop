package com.dharsan.hairloop;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;

/*
 * Shows a professional, call-style notification with up to two
 * action buttons that resolve WITHOUT opening the app (see
 * ActionReceiver). Used for the sleep "going to bed / I'm awake"
 * prompt and can be reused for any other two-button check-in.
 */
@CapacitorPlugin(name = "Ongoing")
public class OngoingPlugin extends Plugin {
    private static final String CHANNEL_ID = "hairloop_checkin";

    private void ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null && nm.getNotificationChannel(CHANNEL_ID) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Hair Loop check-ins", NotificationManager.IMPORTANCE_HIGH);
                ch.setDescription("Sleep and routine check-ins with quick actions");
                nm.createNotificationChannel(ch);
            }
        }
    }

    @PluginMethod
    public void show(PluginCall call) {
        ensureChannel();
        int id = call.getInt("id", 5100);
        String title = call.getString("title", "Hair Loop");
        String text = call.getString("text", "");
        JSArray actions = call.getArray("actions"); // [{id,label}]

        NotificationCompat.Builder b = new NotificationCompat.Builder(getContext(), CHANNEL_ID)
                .setSmallIcon(getContext().getApplicationInfo().icon)
                .setContentTitle(title)
                .setContentText(text)
                .setOngoing(call.getBoolean("ongoing", true))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_CALL)
                .setOnlyAlertOnce(true);

        try {
            if (actions != null) {
                for (int i = 0; i < actions.length(); i++) {
                    JSONObject a = actions.getJSONObject(i);
                    String aid = a.getString("id");
                    String label = a.getString("label");
                    Intent ai = new Intent(getContext(), ActionReceiver.class);
                    ai.putExtra(ActionReceiver.EXTRA_ACTION, aid);
                    ai.putExtra(ActionReceiver.EXTRA_NOTIF_ID, id);
                    PendingIntent pi = PendingIntent.getBroadcast(
                            getContext(), (id * 10) + i, ai,
                            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                    b.addAction(0, label, pi);
                }
            }
        } catch (Exception e) {
            call.reject("bad actions", e);
            return;
        }

        NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.notify(id, b.build());
        call.resolve();
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        int id = call.getInt("id", 5100);
        NotificationManager nm = (NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(id);
        call.resolve();
    }

    // Reads and clears the queue ActionReceiver wrote to, so the app
    // can apply "going to bed" / "I'm awake" etc. even though it was
    // never opened when the button was tapped.
    @PluginMethod
    public void readPending(PluginCall call) {
        SharedPreferences sp = getContext().getSharedPreferences("hl_actions", Context.MODE_PRIVATE);
        String q = sp.getString("queue", "");
        sp.edit().remove("queue").apply();
        JSArray arr = new JSArray();
        if (!q.isEmpty()) {
            for (String entry : q.split(",")) {
                String[] parts = entry.split(":");
                if (parts.length == 2) {
                    JSObject o = new JSObject();
                    o.put("action", parts[0]);
                    o.put("t", Long.parseLong(parts[1]));
                    arr.put(o);
                }
            }
        }
        JSObject r = new JSObject();
        r.put("items", arr);
        call.resolve(r);
    }
}
