package com.amontoliu.mistiempos;

import android.content.Context;
import android.graphics.Color;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/**
 * Lo que los widgets necesitan de la app web: textos en el idioma elegido, actividades, tareas
 * y las paletas de cada estación (las envía src/native/widgets.ts al abrir la app o cambiar de idioma).
 * Hasta que la app se abre por primera vez, se usan los valores de aquí (castellano, otoño).
 */
final class Config {
    static final class Item {
        final String id, name, icon;

        Item(String id, String name, String icon) {
            this.id = id;
            this.name = name;
            this.icon = icon;
        }
    }

    private static final String DEFAULT = "{"
            + "\"strings\":{\"start\":\"Empezar\",\"stop\":\"Parar\",\"today\":\"Hoy\",\"running\":\"En marcha\","
            + "\"tasksTitle\":\"Tareas de hoy\",\"streaksTitle\":\"Rachas\",\"tasksRow\":\"Tareas\",\"todayLeft\":\"falta hoy\",\"allDone\":\"¡Día completo! 🎉\","
            + "\"durM\":\"{m} min\",\"durH\":\"{h} h\",\"durHM\":\"{h} h {mm} min\",\"dayOne\":\"1 día\",\"dayMany\":\"{n} días\"},"
            + "\"activities\":[{\"id\":\"dance\",\"icon\":\"💃\",\"name\":\"Dance\"},{\"id\":\"korean\",\"icon\":\"한\",\"name\":\"Korean\"},"
            + "{\"id\":\"read\",\"icon\":\"📖\",\"name\":\"Read\"}],"
            + "\"tasks\":[{\"id\":\"puente\",\"name\":\"Puente\"},{\"id\":\"pino\",\"name\":\"Pino\"},{\"id\":\"split\",\"name\":\"Split\"},"
            + "{\"id\":\"giros\",\"name\":\"Giros\"},{\"id\":\"pierna\",\"name\":\"Levantamiento pierna\"},"
            + "{\"id\":\"control\",\"name\":\"Control corporal\"},{\"id\":\"impro\",\"name\":\"Impro\"},{\"id\":\"coreos\",\"name\":\"Coreos\"}],"
            + "\"palettes\":{\"autumn\":{"
            + "\"light\":{\"bg\":\"#f6ebdd\",\"card\":\"#fffaf4\",\"text\":\"#4a3326\",\"muted\":\"#8a7363\",\"line\":\"#ead9c7\","
            + "\"track\":\"#f1e4d4\",\"accent\":\"#a8653a\",\"dance\":\"#c2573a\",\"korean\":\"#8d5a8f\",\"read\":\"#b4842d\"},"
            + "\"dark\":{\"bg\":\"#1d1612\",\"card\":\"#2a201a\",\"text\":\"#f3e6d6\",\"muted\":\"#b09a88\",\"line\":\"#3a2d24\","
            + "\"track\":\"#352820\",\"accent\":\"#e0a173\",\"dance\":\"#ec8063\",\"korean\":\"#c08cc2\",\"read\":\"#ddb15a\"}}}"
            + "}";

    private final JSONObject cfg;
    private final JSONObject fallback;
    private final String season;

    private Config(JSONObject cfg, JSONObject fallback) {
        this.cfg = cfg;
        this.fallback = fallback;
        this.season = seasonOf(Calendar.getInstance());
    }

    static Config load(Context c) {
        JSONObject fallback;
        try {
            fallback = new JSONObject(DEFAULT);
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
        JSONObject cfg = fallback;
        String json = Store.configJson(c);
        if (json != null) {
            try {
                cfg = new JSONObject(json);
            } catch (JSONException ignored) {}
        }
        return new Config(cfg, fallback);
    }

    /** Hemisferio norte, igual que src/lib/season.ts. */
    static String seasonOf(Calendar d) {
        int md = (d.get(Calendar.MONTH) + 1) * 100 + d.get(Calendar.DAY_OF_MONTH);
        if (md >= 1221 || md < 320) return "winter";
        if (md < 621) return "spring";
        if (md < 923) return "summer";
        return "autumn";
    }

    // ---------- Textos ----------

    String s(String key) {
        String v = cfg.optJSONObject("strings") != null ? cfg.optJSONObject("strings").optString(key, null) : null;
        return v != null ? v : fallback.optJSONObject("strings").optString(key, "");
    }

    String days(int n) {
        return n == 1 ? s("dayOne") : s("dayMany").replace("{n}", String.valueOf(n));
    }

    /** Duración como en t.dur de la app ("1 h 05 min"), redondeando hacia abajo. */
    String dur(long ms) {
        long mins = ms / 60000, h = mins / 60, m = mins % 60;
        if (h == 0) return s("durM").replace("{m}", String.valueOf(m));
        if (m == 0) return s("durH").replace("{h}", String.valueOf(h));
        return s("durHM").replace("{h}", String.valueOf(h))
                .replace("{mm}", String.format(Locale.ROOT, "%02d", m))
                .replace("{m}", String.valueOf(m));
    }

    // ---------- Actividades y tareas ----------

    List<Item> activities() {
        return items("activities");
    }

    List<Item> tasks() {
        return items("tasks");
    }

    private List<Item> items(String key) {
        JSONArray arr = cfg.optJSONArray(key);
        if (arr == null || arr.length() == 0) arr = fallback.optJSONArray(key);
        List<Item> out = new ArrayList<>();
        for (int i = 0; i < arr.length(); i++) {
            JSONObject o = arr.optJSONObject(i);
            if (o != null) out.add(new Item(o.optString("id"), o.optString("name"), o.optString("icon")));
        }
        return out;
    }

    // ---------- Colores de la estación actual ----------

    /** key: bg, card, text, muted, line, track, accent o el id de una actividad. */
    int color(String key, boolean dark) {
        Integer c = colorFrom(cfg, season, key, dark);
        if (c == null) c = colorFrom(fallback, "autumn", key, dark);
        return c != null ? c : (dark ? Color.WHITE : Color.BLACK);
    }

    private static Integer colorFrom(JSONObject cfg, String season, String key, boolean dark) {
        JSONObject palettes = cfg.optJSONObject("palettes");
        JSONObject p = palettes != null ? palettes.optJSONObject(season) : null;
        JSONObject mode = p != null ? p.optJSONObject(dark ? "dark" : "light") : null;
        String v = mode != null ? mode.optString(key, null) : null;
        if (v == null) return null;
        if (v.matches("#[0-9a-fA-F]{3}")) {  // el CSS minificado puede acortar #ffffff a #fff
            v = "#" + v.charAt(1) + v.charAt(1) + v.charAt(2) + v.charAt(2) + v.charAt(3) + v.charAt(3);
        }
        try {
            return Color.parseColor(v);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
