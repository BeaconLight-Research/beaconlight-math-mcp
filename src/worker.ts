import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { CORPUS } from "./corpusData.js";
import {
  createBeaconLightMcpServer,
  SERVER_NAME,
  SERVER_VERSION,
} from "./server.js";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Last-Event-ID",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function buildLlmsTxt(): string {
  const s = CORPUS.stats;
  return [
    `# BeaconLight Research — Mathematical Corpus MCP Server (${SERVER_NAME} v${SERVER_VERSION})`,
    ``,
    `> Read-only Model Context Protocol (MCP) server indexing Drew Garman's open-access BeaconLight Research mathematical corpus: ${s.preprints_2027_manuscripts} arXiv-ready 2027 preprints, ${s.lean4_modules_2027} Lean 4.33.1 modules (${s.lean4_theorems_2027} public declarations; 0 sorry, 0 native_decide, standard kernel axioms only, including 30 strict spherical-code world records across TammesRound10Records.lean and TammesRound11Records.lean), 4 Palomar-Registry Lean 4.35.0 repos (palomar-erdos-1085, palomar-erdos-503, palomar-erdos-1008, palomar-erdos-78), ${s.solved_conjectures_unconditionally_closed_problems} unconditionally closed open conjectures/questions, ${s.verified_disproofs} verified disproofs, and ${s.zenodo_archived_papers} Zenodo-archived papers across ${s.public_repositories} public repositories.`,
    ``,
    `## Endpoints`,
    `- Streamable HTTP MCP Endpoint: /mcp (POST JSON-RPC 2.0, stateless)`,
    `- Health Check: /health`,
    `- Discovery Index: /llms.txt`,
    ``,
    `## Read-Only MCP Tools (6)`,
    `1. search_papers(query, msc_code?, status?) — Search preprints, solved conjectures, disproofs, and archive bundles.`,
    `2. get_paper(slug) — Retrieve exact theorem statements, bounds, prior benchmark comparisons, scope, and PDF/TeX/GitHub URLs.`,
    `3. search_lean_theorems(query, module?) — Search all ${s.lean4_theorems_2027} Lean 4.33.1 theorems with file paths, line numbers, signatures, and axiom hygiene.`,
    `4. list_disproofs() — List all ${s.verified_disproofs} verified disproofs and explicit counterexamples.`,
    `5. get_bibtex(slug) — Generate BibTeX and CFF 1.2.0 citations for any paper, bundle, or repository.`,
    `6. get_verification_guide(slug?) — Return 30-second Lean 4.33.1 independent verification commands and peer-review contact (${CORPUS.contact}).`,
    ``,
    `## Local stdio Usage`,
    `npx -y @beaconlight-research/math-mcp`,
    ``,
    `## Primary Public Repositories`,
    ...CORPUS.repositories.map((r) => `- ${r.url} (${r.msc2020.join(", ")})`),
    ``,
    `## Visual Walkthrough Guides (${s.visual_walkthroughs})`,
    ...CORPUS.visual_walkthroughs.map(
      (w) => `- ${w.title}: ${w.url} (papers: ${w.related_papers.join(", ")})`
    ),
    ``,
    `## Verification Skills`,
    `- DRUstack Skills: ${CORPUS.skills_repo}`,
    ``,
    `## Contact`,
    `Author: ${CORPUS.author} (${CORPUS.organization}) <${CORPUS.contact}>`,
    ``,
  ].join("\n");
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname === "/health") {
      return withCors(
        Response.json({
          status: "ok",
          server: SERVER_NAME,
          version: SERVER_VERSION,
          transport: "streamable-http",
          read_only: true,
          stats: CORPUS.stats,
        })
      );
    }

    if (url.pathname === "/llms.txt" || url.pathname === "/") {
      return withCors(
        new Response(buildLlmsTxt(), {
          status: 200,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        })
      );
    }

    if (url.pathname === "/mcp") {
      const server = createBeaconLightMcpServer();
      const transport = new WebStandardStreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
      await server.connect(transport);
      const response = await transport.handleRequest(request);
      return withCors(response);
    }

    return withCors(
      Response.json(
        {
          error: "Not Found",
          endpoints: ["/mcp", "/health", "/llms.txt"],
        },
        { status: 404 }
      )
    );
  },
};
