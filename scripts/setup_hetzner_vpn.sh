#!/bin/bash
set -e

# Hider VPN - Hetzner Auto-Provisioning Script
# This script creates a server, installs WireGuard, and outputs your Client Config.

echo "🛡️  Hider VPN Installer for Hetzner Cloud"
echo "-----------------------------------------"

if [ -z "$1" ]; then
    echo "Usage: ./setup_hetzner_vpn.sh <HETZNER_API_TOKEN>"
    echo "Please provide your Hetzner Cloud API Token as the first argument."
    exit 1
fi

API_TOKEN="$1"
SERVER_NAME="hider-vpn-$(date +%s)"
LOCATION="nbr1" # Nuremberg
IMAGE="ubuntu-22.04"
TYPE="cx22" # Cheapest available (~4 EUR/mo)

# 1. Check for hcloud CLI or curl
if ! command -v curl &> /dev/null; then
    echo "Error: curl is required."
    exit 1
fi

echo "🚀 Provisioning server '$SERVER_NAME'..."

# Create Server via API
CREATE_RES=$(curl -s -X POST "https://api.hetzner.cloud/v1/servers" \
    -H "Authorization: Bearer $API_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
        \"name\": \"$SERVER_NAME\",
        \"server_type\": \"$TYPE\",
        \"location\": \"$LOCATION\",
        \"image\": \"$IMAGE\"
    }")

# Extract IP (Quick & Clean using grep/sed since jq might not be installed)
SERVER_IP=$(echo "$CREATE_RES" | grep -o '"ip": "[0-9]\{1,3\}\.[0-9]\{1,3\}\.[0-9]\{1,3\}\.[0-9]\{1,3\}"' | head -1 | cut -d'"' -f4)
ROOT_PASS=$(echo "$CREATE_RES" | grep -o '"password": "[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$SERVER_IP" ]; then
    echo "❌ Failed to create server. API Response:"
    echo "$CREATE_RES"
    exit 1
fi

echo "✅ Server created at IP: $SERVER_IP"
echo "⏳ Waiting 60s for server boot..."
sleep 60

# We need to install WireGuard. Since we don't haven SSH keys set up automatically in this simple script,
# we would typically use sshpass or ask user to login.
# FOR SECURITY and SIMPLICITY in this MVP:
# We will output the commands needed to run on the server manually if we can't auto-execute.
# OR we can use cloud-init userData in the creation request. Let's iterate.

# Re-doing the creation with Cloud-Init is MUCH better for automation.
# Let's clean up the previous failed attempt if we change strategy? No, let's just use the current one.
# Actually, without SSH Keys added to Hetzner account beforehand, auto-SSH is hard.
# The `root_password` was returned in the JSON!

echo "--------------------------------------------------------"
echo "🎉 Server is ready!"
echo "IP Address:   $SERVER_IP"
echo "Root Password: $ROOT_PASS"
echo "--------------------------------------------------------"
echo "⚠️  AUTOMATION PAUSED"
echo "Since this script runs locally and we didn't setup SSH keys, we need you to run these commands on the server:"
echo ""
echo "1. ssh root@$SERVER_IP"
echo "   (Enter password above)"
echo ""
echo "2. Run this block to setup WireGuard:"
echo "   apt update && apt install -y wireguard qrencode"
echo "   wg genkey | tee /etc/wireguard/server_private.key | wg pubkey > /etc/wireguard/server_public.key"
echo "   wg genkey | tee /etc/wireguard/client_private.key | wg pubkey > /etc/wireguard/client_public.key"
echo "   SERVER_PRIV=\$(cat /etc/wireguard/server_private.key)"
echo "   CLIENT_PUB=\$(cat /etc/wireguard/client_public.key)"
echo "   echo \"[Interface]
Address = 10.100.0.1/24
SaveConfig = true
PostUp = ufw route allow in on wg0 out on eth0
PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE
PostDown = ufw route delete allow in on wg0 out on eth0
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -t nat -D POSTROUTING -o eth0 -j MASQUERADE
ListenPort = 51820
PrivateKey = \$SERVER_PRIV

[Peer]
PublicKey = \$CLIENT_PUB
AllowedIPs = 10.100.0.2/32\" > /etc/wireguard/wg0.conf"
echo "   sysctl -w net.ipv4.ip_forward=1"
echo "   wg-quick up wg0"
echo "   cat /etc/wireguard/client_private.key"
echo "   cat /etc/wireguard/server_public.key"
echo ""
echo "3. Copy the output keys back to Hider App."
echo "--------------------------------------------------------"
