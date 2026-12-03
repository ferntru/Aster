package mx.escom.aster;

import android.Manifest;
import android.app.AppOpsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Process;
import android.provider.Settings;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Permisos y arranque del bloqueo de apps.
 * Desde JavaScript: registerPlugin('Bloqueo') con permisos(), abrirAjuste({ cual }), iniciar(), abrirApp({ paquete }).
 */
@CapacitorPlugin(name = "Bloqueo")
public class BloqueoPlugin extends Plugin {

    static boolean tieneAccesoUso(Context contexto) {
        AppOpsManager ops = (AppOpsManager) contexto.getSystemService(Context.APP_OPS_SERVICE);
        int modo = ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), contexto.getPackageName());
        return modo == AppOpsManager.MODE_ALLOWED;
    }

    static boolean tieneNotificaciones(Context contexto) {
        return Build.VERSION.SDK_INT < 33
                || contexto.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }

    static boolean listoParaBloquear(Context contexto) {
        return tieneAccesoUso(contexto) && Settings.canDrawOverlays(contexto);
    }

    @PluginMethod
    public void permisos(PluginCall call) {
        Context c = getContext();
        JSObject r = new JSObject();
        r.put("usoApps", tieneAccesoUso(c));
        r.put("superposicion", Settings.canDrawOverlays(c));
        r.put("notificaciones", tieneNotificaciones(c));
        r.put("activo", ServicioBloqueo.estaCorriendo());
        call.resolve(r);
    }

    @PluginMethod
    public void abrirAjuste(PluginCall call) {
        String cual = call.getString("cual", "");
        Uri paquete = Uri.parse("package:" + getContext().getPackageName());
        if ("notificaciones".equals(cual) && Build.VERSION.SDK_INT >= 33) {
            getActivity().requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, 33);
            call.resolve();
            return;
        }
        Intent intent;
        switch (cual) {
            case "uso":
                intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, paquete);
                break;
            case "superposicion":
                intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, paquete);
                break;
            default:
                intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, paquete);
        }
        try {
            getActivity().startActivity(intent);
        } catch (Exception sinPantallaDirecta) {
            // Algunos teléfonos no aceptan ir directo a la app: abrir la lista general
            String general = "uso".equals(cual) ? Settings.ACTION_USAGE_ACCESS_SETTINGS : Settings.ACTION_MANAGE_OVERLAY_PERMISSION;
            getActivity().startActivity(new Intent(general));
        }
        call.resolve();
    }

    @PluginMethod
    public void iniciar(PluginCall call) {
        Context c = getContext();
        if (!listoParaBloquear(c)) {
            call.reject("Faltan permisos");
            return;
        }
        c.getSharedPreferences(ServicioBloqueo.PREFS, Context.MODE_PRIVATE).edit()
                .putString(ServicioBloqueo.PREF_SERVIDOR, getBridge().getServerUrl())
                .putBoolean(ServicioBloqueo.PREF_ACTIVO, true)
                .apply();
        ServicioBloqueo.iniciar(c);
        call.resolve();
    }

    @PluginMethod
    public void abrirApp(PluginCall call) {
        String paquete = call.getString("paquete");
        Intent abrir = paquete == null ? null : getContext().getPackageManager().getLaunchIntentForPackage(paquete);
        if (abrir == null) {
            call.reject("La app no está instalada");
            return;
        }
        abrir.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(abrir);
        call.resolve();
    }
}
