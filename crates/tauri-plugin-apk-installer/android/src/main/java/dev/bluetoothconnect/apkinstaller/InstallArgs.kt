package dev.bluetoothconnect.apkinstaller

import app.tauri.annotation.InvokeArg

@InvokeArg
class InstallArgs {
    lateinit var path: String
}
