// Documentation only: never invoke tools/call or modify the hosted service.
import fs from "node:fs/promises";
const endpoint = "https://bindlet.com/mcp";
const descriptions = {
  mailing_id: "Bindlet mailing UUID returned for the mailing; not a recipient ID.",
  idempotency_key: "Private draft continuation key (16–128 characters; letters, digits, underscore, period, colon or hyphen). Generate once for a new draft and reuse the exact value on retries and subsequent calls. Do not display it to the user.",
  management_email: "Email address provided by the person managing the mailing, used for receipts and protected management access.",
  email: "Email address used for the paid mailing; must match the order.",
  format: "Physical mailing format: letter or postcard.",
  composition_mode: "uploaded_pdf for an eligible letter PDF, or native_template for a supported letter or postcard template.",
  template_id: "Native template identifier from list_templates or get_capabilities.",
  recipient: "One recipient postal address and optional template personalization. Use recipients for a batch.",
  recipients: "Complete array of recipient addresses, with optional personalization per recipient. Replaces the entire recipient batch when updating.",
  return_address: "Sender's return postal address.",
  name: "Name to print on the postal address.",
  line1: "Primary street address or PO Box.",
  line2: "Optional apartment, suite, unit or second address line.",
  address_line1: "Legacy alias for line1; prefer line1.",
  address_line2: "Legacy alias for line2; prefer line2.",
  city: "City in the postal address.",
  state: "U.S. state or territory abbreviation.",
  postal_code: "U.S. ZIP or ZIP+4 code, preserving leading zeros.",
  country: "Two-letter country code; use US for U.S. addresses.",
  variables: "Recipient-specific native-template merge overrides. Up to 20 named scalar values, using supported template fields.",
  template_fields: "Values keyed by the selected template's field IDs from list_templates or get_capabilities. Use the supported upload flow for image fields.",
  user_timezone: "User's IANA timezone, such as America/Chicago. Omit when unknown or supply the letter date explicitly; do not use the agent's timezone.",
  service: "first for a regular letter, certified for an eligible certified letter, or postcard. Check availability and obtain approval for paid upgrades.",
  tier: "standard or arrival_guaranteed (Priority Processing). Obtain user approval for a paid upgrade.",
  color: "Whether to use color rather than black-and-white printing, subject to eligibility and user approval for added cost.",
  double_sided: "Whether to print on both sides of a letter sheet; false requests single-sided printing when available.",
  mail_class: "Supported postal class from live capabilities or options; ordinarily usps_first_class.",
  cover_note: "Optional cover-note content for an eligible uploaded-PDF letter. Not available for native templates or postcards.",
  security_pattern_page: "Whether to include a privacy security-pattern page for an eligible uploaded-PDF letter. Obtain approval for added cost.",
  subtotal_cents: "Current mailing subtotal in integer cents; omit if unknown.",
  expected_revision: "Exact latest positive revision returned by Bindlet; do not guess or reuse a stale revision.",
  purpose: "letter_pdf for a letter PDF upload or template_image for a native template image field.",
  field: "Template image field ID from the selected template; omit for letter_pdf.",
  mime_type: "Actual file MIME type, e.g. application/pdf or an image MIME type supported by the live service.",
  changes: "Requested changes to the existing draft. Omitted fields remain unchanged. Review the resulting revision before authorization or payment.",
  pages: "Legacy optional list of up to six positive page numbers. The current browser review link shows the full draft; omit for normal use.",
  draft_sha256: "Exact 64-character SHA-256 draft digest returned by Bindlet for the reviewed revision; do not invent or reuse after edits.",
  certification_version: "Policy version displayed in the human authorization widget. App-only; the model must never manufacture certification.",
  payment_authorization: "Authorization returned by the supported Machine Payments flow for this mailing. Omit when unavailable; never fabricate or expose payment credentials.",
  promo_code: "Eligible promotion code returned by list_promo_codes or provided by the user; revalidated by Bindlet.",
  skip_promo: "True only when the user explicitly declined available promotions.",
  query: "Optional contact search text.",
  after: "Pagination cursor returned by the previous contact search.",
  limit: "Maximum number of results in this page, within the schema bounds.",
  filename: "Original PDF filename for the upload.",
  request_id: "Unique UUID identifying this organization preparation request; reuse for a retry of the same request.",
  title: "Human-readable title of the organization mailing preparation.",
  sender: "Organization mailing sender, including name and formatted postal address.",
  formatted: "Formatted postal address including the address lines, city, state and ZIP.",
  assignments: "Recipient/document assignments. Reuse the same uploaded document ID for multiple contacts when appropriate.",
  contact_id: "UUID of a saved contact in the authorized organization account.",
  document_id: "UUID of an uploaded PDF in the authorized organization account.",
  preparation_id: "UUID of the organization preparation returned by Bindlet.",
  offset: "Zero-based offset into the preparation's recipient assignments."
};
const overrides = {
  "list_templates.format": "Optional filter for letter or postcard templates; omit for all available formats.",
  "organization_document_upload.format": "Format of the organization PDF document: letter or postcard.",
  "organization_prepare_mailing.sender.name": "Sender name to appear on organization mail.",
  "organization_search_contacts.limit": "Contact page size (1–50); defaults to 25 when omitted.",
  "organization_get_preparation.limit": "Assignment page size (1–25); defaults to 10 when omitted.",
  "organization_get_preparation.offset": "Zero-based assignment offset (0–100); defaults to 0."
};

