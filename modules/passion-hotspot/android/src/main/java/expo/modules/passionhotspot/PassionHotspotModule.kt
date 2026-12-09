package expo.modules.passionhotspot

import android.content.Context
import android.net.wifi.WifiManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Lit la configuration du point d'accès mobile (hotspot) du téléphone :
 * le nom du réseau (SSID) et le mot de passe, pour que l'utilisateur
 * n'ait JAMAIS à les saisir à la main.
 *
 * Utilise WifiManager.getWifiApConfiguration() (API cachée mais
 * accessible sur la plupart des téléphones, notamment Xiaomi/Redmi).
 * Si la lecture est bloquée, retourne "available" = false et l'appli
 * bascule sur les solutions de repli.
 */
class PassionHotspotModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PassionHotspot")

    AsyncFunction("getHotspotConfig") {
      val context = appContext.reactContext ?: return@AsyncFunction mapOf(
        "available" to false,
        "error" to "no-context"
      )
      try {
        val wifiManager = context.applicationContext
          .getSystemService(Context.WIFI_SERVICE) as WifiManager
        val method = wifiManager.javaClass.getMethod("getWifiApConfiguration")
        val config = method.invoke(wifiManager) ?: return@AsyncFunction mapOf(
          "available" to false,
          "error" to "no-config"
        )
        val ssid = (config.javaClass.getField("SSID").get(config) as? String)?.trim('"')
        val psk = (config.javaClass.getField("preSharedKey").get(config) as? String)?.trim('"')
        mapOf(
          "available" to true,
          "ssid" to (ssid ?: ""),
          "password" to (psk ?: "")
        )
      } catch (e: Throwable) {
        mapOf(
          "available" to false,
          "error" to (e.javaClass.simpleName ?: "unknown")
        )
      }
    }
  }
}
