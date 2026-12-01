mod constants;
mod proximity;
mod tracker;

pub use constants::APPLE_COMPANY_ID;
pub use proximity::{AppleProximity, PodStatus};
pub use tracker::{AirPodsChange, AirPodsTracker};

use crate::util::lookup::lookup;

pub fn model_name(model_id: u16) -> Option<&'static str> {
    lookup(constants::APPLE_MODELS, model_id)
}
