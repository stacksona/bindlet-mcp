// Documentation only: never invoke tools/call or modify the hosted service.
import fs from "node:fs/promises";
const endpoint = "https://bindlet.com/mcp";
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
    const {name,title,description,inputSchema,outputSchema,annotations,_meta}=tool;
    if (!outputSchema || !Object.keys(outputSchema.properties ?? {}).length) throw new Error("Missing documented output schema for " + name);
    const visibility=_meta?.ui?.visibility;
    tools.push({name,...(title?{title}:{}),description,inputSchema,outputSchema,...(annotations?{annotations}:{}),...(visibility?{visibility}: {})});
  }
  cursor=page.result.nextCursor;
  if(tools.length>200)throw new Error("Unexpected tool count");
}while(cursor);
if(!seen.has("get_capabilities") || !seen.has("create_mailing"))throw new Error("Expected Bindlet tools are missing");
if (!contract || !init.result.serverInfo?.version) throw new Error("Missing live MCP version metadata");
const snapshot={
  source:endpoint,
  method:"tools/list",
  serverVersion:init.result.serverInfo?.version,
  contractVersion:contract,
  note:"Documentation snapshot of the live public input and output schemas, copied without modification. The hosted endpoint remains authoritative.",
  tools
};
await fs.writeFile("tools.json",JSON.stringify(snapshot,null,2)+"\n");
console.log("Documented "+tools.length+" publicly listed tools with live input and output schemas.");
