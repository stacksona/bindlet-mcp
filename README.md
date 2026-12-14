# Bindlet Mail MCP

Bindlet connects AI assistants to physical postal mail. Prepare letters, postcards and PDF mailings, review the contents and recipients, authorize the mailing, and approve payment before fulfillment.

**Remote MCP endpoint:** `https://bindlet.com/mcp` (Streamable HTTP)

**Registry namespace:** `com.bindlet/mail` ([official registry](https://registry.modelcontextprotocol.io/))

## Connect

Add the remote endpoint to a compatible MCP host using its remote server configuration. For example, clients accepting the following configuration shape can use:

```json
{
  "mcpServers": {
    "bindlet": {
      "type": "http",
      "url": "https://bindlet.com/mcp"
    }
  }
}
```

Configuration syntax differs by client. The host must support the relevant human authorization interface and payment handoff. See the [official integration guide](https://bindlet.com/send-with-ai/) for current details.

## What agents can do

- Discover current mailing capabilities and templates.
- Prepare physical letters, postcards and supported PDF mailings.
- Assemble recipients and mailing options, including eligible certified mail.
- Review exact mailing previews and prices.
- Request human authorization and hand off approved mailings for payment.
- Check mailing status using the applicable access controls.

A draft does not send mail or charge the customer. Human authorization and payment approval are required before fulfillment. Availability and pricing are determined by the live service.

## Resources

- [Bindlet website](https://bindlet.com/)
- [AI integration guide](https://bindlet.com/send-with-ai/)
- [Registry manifest](server.json)
- [Capabilities](docs/capabilities.md)
- [Tool and argument reference](docs/tools.md)
- [Machine-readable tool documentation](tools.json) (generated from the public endpoint; live schemas remain authoritative)
- [Security and authorization](docs/security.md)
- [Registry publishing](docs/publishing.md)
- Support: support@bindlet.com

This repository contains public integration documentation and registry metadata only. Bindlet is a hosted service; its proprietary implementation is not included. No local server installation or access to the private application repository is required.

mcp-name: com.bindlet/mail
