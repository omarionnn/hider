# Hider

Hider is an AI-powered, adaptive VPN application for macOS.

## Overview
Hider combines the security of WireGuard with intelligent, context-aware routing. As you work, Hider aims to dynamically adjust VPN parameters—switching between low-latency modes for development and high-privacy obfuscation for sensitive browsing—without user intervention.

## Features
- **WireGuard Core:** Fast, modern, and secure VPN tunneling.
- **AI-Driven Configuration:** Intelligent management of keys and connection parameters.
- **Future: Adaptive Monitoring:** Planned system to detect active applications (e.g., Terminal vs. Tor) to automatically optimize connection strength.

## Tech Stack
- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Backend:** Rust (Tauri 2.0 framework)
- **VPN Protocol:** WireGuard (via `boringtun`)

## Getting Started

### Prerequisites
- Node.js & npm
- Rust & Cargo
- macOS (Target platform)

### Installation
Clone the repo and install dependencies:
```bash
npm install
```

### Development
Run the Tauri application in development mode:
```bash
sudo npm run tauri dev
```
*Note: `sudo` is often required for network interface manipulation.*
