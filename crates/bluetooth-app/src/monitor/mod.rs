mod constants;

use std::sync::mpsc::{self, Receiver, RecvTimeoutError, Sender};
use std::thread;
use std::time::Instant;

use bluetooth_core::apple::{AirPodsChange, AirPodsTracker, AppleProximity, PodStatus};
use bluetooth_core::model::Advertisement;
use bluetooth_core::util::date::DateUtil;
use tauri::{AppHandle, Emitter, Manager, Runtime};
use tauri_plugin_notification::NotificationExt;

use self::constants::{
    AIRPODS_EVENT, CASE_LABEL, CASE_OPENED_SUFFIX, CHARGING_SUFFIX, EXPIRY_CHECK_SECONDS,
    FALLBACK_MODEL_NAME, LEFT_LABEL, PARTS_SEPARATOR, PERCENT_SUFFIX, RIGHT_LABEL, UNKNOWN_LEVEL,
    WATCH_RETRY_SECONDS,
};
use crate::dto::AppleProximityDto;
use crate::state::AppState;

pub fn start<R: Runtime>(app: AppHandle<R>) {
    let (sender, receiver) = mpsc::channel();
    thread::spawn(move || listen(sender));
    thread::spawn(move || track(app, receiver));
}

fn listen(sender: Sender<Advertisement>) {
    let retry = DateUtil::seconds(WATCH_RETRY_SECONDS);
    loop {
        let _ = bluetooth_core::watch(sender.clone());
        thread::sleep(retry);
    }
}

fn track<R: Runtime>(app: AppHandle<R>, receiver: Receiver<Advertisement>) {
    let mut tracker = AirPodsTracker::default();
    let tick = DateUtil::seconds(EXPIRY_CHECK_SECONDS);
    loop {
        match receiver.recv_timeout(tick) {
            Ok(advertisement) => observe(&app, &mut tracker, &advertisement),
            Err(RecvTimeoutError::Timeout) => {}
            Err(RecvTimeoutError::Disconnected) => return,
        }
        if tracker.expire(Instant::now()) {
            publish(&app, None);
        }
    }
}

fn observe<R: Runtime>(app: &AppHandle<R>, tracker: &mut AirPodsTracker, advertisement: &Advertisement) {
    let Some(candidate) = AppleProximity::from_advertisement(advertisement) else {
        return;
    };
    let Some(change) = tracker.observe(candidate, Instant::now()) else {
        return;
    };
    publish(app, tracker.current());
    if change == AirPodsChange::CaseOpened
        && let Some(proximity) = tracker.current()
    {
        notify(app, proximity);
    }
}

fn publish<R: Runtime>(app: &AppHandle<R>, proximity: Option<&AppleProximity>) {
    let _ = app.state::<AppState>().set_airpods(proximity.cloned());
    let _ = app.emit(AIRPODS_EVENT, proximity.map(AppleProximityDto::from));
}

fn notify<R: Runtime>(app: &AppHandle<R>, proximity: &AppleProximity) {
    let title = format!(
        "{}{CASE_OPENED_SUFFIX}",
        proximity.model_name().unwrap_or(FALLBACK_MODEL_NAME)
    );
    let body = [
        (LEFT_LABEL, proximity.left),
        (RIGHT_LABEL, proximity.right),
        (CASE_LABEL, proximity.case),
    ]
    .into_iter()
    .map(|(label, status)| format!("{label} {}", describe(status)))
    .collect::<Vec<String>>()
    .join(PARTS_SEPARATOR);
    let _ = app.notification().builder().title(title).body(body).show();
}

fn describe(status: PodStatus) -> String {
    let level = status
        .battery_percent
        .map_or_else(|| UNKNOWN_LEVEL.to_owned(), |percent| format!("{percent}{PERCENT_SUFFIX}"));
    if status.charging {
        format!("{level}{CHARGING_SUFFIX}")
    } else {
        level
    }
}
