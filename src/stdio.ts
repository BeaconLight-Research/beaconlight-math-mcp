#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createBeaconLightMcpServer } from "./server.js";

async function main(): Promise<void> {
  const server = createBeaconLightMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal error starting beaconlight-math-mcp stdio server:", err);
  process.exit(1);
});
