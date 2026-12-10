package mx.escom.aster;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Servicio en primer plano que vigila qué app está abierta (permiso "Acceso a datos de uso").
 * Cada pocos segundos pregunta al servidor de Aster qué apps están bloqueadas hoy y cuántos
 * minutos le quedan al niño. Si abre una app bloqueada, o se le acaba el tiempo, pone encima
 * la pantalla de bloqueo (permiso "Mostrar sobre otras apps").
 */
public class ServicioBloqueo extends Service {

    static final String PREFS = "aster";
    static final String PREF_SERVIDOR = "servidor";
    static final String PREF_ACTIVO = "activo";
    private static final String TAG = "AsterBloqueo";
    private static final String CANAL = "bloqueo";
    private static final int NOTIFICACION = 1;

    private static final long CADA = 1000;          // revisar la app abierta cada segundo
    private static final long REGLAS_CADA = 8000;   // pedir reglas al servidor cada 8 s
    private static final int REPORTAR_CADA = 15;    // mandar el tiempo usado cada 15 s

    private static volatile boolean corriendo = false;

    private HandlerThread hilo;
    private Handler trabajo;
    private Handler principal;
    private PantallaBloqueoNativa pantalla;

    private final Map<String, Regla> reglas = new HashMap<>();
    private String fechaReglas = null;
    private long ultimaConsulta = 0;
    private long ultimosEventos = 0;
    private String appAbierta = null;
    private final Map<String, Integer> usoSinReportar = new HashMap<>();

    static class Regla {
        boolean bloqueada;
        String motivo;      // "retos" | "tiempo" | null
        Integer restantes;  // segundos; null = sin límite
    }

    static boolean estaCorriendo() {
        return corriendo;
    }

    static void iniciar(Context contexto) {
        Intent intent = new Intent(contexto, ServicioBloqueo.class);
        if (Build.VERSION.SDK_INT >= 26) contexto.startForegroundService(intent);
        else contexto.startService(intent);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        principal = new Handler(Looper.getMainLooper());
        pantalla = new PantallaBloqueoNativa(this);
        hilo = new HandlerThread("aster-bloqueo");
        hilo.start();
        trabajo = new Handler(hilo.getLooper());
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        mostrarNotificacion();
        if (!corriendo) {
            corriendo = true;
            ultimosEventos = System.currentTimeMillis() - 60_000;
            trabajo.post(this::revisar);
        }
        return START_STICKY; // si Android lo detiene, que lo vuelva a iniciar
    }

