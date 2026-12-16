package com.amontoliu.mistiempos;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Lo que se toca en los widgets (salvo Parar, que abre la app: ver MainActivity). */
public class WidgetActionReceiver extends BroadcastReceiver {
    static final String ACTION_START = "com.amontoliu.mistiempos.START";
    static final String ACTION_PREV = "com.amontoliu.mistiempos.PREV";
    static final String ACTION_NEXT = "com.amontoliu.mistiempos.NEXT";
    static final String ACTION_TOGGLE_TASK = "com.amontoliu.mistiempos.TOGGLE_TASK";
    static final String ACTION_REFRESH = "com.amontoliu.mistiempos.REFRESH";

    static final String EXTRA_WIDGET = "widget";
    static final String EXTRA_TASK = "task";

    @Override
    public void onReceive(Context c, Intent intent) {
        String action = intent.getAction();
        if (action == null) return;
        if (action.equals(ACTION_START)) {
            String id = intent.getStringExtra(Widgets.EXTRA_ACTIVITY);
            if (id != null) Store.start(c, id);
        } else if (action.equals(ACTION_PREV) || action.equals(ACTION_NEXT)) {
            String widget = intent.getStringExtra(EXTRA_WIDGET);
            if (widget != null) TimerWidget.move(c, Integer.parseInt(widget), action.equals(ACTION_NEXT) ? 1 : -1);
        } else if (action.equals(ACTION_TOGGLE_TASK)) {
            String id = intent.getStringExtra(EXTRA_TASK);
            if (id != null) Store.toggleTask(c, id);
        } else if (!action.equals(ACTION_REFRESH)
                && !action.equals(Intent.ACTION_DATE_CHANGED)
                && !action.equals(Intent.ACTION_TIMEZONE_CHANGED)
                && !action.equals(Intent.ACTION_LOCALE_CHANGED)) {
            return;
        }
        Widgets.refreshAll(c);
    }
}
