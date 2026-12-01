use super::constants::{
    AUDIO_VIDEO_MAJOR_CLASS, AUDIO_VIDEO_MINOR_CLASSES, MAJOR_CLASSES, MAJOR_CLASS_MASK,
    MAJOR_CLASS_SHIFT, MINOR_CLASS_MASK, MINOR_CLASS_SHIFT, SERVICE_CLASS_BITS,
};
use crate::util::lookup::lookup;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct ClassOfDevice(u32);

impl ClassOfDevice {
    pub const fn from_raw(raw: u32) -> Self {
        Self(raw)
    }

    pub const fn raw(self) -> u32 {
        self.0
    }

    pub const fn major(self) -> u8 {
        ((self.0 >> MAJOR_CLASS_SHIFT) & MAJOR_CLASS_MASK) as u8
    }

    pub const fn minor(self) -> u8 {
        ((self.0 >> MINOR_CLASS_SHIFT) & MINOR_CLASS_MASK) as u8
    }

    pub fn major_label(self) -> Option<&'static str> {
        lookup(MAJOR_CLASSES, self.major())
    }

    pub fn minor_label(self) -> Option<&'static str> {
        (self.major() == AUDIO_VIDEO_MAJOR_CLASS)
            .then(|| lookup(AUDIO_VIDEO_MINOR_CLASSES, self.minor()))
            .flatten()
    }

    pub fn service_labels(self) -> Vec<&'static str> {
        SERVICE_CLASS_BITS
            .iter()
            .filter(|(bit, _)| self.0 & (1 << bit) != 0)
            .map(|(_, label)| *label)
            .collect()
    }
}
