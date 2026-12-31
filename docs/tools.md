# MCP tool reference

The hosted MCP server at https://bindlet.com/mcp is the source of truth. This reference describes the published tool contract; use live `tools/list` to discover current availability, exact validation constraints, and tool annotations. The [tools.json](../tools.json) snapshot documents input and output schemas, tool descriptions, annotations and app visibility. The snapshot is captured from live discovery.

## Guest mailing workflow

| Tool | Required arguments | Optional arguments |
| --- | --- | --- |
| get_capabilities | None | None |
| list_templates | None | format: filter letter or postcard templates |
| list_promo_codes | None | subtotal_cents: current subtotal in cents for promotion eligibility |
| create_mailing | idempotency_key: unique private draft key; management_email: order manager's email; format: letter or postcard; composition_mode: uploaded_pdf or native_template | template_id: selected template; recipient or recipients: address(es); return_address: sender; template_fields: selected template values; user_timezone: user's IANA timezone; service, tier, color, double_sided, mail_class, cover_note, security_pattern_page, verified_mailing_record (see below) |
| create_upload | mailing_id, idempotency_key, expected_revision; purpose: letter_pdf or template_image; mime_type: actual file MIME type | field: native template image field ID, omit for PDF |
| update_mailing | mailing_id, idempotency_key, expected_revision; changes: only requested changes (see below) | None |
| get_mailing_options | mailing_id, idempotency_key | None |
| get_mailing | mailing_id, idempotency_key | None |
| get_preview | mailing_id, idempotency_key | pages: legacy optional page numbers; normally omit because the review link covers the entire draft |
| request_mailing_certification | mailing_id, idempotency_key, expected_revision, draft_sha256 | None |
| certify_mailing (app-only) | mailing_id, idempotency_key, expected_revision, draft_sha256 | certification_version: policy version displayed by the human authorization widget; never call from the model |
| pay_mailing | mailing_id, idempotency_key, expected_revision, draft_sha256 | payment_authorization: authorization from the supported Machine Payments flow; never invent |
| create_checkout | mailing_id, idempotency_key, expected_revision, draft_sha256 | promo_code: eligible code; skip_promo: true only when explicitly declined |
| cancel_mailing | mailing_id, idempotency_key | None |
| track_mailing | mailing_id; email: email used for the paid order | None |
| get_order_support | mailing_id, idempotency_key | None |
| request_order_support | mailing_id, idempotency_key, category, message | item_id, case_id, quantity |

