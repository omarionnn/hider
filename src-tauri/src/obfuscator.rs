use tauri::{AppHandle, Manager, Emitter};
use tokio::time::{sleep, Duration};
use rand::Rng;
use std::sync::Arc;
use tokio::sync::Mutex;
use crate::traffic_analyzer::TrafficAnalyzer;

#[derive(Clone, Copy, PartialEq, Debug)]
pub enum ObfuscationLevel {
    Low,    // Occasional bursts
    Medium, // Consistent noise
    High,   // Heavy cover traffic
    Max,    // Constant flooding
}

impl ObfuscationLevel {
    fn get_interval_range(&self) -> (u64, u64) {
        match self {
            Self::Low => (1000, 3000),
            Self::Medium => (500, 1500),
            Self::High => (100, 500),
            Self::Max => (10, 50),
        }
    }

    fn get_packet_size_range(&self) -> (usize, usize) {
        match self {
            Self::Low => (100, 500),
            Self::Medium => (500, 1200),
            Self::High => (1000, 1400),
            Self::Max => (1400, 1500), // Max MTU saturation
        }
    }
}

pub struct Obfuscator {
    active: bool,
    level: ObfuscationLevel,
    analyzer: Arc<TrafficAnalyzer>,
}

impl Obfuscator {
    pub fn new(analyzer: Arc<TrafficAnalyzer>) -> Self {
        Self {
            active: false,
            level: ObfuscationLevel::Medium,
            analyzer,
        }
    }

    pub fn set_level(&mut self, level: ObfuscationLevel) {
        self.level = level;
    }

    pub fn set_active(&mut self, active: bool) {
        self.active = active;
    }

    pub async fn start_loop(
        obfuscator_state: Arc<Mutex<Self>>, 
        app_handle: AppHandle
    ) {
        {
            let mut lock = obfuscator_state.lock().await;
            if lock.active { return; } // Already running
            lock.active = true;
        }

        let loop_state = obfuscator_state.clone();
        tokio::spawn(async move {
            loop {
                // Check if we should stop
                let (active, level, analyzer) = {
                    let lock = loop_state.lock().await;
                    (lock.active, lock.level, lock.analyzer.clone())
                };

                if !active {
                    break;
                }

                let (min_ms, max_ms) = level.get_interval_range();
                let (min_size, max_size) = level.get_packet_size_range();

                let (delay_ms, size) = {
                    let mut rng = rand::thread_rng();
                    (rng.gen_range(min_ms..=max_ms), rng.gen_range(min_size..=max_size))
                };

                sleep(Duration::from_millis(delay_ms)).await;

                // Simulate "Sending" packet
                analyzer.add_fake_bytes(size as u64);
            }
        });

        // Separate stats ticker
        let ticker_state = obfuscator_state.clone();
        tokio::spawn(async move {
            loop {
                sleep(Duration::from_millis(1000)).await;
                let (active, analyzer) = {
                    let lock = ticker_state.lock().await;
                    (lock.active, lock.analyzer.clone())
                };

                if !active { break; }

                let stats = analyzer.get_stats();
                let _ = app_handle.emit("obfuscation-stats", stats);
            }
        });
    }
}
