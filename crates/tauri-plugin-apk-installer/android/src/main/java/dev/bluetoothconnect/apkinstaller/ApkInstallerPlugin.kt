package dev.bluetoothconnect.apkinstaller

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import app.tauri.annotation.Command
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.Plugin
import java.io.File

@TauriPlugin
class ApkInstallerPlugin(private val activity: Activity) : Plugin(activity) {

    @Command
    fun install(invoke: Invoke) {
        val args = invoke.parseArgs(InstallArgs::class.java)
        if (!canInstallPackages()) {
            openInstallPermissionSettings()
            invoke.reject(ApkInstallerConstants.INSTALL_PERMISSION_REQUIRED)
            return
        }
        val authority = activity.packageName + ApkInstallerConstants.AUTHORITY_SUFFIX
        val uri = FileProvider.getUriForFile(activity, authority, File(args.path))
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(uri, ApkInstallerConstants.APK_MIME_TYPE)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        activity.startActivity(intent)
        invoke.resolve()
    }

    private fun canInstallPackages(): Boolean =
        Build.VERSION.SDK_INT < Build.VERSION_CODES.O || activity.packageManager.canRequestPackageInstalls()

    private fun openInstallPermissionSettings() {
        val uri = Uri.parse(ApkInstallerConstants.PACKAGE_URI_SCHEME + activity.packageName)
        activity.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, uri))
    }
}
