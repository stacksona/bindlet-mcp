# Mailing capabilities

Connect to https://bindlet.com/mcp and discover the current tool schemas and capabilities. The live service is authoritative for eligibility, prices, limits, and available options.

| Task | Capability |
| --- | --- |
| Send a letter | Compose using a native template or supported PDF |
| Send a postcard | Prepare supported front and back content using templates |
| Send to multiple recipients | Prepare an eligible recipient batch in one mailing |
| Certified mail | Select when the live service indicates eligibility |
| Review a mailing | Obtain the exact preview, recipients, options and price |
| Authorize and pay | Obtain human certification and use the supported payment workflow |
| Track a mailing | Request permitted status or use the protected management link |

## Pricing

| Standard Personal mailing | First recipient | Each additional recipient |
| --- | ---: | ---: |
| Letter (up to five B&W content pages) | $4.49 | $3.49 |
| Postcard | $3.49 | $2.99 |

Standard postage and printing within the letter allowance are included. When available, Certified Mail adds $12.00 per recipient, security pattern adds $1.00 per recipient plus any physical-sheet production change, and Priority Processing adds $0.75 per recipient. Color and other options may change the quote. Organization volume prices and promotion eligibility are determined by the live service.

Use `get_capabilities` for current Personal retail rates in USD cents, and `get_mailing_options` for exact draft-specific price deltas, availability, and applicable choices. The server quote is authoritative. [Live pricing](https://bindlet.com/llms/pricing.md).

Example requests after connecting:

- Prepare a cancellation letter and ask me for any missing details.
- Mail this PDF to my specified recipient; show the preview and total first.
- Prepare a birthday postcard and let me review both sides.

Do not assume that every host supports interactive approval or every mailing format. See [Send with AI](https://bindlet.com/send-with-ai/).
