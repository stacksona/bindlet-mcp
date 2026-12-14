# Publish to the official MCP Registry

This is a metadata-only repository. Publishing does not deploy or modify the live service.

1. On a trusted machine with OpenSSL 3, create a dedicated Ed25519 key outside the repository with restricted permissions. Keep a secure backup.
2. Derive the DNS proof and add a TXT record at the apex of bindlet.com in Cloudflare, without changing existing records.
3. Store the 32-byte private seed as lowercase hex in the GitHub Actions secret MCP_PRIVATE_KEY. Never post the seed in chat, commit it or expose it in a log.
4. Run the manually triggered registry workflow on main, initially with publish disabled to validate server.json.
5. After DNS propagation, run it with publish enabled. Verify the listing independently at https://registry.modelcontextprotocol.io/ using the name com.bindlet/mail.
6. For updates, review metadata changes, increment the manifest version where appropriate, validate and publish deliberately.

Example key generation (run in a private directory, not this repository):

```sh
umask 077
openssl genpkey -algorithm Ed25519 -out key.pem
PUBLIC_KEY="$(openssl pkey -in key.pem -pubout -outform DER | tail -c 32 | base64)"
printf 'v=MCPv1; k=ed25519; p=%s\n' "$PUBLIC_KEY"
```

To load the secret without printing it (requires authenticated GitHub CLI with appropriate access):

```sh
openssl pkey -in key.pem -noout -text | sed -n '/priv:/,/pub:/p' | sed '1d;$d' | tr -d ' :\n' | gh secret set MCP_PRIVATE_KEY --repo stacksona/bindlet-mcp
```

The TXT record is public. The private key is not. It can authorize registry operations under the Bindlet domain namespace; restrict access accordingly.

Official reference: https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/authentication.mdx
