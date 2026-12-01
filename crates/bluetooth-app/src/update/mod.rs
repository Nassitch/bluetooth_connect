#[cfg(target_os = "android")]
mod android;
#[cfg(target_os = "android")]
mod manifest;
mod constants;
#[cfg(desktop)]
mod desktop;

#[cfg(target_os = "android")]
pub use android::{check, install};
#[cfg(desktop)]
pub use desktop::{check, install};
