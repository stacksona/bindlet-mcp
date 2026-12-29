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
- Check mailing status and provide short-lived private agent and protected customer Verified Mailing Record download links when purchased.

A draft does not send mail or charge the customer. Human authorization and payment approval are required before fulfillment. Availability and pricing are determined by the live service.

## Pricing

Standard Personal letters start at **$4.49** for the first recipient and **$3.49** for each additional recipient (up to five B&W content pages included). Postcards start at **$3.49** and **$2.99**, respectively. Standard postage is included. Certified Mail adds $11.99 per recipient where available. Color printing is $0.79 per physical sheet; additional B&W sheets beyond the included allowance are $0.49 per sheet. Priority Processing and Security Pattern Page are $0.99 per recipient; Private Letter and Cover Note are $0.79 per recipient. Security Pattern Page may change production-sheet charges.

Verified Mailing Records are optional, starting at $0.69 per recipient at checkout or $1.99 after mailing. Progressive volume rates apply. One purchase covers complete and individual recipient PDFs for up to two years.

Call `get_capabilities` for current retail rates, `get_mailing_options` for exact mailing-specific add-on prices, and use the returned quote before requesting approval or payment. These published examples are not a quote; see [live pricing for agents](https://bindlet.com/llms/pricing.md).

## Resources

- [LLM discovery](https://bindlet.com/llms.txt)
- [Live pricing for agents](https://bindlet.com/llms/pricing.md)
- [Bindlet website](https://bindlet.com/)
- [AI integration guide](https://bindlet.com/send-with-ai/)
- [Registry manifest](server.json)
- [Capabilities](docs/capabilities.md)
- [Tool and argument reference](docs/tools.md)
- [Machine-readable tool documentation](tools.json) (source-aligned schema snapshot; live schemas remain authoritative)
- [Security and authorization](docs/security.md)
- Support: support@bindlet.com

This repository contains public integration documentation and registry metadata only. Bindlet is a hosted service; its proprietary implementation is not included. No local server installation or access to the private application repository is required.

mcp-name: com.bindlet/mail
