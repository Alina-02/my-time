package com.amontoliu.mistiempos;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.SystemClock;
import android.text.format.DateFormat;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.util.Date;
import java.util.List;

/**
 * Reloj de una actividad: ‹ › para cambiar de actividad, Empezar y Parar.
 * Parar abre la app con el diálogo de confirmar el tiempo.
 */
public class TimerWidget extends AppWidgetProvider {
    private static final String KEY_SELECTED = "timer_selected_";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        Widgets.refreshAll(c);
    }

    @Override
    public void onDeleted(Context c, int[] ids) {
        SharedPreferences.Editor e = Store.prefs(c).edit();
        for (int id : ids) e.remove(KEY_SELECTED + id);
        e.apply();
    }

    /** Cambia la actividad que muestra un widget (‹ = -1, › = +1). */
    static void move(Context c, int widgetId, int delta) {
        int n = Config.load(c).activities().size();
        SharedPreferences p = Store.prefs(c);
        int i = Math.floorMod(p.getInt(KEY_SELECTED + widgetId, 0) + delta, n);
        p.edit().putInt(KEY_SELECTED + widgetId, i).commit();
    }

    static void update(Context c, AppWidgetManager m, int[] ids) {
        if (ids.length == 0) return;
        Config cfg = Config.load(c);
        JSONObject state = Store.state(c);
        List<Config.Item> activities = cfg.activities();
        for (int widgetId : ids) {
            int i = Math.floorMod(Store.prefs(c).getInt(KEY_SELECTED + widgetId, 0), activities.size());
            m.updateAppWidget(widgetId, build(c, cfg, state, activities, i, widgetId));
        }
    }

    private static RemoteViews build(Context c, Config cfg, JSONObject state, List<Config.Item> activities, int index, int widgetId) {
        Config.Item a = activities.get(index);
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.widget_timer);
        long since = Store.runningSince(state, a.id);
        boolean running = since >= 0;

        Widgets.tint(c, rv, R.id.bg, cfg, "card");
        rv.setTextViewText(R.id.icon, a.icon);
        rv.setTextViewText(R.id.name, a.name);
        Widgets.text(c, rv, R.id.icon, cfg, a.id);
        Widgets.text(c, rv, R.id.name, cfg, "text");
        Widgets.text(c, rv, R.id.prev, cfg, "muted");
        Widgets.text(c, rv, R.id.next, cfg, "muted");

        // Puntos: en qué actividad estamos
        StringBuilder dots = new StringBuilder();
        for (int j = 0; j < activities.size(); j++) dots.append(j == index ? '●' : '○');
        rv.setTextViewText(R.id.dots, dots);
        Widgets.text(c, rv, R.id.dots, cfg, "muted");

        if (running) {
            // El cronómetro avanza solo, sin redibujar el widget
            long elapsed = System.currentTimeMillis() - since;
            rv.setChronometer(R.id.chrono, SystemClock.elapsedRealtime() - elapsed, null, true);
            rv.setViewVisibility(R.id.chrono, View.VISIBLE);
            rv.setViewVisibility(R.id.total, View.GONE);
            Widgets.text(c, rv, R.id.chrono, cfg, a.id);
            String time = DateFormat.getTimeFormat(c).format(new Date(since));
            rv.setTextViewText(R.id.sub, cfg.s("running") + " · " + time);
        } else {
            rv.setChronometer(R.id.chrono, SystemClock.elapsedRealtime(), null, false);
            rv.setViewVisibility(R.id.chrono, View.GONE);
            rv.setViewVisibility(R.id.total, View.VISIBLE);
            rv.setTextViewText(R.id.total, cfg.dur(Store.todayTotal(state, a.id)));
            Widgets.text(c, rv, R.id.total, cfg, "text");
            rv.setTextViewText(R.id.sub, cfg.s("today"));
        }
        Widgets.text(c, rv, R.id.sub, cfg, "muted");

        // Botón con el color de la actividad
        Widgets.tint(c, rv, R.id.button_bg, cfg, a.id);
        Widgets.color(c, rv, R.id.button_text, "setTextColor", cfg, "card", "bg");
        rv.setTextViewText(R.id.button_text, running ? "■  " + cfg.s("stop") : "▶  " + cfg.s("start"));
        rv.setOnClickPendingIntent(R.id.button, running
                ? Widgets.stopInApp(c, widgetId, a.id)
                : Widgets.broadcast(c, WidgetActionReceiver.ACTION_START, Widgets.requestCode(widgetId, 1),
                        Widgets.EXTRA_ACTIVITY, a.id));

        String w = String.valueOf(widgetId);
        rv.setOnClickPendingIntent(R.id.prev, Widgets.broadcast(c, WidgetActionReceiver.ACTION_PREV,
                Widgets.requestCode(widgetId, 2), WidgetActionReceiver.EXTRA_WIDGET, w));
        rv.setOnClickPendingIntent(R.id.next, Widgets.broadcast(c, WidgetActionReceiver.ACTION_NEXT,
                Widgets.requestCode(widgetId, 3), WidgetActionReceiver.EXTRA_WIDGET, w));
        rv.setOnClickPendingIntent(R.id.title, Widgets.openApp(c));
        return rv;
    }
}
