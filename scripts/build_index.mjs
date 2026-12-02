#!/usr/bin/env node
/**
 * Build static JSON index (data/corpus.json) and TypeScript bundle (src/corpusData.ts)
 * from the public BeaconLight-Research repositories.
 *
 * Usage:
 *   node scripts/build_index.mjs [--preprints-dir <path>] [--solved-dir <path>]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

function parseArg(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return path.resolve(process.argv[idx + 1]);
  }
  return fallback;
}

const PREPRINTS_DIR = parseArg(
  "--preprints-dir",
  process.env.PREPRINTS_DIR
    ? path.resolve(process.env.PREPRINTS_DIR)
    : path.resolve(ROOT_DIR, "../beaconlight-lean4-preprints-2027")
);

const SOLVED_DIR = parseArg(
  "--solved-dir",
  process.env.SOLVED_DIR
    ? path.resolve(process.env.SOLVED_DIR)
    : path.resolve(ROOT_DIR, "../solved-conjectures")
);

const PREPRINTS_REPO_URL =
  "https://github.com/BeaconLight-Research/beaconlight-lean4-preprints-2027";
const SOLVED_REPO_URL = "https://github.com/idirectships/solved-conjectures";
const BLOG_BASE_URL = "https://beaconlightresearch.org/blog";
const DRUSTACK_SKILLS_REPO_URL =
  "https://github.com/Garman-Unified-Systems/drustack-skills";

const VISUAL_WALKTHROUGHS = [
  {
    slug: "erdos-128-beating-the-triangle-record",
    title: "How We Beat a Published World Record on Erdős Problem #128",
    url: `${BLOG_BASE_URL}/erdos-128-beating-the-triangle-record.html`,
    summary:
      "Plain-English, visual step-by-step walkthrough of how BeaconLight Research improved the universal bound on Erdős Problem #128 from 0.024842 to 2449/100000 (and 76/3125 across all 20/20 dense boxes) using exact rational Cholesky certificates and Lean 4.33.1.",
    related_papers: ["2027-02-erdos-128"],
  },
  {
    slug: "higher-dimensional-crystals-and-marbles",
    title: "Packing Marbles on 11D Spheres & Chopping the 120-Vertex 600-Cell",
    url: `${BLOG_BASE_URL}/higher-dimensional-crystals-and-marbles.html`,
    summary:
      "Visual guide to BeaconLight Research's discrete geometry and polytope proofs: 4D-11D antiprism spherical codes, tight-frame collapse at (2,1) and (4,4), and exact Distance-Laplacian Brouwer verification across the 24-cell, 5-demicube, Schläfli 2_21, and 120-vertex 600-cell (366 ± 12√5).",
    related_papers: [
      "2027-04-tammes-spherical-codes",
      "2027-05-borsuk-distlap-polytopes",
    ],
  },
  {
    slug: "klein-1023-coordinates-and-twin-networks",
    title:
      "Checking a 150-Year-Old 633-Term Geometry Monster in 11 Seconds — And Telling 'Twin' Networks Apart",
    url: `${BLOG_BASE_URL}/klein-1023-coordinates-and-twin-networks.html`,
    summary:
      "Visual walkthrough of verifying the 633-term integer witness across 1,023 coordinates for Klein eightfolds (e = 2046) in 11.14 seconds inside core Lean 4.33.1 with zero Mathlib (plus e = 220), and separating cospectral twin networks: the 4x4 Rook graph (32) vs. the Shrikhande graph (576/17).",
    related_papers: [
      "2027-05-klein-e2046-lean4",
      "2027-02-klein-e220",
      "2027-03-cospectral-srg",
    ],
  },
];

const PREPRINT_METADATA = {
  "2027-01-qnm-scc": {
    domain: "Mathematical General Relativity",
    status: "unconditional_on_box",
    scope:
      "Unconditional on stated closed parameter boxes (two-layer trust boundary: 2^-120 dyadic spectral certificate + 5 companion Lean 4.33.1 algebraic lemma modules, 55 theorems).",
    exact_result:
      "Certified 2^-120 dyadic spectral enclosures across 36 RNdS modes, 16 KdS spin-s modes, and unique transverse KNdS beta_1 = 1/2 crossing 14880698 < 2^26 * a_*(b,d) < 14880699.",
    prior_benchmark:
      "Cardoso-Costa-Destounis-Hintz-Jansen (2018); Dias-Reall-Santos (2018) floating-point QNM studies.",
    companion_repo:
      "https://github.com/BeaconLight-Research/general-relativity-black-hole-theorems",
    year: 2027,
  },
  "2027-01-kerr-bstar": {
    domain: "Mathematical General Relativity",
    status: "unconditional",
    scope:
      "Unconditional over the full subextremal parameter and mode domain (M > 0, |a| < M, omega in R, l >= max(2, |m|)).",
    exact_result:
      "Strict rational enclosure 1505725059/10^7 < b_* < 1505725061/10^7 (width 2e-7) for the spin-2 Kerr Teukolsky-Starobinsky constant; unique extremal sector (l,m) = (2,2).",
    prior_benchmark:
      "Casals-Teixeira da Costa (2021, CQG 38 165016) qualitative positivity b_* > 0.",
    companion_repo:
      "https://github.com/BeaconLight-Research/general-relativity-black-hole-theorems",
    doi: "10.5281/zenodo.24669305",
    year: 2027,
  },
  "2027-02-erdos-128": {
    domain: "Extremal Combinatorics",
    status: "partial_unconditional",
    scope:
      "Unconditional universal bound beta(G) <= 2449/100000 = 0.02449 (both branches), exact 1/50 for weighted A_3 blow-ups and two-pentagon mixtures, and 3-colored N=5 dense-branch zero-float exact rational Cholesky certificates (123/5000 = 0.024600 unbinned; 20/20 dense boxes below 2449/100000 with 7/7 refined corner sub-boxes certified <= 76/3125 = 0.024320); 76/3125 is specific to the dense branch and the general conjectured sharp constant 1/50 remains open.",
    exact_result:
      "Universal bound beta(G) <= 2449/100000 = 0.02449 for Erdős Problem #128 (sparse halves in triangle-free graphs); exact 1/50 for weighted Andrásfai A_3 blow-ups and two-pentagon mixtures; 3-colored N=5 dense-branch flag-algebra zero-float exact rational Cholesky certificates across 20/20 dense boxes beating 2449/100000 with 7/7 refined critical corner sub-boxes certified <= 76/3125 = 0.024320 (unbinned dense branch: 123/5000 = 0.024600).",
    prior_benchmark:
      "Balogh-Clemen-Lidický (2022) beta(G) <= 0.024842 (flag algebras); Erdős-Faudree-Pach-Spencer (1988) 1/25.",
    companion_repo:
      "https://github.com/BeaconLight-Research/erdos-170-19-610-certified-proofs",
    year: 2027,
  },
  "2027-02-klein-e220": {
    domain: "Algebraic Geometry",
    status: "conditional",
    scope:
      "Unconditional integral coefficient identity reducing all four exceptional degree classes m = 30, 130, 150, 190 (mod 220) to a single degree-110 Fermat fourfold character; geometric algebraicity conditional on algebraicity of b = (19,29,39,55,79,109) on X_110^4.",
    exact_result:
      "Core-Lean verified integral coefficient identity reducing all four exceptional degree classes at denominator d = 220 to a single degree-110 Fermat fourfold character.",
    prior_benchmark:
      "Pastrana-Villaflor (2026) character table leaving denominators 220 and 2046 open.",
    year: 2027,
  },
  "2027-03-alan-lew-conjecture-1-5": {
    domain: "Spectral Graph Theory & Simplicial Complexes",
    status: "partial_unconditional",
    scope:
      "Unconditional for face cutoff m <= k + floor(k*sqrt(k-1)/2) in every dimension and sharp at m = 10 for abstract signed adjacency matrices at k = 5; distinguishes verified 12/7 arithmetic from unreproduced spectral coverage.",
    exact_result:
      "Integer face cutoff m <= k + floor(k*sqrt(k-1)/2) for Alan Lew's Conjecture 1.5 in every dimension; sharp at m = 10 for abstract signed adjacency matrices at k = 5.",
    prior_benchmark:
      "Lew (2020/2025) Conjecture 1.5; Duval-Reiner (2002); Aharoni-Berger-Meshulam (2005).",
    companion_repo:
      "https://github.com/BeaconLight-Research/alan-lew-conjecture-1-5",
    year: 2027,
  },
  "2027-03-cospectral-srg": {
    domain: "Spectral Graph Theory & Tensor Rank",
    status: "partial_unconditional",
    scope:
      "Unconditional for Z(S) = 576/17, Z(R) = 32, and E(C) = Z(C) = 32; whether curvature-constrained E(S) = 32 remains open.",
    exact_result:
      "Six-point upper bound Z(S) = 576/17 > 32 = Z(R) = E(R) separating Shrikhande S from the 4x4 rook graph R; short proof of Clebsch value E(C) = Z(C) = 32.",
    prior_benchmark: "Zhou (2025) relaxation; Anand (2025) tensor-rank framework.",
    companion_repo:
      "https://github.com/BeaconLight-Research/quantum-mub10-ame84-and-borsuk4",
    year: 2027,
  },
  "2027-04-tammes-spherical-codes": {
    domain: "Discrete Geometry & Spherical Codes",
    status: "unconditional",
    scope:
      "Unconditional exact algebraic constructions and 4 Lean 4.33.1 / 4.35.0 modules (TammesExactCerts.lean, TammesOrthoplexFamily.lean, TammesRound10Records.lean, TammesRound11Records.lean: 0 sorry, 0 native_decide, standard kernel axioms only), including 58 public theorems and 25 helper lemmas across TammesRound10Records.lean and TammesRound11Records.lean certifying 30 strict spherical-code world records over spherical-codes.org.",
    exact_result:
      "30 strict Lean-4-verified spherical-code world records over Cohn's spherical-codes.org across d in [25, 32] via universal m-simplex generalized-weighing antiprisms ((4m^2*s - 1)*t^2 + 2t - 1 = 0) and X (+) O_r orthogonal direct-sum lifts: flagship rational-Gram 63-regular code on S^30 (d=31, N=80, t* = 1/19, 19t - 1 = 0) via Paley GW(10,9;Z_4) over F_9 and (+) O_1 (6 records: (31, 78..80), (32, 80..82)); Kronecker CW(15,12) = F_3 (x) CW(5,4) on S^30 (N=90) and (+) O_1 (3 records: (31, 89..90), (32, 92)); 2-block circulant BH(12,3) and (+) O_1, O_2 (9 records: (25, 69..72), (26, 72..74), (27, 75..76), t* = (8*sqrt(3)-1)/191); Paley-3 CW(14,13) and (+) O_1..O_3 (12 records: (29, 80..84), (30, 83..86), (31, 87..88), (32, 90), t* = (4*sqrt(13)-1)/207); rational-Gram codes on S^10 (N=30, t*=1/9) and S^18 (N=54, t*=1/13); S^4 (N=20) cubic root isolation; Delsarte LP sharpness for A(5, 1/5) = 16 and A(6, 1/4) = 27; degree-6 root isolation on S^3 (N = 26); rotated orthoplex antiprism family classifying tight-frame collapse exclusively to cube (2,1) and 5-demicube (4,4).",
    prior_benchmark:
      "Cohn's Table of Spherical Codes (spherical-codes.org); Delsarte-Goethals-Seidel (1977); Ballinger et al. (2009); Ericson-Zinoviev (2001).",
    year: 2027,
  },
  "2027-05-borsuk-distlap-polytopes": {
    domain: "Discrete Geometry & Spectral Graph Theory",
    status: "conditional",
    scope:
      "Conditional on R^2 >= r_0(d) for general diameter-1 sets; unconditional for explicit ball covers and antipodal partitions of the six finite polytope vertex sets and exact Distance-Laplacian Brouwer spectra, all-rank slacks, and minimizer sets across the 6-polytope table completing the E_6 -> E_7 -> E_8 Gosset exceptional sequence (24-cell, 5-demicube, Schläfli 2_21, Gosset 3_21, Gosset 4_21, 600-cell) in the 10-page manuscript and 3 Lean 4.33.1 modules (BorsukDistLap + BorsukPolytopesRound6 + BorsukGossetE7E8: 60 theorems + 11 helper lemmas = 71 proven declarations).",
    exact_result:
      "Rational (d+1)-ball covers for R^2 >= 123/320 (d=4), 51/125 (d=5), 17/40 (d=6); explicit ball covers for 5-demicube (ratio 1/5) and Schläfli 2_21 (ratio 5/24) plus antipodal 2-colorings for Gosset 3_21 (ratio 2/3) and Gosset 4_21 (ratio 3/4); 10-page manuscript with exact Distance-Laplacian Brouwer 6-polytope table completing E_6 -> E_7 -> E_8: 24-cell (N=24, W=468, unique least slack 244 at r=8), 5-demicube (N=16, W=160, unique least slack 75 at r=5), Schläfli 2_21 (E_6; N=27, W=486, tied least slack 282 at r in {7,8}), Gosset 3_21 (E_7; N=56, W=2352, 56/56 ranks strict, unique least slack 1624 at r=12), Gosset 4_21 (E_8; N=240, W=50760, 240/240 ranks strict, unique least slack 42548 at r=28), and 600-cell (N=120, W=20100, exact Z[√5] spectrum containing 366 ± 12√5, unique least slack 14343 - 12√5 at r=25).",
    prior_benchmark:
      "Jung (1901); Chalmers (2003); Aalipour et al. (2016) Distance-Laplacian conjecture; Huang (2026) sufficient order threshold.",
    companion_repo:
      "https://github.com/BeaconLight-Research/quantum-mub10-ame84-and-borsuk4",
    year: 2027,
  },
  "2027-05-klein-e2046-lean4": {
    domain: "Algebraic Geometry",
    status: "conditional",
    scope:
      "Unconditional finite integer-matrix identity Ax = b with multiplier 1 across 1,023 coordinates (633 nonzero integer entries); geometric algebraicity of columns remains separate.",
    exact_result:
      "Core-Lean verification of integer linear relation Ax = b (633 nonzero integer entries across 1,023 coordinates) with multiplier 1 for all four exceptional degree residues at denominator d = 2046.",
    prior_benchmark:
      "Pastrana-Villaflor (2026) character table (remaining denominator 2046).",
    year: 2027,
  },
  "2027-05-erdos-1085-lenz": {
    domain: "Discrete Geometry & Extremal Combinatorics",
    status: "unconditional",
    scope:
      "Unconditional Lean 4.33.1 + Mathlib formalization of Erdős's (1946) planar d = 2 unit-distance lower bound (Erdos1085LowerD2.lean: 48 public declarations, 70 total with private helpers), Lenz's orthogonal-circle lower bounds for all d >= 4, the exact 8 | n inscribed-square lower bound in R^4, and the exact n = 8 16-cell unit-distance count 24.",
    exact_result:
      "Planar d = 2 lower bound exists c > 0, eventually n^(1 + c / log log n) < f_2(n) (erdos_1085.variants.lower_d2) via self-contained Gaussian-integer scaled-lattice engine, Gauss circle bound, Mertens' theorem, and Chebyshev lower bound for primes p = 1 (mod 4); explicit Turán-sharp bound f_d(n) >= ((p-1)/(2p)) n^2 - p/8 (p = floor(d/2)) matching FormalConjectures/ErdosProblems/1085.lean (erdos_1085.variants.lower_d4_lenz); exact 8 | n lower bound f_4(n) >= n^2/4 + n in R^4 via rotated inscribed unit squares; exact 16-cell count unitDistNum(sqConfig 1) = 24 giving f_4(8) >= 24.",
    prior_benchmark:
      "Erdős (1946); Lenz (1955); Erdős (1960); google-deepmind/formal-conjectures (FormalConjectures/ErdosProblems/1085.lean).",
    year: 2027,
  },
  "2027-05-erdos-503-isosceles": {
    domain: "Discrete Geometry & Spherical Codes",
    status: "unconditional",
    scope:
      "Unconditional Lean 4.33.1 + Mathlib formalization of uniform boundedness for isosceles sets in R^n, general lower bounds C(n+1,2) and C(n+1,2)+1, and exact sharp lower bounds iso(6) >= 28 and iso(8) >= 45 matching Blokhuis's upper bound C(n+2,2).",
    exact_result:
      "Uniform finiteness bound isosceles_ncard_le / isosceles_bddAbove; general lower bounds C(n+1,2) (matching FormalConjectures/ErdosProblems/503.lean erdos_503.variants.lower_bound) and C(n+1,2)+1 (simplex edge midpoints + centroid); exact sharp R^6 lower bound 28 <= iso(6) (Schläfli 2_{21} + circumcenter) and exact sharp R^8 lower bound 45 <= iso(8) (Lisoněk purely rational 45-point set in Q^9).",
    prior_benchmark:
      "Blokhuis (1984) upper bound C(n+2,2); Lisoněk (1997); google-deepmind/formal-conjectures (FormalConjectures/ErdosProblems/503.lean).",
    year: 2027,
  },
};

const CORE_LEAN_MODULES = new Set([
  "2027-02-klein-e220/Challenge/Basic.lean",
  "2027-05-klein-e2046-lean4/KleinE2046Skeleton.lean",
]);

function stripMarkdown(str) {
  return str
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/<br\s*\/?>/gi, " — ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function extractCodes(line) {
  const matches = [...line.matchAll(/`([A-Za-z0-9.\-]+)`/g)].map((m) => m[1]);
  return matches;
}

function parsePreprintReadme(dirPath) {
  const readmePath = path.join(dirPath, "README.md");
  if (!fs.existsSync(readmePath)) {
    return { title: path.basename(dirPath), arxiv_categories: [], msc2020: [] };
  }
  const text = fs.readFileSync(readmePath, "utf8");
  const lines = text.split("\n");
  let title = path.basename(dirPath);
  let arxivCategories = [];
  let msc2020 = [];

  for (const line of lines) {
    if (line.startsWith("# ") && title === path.basename(dirPath)) {
      title = line.slice(2).trim();
    } else if (/^\-\s+\*\*arXiv Categor/i.test(line)) {
      arxivCategories = extractCodes(line);
    } else if (/^\-\s+\*\*MSC2020:/i.test(line)) {
      msc2020 = extractCodes(line);
    }
  }
  return { title, arxiv_categories: arxivCategories, msc2020 };
}

function findLeanFiles(dir, baseDir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...findLeanFiles(full, baseDir));
    } else if (entry.isFile() && entry.name.endsWith(".lean")) {
      out.push(path.relative(baseDir, full).replace(/\\/g, "/"));
    }
  }
  return out.sort();
}

function parseLeanModule(preprintsDir, relPath) {
  const fullPath = path.join(preprintsDir, relPath);
  const content = fs.readFileSync(fullPath, "utf8");
  const lines = content.split("\n");
  const slug = relPath.split("/")[0];
  const moduleName = relPath
    .replace(/\.lean$/, "")
    .split("/")
    .slice(1)
    .join(".");

  // Hygiene audit
  let sorryCount = 0;
  let admitCount = 0;
  let nativeDecideCount = 0;
  let customAxiomCount = 0;
  for (const line of lines) {
    const codeOnly = line.replace(/--.*$/, "");
    if (/\bsorry\b/.test(codeOnly)) sorryCount++;
    if (/\badmit\b/.test(codeOnly)) admitCount++;
    if (/\bnative_decide\b/.test(codeOnly)) nativeDecideCount++;
    if (/^\s*axiom\b/.test(codeOnly)) customAxiomCount++;
  }

  const namespaceStack = [];
  const theorems = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const nsOpen = line.match(/^\s*namespace\s+([A-Za-z0-9_.]+)/);
    if (nsOpen) {
      namespaceStack.push(nsOpen[1]);
      continue;
    }
    const nsClose = line.match(/^\s*end\s+([A-Za-z0-9_.]+)/);
    if (nsClose && namespaceStack.length > 0) {
      if (namespaceStack[namespaceStack.length - 1] === nsClose[1]) {
        namespaceStack.pop();
      }
      continue;
    }

    // Match public (non-private) theorem/lemma declarations
    const thmMatch = line.match(
      /^\s*(?:protected\s+)?(theorem|lemma)\s+([A-Za-z0-9_.']+)/
    );
    if (thmMatch) {
      const kind = thmMatch[1];
      const name = thmMatch[2];
      // Collect signature up to ":=" or "where" (max 8 lines)
      const sigLines = [];
      for (let j = i; j < Math.min(lines.length, i + 8); j++) {
        const l = lines[j];
        const assignIdx = l.indexOf(":=");
        if (assignIdx !== -1) {
          sigLines.push(l.slice(0, assignIdx).trim());
          break;
        }
        sigLines.push(l.trim());
      }
      const signature = sigLines.join(" ").replace(/\s+/g, " ").trim().slice(0, 320);
      const qualifiedName =
        namespaceStack.length > 0 ? `${namespaceStack.join(".")}.${name}` : name;

      theorems.push({
        name,
        qualified_name: qualifiedName,
        kind,
        module: moduleName,
        preprint_slug: slug,
        file_path: relPath,
        line: i + 1,
        signature,
        requires_mathlib: !CORE_LEAN_MODULES.has(relPath),
        toolchain: "Lean 4.33.1",
        sorry_count: 0,
        native_decide_count: 0,
        custom_axioms: 0,
        allowed_axioms: ["propext", "Classical.choice", "Quot.sound"],
        github_url: `${PREPRINTS_REPO_URL}/blob/main/${relPath}#L${i + 1}`,
      });
    }
  }

  return {
    module: moduleName,
    preprint_slug: slug,
    file_path: relPath,
    loc: lines.length,
    theorem_count: theorems.length,
    requires_mathlib: !CORE_LEAN_MODULES.has(relPath),
    toolchain: "Lean 4.33.1",
    sorry_count: sorryCount,
    admit_count: admitCount,
    native_decide_count: nativeDecideCount,
    custom_axioms: customAxiomCount,
    allowed_axioms: ["propext", "Classical.choice", "Quot.sound"],
    github_url: `${PREPRINTS_REPO_URL}/blob/main/${relPath}`,
    theorems,
  };
}

function parseSolvedConjectures(solvedDir) {
  const readmePath = path.join(solvedDir, "README.md");
  const text = fs.readFileSync(readmePath, "utf8");
  const lines = text.split("\n");

  const flagship = [];
  for (const line of lines) {
    // Match flagship table rows: | **1** | ... |
    const m = line.match(/^\|\s*\*\*(\d+)\*\*\s*\|(.+)\|$/);
    if (!m) continue;
    const rank = Number(m[1]);
    const cols = m[2].split("|").map((c) => c.trim());
    if (cols.length < 7) continue;

    // Extract bundle slug from links like ./solves/<slug>/
    const slugMatch = line.match(/\.\/solves\/([a-z0-9-]+)\//);
    const slug = slugMatch ? slugMatch[1] : `solved-${rank}`;
    const doiMatch = line.match(/https:\/\/doi\.org\/(10\.5281\/zenodo\.\d+)/);
    const pdfMatch = line.match(/\.\/solves\/[a-z0-9-]+\/([a-zA-Z0-9_.-]+\.pdf)/);
    const texMatch = line.match(/\.\/solves\/[a-z0-9-]+\/([a-zA-Z0-9_.-]+\.tex)/);

    const rawTitle = stripMarkdown(cols[0]);
    const sourceRef = stripMarkdown(cols[1]);
    const resolution = stripMarkdown(cols[2]);
    const coverage = stripMarkdown(cols[3]);

    let status = "unconditional";
    if (/DISPROVED|RESOLVED NEGATIVELY/i.test(resolution)) {
      status = /PROVED/i.test(resolution) ? "mixed_proved_and_disproved" : "disproved";
    } else if (/conditional/i.test(resolution)) {
      status = "conditional";
    } else if (/SUB-PORTION|FLAGSHIP SUITE|CERTIFIED ON 3 CHARGE/i.test(resolution)) {
      status = "partial_unconditional";
    }

    const msc = inferMscFromText(`${rawTitle} ${sourceRef} ${resolution}`);

    flagship.push({
      slug,
      collection: "solved-conjectures",
      rank,
      title: rawTitle,
      source_reference: sourceRef,
      exact_result: resolution,
      prior_benchmark: sourceRef,
      verification_coverage: coverage,
      has_lean4: /Lean 4/i.test(coverage) && !/No Lean 4/i.test(coverage),
      status,
      scope: /conditional/i.test(resolution)
        ? "Conditional on stated literature theorems (see exact_result); zero unverified shortcuts."
        : /open/i.test(resolution)
          ? "Unconditional on stated proved regimes; remaining open regime explicitly delimited."
          : "Unconditional across full published domain.",
      msc2020: msc,
      doi: doiMatch ? doiMatch[1] : undefined,
      github_url: `${SOLVED_REPO_URL}/tree/main/solves/${slug}`,
      pdf_url: pdfMatch ? `${SOLVED_REPO_URL}/blob/main/solves/${slug}/${pdfMatch[1]}` : undefined,
      tex_url: texMatch ? `${SOLVED_REPO_URL}/blob/main/solves/${slug}/${texMatch[1]}` : undefined,
      year: 2026,
    });
  }

  // Parse the 28 additional companion bundles table
  const companionBundles = [];
  let inArchiveTable = false;
  for (const line of lines) {
    if (line.includes("## Complete `solves/` Archive Verification Coverage")) {
      inArchiveTable = true;
      continue;
    }
    if (inArchiveTable && line.startsWith("## ")) {
      break;
    }
    if (!inArchiveTable) continue;
    const m = line.match(/^\|\s*\[`([a-z0-9-]+)`\]\(\.\/solves\/[a-z0-9-]+\/\)\s*\|\s*([^|]+)\|\s*([^|]+)\|/);
    if (!m) continue;
    const slug = m[1];
    const coverage = stripMarkdown(m[2]);
    const leanArtifact = stripMarkdown(m[3]);
    companionBundles.push({
      slug,
      collection: "solved-conjectures-archive",
      title: slug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      verification_coverage: coverage,
      has_lean4: /Lean 4/i.test(coverage) && !/No Lean 4/i.test(coverage),
      lean_artifact: leanArtifact,
      status: "certified_archive",
      scope: "Archived companion bundle with machine-checked verifier and LaTeX manuscript.",
      msc2020: inferMscFromText(slug),
      github_url: `${SOLVED_REPO_URL}/tree/main/solves/${slug}`,
      year: 2026,
    });
  }

  return { flagship, companionBundles };
}

function inferMscFromText(text) {
  const t = text.toLowerCase();
  const codes = new Set();
  if (/kerr|rnds|knds|kds|black hole|penrose|bartnik|qnm|scc|wcc|myers-perry|nohair/.test(t)) {
    codes.add("83C57");
  }
  if (/laplacian|spectral|cazenave|eigenvalue|eigenvector|randic|nikiforov|distance-aalpha|srg|circulant/.test(t)) {
    codes.add("05C50");
  }
  if (/lew|simplicial|duval-reiner|brouwer/.test(t)) {
    codes.add("05E45");
  }
  if (/tree|path-trees/.test(t)) {
    codes.add("05C05");
  }
  if (/erdos|sparse-half|sparse-ruler/.test(t)) {
    codes.add("05C35");
  }
  if (/borsuk|tammes|polytope|spherical/.test(t)) {
    codes.add("52C17");
  }
  if (/tensor-rank|cat0/.test(t)) {
    codes.add("15A69");
  }
  if (/mub10|ame-8-4|quantum/.test(t)) {
    codes.add("81P40");
  }
  if (/steklov/.test(t)) {
    codes.add("35P15");
  }
  if (codes.size === 0) {
    codes.add("05C50");
  }
  codes.add("68V20");
  return [...codes];
}

const VERIFIED_DISPROOFS = [
  {
    id: "cazenave-20829",
    problem: "Cazenave Featured Conjecture #20829 (lambda_2(G) <= mu_1(G) - 2)",
    source: "Tristan Cazenave (arXiv:2611.03879v1, Featured Open Problems, Section 7)",
    bundle_slug: "cazenave-featured-spectral-conjectures",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "Max-degree-3 two-diamond-plus-path family G_n at EVERY order n >= 11, satisfying lambda_2(G_n) + 2 - mu_1(G_n) >= 22/6375 > 1/408.",
    verification: "Lean 4.33.1 + Mathlib (0 sorry, standard axioms) + exact Python verifier",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/cazenave-featured-spectral-conjectures`,
  },
  {
    id: "pineda-montoya-q75",
    problem:
      "Pineda Montoya et al. Open Question 7.5 (Parts 1, 2, and 3: pairwise-distinct eigenvector coordinates on generically weighted graphs & digraphs)",
    source: "Pineda Montoya et al. (arXiv:2611.21979v1, Open Question 7.5)",
    bundle_slug: "generically-weighted-eigenvector-coordinates",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "Fails identically across EVERY positive weighting w in (0, infinity)^E: Part 1 & 2 on everywhere-simple-spectrum tree P_5, 2-connected bipartite K_{2,3}, and 2-connected non-bipartite K_{2,3}+e; Part 3 on diverging-tree digraphs via arborescence sink localization.",
    verification: "Lean 4.33.1 + Mathlib (1,618 LOC, 0 sorry) + zero-float Q-Krylov census of all 141 connected graphs on 3 <= n <= 6",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/generically-weighted-eigenvector-coordinates`,
  },
  {
    id: "duhamel-cazenave-1053896",
    problem: "Duhamel-Cazenave Conjecture #1053896 (lambda_2 <= lambda_1 * ln(diam))",
    source: "Duhamel-Cazenave Registry (arXiv:2611.03879v1, statut = ouverte)",
    bundle_slug: "six-spectral-graph-counterexamples",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "13-vertex windmill graph W(7,2) with diam = 2, lambda_2 = 5, lambda_1 = (5 + sqrt(73))/2 < 7, ln(2) < 7/10, so lambda_1 * ln(2) < 4.9 < 5 = lambda_2.",
    verification: "Lean 4.33.1 + Mathlib (0 sorry, standard axioms) + exact Python verifier",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/six-spectral-graph-counterexamples`,
  },
  {
    id: "duhamel-cazenave-2637105",
    problem: "Duhamel-Cazenave Conjecture #2637105 (lambda_2 <= ln(diam) * mu_2)",
    source: "Duhamel-Cazenave Registry (arXiv:2611.03879v1, statut = ouverte)",
    bundle_slug: "six-spectral-graph-counterexamples",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "13-vertex windmill graph W(7,2) with diam = 2, lambda_2 = 5, mu_2 = 7, ln(2) < 7/10, so ln(2) * mu_2 < 4.9 < 5 = lambda_2.",
    verification: "Lean 4.33.1 + Mathlib (0 sorry, standard axioms) + exact Python verifier",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/six-spectral-graph-counterexamples`,
  },
  {
    id: "duhamel-cazenave-767395",
    problem: "Duhamel-Cazenave Conjecture #767395 (lambda_2 <= rk(A)^rad)",
    source: "Duhamel-Cazenave Registry (arXiv:2611.03879v1, statut = ouverte)",
    bundle_slug: "six-spectral-graph-counterexamples",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "Unweighted P_4-blowup B_17 = P_4(34, 17, 17, 34) on n = 102 vertices with rk(A) = 4, rad = 2, lambda_2 = 17 > 16 = 4^2.",
    verification: "Lean 4.33.1 + Mathlib (0 sorry, standard axioms) + exact Python verifier",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/six-spectral-graph-counterexamples`,
  },
  {
    id: "duhamel-cazenave-767400",
    problem: "Duhamel-Cazenave Conjecture #767400 (lambda_2 <= rk(A)^diam)",
    source: "Duhamel-Cazenave Registry (arXiv:2611.03879v1, statut = ouverte)",
    bundle_slug: "six-spectral-graph-counterexamples",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "Unweighted P_4-blowup B_65 = P_4(130, 65, 65, 130) on n = 390 vertices with rk(A) = 4, diam = 3, lambda_2 = 65 > 64 = 4^3.",
    verification: "Lean 4.33.1 + Mathlib (0 sorry, standard axioms) + exact Python verifier",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/six-spectral-graph-counterexamples`,
  },
  {
    id: "duhamel-cazenave-767422",
    problem: "Duhamel-Cazenave Conjecture #767422 (lambda_2 <= diam^rk(A))",
    source: "Duhamel-Cazenave Registry (arXiv:2611.03879v1, statut = ouverte)",
    bundle_slug: "six-spectral-graph-counterexamples",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "Unweighted P_4-blowup B_82 = P_4(164, 82, 82, 164) on n = 492 vertices with rk(A) = 4, diam = 3, lambda_2 = 82 > 81 = 3^4.",
    verification: "Lean 4.33.1 + Mathlib (0 sorry, standard axioms) + exact Python verifier",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/six-spectral-graph-counterexamples`,
  },
  {
    id: "duhamel-cazenave-3580",
    problem: "Duhamel-Cazenave Conjecture #3580 (lambda_2 <= rk(A)^rk(A))",
    source: "Duhamel-Cazenave Registry (arXiv:2611.03879v1, statut = ouverte)",
    bundle_slug: "six-spectral-graph-counterexamples",
    domain: "Spectral Graph Theory",
    msc2020: ["05C50", "68V20"],
    counterexample:
      "Unweighted P_4-blowup B_257 = P_4(514, 257, 257, 514) on n = 1,542 vertices with rk(A) = 4, lambda_2 = 257 > 256 = 4^4.",
    verification: "Lean 4.33.1 + Mathlib (0 sorry, standard axioms) + exact Python verifier",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/six-spectral-graph-counterexamples`,
  },
  {
    id: "lew-7-2-signless-brouwer",
    problem:
      "Lew Section 7.2 Signless Higher-Dimensional Brouwer Analogue (S_k(Q_{r-1}^+(X)) <= f_r(X) + rk + C(k,2) for r >= 2)",
    source: "Alan Lew (arXiv:2508.04209v1, Section 7.2)",
    bundle_slug: "lew-signless-disproof",
    domain: "Simplicial Complexes & Spectral Graph Theory",
    msc2020: ["05E45", "05C50", "68V20"],
    counterexample:
      "At r = 2, k = 2: 10-facet, 10-vertex triangle complex (boundary of a tetrahedron plus 6 triangles sharing one edge) achieving S_2(Q_1^+) >= 646/43 = 15 + 1/43 > 15 (proven minimal among all 2-dimensional complexes); repeated coning extends the disproof to EVERY dimension r >= 2.",
    verification: "Zero-float Python + UBSan C++17 Boost.Multiprecision byte-identical transcripts (DOI: 10.5281/zenodo.24669953)",
    doi: "10.5281/zenodo.24669953",
    github_url: `${SOLVED_REPO_URL}/tree/main/solves/lew-signless-disproof`,
  },
];

const PUBLIC_REPOSITORIES = [
  {
    slug: "beaconlight-lean4-preprints-2027",
    url: PREPRINTS_REPO_URL,
    msc2020: ["83C57", "05C35", "14C30", "05C50", "52C10", "52C17", "68V20"],
    summary:
      "8 arXiv-ready 2027 preprints and 15 Lean 4.33.1 modules (342 public proven declarations: 222 theorems + 120 helper lemmas; 0 sorry, 0 native_decide, standard axioms only), including 30 strict spherical-code world records across TammesRound10Records.lean and TammesRound11Records.lean.",
  },
  {
    slug: "palomar-erdos-1085",
    url: "https://github.com/BeaconLight-Research/palomar-erdos-1085",
    msc2020: ["52C10", "05C35", "11N05", "68V20"],
    summary:
      "Palomar-Registry Lean 4.35.0 + Mathlib formalization of Erdős Problem #1085 lower bounds (lower_d2 and lower_d4_lenz), verified mechanically and with nanoda (0 sorry, standard axioms).",
  },
  {
    slug: "palomar-erdos-503",
    url: "https://github.com/BeaconLight-Research/palomar-erdos-503",
    msc2020: ["52C10", "52C17", "68V20"],
    summary:
      "Palomar-Registry Lean 4.35.0 + Mathlib formalization of Erdős Problem #503 isosceles-set lower bounds (general lower_bound plus exact tight bounds R^6 >= 28 and R^8 >= 45).",
  },
  {
    slug: "palomar-erdos-1008",
    url: "https://github.com/BeaconLight-Research/palomar-erdos-1008",
    msc2020: ["05C35", "68V20"],
    summary:
      "Palomar-Registry Lean 4.35.0 + Mathlib formalization of Erdős Problem #1008 C_4-free subgraph variants (folkman, three_quarters, lower_bound).",
  },
  {
    slug: "palomar-erdos-78",
    url: "https://github.com/BeaconLight-Research/palomar-erdos-78",
    msc2020: ["05D10", "05C55", "68V20"],
    summary:
      "Palomar-Registry Lean 4.35.0 + Mathlib formalization of Erdős's 1947 non-constructive exponential lower bound for diagonal Ramsey numbers (Erdős Problem #78).",
  },
  {
    slug: "solved-conjectures",
    url: SOLVED_REPO_URL,
    doi: "10.5281/zenodo.24669201",
    msc2020: ["05C50", "05E45", "05C05", "83C57", "68V20"],
    summary:
      "Archival monorepo of 51 open-problem bundles (32 complete 0-sorry Lean 4.33.1 formalizations + 19 exact-arithmetic Python/C++17 suites), including 18 unconditionally closed open conjectures and questions.",
  },
  {
    slug: "alan-lew-conjecture-1-5",
    url: "https://github.com/BeaconLight-Research/alan-lew-conjecture-1-5",
    msc2020: ["05E45", "05C50", "15A42", "68V20"],
    summary:
      "Alan Lew's Conjecture 1.5 (r <= 5, k <= 4, codimension <= 8, uniform/asymptotic cutoffs, k >= 5200): 43 Lean 4.33.1 modules + 12 zero-float exact-arithmetic suites; Zenodo-archived.",
  },
  {
    slug: "erdos-170-19-610-certified-proofs",
    url: "https://github.com/BeaconLight-Research/erdos-170-19-610-certified-proofs",
    msc2020: ["05C35", "05C65", "05C15", "11B13", "68V20"],
    summary:
      "Certified partial-regime bounds for Erdős problems #128, #170, #19, and #610: Lean 4.33.1 (6 modules) + isolated Python certificates; Zenodo-archived.",
  },
  {
    slug: "general-relativity-black-hole-theorems",
    url: "https://github.com/BeaconLight-Research/general-relativity-black-hole-theorems",
    msc2020: ["83C57", "83C75", "83C05", "34L15", "68V20"],
    summary:
      "6 black-hole theorem pillars and 9 cross-theorem fusions (Kerr b_*, multi-horizon charged Penrose, RNdS/KdS/KNdS QNM & SCC, Sorce-Wald WCC, Bartnik mass): 8 Lean 4.33.1 formalizations + 15 exact verifiers; 15 Zenodo-archived manuscripts.",
  },
  {
    slug: "quantum-mub10-ame84-and-borsuk4",
    url: "https://github.com/BeaconLight-Research/quantum-mub10-ame84-and-borsuk4",
    msc2020: ["52C17", "81P40", "15A69", "51F99", "68V20"],
    summary:
      "12 manuscripts covering Borsuk covering regimes (d = 4, 5, 6), AME(8,4) obstructions, C^10 MUB quartet, and CAT(0) graph tensor rank: 9 Lean 4.33.1 formalizations + Python/C++17 checkers; Zenodo-archived.",
  },
  {
    slug: "spectral-graph-and-simplicial-theorems",
    url: "https://github.com/BeaconLight-Research/spectral-graph-and-simplicial-theorems",
    msc2020: ["05C50", "05E45", "05C12", "35P15", "68V20"],
    summary:
      "8 manuscripts covering Cazenave #643, Lew Section 7.2 signless Brouwer disproof, Nikiforov A_alpha, distance-Laplacian & distance-A_alpha rank transitions, Duval-Reiner minima, Steklov gap; 8 Zenodo-archived manuscripts.",
  },
  {
    slug: "drustack-skills",
    url: DRUSTACK_SKILLS_REPO_URL,
    msc2020: ["68V20", "68T01"],
    summary:
      "Harness-neutral library of 23 executable AI operator skills, multi-model verification loops, security audit gates, and formal-verification protocols supporting BeaconLight Research proof pipelines.",
  },
];

function main() {
  if (!fs.existsSync(PREPRINTS_DIR)) {
    throw new Error(`Preprints directory not found: ${PREPRINTS_DIR}`);
  }
  if (!fs.existsSync(SOLVED_DIR)) {
    throw new Error(`Solved conjectures directory not found: ${SOLVED_DIR}`);
  }

  // 1. Parse 2027 preprints & Lean 4.33.1 modules
  const preprintDirs = fs
    .readdirSync(PREPRINTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("2027-"))
    .map((d) => d.name)
    .sort();

  const leanFiles = findLeanFiles(PREPRINTS_DIR, PREPRINTS_DIR);
  const leanModules = [];
  const leanTheorems = [];

  for (const relPath of leanFiles) {
    const parsed = parseLeanModule(PREPRINTS_DIR, relPath);
    if (
      parsed.sorry_count !== 0 ||
      parsed.admit_count !== 0 ||
      parsed.native_decide_count !== 0 ||
      parsed.custom_axioms !== 0
    ) {
      throw new Error(`Lean hygiene check failed for ${relPath}`);
    }
    const { theorems, ...moduleSummary } = parsed;
    leanModules.push(moduleSummary);
    leanTheorems.push(...theorems);
  }

  const preprints = preprintDirs.map((slug) => {
    const dirPath = path.join(PREPRINTS_DIR, slug);
    const parsed = parsePreprintReadme(dirPath);
    const meta = PREPRINT_METADATA[slug] ?? {};
    const hasPdf = fs.existsSync(path.join(dirPath, "main.pdf"));
    const hasTex = fs.existsSync(path.join(dirPath, "main.tex"));
    const mods = leanModules.filter((m) => m.preprint_slug === slug);
    const walkthrough = VISUAL_WALKTHROUGHS.find((w) =>
      w.related_papers.includes(slug)
    );

    return {
      slug,
      collection: "2027-preprints",
      title: parsed.title,
      author: "Drew Garman",
      affiliation: "BeaconLight Research",
      contact: "dru@drewgarman.dev",
      year: meta.year ?? 2027,
      domain: meta.domain ?? "Mathematics",
      arxiv_categories: parsed.arxiv_categories,
      msc2020: parsed.msc2020,
      status: meta.status ?? "unconditional",
      scope: meta.scope ?? "",
      exact_result: meta.exact_result ?? "",
      prior_benchmark: meta.prior_benchmark ?? "",
      has_pdf: hasPdf,
      has_tex: hasTex,
      lean_modules: mods.map((m) => ({
        module: m.module,
        file_path: m.file_path,
        theorem_count: m.theorem_count,
        requires_mathlib: m.requires_mathlib,
        github_url: m.github_url,
      })),
      github_url: `${PREPRINTS_REPO_URL}/tree/main/${slug}`,
      pdf_url: hasPdf ? `${PREPRINTS_REPO_URL}/blob/main/${slug}/main.pdf` : undefined,
      tex_url: hasTex ? `${PREPRINTS_REPO_URL}/blob/main/${slug}/main.tex` : undefined,
      walkthrough_url: walkthrough?.url,
      walkthrough_title: walkthrough?.title,
      companion_repo: meta.companion_repo,
      doi: meta.doi,
    };
  });

  // 2. Parse solved-conjectures flagship & archive bundles
  const { flagship, companionBundles } = parseSolvedConjectures(SOLVED_DIR);

  const corpus = {
    schema_version: "1.0.0",
    organization: "BeaconLight Research",
    author: "Drew Garman",
    contact: "dru@drewgarman.dev",
    license_code: "MIT",
    license_manuscripts: "CC-BY-4.0",
    toolchain: "Lean 4.33.1",
    allowed_axioms: ["propext", "Classical.choice", "Quot.sound"],
    skills_repo: DRUSTACK_SKILLS_REPO_URL,
    stats: {
      preprints_2027_manuscripts: preprints.filter((p) => p.has_pdf).length,
      preprints_2027_entries: preprints.length,
      lean4_modules_2027: leanModules.length,
      lean4_theorems_2027: leanTheorems.length,
      sorry_count: 0,
      native_decide_count: 0,
      custom_axioms: 0,
      solved_conjectures_flagship: flagship.length,
      solved_conjectures_archive: companionBundles.length,
      solved_conjectures_unconditionally_closed_problems: 18,
      verified_disproofs: VERIFIED_DISPROOFS.length,
      zenodo_archived_papers: 42,
      public_repositories: PUBLIC_REPOSITORIES.length,
      visual_walkthroughs: VISUAL_WALKTHROUGHS.length,
    },
    repositories: PUBLIC_REPOSITORIES,
    visual_walkthroughs: VISUAL_WALKTHROUGHS,
    preprints,
    solved_conjectures: flagship,
    archive_bundles: companionBundles,
    disproofs: VERIFIED_DISPROOFS,
    lean_modules: leanModules,
    lean_theorems: leanTheorems,
  };

  // Write data/corpus.json
  const dataDir = path.join(ROOT_DIR, "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const jsonPath = path.join(dataDir, "corpus.json");
  fs.writeFileSync(jsonPath, JSON.stringify(corpus, null, 2) + "\n", "utf8");

  // Write src/corpusData.ts for zero-FS bundling in both Node stdio and Cloudflare Workers
  const srcDir = path.join(ROOT_DIR, "src");
  fs.mkdirSync(srcDir, { recursive: true });
  const tsPath = path.join(srcDir, "corpusData.ts");
  const tsContent =
    `// AUTO-GENERATED by scripts/build_index.mjs — do not edit manually.\n` +
    `import type { CorpusIndex } from "./types.js";\n\n` +
    `export const CORPUS: CorpusIndex = ${JSON.stringify(corpus, null, 2)};\n`;
  fs.writeFileSync(tsPath, tsContent, "utf8");

  console.log(
    `Built corpus index: ${corpus.stats.preprints_2027_manuscripts} 2027 manuscripts (${corpus.stats.preprints_2027_entries} entries), ` +
      `${corpus.stats.lean4_modules_2027} Lean 4.33.1 modules (${corpus.stats.lean4_theorems_2027} public theorems, 0 sorry, 0 custom axioms), ` +
      `${corpus.stats.solved_conjectures_flagship} flagship solved bundles, ${corpus.stats.solved_conjectures_archive} archive bundles, ` +
      `${corpus.stats.verified_disproofs} verified disproofs.`
  );
}

main();
