use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(tag = "action", content = "parameters")]
#[serde(rename_all = "snake_case")]
pub enum VpnAction {
    Connect { country: String, security: String },
    Disconnect,
    Obfuscate { level: String },
    Optimize { priority: String },
    Unknown,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AiResponse {
    pub reply: String,
    pub intent: Option<VpnAction>,
}

pub fn parse_intent(json_str: &str) -> AiResponse {
    // Attempt to parse strictly valid JSON from the AI
    // In a real world scenario with LLMs, we might need to extract the JSON blob from a larger string
    match serde_json::from_str::<AiResponse>(json_str) {
        Ok(response) => response,
        Err(_) => {
            // Fallback for plain text or malformed JSON
            AiResponse {
                reply: json_str.to_string(), // Treat the whole thing as a reply
                intent: None
            }
        }
    }
}
