# Mailing capabilities

Connect to https://bindlet.com/mcp and discover the current tool schemas and capabilities. The live service is authoritative for eligibility, prices, limits, and available options.

| Task | Capability |
| --- | --- |
| Send a letter | Compose using a native template or supported PDF |
| Send a postcard | Prepare supported front and back content using templates |
| Send to multiple recipients | Prepare an eligible recipient batch in one mailing |
| Certified mail | Select when the live service indicates eligibility |
| Add ready-to-send gifts | Discover the live catalog and assign gifts to mailing recipients; customize printed products on the website |
| Review a mailing | Obtain the exact preview, recipients, options and price |
| Authorize and pay | Obtain human certification and use the supported payment workflow |
| Track a mailing | Request permitted mailing and gift shipment status or use the protected management link |
| Order support | Check item eligibility and submit authorized support requests |
| Verified Mailing Record | Download the full order and individual recipient PDFs after purchase; two-year availability |

## Pricing

| Standard Personal mailing | First recipient | Each additional recipient |
| --- | ---: | ---: |
| Letter (up to five B&W content pages) | $4.49 | $3.49 |
| Postcard | $3.49 | $2.99 |

Standard postage and printing within the letter allowance are included. When available, Certified Mail adds $11.99 per recipient, security pattern adds $0.99 per recipient plus any physical-sheet production change, and Priority Processing adds $0.99 per recipient. Color and other options may change the quote. Gift variants and delivery fees are returned by the live catalog. Organization volume prices and promotion eligibility are determined by the live service.

Use `get_capabilities` for current Personal retail rates in USD cents, and `get_mailing_options` for exact draft-specific price deltas, availability, and applicable choices. The server quote is authoritative. [Live pricing](https://bindlet.com/llms/pricing.md).

## Verified Mailing Record

| Recipient band | At checkout | After checkout |
| --- | ---: | ---: |
| 1–10 | $0.69 | $1.99 |
| 11–50 | $0.49 | $0.99 |
| 51–100 | $0.29 | $0.69 |
| 101–250 | $0.19 | $0.49 |
| 251+ | $0.09 | $0.29 |

Rates apply progressively to the recipients in each band. A single order entitlement covers all downloads, including recipient-specific records. Use the live quote before approval. This record is an auditable Bindlet record, not USPS independent proof of delivery.

Example requests after connecting:

- Prepare a cancellation letter and ask me for any missing details.
- Mail this PDF to my specified recipient; show the preview and total first.
- Prepare a birthday postcard and let me review both sides.

Do not assume that every host supports interactive approval or every mailing format. See [Send with AI](https://bindlet.com/send-with-ai/).
