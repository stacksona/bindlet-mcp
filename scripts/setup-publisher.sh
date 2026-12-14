#!/usr/bin/env bash
# Run on a trusted machine authenticated to GitHub as stacksona.
set +x
set -euo pipefail
umask 077
repo=stacksona/bindlet-mcp
command -v gh >/dev/null || { echo "Install GitHub CLI first." >&2; exit 1; }
command -v openssl >/dev/null || { echo "Install OpenSSL 3 first." >&2; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Run gh auth login first." >&2; exit 1; }
[[ "$(gh api user --jq .login)" == stacksona ]] || { echo "Switch to the stacksona GitHub account." >&2; exit 1; }
existing="$(gh secret list --repo "$repo" --json name --jq '.[].name')"
if grep -Fxq MCP_PRIVATE_KEY <<< "$existing"; then
  echo "MCP_PRIVATE_KEY already exists. Refusing to overwrite it." >&2
  exit 1
fi
keydir="$HOME/.config/bindlet-mcp-registry"
mkdir -p "$keydir"
chmod 700 "$keydir"
key="$keydir/key.pem"
if [[ ! -e "$key" ]]; then
  (set -o noclobber; openssl genpkey -algorithm Ed25519 > "$key")
fi
chmod 600 "$key"
seed="$(openssl pkey -in "$key" -noout -text | sed -n '/priv:/,/pub:/p' | sed '1d;$d' | tr -d ' :\n')"
[[ "$seed" =~ ^[[:xdigit:]]{64}$ ]] || { echo "Invalid Ed25519 seed." >&2; exit 1; }
printf '%s' "$seed" | gh secret set MCP_PRIVATE_KEY --repo "$repo"
unset seed
public="$(openssl pkey -in "$key" -pubout -outform DER | tail -c 32 | base64 | tr -d '\r\n')"
printf '\nPublic DNS TXT record (safe to share):\nv=MCPv1; k=ed25519; p=%s\n' "$public"
printf '\nKeep the private backup at %s secure. Do not share it.\n' "$key"
