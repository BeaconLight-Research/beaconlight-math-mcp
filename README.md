# `beaconlight-math-mcp`

Read-only [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server indexing the open-access mathematical research corpus of **BeaconLight Research** (Drew Garman, `dru@drewgarman.dev`).

Runs natively over **both** local `stdio` (`npx -y @beaconlight-research/math-mcp`) and remote **Cloudflare Workers `Streamable HTTP`** (`/mcp`, `/health`, `/llms.txt`) from a single TypeScript codebase.

## Indexed Mathematical Corpus

- **8 arXiv-ready 2027 Preprints** (`main.pdf` + `main.tex`) across general relativity, extremal combinatorics, algebraic geometry, spectral graph theory, and discrete geometry ([`BeaconLight-Research/beaconlight-lean4-preprints-2027`](https://github.com/BeaconLight-Research/beaconlight-lean4-preprints-2027)).
- **15 Standalone Lean 4.33.1 Modules (`342` public proven declarations: `222` theorems + `120` helper lemmas)** verified with `0 sorry`, `0 admit`, `0 native_decide`, and standard Lean 4 kernel axioms only (`propext`, `Classical.choice`, `Quot.sound`), including **`TammesRound10Records.lean`** (`27` public theorems, `22` helper lemmas) and **`TammesRound11Records.lean`** (`31` public theorems, `3` helper lemmas) certifying **30 strict spherical-code world records** across $S^{24}$–$S^{31}$ ($d \in [25, 32]$, highlighted by the rational $t^* = 1/19$ 63-regular code on $S^{30}, N=80$ via Paley `GW(10,9;Z_4)`, `CW(15,12) = F_3 (x) CW(5,4)`, `BH(12,3)`, Paley-3 `CW(14,13)`, and $X \oplus O_r$ lifts) over Cohn's `spherical-codes.org`.
- **4 Palomar-Registry Lean 4.35.0 Repositories** matching `google-deepmind/formal-conjectures` signatures: [`palomar-erdos-1085`](https://github.com/BeaconLight-Research/palomar-erdos-1085) (mechanical + nanoda verified), [`palomar-erdos-503`](https://github.com/BeaconLight-Research/palomar-erdos-503), [`palomar-erdos-1008`](https://github.com/BeaconLight-Research/palomar-erdos-1008), and [`palomar-erdos-78`](https://github.com/BeaconLight-Research/palomar-erdos-78).
- **51 Solved Conjecture & Archive Bundles** (`18` unconditionally closed open conjectures/questions, `9` verified disproofs with explicit counterexamples, and `42` Zenodo-archived manuscripts across 12 public repositories including [`idirectships/solved-conjectures`](https://github.com/idirectships/solved-conjectures)).

Every entry explicitly separates **unconditional theorems** from **conditional hypotheses** and computational certificate layers.

## MCP Tools (Read-Only)

| Tool | Arguments | Purpose |
|---|---|---|
| `search_papers` | `query`, `msc_code?`, `status?` | Search 2027 preprints, solved conjectures, disproofs, and archive bundles by keyword, MSC2020 code, or resolution status. |
| `get_paper` | `slug` | Retrieve exact theorem statements, new bounds, prior benchmark comparisons, unconditional vs. conditional scope, Lean 4 modules, and PDF/TeX/GitHub URLs. |
| `search_lean_theorems` | `query`, `module?` | Search all `342` public Lean 4.33.1 theorems and lemmas across `15` modules with exact file path, line number, signature, and `0 sorry` / standard-axioms metadata. |
| `list_disproofs` | *(none)* | List all verified disproofs and falsified conjectures with exact counterexamples and verification receipts. |
| `get_bibtex` | `slug` | Generate clean BibTeX and Citation File Format (`CFF 1.2.0`) citations for any paper, bundle, or repository. |
| `get_verification_guide` | `slug?` | Return 30-second Lean 4.33.1 independent verification commands, axiom audit command, and peer-review contact (`dru@drewgarman.dev`). |

## Installation & Client Configuration

### Claude Code

```bash
claude mcp add beaconlight-math -- npx -y @beaconlight-research/math-mcp
```

### Codex CLI

```bash
codex mcp add beaconlight-math -- npx -y @beaconlight-research/math-mcp
```

### Antigravity / Cursor / Windsurf / Claude Desktop (`mcp_config.json` / `claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "beaconlight-math": {
      "command": "npx",
      "args": ["-y", "@beaconlight-research/math-mcp"]
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "beaconlight-math": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@beaconlight-research/math-mcp"]
    }
  }
}
```

### Remote Streamable HTTP (Claude Web / ChatGPT Connectors / Remote Agents)

Deploy to Cloudflare Workers (`npm run deploy:worker`) and connect any Streamable HTTP MCP client to:

```text
https://beaconlight-math-mcp.<your-subdomain>.workers.dev/mcp
```

Companion discovery endpoints:
- `GET /health` — JSON server status and corpus statistics
- `GET /llms.txt` — Plain-text corpus and tool summary for LLMs and crawlers

## Local Development & Verification

```bash
# Regenerate static index from sibling public repositories
npm run build:index

# Compile TypeScript
npm run build

# Run unit and integration tests (InMemory MCP + Worker Streamable HTTP)
npm test

# Run public-safety / OPSEC hygiene check
npm run check:opsec
```

## Peer Review & Contact

Independent verification reports, counterexamples, referee critiques, and arXiv endorsement inquiries are welcomed:

- **Author:** Drew Garman — BeaconLight Research (`dru@drewgarman.dev`)
- **MCP Server Repository:** [`BeaconLight-Research/beaconlight-math-mcp`](https://github.com/BeaconLight-Research/beaconlight-math-mcp)
- **Primary Archive:** [`BeaconLight-Research/beaconlight-lean4-preprints-2027`](https://github.com/BeaconLight-Research/beaconlight-lean4-preprints-2027)
- **Solved Conjectures Monorepo:** [`idirectships/solved-conjectures`](https://github.com/idirectships/solved-conjectures)

## License

MIT License (see [`LICENSE`](LICENSE)). Indexed manuscripts carry Creative Commons Attribution 4.0 International (CC-BY-4.0).
