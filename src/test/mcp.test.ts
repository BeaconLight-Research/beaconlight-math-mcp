import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createBeaconLightMcpServer } from "../server.js";
import worker from "../worker.js";

function parseToolJson(result: Awaited<ReturnType<Client["callTool"]>>): any {
  const content = result.content as Array<{ type: string; text?: string }>;
  assert.ok(Array.isArray(content) && content.length > 0, "Expected non-empty content");
  const textBlock = content[0];
  assert.equal(textBlock.type, "text");
  assert.ok(typeof textBlock.text === "string");
  return JSON.parse(textBlock.text);
}

describe("beaconlight-math-mcp (InMemory MCP Transport)", () => {
  let client: Client;
  let server: ReturnType<typeof createBeaconLightMcpServer>;

  before(async () => {
    server = createBeaconLightMcpServer();
    client = new Client({
      name: "beaconlight-test-client",
      version: "0.1.0",
    });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await Promise.all([
      server.connect(serverTransport),
      client.connect(clientTransport),
    ]);
  });

  after(async () => {
    await client.close();
    await server.close();
  });

  it("registers all 6 read-only MCP tools", async () => {
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();
    assert.deepEqual(names, [
      "get_bibtex",
      "get_paper",
      "get_verification_guide",
      "list_disproofs",
      "search_lean_theorems",
      "search_papers",
    ]);
    for (const tool of tools) {
      assert.equal(tool.annotations?.readOnlyHint, true, `${tool.name} must be readOnly`);
      assert.equal(tool.annotations?.destructiveHint, false);
    }
  });

  it("search_papers finds preprints and filters by MSC2020 and status", async () => {
    const res1 = await client.callTool({
      name: "search_papers",
      arguments: { query: "Erdős 128" },
    });
    const data1 = parseToolJson(res1);
    assert.ok(data1.count >= 1);
    assert.ok(data1.results.some((r: any) => r.slug === "2027-02-erdos-128"));
    assert.equal(data1.corpus_stats.preprints_2027_manuscripts, 8);
    assert.equal(data1.corpus_stats.lean4_modules_2027, 15);
    assert.equal(data1.corpus_stats.lean4_theorems_2027, 342);
    assert.equal(data1.corpus_stats.zenodo_archived_papers, 42);
    assert.equal(data1.corpus_stats.public_repositories, 12);
    assert.equal(data1.corpus_stats.visual_walkthroughs, 3);
    const erdos128 = data1.results.find((r: any) => r.slug === "2027-02-erdos-128");
    assert.equal(
      erdos128.walkthrough_url,
      "https://beaconlightresearch.org/blog/erdos-128-beating-the-triangle-record.html"
    );
    assert.ok(
      data1.visual_walkthroughs.some(
        (w: any) =>
          w.url ===
          "https://beaconlightresearch.org/blog/erdos-128-beating-the-triangle-record.html"
      )
    );

    const res2 = await client.callTool({
      name: "search_papers",
      arguments: { query: "", msc_code: "83C57" },
    });
    const data2 = parseToolJson(res2);
    assert.ok(data2.count >= 2);
    for (const item of data2.results) {
      assert.ok(item.msc2020.includes("83C57"));
    }

    const res3 = await client.callTool({
      name: "search_papers",
      arguments: { query: "", status: "disproved" },
    });
    const data3 = parseToolJson(res3);
    assert.ok(data3.count >= 3);
  });

  it("get_paper returns exact bounds, benchmarks, scope, and URLs", async () => {
    const res = await client.callTool({
      name: "get_paper",
      arguments: { slug: "2027-01-kerr-bstar" },
    });
    const data = parseToolJson(res);
    assert.equal(data.paper.slug, "2027-01-kerr-bstar");
    assert.ok(data.paper.exact_result.includes("1505725059"));
    assert.ok(data.paper.prior_benchmark.includes("Casals"));
    assert.ok(data.paper.pdf_url.includes("main.pdf"));
    assert.ok(data.paper.tex_url.includes("main.tex"));
    assert.equal(data.contact, "dru@drewgarman.dev");

    const missing = await client.callTool({
      name: "get_paper",
      arguments: { slug: "nonexistent-slug-xyz" },
    });
    assert.equal(missing.isError, true);

    const walkthroughExpectations: Array<[string, string]> = [
      [
        "2027-02-erdos-128",
        "https://beaconlightresearch.org/blog/erdos-128-beating-the-triangle-record.html",
      ],
      [
        "2027-04-tammes-spherical-codes",
        "https://beaconlightresearch.org/blog/higher-dimensional-crystals-and-marbles.html",
      ],
      [
        "2027-05-borsuk-distlap-polytopes",
        "https://beaconlightresearch.org/blog/higher-dimensional-crystals-and-marbles.html",
      ],
      [
        "2027-05-klein-e2046-lean4",
        "https://beaconlightresearch.org/blog/klein-1023-coordinates-and-twin-networks.html",
      ],
      [
        "2027-02-klein-e220",
        "https://beaconlightresearch.org/blog/klein-1023-coordinates-and-twin-networks.html",
      ],
      [
        "2027-03-cospectral-srg",
        "https://beaconlightresearch.org/blog/klein-1023-coordinates-and-twin-networks.html",
      ],
    ];
    for (const [slug, expectedUrl] of walkthroughExpectations) {
      const wRes = await client.callTool({
        name: "get_paper",
        arguments: { slug },
      });
      const wData = parseToolJson(wRes);
      assert.equal(wData.paper.walkthrough_url, expectedUrl);
      assert.equal(wData.visual_walkthrough?.url, expectedUrl);
    }
  });

  it("search_lean_theorems indexes all 342 public Lean 4.33.1 declarations across 15 modules with 0 sorry", async () => {
    const allRes = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "" },
    });
    const allData = parseToolJson(allRes);
    assert.equal(allData.total_indexed_theorems, 342);
    assert.equal(allData.count, 342);
    assert.equal(allData.hygiene.sorry_count, 0);
    assert.equal(allData.hygiene.native_decide_count, 0);
    assert.equal(allData.hygiene.custom_axioms, 0);
    assert.deepEqual(allData.hygiene.allowed_axioms, [
      "propext",
      "Classical.choice",
      "Quot.sound",
    ]);

    const modRes = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "", module: "Erdos128Witness" },
    });
    const modData = parseToolJson(modRes);
    assert.equal(modData.count, 6);
    assert.ok(
      modData.theorems.every((t: any) => t.file_path === "2027-02-erdos-128/Erdos128Witness.lean")
    );

    const gossetRes = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "", module: "BorsukGossetE7E8" },
    });
    const gossetData = parseToolJson(gossetRes);
    assert.equal(gossetData.count, 38);
    assert.equal(
      gossetData.theorems.filter((t: any) => t.kind === "theorem").length,
      29
    );
    assert.equal(
      gossetData.theorems.filter((t: any) => t.kind === "lemma").length,
      9
    );
    assert.ok(
      gossetData.theorems.every(
        (t: any) => t.file_path === "2027-05-borsuk-distlap-polytopes/BorsukGossetE7E8.lean"
      )
    );

    const erdos1085Res = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "", module: "Erdos1085Lenz" },
    });
    const erdos1085Data = parseToolJson(erdos1085Res);
    assert.equal(erdos1085Data.count, 8);
    assert.equal(
      erdos1085Data.theorems.filter((t: any) => t.kind === "theorem").length,
      7
    );
    assert.ok(
      erdos1085Data.theorems.some(
        (t: any) => t.name === "erdos_1085.variants.lower_d4_lenz"
      )
    );

    const erdos1085D2Res = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "", module: "Erdos1085LowerD2" },
    });
    const erdos1085D2Data = parseToolJson(erdos1085D2Res);
    assert.equal(erdos1085D2Data.count, 48);
    assert.equal(
      erdos1085D2Data.theorems.filter((t: any) => t.kind === "theorem").length,
      8
    );
    assert.equal(
      erdos1085D2Data.theorems.filter((t: any) => t.kind === "lemma").length,
      40
    );
    assert.ok(
      erdos1085D2Data.theorems.some(
        (t: any) => t.name === "erdos_1085.variants.lower_d2"
      )
    );

    const erdos503Res = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "", module: "Erdos503Isosceles" },
    });
    const erdos503Data = parseToolJson(erdos503Res);
    assert.equal(erdos503Data.count, 58);
    assert.equal(
      erdos503Data.theorems.filter((t: any) => t.kind === "theorem").length,
      15
    );
    assert.ok(
      erdos503Data.theorems.some((t: any) => t.name === "erdos_503.variants.R6_lower")
    );
    assert.ok(
      erdos503Data.theorems.some((t: any) => t.name === "erdos_503.variants.R8_lower")
    );

    const tammesR10Res = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "", module: "TammesRound10Records" },
    });
    const tammesR10Data = parseToolJson(tammesR10Res);
    assert.equal(tammesR10Data.count, 49);
    assert.equal(
      tammesR10Data.theorems.filter((t: any) => t.kind === "theorem").length,
      27
    );
    assert.equal(
      tammesR10Data.theorems.filter((t: any) => t.kind === "lemma").length,
      22
    );
    assert.ok(
      tammesR10Data.theorems.some((t: any) => t.name === "record_s24_codes")
    );
    assert.ok(
      tammesR10Data.theorems.some((t: any) => t.name === "record_s28_codes")
    );

    const tammesR11Res = await client.callTool({
      name: "search_lean_theorems",
      arguments: { query: "", module: "TammesRound11Records" },
    });
    const tammesR11Data = parseToolJson(tammesR11Res);
    assert.equal(tammesR11Data.count, 34);
    assert.equal(
      tammesR11Data.theorems.filter((t: any) => t.kind === "theorem").length,
      31
    );
    assert.equal(
      tammesR11Data.theorems.filter((t: any) => t.kind === "lemma").length,
      3
    );
    assert.ok(
      tammesR11Data.theorems.some((t: any) => t.name === "paleyGW10_s30_code")
    );
    assert.ok(
      tammesR11Data.theorems.some((t: any) => t.name === "all_21_round11_records")
    );
  });

  it("list_disproofs returns all verified disproofs with exact counterexamples", async () => {
    const res = await client.callTool({
      name: "list_disproofs",
      arguments: {},
    });
    const data = parseToolJson(res);
    assert.equal(data.count, 9);
    assert.ok(data.disproofs.some((d: any) => d.id === "lew-7-2-signless-brouwer"));
    assert.ok(data.disproofs.some((d: any) => d.id === "cazenave-20829"));
    assert.ok(data.disproofs.some((d: any) => d.id === "duhamel-cazenave-1053896"));
    for (const d of data.disproofs) {
      assert.ok(d.counterexample.length > 20);
      assert.ok(d.github_url.startsWith("https://github.com/"));
    }
  });

  it("get_bibtex generates valid BibTeX and CFF citations for papers and repos", async () => {
    const paperRes = await client.callTool({
      name: "get_bibtex",
      arguments: { slug: "2027-04-tammes-spherical-codes" },
    });
    const paperData = parseToolJson(paperRes);
    assert.ok(paperData.bibtex.includes("@misc{garman2027_2027_04_tammes_spherical_codes"));
    assert.ok(paperData.bibtex.includes("Garman, Drew"));
    assert.ok(paperData.cff.includes("cff-version: 1.2.0"));

    const repoRes = await client.callTool({
      name: "get_bibtex",
      arguments: { slug: "solved-conjectures" },
    });
    const repoData = parseToolJson(repoRes);
    assert.equal(repoData.doi, "10.5281/zenodo.24669201");
    assert.ok(repoData.bibtex.includes("10.5281/zenodo.24669201"));
  });

  it("get_verification_guide returns Lean 4.33.1 commands and contact email", async () => {
    const globalRes = await client.callTool({
      name: "get_verification_guide",
      arguments: {},
    });
    const globalData = parseToolJson(globalRes);
    assert.equal(globalData.toolchain, "Lean 4.33.1");
    assert.equal(globalData.contact.email, "dru@drewgarman.dev");
    assert.equal(
      globalData.verification_skills_repo,
      "https://github.com/Garman-Unified-Systems/drustack-skills"
    );
    assert.equal(
      globalData.repositories.drustack_skills,
      "https://github.com/Garman-Unified-Systems/drustack-skills"
    );
    assert.ok(
      globalData.commands.clone_verification_skills.includes(
        "https://github.com/Garman-Unified-Systems/drustack-skills.git"
      )
    );
    assert.equal(globalData.visual_walkthroughs.length, 3);
    assert.ok(globalData.commands.core_lean_zero_mathlib.length === 2);
    assert.ok(globalData.commands.mathlib_modules.length === 13);

    const targetedRes = await client.callTool({
      name: "get_verification_guide",
      arguments: { slug: "2027-02-klein-e220" },
    });
    const targetedData = parseToolJson(targetedRes);
    assert.equal(
      targetedData.verification_skills_repo,
      "https://github.com/Garman-Unified-Systems/drustack-skills"
    );
    assert.equal(
      targetedData.walkthrough_url,
      "https://beaconlightresearch.org/blog/klein-1023-coordinates-and-twin-networks.html"
    );
    assert.ok(
      targetedData.commands.some((c: string) =>
        c.includes("lean 2027-02-klein-e220/Challenge/Basic.lean")
      )
    );
  });
});

