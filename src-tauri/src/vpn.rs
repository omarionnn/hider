use tauri::{State, AppHandle, Emitter};
use tokio::sync::Mutex;
use std::sync::Arc;
use crate::wireguard::WireGuardTunnel;
use crate::sudo;
use crate::obfuscator::{Obfuscator, ObfuscationLevel};
use crate::traffic_analyzer::TrafficAnalyzer;

pub struct VpnState {
    pub tunnel: Mutex<WireGuardTunnel>,
    pub obfuscator: Arc<Mutex<Obfuscator>>,
    pub analyzer: Arc<TrafficAnalyzer>,
}

impl VpnState {
    pub fn new() -> Self {
        let analyzer = Arc::new(TrafficAnalyzer::new());
        Self {
            tunnel: Mutex::new(WireGuardTunnel::new()),
            obfuscator: Arc::new(Mutex::new(Obfuscator::new(analyzer.clone()))),
            analyzer,
        }
    }
}

#[tauri::command]
pub async fn connect_vpn(
    state: State<'_, VpnState>, 
    private_key: String, 
    peer_public_key: String, 
    endpoint: String, 
    internal_ip: String
) -> Result<String, String> {
    if !sudo::check_privileges() {
        return Err("Root required. Please run with sudo.".to_string());
    }

    let mut tunnel = state.tunnel.lock().await;
    match tunnel.start(&private_key, &peer_public_key, &endpoint, &internal_ip).await {
        Ok(_) => {
            Ok("Connected".into())
        },
        Err(e) => Err(format!("Connection failed: {}", e))
    }
}

#[tauri::command]
pub async fn disconnect_vpn(state: State<'_, VpnState>) -> Result<String, String> {
    let mut tunnel = state.tunnel.lock().await;
    match tunnel.stop().await {
        Ok(_) => Ok("Disconnected".into()),
        Err(e) => Err(format!("Disconnect failed: {}", e))
    }
}

#[tauri::command]
pub async fn enable_obfuscation(app: AppHandle, state: State<'_, VpnState>) -> Result<String, String> {
    Obfuscator::start_loop(state.obfuscator.clone(), app).await;
    Ok("Obfuscation Enabled".into())
}

#[tauri::command]
pub async fn disable_obfuscation(state: State<'_, VpnState>) -> Result<String, String> {
    let mut obs = state.obfuscator.lock().await;
    obs.set_active(false);
    Ok("Obfuscation Disabled".into())
}
