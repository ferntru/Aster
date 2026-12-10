package mx.escom.aster;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    // Paquete de la app bloqueada que el niño intentó abrir (lo manda la pantalla de bloqueo)
    static final String EXTRA_BLOQUEO = "bloqueo";

    // Android 17+: hace falta permiso para hablar con equipos de la red local (la PC con el servidor)
    private static final String RED_LOCAL = "android.permission.ACCESS_LOCAL_NETWORK";
    private static final int PEDIR_RED_LOCAL = 17;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Plugins propios de Aster (se registran antes de iniciar el puente con la página)
        registerPlugin(AppsInstaladasPlugin.class);
        registerPlugin(BloqueoPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (Build.VERSION.SDK_INT >= 37 && checkSelfPermission(RED_LOCAL) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[] { RED_LOCAL }, PEDIR_RED_LOCAL);
        }
        abrirBloqueo(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        abrirBloqueo(intent);
    }

    @Override
    public void onResume() {
        super.onResume();
        // Si ya se configuró el bloqueo, asegurarse de que el servicio siga corriendo
        boolean activo = getSharedPreferences(ServicioBloqueo.PREFS, MODE_PRIVATE).getBoolean(ServicioBloqueo.PREF_ACTIVO, false);
        // Si cambió la dirección del servidor (p. ej. otra IP de la PC), el servicio debe usar la nueva
        if (activo && getBridge() != null) {
            getSharedPreferences(ServicioBloqueo.PREFS, MODE_PRIVATE).edit()
                    .putString(ServicioBloqueo.PREF_SERVIDOR, getBridge().getServerUrl()).apply();
        }
        if (activo && BloqueoPlugin.listoParaBloquear(this) && !ServicioBloqueo.estaCorriendo()) {
            ServicioBloqueo.iniciar(this);
        }
    }

    // Lleva la página a la vista del niño con la pantalla de esa app abierta
    private void abrirBloqueo(Intent intent) {
        String paquete = intent == null ? null : intent.getStringExtra(EXTRA_BLOQUEO);
        if (paquete == null || getBridge() == null) return;
        intent.removeExtra(EXTRA_BLOQUEO);
        String url = getBridge().getServerUrl() + "/#/nino?bloqueo=" + Uri.encode(paquete);
        getBridge().getWebView().post(() -> getBridge().getWebView().loadUrl(url));
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        // Con el permiso de red local ya concedido, volver a cargar la página de la PC
        if (requestCode == PEDIR_RED_LOCAL && grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED && getBridge() != null) {
            getBridge().getWebView().post(() -> getBridge().getWebView().loadUrl(getBridge().getServerUrl()));
        }
    }
}