describe("beaconlight-math-mcp (Cloudflare Worker Streamable HTTP)", () => {
  it("serves /health and /llms.txt", async () => {
    const healthResp = await worker.fetch(new Request("https://example.com/health"));
    assert.equal(healthResp.status, 200);
    const healthJson = (await healthResp.json()) as any;
    assert.equal(healthJson.status, "ok");
    assert.equal(healthJson.stats.lean4_modules_2027, 15);
    assert.equal(healthJson.stats.lean4_theorems_2027, 342);
    assert.equal(healthJson.stats.public_repositories, 12);

    const llmsResp = await worker.fetch(new Request("https://example.com/llms.txt"));
    assert.equal(llmsResp.status, 200);
    const llmsText = await llmsResp.text();
    assert.ok(llmsText.includes("search_lean_theorems"));
    assert.ok(llmsText.includes("dru@drewgarman.dev"));
    assert.ok(llmsText.includes("TammesRound10Records.lean"));
    assert.ok(llmsText.includes("TammesRound11Records.lean"));
    assert.ok(llmsText.includes("https://github.com/BeaconLight-Research/palomar-erdos-1085"));
    assert.ok(llmsText.includes("https://github.com/BeaconLight-Research/palomar-erdos-503"));
    assert.ok(llmsText.includes("https://github.com/BeaconLight-Research/palomar-erdos-1008"));
    assert.ok(llmsText.includes("https://github.com/BeaconLight-Research/palomar-erdos-78"));
    assert.ok(
      llmsText.includes(
        "https://beaconlightresearch.org/blog/erdos-128-beating-the-triangle-record.html"
      )
    );
    assert.ok(
      llmsText.includes(
        "https://beaconlightresearch.org/blog/higher-dimensional-crystals-and-marbles.html"
      )
    );
    assert.ok(
      llmsText.includes(
        "https://beaconlightresearch.org/blog/klein-1023-coordinates-and-twin-networks.html"
      )
    );
    assert.ok(
      llmsText.includes(
        "https://github.com/Garman-Unified-Systems/drustack-skills"
      )
    );
  });

  it("handles stateless MCP JSON-RPC requests at /mcp", async () => {
    const rpcReq = new Request("https://example.com/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/list",
        params: {},
      }),
    });

    const resp = await worker.fetch(rpcReq);
    assert.equal(resp.status, 200);
    const payload = (await resp.json()) as any;
    assert.equal(payload.jsonrpc, "2.0");
    assert.equal(payload.id, 1);
    assert.equal(payload.result.tools.length, 6);
  });

  it("returns 404 on unknown routes", async () => {
    const resp = await worker.fetch(new Request("https://example.com/unknown"));
    assert.equal(resp.status, 404);
  });
});
