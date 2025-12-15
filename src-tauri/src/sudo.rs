use std::process::Command;

pub fn check_privileges() -> bool {
    let output = Command::new("id")
        .arg("-u")
        .output()
        .expect("Failed to execute id command");

    if let Ok(uid_str) = String::from_utf8(output.stdout) {
        if let Ok(uid) = uid_str.trim().parse::<u32>() {
            return uid == 0;
        }
    }
    false
}
