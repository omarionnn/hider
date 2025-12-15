use reqwest::Client;
use serde::{Deserialize, Serialize};
use crate::intent_parser::AiResponse;

const ANTHROPIC_API_URL: &str = "https://api.anthropic.com/v1/messages";
// Placeholder - in prod use env var
const API_KEY_ENV_VAR: &str = "ANTHROPIC_API_KEY"; 

#[derive(Serialize)]
struct Message {
    role: String,
    content: String,
}

#[derive(Serialize)]
struct ClaudRequest {
    model: String,
    max_tokens: u32,
    messages: Vec<Message>,
    system: String,
}

#[derive(Deserialize)]
struct ClaudeContent {
    text: String,
}

#[derive(Deserialize)]
struct ClaudeResponse {
    content: Vec<ClaudeContent>,
}

#[derive(Clone)]
pub struct ClaudeClient {
    client: Client,
    api_key: String,
}

impl ClaudeClient {
    pub fn new() -> Self {
        let api_key = std::env::var(API_KEY_ENV_VAR).unwrap_or_else(|_| "DEMO_KEY".to_string());
        Self {
            client: Client::new(),
            api_key,
        }
    }

    pub async fn send_message(&self, user_input: String) -> Result<String, String> {
        if self.api_key == "DEMO_KEY" {
             // Mock response for dev without key
             return Ok(r#"{
                "reply": "I'm in demo mode (no API key found). I would connect you to Germany now.",
                "intent": { "action": "connect", "parameters": { "country": "DE", "security": "high" } }
             }"#.to_string());
        }

        let system_prompt = r#"
        You are Hider AI, a VPN assistant.
        Output MUST be valid JSON matching this structure:
        {
            "reply": "Your friendly response here",
            "intent": {
                "action": "connect" | "disconnect" | "obfuscate",
                "parameters": { ... }
            }
        }
        
        Example Connect: { "action": "connect", "parameters": { "country": "DE", "security": "high" } }
        Example Obfuscate: { "action": "obfuscate", "parameters": { "level": "high" } }
        If no action is needed, omit "intent" or set it null.
        "#;

        let request = ClaudRequest {
            model: "claude-3-haiku-20240307".to_string(),
            max_tokens: 1024,
            system: system_prompt.to_string(),
            messages: vec![Message { role: "user".to_string(), content: user_input }],
        };

        let response = self.client.post(ANTHROPIC_API_URL)
            .header("x-api-key", &self.api_key)
            .header("anthropic-version", "2023-06-01")
            .header("content-type", "application/json")
            .json(&request)
            .send()
            .await
            .map_err(|e| e.to_string())?;

        let claude_res: ClaudeResponse = response.json().await.map_err(|e| e.to_string())?;
        
        // Extract text content from the first block
        if let Some(content_block) = claude_res.content.first() {
            Ok(content_block.text.clone())
        } else {
            Err("Empty response from Claude".to_string())
        }
    }
}
