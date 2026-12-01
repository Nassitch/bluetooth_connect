#![cfg(target_os = "android")]

mod constants;
mod models;

use std::path::Path;

use tauri::plugin::mobile::PluginInvokeError;
use tauri::plugin::{Builder, PluginHandle, TauriPlugin};
use tauri::{Manager, Runtime};

use crate::constants::{ANDROID_CLASS, ANDROID_PACKAGE, INSTALL_COMMAND, PLUGIN_NAME};
use crate::models::{InstallRequest, InstallResponse};

pub struct ApkInstaller<R: Runtime>(PluginHandle<R>);

impl<R: Runtime> ApkInstaller<R> {
    pub fn install(&self, path: &Path) -> Result<(), PluginInvokeError> {
        let request = InstallRequest {
            path: path.to_string_lossy().into_owned(),
        };
        self.0
            .run_mobile_plugin::<InstallResponse>(INSTALL_COMMAND, request)
            .map(|_| ())
    }
}

pub trait ApkInstallerExt<R: Runtime> {
    fn apk_installer(&self) -> &ApkInstaller<R>;
}

impl<R: Runtime, T: Manager<R>> ApkInstallerExt<R> for T {
    fn apk_installer(&self) -> &ApkInstaller<R> {
        self.state::<ApkInstaller<R>>().inner()
    }
}

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new(PLUGIN_NAME)
        .setup(|app, api| {
            let handle = api.register_android_plugin(ANDROID_PACKAGE, ANDROID_CLASS)?;
            app.manage(ApkInstaller(handle));
            Ok(())
        })
        .build()
}
