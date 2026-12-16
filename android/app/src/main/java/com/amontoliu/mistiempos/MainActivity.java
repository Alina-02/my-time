package com.amontoliu.mistiempos;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(WidgetsPlugin.class);
        // Antes de cargar la web, para que al arrancar ya encuentre la sesión pendiente de confirmar
        handleWidgetIntent(getIntent());
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleWidgetIntent(intent);
    }

    /** Parar desde el widget: se para el reloj y la app abre el diálogo para corregir el tiempo. */
    private void handleWidgetIntent(Intent intent) {
        if (intent == null || !Widgets.ACTION_STOP.equals(intent.getAction())) return;
        // Al reabrir desde "recientes" Android repite el último intent: no volver a parar
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        String id = intent.getStringExtra(Widgets.EXTRA_ACTIVITY);
        if (id != null) {
            Store.stop(this, id);
            Widgets.refreshAll(this);
        }
        setIntent(new Intent(this, MainActivity.class));
    }
}