Pricing: `get_capabilities` returns current Personal base and enhancement amounts in USD cents. Standard letter rates are $4.49 first / $3.49 additional and postcard rates are $3.49 first / $2.99 additional. Use the [live pricing document](https://bindlet.com/llms/pricing.md), then `get_mailing_options` for the draft-specific delta and the current mailing quote for the final payment amount. Never treat a published baseline as authorization or availability.

Shared draft fields:

- **mailing_id:** Bindlet UUID for the mailing, not a recipient or document.
- **idempotency_key:** Private 16–128 character draft continuation key. Generate once, reuse on retry and later calls, never display it.
- **expected_revision:** Exact latest positive revision returned by Bindlet. Retrieve the current state on conflict.
- **draft_sha256:** Exact 64-character SHA-256 digest returned for the reviewed revision. Never invent it or reuse after edits.

Address fields:

- **name:** Name printed on the mailing.
- **line1:** Street address or PO Box.
- **line2:** Optional apartment, unit, suite or second line.
- **address_line1 / address_line2:** Accepted legacy aliases; prefer line1 / line2.
- **city, state, postal_code:** U.S. city, state abbreviation and ZIP or ZIP+4 (preserve leading zeroes).
- **country:** Optional two-letter country code; use US for U.S. mail.
- **variables:** Optional recipient-specific template overrides, up to 20 named scalar values. Use only supported template fields.

Draft creation and update options:

- **recipient:** One recipient address and optional personalization. Use recipients instead for a batch.
- **recipients:** Complete list of recipients and personalization; replaces the batch on update. One mailing per batch.
- **return_address:** Sender's postal address.
- **template_fields:** Map of field IDs to values from the selected template, using supported upload flow for images.
- **user_timezone:** User's IANA timezone; omit if unknown or provide the date explicitly.
- **service:** first, certified (when eligible), or postcard.
- **tier:** standard or arrival_guaranteed (Priority Processing).
- **color:** True for color printing when supported.
- **double_sided:** True for duplex printing; false for single-sided when supported.
- **mail_class:** Supported postal class returned by live capabilities/options, normally usps_first_class.
- **cover_note:** Optional cover-note content for eligible uploaded-PDF letters only.
- **security_pattern_page:** Optional privacy security-pattern page for eligible uploaded-PDF letters only.
- **verified_mailing_record:** Optional boolean; one paid entitlement covers the order and its individual recipient records. Obtain approval for the draft-specific price.
- **gift_items:** On `update_mailing` only, replace ready-to-send gift assignments using `product_id`, `variant_id`, zero-based `recipient_index`, and `quantity` (1–20); maximum 40 assignments. Use `[]` to clear. Discover products, prices, and delivery fees in `get_capabilities.gifts`. Custom products require the website. Obtain approval, review the updated revision and use hosted payment for gift-inclusive orders without promotions. Authorized status includes item-level shipment tracking when available.

For purchased records, `get_mailing` returns `verified_mailing_record.download_url` and recipient-specific `record_download_url` values. Share the protected customer links with the customer; the customer signs in to download. The original authorized agent may privately fetch `agent_download_url` or `agent_record_download_url` within ten minutes. Never publish those expiring scoped links. For unpurchased records, use the protected management link to purchase after the fact.

Call get_mailing_options after content and recipients are assembled, before the final review; obtain approval for paid options. Apply approved changes together, review the new revision, then request human certification and explicit payment. Larger batches may require browser review. For paid orders, use `get_order_support` to check item eligibility and existing cases. With user permission, submit billing, cancellation, refund, damage or other support requests using `request_order_support`; include an existing `case_id` to reply or appeal. Financial actions require review. Use the protected management link for customer self-service.

## File uploads and revision changes

Use `create_upload` with an editable draft and current revision. Upload raw bytes with the returned HTTP PUT URL and headers within 10 minutes. PDF letters accept application/pdf up to 10 MiB; native-template image uploads accept JPEG, PNG or WebP up to 5 MiB and require the selected template's declared image field. Requesting authorization may expire an unpaid checkout. A successful upload changes the revision and invalidates earlier previews. Neither action charges or sends mail. Refresh `get_mailing` after a conflict and request a new review link after changes.

## Organization tools (conditional)

These tools are discoverable only when the hosted service enables them. Private data operations require a scoped Organization connection. The documented MCP preview does not pay or fulfill mailings; do not infer website checkout capabilities from this preview.

| Tool | Required arguments | Optional arguments |
| --- | --- | --- |
| organization_get_capabilities | None | None |
| organization_search_contacts | None | query: contact search text; after: returned cursor; limit: page size 1–50 |
| organization_document_upload | format: letter or postcard; filename: PDF filename | None |
| organization_list_documents | None | None |
| organization_prepare_mailing | request_id: unique request UUID; title: preparation name; sender: name and formatted address; assignments: array of contact/document assignments | None |
| organization_list_preparations | None | None |
| organization_get_preparation | preparation_id: preparation UUID | offset: zero-based assignment offset; limit: page size 1–25 |

Each assignment contains **contact_id** (saved contact UUID), **document_id** (uploaded PDF UUID), and optional **color** and **double_sided** print options. The **sender** contains **name** and **formatted** postal address. Reuse a document UUID when multiple recipients receive the same document. Keep credentials and private data out of chat and use the scoped upload instructions; never put file bytes into tool arguments.

For exact requirements and availability, refer to the live endpoint. No proprietary implementation or customer data is included here.
