package com.amontoliu.mistiempos;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.RemoteViews;

import androidx.core.widget.RemoteViewsCompat;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/** Tareas de hoy: las que faltan arriba y las hechas abajo. Tocar una la marca o desmarca. */
public class TasksWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        Widgets.refreshAll(c);
    }

    static void update(Context c, AppWidgetManager m, int[] ids) {
        if (ids.length == 0) return;
        Config cfg = Config.load(c);
        JSONObject state = Store.state(c);
        Set<String> done = Store.tasksDone(state, Store.today());

        List<Config.Item> pending = new ArrayList<>(), finished = new ArrayList<>();
        for (Config.Item t : cfg.tasks()) (done.contains(t.id) ? finished : pending).add(t);
        int total = pending.size() + finished.size();

        for (int widgetId : ids) {
            RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.widget_tasks);
            Widgets.tint(c, rv, R.id.bg, cfg, "card");
            rv.setTextViewText(R.id.title, pending.isEmpty() ? cfg.s("allDone") : cfg.s("tasksTitle"));
            Widgets.text(c, rv, R.id.title, cfg, "text");
            rv.setTextViewText(R.id.progress, finished.size() + " / " + total);
            Widgets.text(c, rv, R.id.progress, cfg, "accent");
            rv.setOnClickPendingIntent(R.id.header, Widgets.openApp(c));

            // Plantilla de la acción de cada fila (cada fila añade el id de su tarea)
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            Intent toggle = new Intent(c, WidgetActionReceiver.class).setAction(WidgetActionReceiver.ACTION_TOGGLE_TASK);
            rv.setPendingIntentTemplate(R.id.list, PendingIntent.getBroadcast(c, Widgets.requestCode(widgetId, 5), toggle, flags));

            RemoteViewsCompat.RemoteCollectionItems.Builder items = new RemoteViewsCompat.RemoteCollectionItems.Builder()
                    .setHasStableIds(true)
                    .setViewTypeCount(1);
            for (Config.Item t : pending) items.addItem(t.id.hashCode(), row(c, cfg, t, false));
            for (Config.Item t : finished) items.addItem(t.id.hashCode(), row(c, cfg, t, true));
            RemoteViewsCompat.setRemoteAdapter(c, rv, widgetId, R.id.list, items.build());

            m.updateAppWidget(widgetId, rv);
        }
    }

    private static RemoteViews row(Context c, Config cfg, Config.Item t, boolean done) {
        RemoteViews rv = new RemoteViews(c.getPackageName(), R.layout.widget_task_item);
        Widgets.tint(c, rv, R.id.item_bg, cfg, done ? "card" : "track");
        rv.setImageViewResource(R.id.check, done ? R.drawable.widget_check_on : R.drawable.widget_check_off);
        Widgets.tint(c, rv, R.id.check, cfg, done ? "accent" : "muted");
        rv.setTextViewText(R.id.task_name, t.name);
        Widgets.text(c, rv, R.id.task_name, cfg, done ? "muted" : "text");
        int icon = c.getResources().getIdentifier("ic_task_" + t.id, "drawable", c.getPackageName());
        if (icon != 0) rv.setImageViewResource(R.id.task_icon, icon);
        Widgets.tint(c, rv, R.id.task_icon, cfg, done ? "muted" : "accent");
        rv.setOnClickFillInIntent(R.id.item, new Intent().putExtra(WidgetActionReceiver.EXTRA_TASK, t.id));
        return rv;
    }
}
