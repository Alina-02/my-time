package com.amontoliu.mistiempos;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Puente entre la app web (src/native/widgets.ts) y los widgets:
 * los datos viven en el almacenamiento nativo (Store) para que los widgets puedan leerlos y cambiarlos.
 */
@CapacitorPlugin(name = "Widgets")
public class WidgetsPlugin extends Plugin {

    @PluginMethod
    public void getState(PluginCall call) {
        JSObject r = new JSObject();
        r.put("state", Store.stateJson(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void setState(PluginCall call) {
        String state = call.getString("state");
        if (state == null) {
            call.reject("Falta state");
            return;
        }
        Store.setStateJson(getContext(), state);
        Widgets.refreshAll(getContext());
        call.resolve();
    }

    @PluginMethod
    public void setConfig(PluginCall call) {
        String config = call.getString("config");
        if (config == null) {
            call.reject("Falta config");
            return;
        }
        Store.setConfigJson(getContext(), config);
        Widgets.refreshAll(getContext());
        call.resolve();
    }

    /** Al volver a la app, que recargue los datos: los widgets pueden haberlos cambiado. */
    @Override
    protected void handleOnResume() {
        notifyListeners("resume", new JSObject());
    }
}
