package mx.escom.aster;

import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.util.Base64;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.ByteArrayOutputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Lee las apps que aparecen en el menú del teléfono (las que tienen ícono para abrirse).
 * Desde JavaScript: registerPlugin('AppsInstaladas').listar() → { apps: [{ paquete, nombre, categoria, sistema, icono }] }
 * Para que Android 11+ deje ver esas apps, el AndroidManifest declara un bloque <queries>.
 */
@CapacitorPlugin(name = "AppsInstaladas")
public class AppsInstaladasPlugin extends Plugin {

    private static final int TAMANO_ICONO = 96; // px, suficiente para la lista del tutor

    @PluginMethod
    public void listar(PluginCall call) {
        // Cargar íconos tarda un poco: se hace fuera del hilo principal
        new Thread(() -> {
            try {
                PackageManager pm = getContext().getPackageManager();
                Intent menu = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> encontradas = pm.queryIntentActivities(menu, 0);

                String propio = getContext().getPackageName();
                Set<String> vistos = new HashSet<>();
                JSArray apps = new JSArray();
                for (ResolveInfo info : encontradas) {
                    String paquete = info.activityInfo.packageName;
                    if (paquete.equals(propio) || !vistos.add(paquete)) continue;

                    ApplicationInfo datos = info.activityInfo.applicationInfo;
                    boolean sistema = (datos.flags & ApplicationInfo.FLAG_SYSTEM) != 0
                            && (datos.flags & ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0;

                    JSObject app = new JSObject();
                    app.put("paquete", paquete);
                    app.put("nombre", info.loadLabel(pm).toString());
                    app.put("categoria", datos.category); // -1 si la app no dice su categoría
                    app.put("sistema", sistema);
                    app.put("icono", iconoEnBase64(info.loadIcon(pm)));
                    apps.put(app);
                }

                JSObject resultado = new JSObject();
                resultado.put("apps", apps);
                call.resolve(resultado);
            } catch (Exception error) {
                call.reject("No se pudieron leer las apps instaladas", error);
            }
        }).start();
    }

    private String iconoEnBase64(Drawable icono) {
        if (icono == null) return null;
        Bitmap imagen = Bitmap.createBitmap(TAMANO_ICONO, TAMANO_ICONO, Bitmap.Config.ARGB_8888);
        Canvas lienzo = new Canvas(imagen);
        icono.setBounds(0, 0, TAMANO_ICONO, TAMANO_ICONO);
        icono.draw(lienzo);
        ByteArrayOutputStream salida = new ByteArrayOutputStream();
        imagen.compress(Bitmap.CompressFormat.PNG, 100, salida);
        imagen.recycle();
        return Base64.encodeToString(salida.toByteArray(), Base64.NO_WRAP);
    }
}