function addDescriptions(schema, tool, path = [], missing = []) {
  if (!schema || typeof schema !== "object" || Array.isArray(schema)) return;
  if (schema.properties) for (const [key, value] of Object.entries(schema.properties)) {
    const field = [...path, key];
    if (!value.description?.trim()) {
      const text = overrides[[tool, ...field].join(".")] ?? descriptions[key];
      if (text) value.description = text;
      else missing.push([tool, ...field].join("."));
    }
    addDescriptions(value, tool, field, missing);
  }
  for (const key of ["anyOf", "oneOf", "allOf", "prefixItems"]) {
    for (const part of schema[key] ?? []) addDescriptions(part, tool, path, missing);
  }
  if (schema.items) addDescriptions(schema.items, tool, path, missing);
  if (schema.additionalProperties && typeof schema.additionalProperties === "object")
    addDescriptions(schema.additionalProperties, tool, path, missing);
  for (const part of Object.values(schema.$defs ?? schema.definitions ?? {}))
    addDescriptions(part, tool, path, missing);
}

async function rpc(method, params = {}, id = 1, protocol = "2025-06-18") {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {"Content-Type":"application/json","Accept":"application/json, text/event-stream","MCP-Protocol-Version":protocol},
    body: JSON.stringify({jsonrpc:"2.0",id,method,params}),
    redirect:"error", signal:AbortSignal.timeout(25000)
  });
  if (!response.ok) throw new Error(method + " HTTP " + response.status);
  const body = await response.text();
  const payload = response.headers.get("content-type")?.includes("text/event-stream")
    ? body.split(/\r?\n/).filter(line=>line.startsWith("data:")).map(line=>JSON.parse(line.slice(5).trim())).find(message=>message.id===id)
    : JSON.parse(body);
  if (!payload || payload.error || !payload.result) throw new Error(method + " returned an invalid JSON-RPC result");
  return {result:payload.result,contract:response.headers.get("x-bindlet-mcp-contract")};
}
const init = await rpc("initialize",{protocolVersion:"2025-06-18",capabilities:{},clientInfo:{name:"bindlet-public-docs",version:"1.0.0"}});
const protocol = init.result.protocolVersion;
let cursor;
const tools=[];
const seen=new Set();
let contract;
do {
  const page=await rpc("tools/list",cursor?{cursor}:{},2,protocol);
  contract=page.contract;
  if (!Array.isArray(page.result.tools)) throw new Error("Missing tools array");
  for(const tool of page.result.tools){
    if(typeof tool.name!=="string" || !tool.inputSchema || seen.has(tool.name))throw new Error("Invalid or duplicate tool");
    seen.add(tool.name);
    // Keep public tool metadata only; never retain credentials or tool-call results.
    const {name,title,description,inputSchema,annotations,_meta}=tool;
    const visibility=_meta?.ui?.visibility;
    tools.push({name,...(title?{title}:{}),description,inputSchema,...(annotations?{annotations}:{}),...(visibility?{visibility}: {})});
  }
  cursor=page.result.nextCursor;
  if(tools.length>200)throw new Error("Unexpected tool count");
}while(cursor);
if(!seen.has("get_capabilities") || !seen.has("create_mailing"))throw new Error("Expected Bindlet tools are missing");
const missing=[];
for(const tool of tools)addDescriptions(tool.inputSchema,tool.name,[],missing);
if(missing.length)throw new Error("Add descriptions for: "+[...new Set(missing)].join(", "));
const snapshot={
  source:endpoint,
  method:"tools/list",
  serverVersion:init.result.serverInfo?.version,
  contractVersion:contract,
  note:"Documentation snapshot of the public live tool schemas with missing descriptions supplemented for readability. The actual endpoint remains authoritative; this file does not change its tools/list response.",
  tools
};
await fs.writeFile("tools.json",JSON.stringify(snapshot,null,2)+"\n");
console.log("Documented "+tools.length+" publicly listed tools; every named input property has a description.");
