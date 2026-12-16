package com.amontoliu.mistiempos;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Calendar;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

/**
 * Datos de la app en el almacenamiento nativo, compartidos por la app (vía WidgetsPlugin) y los widgets.
 * Mismo formato JSON que src/state/storage.ts:
 *   { sessions: [{a, s, e}], running: {id: inicioMs}, pending: {a, s, e} | null, tasks: {"AAAA-MM-DD": [id]} }
 * Las reglas (parar un reloj, marcar una tarea, rachas) son las mismas que en src/state y src/lib.
 */
final class Store {
    private static final String PREFS = "mis_tiempos";
    private static final String KEY_STATE = "state";
    private static final String KEY_CONFIG = "config";

    private Store() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    // ---------- Lectura y escritura ----------

    static synchronized String stateJson(Context c) {
        return prefs(c).getString(KEY_STATE, null);
    }

    static synchronized void setStateJson(Context c, String json) {
        prefs(c).edit().putString(KEY_STATE, json).commit();
    }

    static String configJson(Context c) {
        return prefs(c).getString(KEY_CONFIG, null);
    }

    static void setConfigJson(Context c, String json) {
        prefs(c).edit().putString(KEY_CONFIG, json).commit();
    }

    static synchronized JSONObject state(Context c) {
        JSONObject s;
        try {
            String json = stateJson(c);
            s = json != null ? new JSONObject(json) : new JSONObject();
        } catch (JSONException e) {
            s = new JSONObject();
        }
        try {
            if (s.optJSONArray("sessions") == null) s.put("sessions", new JSONArray());
            if (s.optJSONObject("running") == null) s.put("running", new JSONObject());
            if (s.optJSONObject("tasks") == null) s.put("tasks", new JSONObject());
            if (!s.has("pending")) s.put("pending", JSONObject.NULL);
        } catch (JSONException ignored) {}
        return s;
    }

    private static void save(Context c, JSONObject s) {
        setStateJson(c, s.toString());
    }

    // ---------- Acciones (como en src/state/useAppState.ts) ----------

    static synchronized void start(Context c, String id) {
        JSONObject s = state(c);
        JSONObject running = s.optJSONObject("running");
        if (running.has(id)) return;
        try {
            running.put(id, System.currentTimeMillis());
        } catch (JSONException e) {
            return;
        }
        save(c, s);
    }

    /** Para el reloj y deja la sesión pendiente de confirmar en la app (si duró al menos 1 s). */
    static synchronized void stop(Context c, String id) {
        JSONObject s = state(c);
        JSONObject running = s.optJSONObject("running");
        long start = running.optLong(id, -1);
        if (start < 0) return;
        running.remove(id);
        long end = System.currentTimeMillis();
        try {
            if (end - start >= 1000) {
                s.put("pending", new JSONObject().put("a", id).put("s", start).put("e", end));
            } else {
                s.put("pending", JSONObject.NULL);
            }
        } catch (JSONException e) {
            return;
        }
        save(c, s);
    }

    /** Marca o desmarca una tarea de hoy. */
    static synchronized void toggleTask(Context c, String id) {
        JSONObject s = state(c);
        JSONObject tasks = s.optJSONObject("tasks");
        String key = dateKey(today());
        JSONArray list = tasks.optJSONArray(key);
        JSONArray next = new JSONArray();
        boolean found = false;
        if (list != null) {
            for (int i = 0; i < list.length(); i++) {
                if (id.equals(list.optString(i))) found = true;
                else next.put(list.optString(i));
            }
        }
        if (!found) next.put(id);
        try {
            if (next.length() > 0) tasks.put(key, next);
            else tasks.remove(key);
        } catch (JSONException e) {
            return;
        }
        save(c, s);
    }

    // ---------- Consultas ----------

    /** Inicio del reloj en marcha de una actividad, o -1. */
    static long runningSince(JSONObject s, String id) {
        return s.optJSONObject("running").optLong(id, -1);
    }

    /** Tiempo de hoy de una actividad, sin contar el reloj en marcha. */
    static long todayTotal(JSONObject s, String id) {
        long from = today().getTimeInMillis();
        long to = addDays(today(), 1).getTimeInMillis();
        JSONArray sessions = s.optJSONArray("sessions");
        long t = 0;
        for (int i = 0; i < sessions.length(); i++) {
            JSONObject x = sessions.optJSONObject(i);
            if (x == null || !id.equals(x.optString("a"))) continue;
            t += Math.max(0, Math.min(x.optLong("e"), to) - Math.max(x.optLong("s"), from));
        }
        return t;
    }

    static Set<String> tasksDone(JSONObject s, Calendar day) {
        Set<String> done = new HashSet<>();
        JSONArray list = s.optJSONObject("tasks").optJSONArray(dateKey(day));
        if (list != null) for (int i = 0; i < list.length(); i++) done.add(list.optString(i));
        return done;
    }

    /** Días (AAAA-MM-DD) con tiempo de una actividad, contando el reloj en marcha. */
    static Set<String> activityDays(JSONObject s, String id) {
        Set<String> days = new HashSet<>();
        JSONArray sessions = s.optJSONArray("sessions");
        for (int i = 0; i < sessions.length(); i++) {
            JSONObject x = sessions.optJSONObject(i);
            if (x != null && id.equals(x.optString("a"))) addDays(days, x.optLong("s"), x.optLong("e"));
        }
        long running = runningSince(s, id);
        if (running >= 0) addDays(days, running, System.currentTimeMillis());
        return days;
    }

    private static void addDays(Set<String> days, long start, long end) {
        if (end <= start) return;
        Calendar d = startOfDay(start);
        while (d.getTimeInMillis() < end) {
            days.add(dateKey(d));
            d = addDays(d, 1);
        }
    }

    /** Días con al menos una tarea hecha. */
    static Set<String> taskDays(JSONObject s) {
        Set<String> days = new HashSet<>();
        JSONObject tasks = s.optJSONObject("tasks");
        for (java.util.Iterator<String> it = tasks.keys(); it.hasNext(); ) {
            String k = it.next();
            JSONArray list = tasks.optJSONArray(k);
            if (list != null && list.length() > 0) days.add(k);
        }
        return days;
    }

    /** Días seguidos hasta hoy. Si hoy aún no se ha hecho, la racha de ayer sigue viva (src/lib/streaks.ts). */
    static int currentStreak(Set<String> days) {
        Calendar d = today();
        if (!days.contains(dateKey(d))) d = addDays(d, -1);
        int n = 0;
        while (days.contains(dateKey(d))) {
            n++;
            d = addDays(d, -1);
        }
        return n;
    }

    // ---------- Fechas (hora local, como src/lib/dates.ts) ----------

    static Calendar today() {
        return startOfDay(System.currentTimeMillis());
    }

    static Calendar startOfDay(long ms) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(ms);
        c.set(Calendar.HOUR_OF_DAY, 0);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        return c;
    }

    static Calendar addDays(Calendar day, int n) {
        Calendar c = (Calendar) day.clone();
        c.add(Calendar.DAY_OF_MONTH, n);
        return c;
    }

    static String dateKey(Calendar d) {
        return String.format(Locale.ROOT, "%04d-%02d-%02d",
                d.get(Calendar.YEAR), d.get(Calendar.MONTH) + 1, d.get(Calendar.DAY_OF_MONTH));
    }
}
