package com.amontoliu.mistiempos;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.util.List;
import java.util.Set;

/** Rachas: días seguidos de cada actividad y de tareas. Avisa si hoy aún falta para no perderla. */
public class StreakWidget extends AppWidgetProvider {
    private static final int[][] ROWS = {
            {R.id.row0, R.id.row0_icon, R.id.row0_name, R.id.row0_note, R.id.row0_count},
            {R.id.row1, R.id.row1_icon, R.id.row1_name, R.id.row1_note, R.id.row1_count},
            {R.id.row2, R.id.row2_icon, R.id.row2_name, R.id.row2_note, R.id.row2_count},
            {R.id.row3, R.id.row3_icon, R.id.row3_name, R.id.row3_note, R.id.row3_count},
    };

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        Widgets.refreshAll(c);
    }

    static void update(Context c, AppWidgetManager m, int[] ids) {
        if (ids.length == 0) return;
        Config cfg = Config.load(c);
        JSONObject state = Store.state(c);
        String today = Store.dateKey(Store.today());

        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.widget_streak);
        Widgets.tint(c, rv, R.id.bg, cfg, "card");
        rv.setTextViewText(R.id.title, cfg.s("streaksTitle"));
        Widgets.text(c, rv, R.id.title, cfg, "text");
        rv.setOnClickPendingIntent(R.id.content, Widgets.openApp(c));

        List<Config.Item> activities = cfg.activities();
        int row = 0;
        for (Config.Item a : activities) {
            if (row >= ROWS.length - 1) break;
            fill(c, rv, cfg, ROWS[row++], a.icon, a.name, a.id, Store.activityDays(state, a.id), today);
        }
        fill(c, rv, cfg, ROWS[row++], "✓", cfg.s("tasksRow"), "accent", Store.taskDays(state), today);
        for (; row < ROWS.length; row++) rv.setViewVisibility(ROWS[row][0], View.GONE);

        for (int widgetId : ids) m.updateAppWidget(widgetId, rv);
    }

    private static void fill(Context c, RemoteViews rv, Config cfg, int[] ids, String icon, String name,
                             String colorKey, Set<String> days, String today) {
        int streak = Store.currentStreak(days);
        boolean doneToday = days.contains(today);

        rv.setViewVisibility(ids[0], View.VISIBLE);
        rv.setTextViewText(ids[1], icon);
        Widgets.text(c, rv, ids[1], cfg, colorKey);
        rv.setTextViewText(ids[2], name);
        Widgets.text(c, rv, ids[2], cfg, "text");

        // Racha viva pero hoy aún sin hacer: se pierde a medianoche
        boolean atRisk = streak > 0 && !doneToday;
        rv.setViewVisibility(ids[3], atRisk ? View.VISIBLE : View.GONE);
        rv.setTextViewText(ids[3], cfg.s("todayLeft"));
        Widgets.text(c, rv, ids[3], cfg, "accent");

        rv.setTextViewText(ids[4], (streak > 0 ? "🔥 " : "") + cfg.days(streak));
        Widgets.text(c, rv, ids[4], cfg, doneToday ? colorKey : "muted");
    }
}
