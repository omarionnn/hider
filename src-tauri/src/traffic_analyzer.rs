use std::sync::atomic::{AtomicU64, Ordering};
use serde::Serialize;

#[derive(Debug, Serialize, Clone)]
pub struct TrafficStats {
    pub real_bytes_sent: u64,
    pub fake_bytes_sent: u64,
    pub obfuscation_ratio: f64,
}

pub struct TrafficAnalyzer {
    real_bytes: AtomicU64,
    fake_bytes: AtomicU64,
}

impl TrafficAnalyzer {
    pub fn new() -> Self {
        Self {
            real_bytes: AtomicU64::new(0),
            fake_bytes: AtomicU64::new(0),
        }
    }

    pub fn add_real_bytes(&self, bytes: u64) {
        self.real_bytes.fetch_add(bytes, Ordering::Relaxed);
    }

    pub fn add_fake_bytes(&self, bytes: u64) {
        self.fake_bytes.fetch_add(bytes, Ordering::Relaxed);
    }

    pub fn get_stats(&self) -> TrafficStats {
        let real = self.real_bytes.load(Ordering::Relaxed);
        let fake = self.fake_bytes.load(Ordering::Relaxed);
        
        let ratio = if real > 0 {
            fake as f64 / real as f64
        } else {
            0.0
        };

        TrafficStats {
            real_bytes_sent: real,
            fake_bytes_sent: fake,
            obfuscation_ratio: ratio,
        }
    }
}
