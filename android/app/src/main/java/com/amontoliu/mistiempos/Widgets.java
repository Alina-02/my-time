package com.amontoliu.mistiempos;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.os.Build;
import android.widget.RemoteViews;

import java.util.Calendar;

/** Utilidades comunes de los tres widgets. */
final class Widgets {
    static final String ACTION_STOP = "com.amontoliu.mistiempos.STOP";
    static final String EXTRA_ACTIVITY = "activity";

    private Widgets() {}

    /** Redibuja todos los widgets (tras cualquier cambio de datos, idioma o día). */
    static void refreshAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        TimerWidget.update(c, m, ids(c, m, TimerWidget.class));
        TasksWidget.update(c, m, ids(c, m, TasksWidget.class));
        StreakWidget.update(c, m, ids(c, m, StreakWidget.class));
        scheduleMidnight(c);
    }

    private static int[] ids(Context c, AppWidgetManager m, Class<?> provider) {
        return m.getAppWidgetIds(new ComponentName(c, provider));
    }

    /** A medianoche cambian el total de hoy, las tareas y las rachas. */
    private static void scheduleMidnight(Context c) {
        AlarmManager alarms = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        Calendar next = Store.addDays(Store.today(), 1);
        PendingIntent pi = broadcast(c, WidgetActionReceiver.ACTION_REFRESH, 0, null, null);
        alarms.set(AlarmManager.RTC, next.getTimeInMillis() + 1000, pi);
    }

    // ---------- Acciones al tocar ----------

    static PendingIntent openApp(Context c) {
        Intent i = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    /** Parar abre la app, que muestra el diálogo para corregir el tiempo antes de guardarlo. */
    static PendingIntent stopInApp(Context c, int widgetId, String activity) {
        Intent i = new Intent(c, MainActivity.class)
                .setAction(ACTION_STOP)
                .putExtra(EXTRA_ACTIVITY, activity)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return PendingIntent.getActivity(c, requestCode(widgetId, 9), i,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static PendingIntent broadcast(Context c, String action, int requestCode, String extraKey, String extraValue) {
        Intent i = new Intent(c, WidgetActionReceiver.class).setAction(action);
        if (extraKey != null) i.putExtra(extraKey, extraValue);
        return PendingIntent.getBroadcast(c, requestCode, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    static int requestCode(int widgetId, int action) {
        return widgetId * 16 + action;
    }

    // ---------- Colores ----------

    static boolean isNight(Context c) {
        int mode = c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
        return mode == Configuration.UI_MODE_NIGHT_YES;
    }

    /**
     * Aplica un color de la paleta. En Android 12+ se pasan los dos (claro y oscuro) y el sistema
     * elige al cambiar de modo sin tener que redibujar el widget.
     */
    static void color(Context c, RemoteViews rv, int viewId, String method, Config cfg, String lightKey, String darkKey) {
        int light = cfg.color(lightKey, false), dark = cfg.color(darkKey, true);
        if (Build.VERSION.SDK_INT >= 31) rv.setColorInt(viewId, method, light, dark);
        else rv.setInt(viewId, method, isNight(c) ? dark : light);
    }

    static void color(Context c, RemoteViews rv, int viewId, String method, Config cfg, String key) {
        color(c, rv, viewId, method, cfg, key, key);
    }

    static void text(Context c, RemoteViews rv, int viewId, Config cfg, String key) {
        color(c, rv, viewId, "setTextColor", cfg, key);
    }

    static void tint(Context c, RemoteViews rv, int viewId, Config cfg, String key) {
        color(c, rv, viewId, "setColorFilter", cfg, key);
    }
}
