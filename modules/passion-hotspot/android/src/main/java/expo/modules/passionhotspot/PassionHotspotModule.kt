package expo.modules.passionhotspot

import android.content.Context
import android.net.wifi.WifiManager
import android.os.Bundle
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Lit la configuration du point d'accès mobile (hotspot) du téléphone :
 * nom du réseau (SSID) et mot de passe — pour que l'utilisateur n'ait
 * JAMAIS à les saisir à la main.
 *
 * S'appuie sur WifiManager.getWifiApConfiguration() (API cachée, lisible
 * sur la plupart des téléphones, notamment Xiaomi/Redmi). Si la lecture
 * est bloquée, retourne available = false et l'appli bascule sur les
 * solutions de repli (SSID système, mémoire, saisie).
 */
class PassionHotspotModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("PassionHotspot")

    AsyncFunction("getHotspotConfig") {
      val result = Bundle()
      try {
        val wifiManager = context.applicationContext
          .getSystemService(Context.WIFI_SERVICE) as WifiManager
        val method = wifiManager.javaClass.getMethod("getWifiApConfiguration")
        val config = method.invoke(wifiManager)
        if (config == null) {
          result.putBoolean("available", false)
          result.putString("error", "no-config")
        } else {
          val ssid = (config.javaClass.getField("SSID").get(config) as? String)?.trim('"')
          val psk = (config.javaClass.getField("preSharedKey").get(config) as? String)?.trim('"')
          result.putBoolean("available", true)
          result.putString("ssid", ssid ?: "")
          result.putString("password", psk ?: "")
        }
      } catch (e: Throwable) {
        result.putBoolean("available", false)
        result.putString("error", e.javaClass.simpleName)
      }
      return@AsyncFunction result
    }
  }
}