    @Override
    public void onDestroy() {
        corriendo = false;
        if (trabajo != null) trabajo.removeCallbacksAndMessages(null);
        if (hilo != null) hilo.quitSafely();
        principal.post(pantalla::ocultar);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    // ---------------------------------------------------------------- vigilancia

    private void revisar() {
        if (!corriendo) return;
        try {
            long ahora = System.currentTimeMillis();
            if (ahora - ultimaConsulta > REGLAS_CADA) {
                ultimaConsulta = ahora;
                pedirReglas();
            }
            actualizarAppAbierta(ahora);

            Regla regla = appAbierta == null ? null : reglas.get(appAbierta);
            if (regla != null && !regla.bloqueada && regla.restantes != null) {
                // App con tiempo contado: descontar un segundo
                regla.restantes = Math.max(0, regla.restantes - 1);
                int sinReportar = usoSinReportar.getOrDefault(appAbierta, 0) + 1;
                usoSinReportar.put(appAbierta, sinReportar);
                if (sinReportar >= REPORTAR_CADA) reportarUso(appAbierta);
                if (regla.restantes == 0) {
                    regla.bloqueada = true;
                    regla.motivo = "tiempo";
                    reportarUso(appAbierta);
                }
            }

            final String paquete = appAbierta;
            final Regla ahoraRegla = regla;
            principal.post(() -> {
                if (ahoraRegla != null && ahoraRegla.bloqueada && Settings.canDrawOverlays(this)) {
                    pantalla.mostrar(paquete, ahoraRegla.motivo);
                } else {
                    pantalla.ocultar();
                }
            });
        } catch (Exception error) {
            Log.w(TAG, "Error al revisar", error);
        }
        trabajo.postDelayed(this::revisar, CADA);
    }

    // Lee los eventos de uso desde la última vez para saber qué app quedó al frente
    private void actualizarAppAbierta(long ahora) {
        UsageStatsManager uso = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
        if (uso == null) return;
        UsageEvents eventos = uso.queryEvents(ultimosEventos, ahora);
        UsageEvents.Event evento = new UsageEvents.Event();
        while (eventos.hasNextEvent()) {
            eventos.getNextEvent(evento);
            if (evento.getEventType() == UsageEvents.Event.ACTIVITY_RESUMED) {
                appAbierta = evento.getPackageName();
            }
        }
        ultimosEventos = ahora;
    }

    // ---------------------------------------------------------------- servidor

    private String servidor() {
        SharedPreferences prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        String base = prefs.getString(PREF_SERVIDOR, null);
        if (base == null) return null;
        return base.endsWith("/") ? base.substring(0, base.length() - 1) : base;
    }

    private void pedirReglas() {
        String base = servidor();
        if (base == null) return;
        try {
            JSONObject respuesta = new JSONObject(pedir("GET", base + "/api/dispositivo/reglas", null));
            String fecha = respuesta.getString("fecha");
            JSONArray apps = respuesta.getJSONArray("apps");
            Map<String, Regla> nuevas = new HashMap<>();
            for (int i = 0; i < apps.length(); i++) {
                JSONObject a = apps.getJSONObject(i);
                Regla r = new Regla();
                r.bloqueada = a.getBoolean("bloqueada");
                r.motivo = a.isNull("motivo") ? null : a.getString("motivo");
                r.restantes = a.isNull("restantes") ? null : a.getInt("restantes");
                // Lo usado y aún no reportado sigue contando
                Integer pendiente = usoSinReportar.get(a.getString("paquete"));
                if (r.restantes != null && pendiente != null) r.restantes = Math.max(0, r.restantes - pendiente);
                if (r.restantes != null && r.restantes == 0 && !r.bloqueada) {
                    r.bloqueada = true;
                    r.motivo = "tiempo";
                }
                nuevas.put(a.getString("paquete"), r);
            }
            if (!fecha.equals(fechaReglas)) usoSinReportar.clear(); // empezó otro día
            fechaReglas = fecha;
            reglas.clear();
            reglas.putAll(nuevas);
        } catch (Exception error) {
            // Sin conexión: se quedan las últimas reglas que llegaron
            Log.w(TAG, "No se pudieron pedir las reglas: " + error.getMessage());
        }
    }

    private void reportarUso(String paquete) {
        Integer segundos = usoSinReportar.get(paquete);
        String base = servidor();
        if (segundos == null || segundos == 0 || base == null || fechaReglas == null) return;
        try {
            JSONObject cuerpo = new JSONObject();
            cuerpo.put("fecha", fechaReglas);
            cuerpo.put("paquete", paquete);
            cuerpo.put("segundos", segundos);
            pedir("POST", base + "/api/dispositivo/uso", cuerpo.toString());
            usoSinReportar.put(paquete, 0);
        } catch (Exception error) {
            Log.w(TAG, "No se pudo reportar el uso: " + error.getMessage());
        }
    }

    private static String pedir(String metodo, String direccion, String cuerpo) throws Exception {
        HttpURLConnection conexion = (HttpURLConnection) new URL(direccion).openConnection();
        conexion.setRequestMethod(metodo);
        conexion.setConnectTimeout(4000);
        conexion.setReadTimeout(4000);
        // Si el servidor está en internet pide clave: se usa la misma cookie que guardó la página
        String cookie = android.webkit.CookieManager.getInstance().getCookie(direccion);
        if (cookie != null && !cookie.isEmpty()) conexion.setRequestProperty("Cookie", cookie);
        if (cuerpo != null) {
            conexion.setDoOutput(true);
            conexion.setRequestProperty("Content-Type", "application/json");
            try (OutputStream salida = conexion.getOutputStream()) {
                salida.write(cuerpo.getBytes(StandardCharsets.UTF_8));
            }
        }
        int codigo = conexion.getResponseCode();
        if (codigo >= 400) throw new Exception("HTTP " + codigo);
        try (InputStream entrada = conexion.getInputStream()) {
            ByteArrayOutputStream datos = new ByteArrayOutputStream();
            byte[] bufer = new byte[4096];
            int leidos;
            while ((leidos = entrada.read(bufer)) != -1) datos.write(bufer, 0, leidos);
            return datos.toString("UTF-8");
        } finally {
            conexion.disconnect();
        }
    }

    // ---------------------------------------------------------------- notificación

    private void mostrarNotificacion() {
        NotificationManager gestor = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && gestor.getNotificationChannel(CANAL) == null) {
            NotificationChannel canal = new NotificationChannel(CANAL, "Cuidado de apps", NotificationManager.IMPORTANCE_LOW);
            canal.setDescription("Aviso fijo mientras Aster cuida qué apps se pueden abrir");
            gestor.createNotificationChannel(canal);
        }
        PendingIntent abrir = PendingIntent.getActivity(this, 0,
                new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification notificacion = new Notification.Builder(this, CANAL)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("Aster está cuidando tus apps")
                .setContentText("Termina tus retos para desbloquearlas")
                .setContentIntent(abrir)
                .setOngoing(true)
                .build();
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIFICACION, notificacion, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(NOTIFICACION, notificacion);
        }
    }
}
