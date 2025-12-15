pub mod vpn;
pub mod ai;
pub mod sudo;
pub mod wireguard;
pub mod obfuscator;
pub mod traffic_analyzer;
pub mod claude_client;
pub mod intent_parser;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .manage(vpn::VpnState::new())
    .plugin(tauri_plugin_log::Builder::default().build())
    .invoke_handler(tauri::generate_handler![
        vpn::connect_vpn,
        vpn::disconnect_vpn,
        vpn::enable_obfuscation,
        vpn::disable_obfuscation,
        ai::send_ai_message
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}

#[cfg(test)]
mod tests;
