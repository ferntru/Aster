package mx.escom.aster;

import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Pantalla que tapa una app bloqueada. Se dibuja encima de todo con el permiso
 * "Mostrar sobre otras apps". Textos cortos, para niños desde 7 años.
 */
class PantallaBloqueoNativa {

    private final Context contexto;
    private final WindowManager ventanas;
    private View vista;
    private String paqueteMostrado;
    private String motivoMostrado;

    PantallaBloqueoNativa(Context contexto) {
        this.contexto = contexto;
        this.ventanas = (WindowManager) contexto.getSystemService(Context.WINDOW_SERVICE);
    }

    void mostrar(String paquete, String motivo) {
        if (vista != null && paquete.equals(paqueteMostrado) && String.valueOf(motivo).equals(motivoMostrado)) return;
        ocultar();
        paqueteMostrado = paquete;
        motivoMostrado = String.valueOf(motivo);
        vista = crearVista(paquete, motivo);

        WindowManager.LayoutParams params = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT);
        ventanas.addView(vista, params);
    }

    void ocultar() {
        if (vista != null) {
            try {
                ventanas.removeView(vista);
            } catch (IllegalArgumentException ignorado) {
                // ya no estaba
            }
        }
        vista = null;
        paqueteMostrado = null;
        motivoMostrado = null;
    }

    private View crearVista(String paquete, String motivo) {
        PackageManager pm = contexto.getPackageManager();
        String nombre = paquete;
        Drawable icono = null;
        try {
            nombre = pm.getApplicationLabel(pm.getApplicationInfo(paquete, 0)).toString();
            icono = pm.getApplicationIcon(paquete);
        } catch (PackageManager.NameNotFoundException ignorado) {
            // se queda el nombre del paquete
        }
        boolean porTiempo = "tiempo".equals(motivo);

        LinearLayout raiz = new LinearLayout(contexto);
        raiz.setOrientation(LinearLayout.VERTICAL);
        raiz.setGravity(Gravity.CENTER);
        raiz.setPadding(dp(32), dp(48), dp(32), dp(48));
        GradientDrawable fondo = new GradientDrawable(GradientDrawable.Orientation.TL_BR,
                new int[] { Color.parseColor("#7A5590"), Color.parseColor("#2A1A38") });
        raiz.setBackground(fondo);
        raiz.setClickable(true); // que los toques no pasen a la app de abajo

        if (icono != null) {
            ImageView imagen = new ImageView(contexto);
            imagen.setImageDrawable(icono);
            imagen.setAlpha(0.55f);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(dp(96), dp(96));
            p.bottomMargin = dp(12);
            raiz.addView(imagen, p);
        }

        raiz.addView(texto("🔒", 44, false), margen(8));
        raiz.addView(texto(porTiempo ? "Se acabó el tiempo" : nombre + " está dormido", 28, true), margen(10));
        raiz.addView(texto(porTiempo
                ? "Ya usaste tus minutos de " + nombre + ". Mañana hay más."
                : "Haz tus retos en Aster para despertarlo.", 18, false), margen(32));

        Button retos = boton(porTiempo ? "Ir a Aster" : "Ver mis retos", true);
        retos.setOnClickListener(v -> {
            ocultar();
            Intent abrir = new Intent(contexto, MainActivity.class);
            abrir.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            abrir.putExtra(MainActivity.EXTRA_BLOQUEO, paquete);
            contexto.startActivity(abrir);
        });
        raiz.addView(retos, margen(12));

        Button salir = boton("Salir", false);
        salir.setOnClickListener(v -> {
            ocultar();
            Intent inicio = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
            inicio.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            contexto.startActivity(inicio);
        });
        raiz.addView(salir, margen(0));
        return raiz;
    }

    private TextView texto(String contenido, int sp, boolean negrita) {
        TextView t = new TextView(contexto);
        t.setText(contenido);
        t.setTextSize(sp);
        t.setTextColor(negrita ? Color.WHITE : Color.argb(210, 255, 255, 255));
        t.setGravity(Gravity.CENTER);
        if (negrita) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private Button boton(String contenido, boolean principal) {
        Button b = new Button(contexto);
        b.setText(contenido);
        b.setAllCaps(false);
        b.setTextSize(18);
        b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setTextColor(principal ? Color.parseColor("#432955") : Color.WHITE);
        GradientDrawable forma = new GradientDrawable();
        forma.setCornerRadius(dp(30));
        forma.setColor(principal ? Color.WHITE : Color.argb(36, 255, 255, 255));
        if (!principal) forma.setStroke(dp(2), Color.argb(90, 255, 255, 255));
        b.setBackground(forma);
        b.setMinHeight(dp(56));
        b.setPadding(dp(28), 0, dp(28), 0);
        return b;
    }

    private LinearLayout.LayoutParams margen(int abajoDp) {
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        p.bottomMargin = dp(abajoDp);
        return p;
    }

    private int dp(int valor) {
        return Math.round(valor * contexto.getResources().getDisplayMetrics().density);
    }
}
