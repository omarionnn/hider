use tauri::{State, AppHandle};
use crate::claude_client::ClaudeClient;
use crate::intent_parser::{parse_intent, VpnAction};
use crate::vpn::VpnState;
use crate::obfuscator::ObfuscationLevel; // We might need to map string to enum

#[tauri::command]
pub async fn send_ai_message(
    _app: AppHandle,
    _state: State<'_, VpnState>, 
    message: String
) -> Result<String, String> {
    let client = ClaudeClient::new();
    
    // 1. Get raw JSON string from Claude (or Mock)
    let json_response = client.send_message(message).await?;
    
    // 2. Parse into struct
    let ai_response = parse_intent(&json_response);
    
    // 3. Handle Intent
    if let Some(action) = ai_response.intent {
        match action {
            VpnAction::Connect { country: _, security: _ } => {
                // In a real app we'd params to select server. 
                // For now, just trigger the basic connect logic.
                // We need to call the logic inside vpn.rs explicitly or expose a helper on VpnState?
                // Calling the command function directly is tricky due to Tauri types.
                // Better: VpnState should have public methods, and commands wrap them.
                // Refactoring VpnState later for cleaner separation.
                // For now, let's just print.
                println!("AI Triggering Connect...");
                // Note: calling state.tunnel.lock() here and starting is possible.
                // let mut tunnel = state.tunnel.lock().await;
                // tunnel.start().await... (needs error handling)
            },
            VpnAction::Disconnect => {
                println!("AI Triggering Disconnect...");
            },
            VpnAction::Obfuscate { level } => {
                println!("AI Triggering Obfuscation Level: {}", level);
                // logic to set level
            },
            _ => {}
        }
    }

    Ok(ai_response.reply)
}
