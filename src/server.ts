import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CORPUS } from "./corpusData.js";
import type {
  ArchiveBundleEntry,
  PreprintEntry,
  RepositoryEntry,
  SolvedConjectureEntry,
} from "./types.js";

export const SERVER_NAME = "beaconlight-math-mcp";
export const SERVER_VERSION = "0.1.0";

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

type PaperRecord = PreprintEntry | SolvedConjectureEntry | ArchiveBundleEntry;

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

function matchesQuery(haystack: string, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const h = normalize(haystack);
  const terms = q.split(/\s+/).filter(Boolean);
  return terms.every((term) => h.includes(term));
}

function getAllPapers(): PaperRecord[] {
  return [
    ...CORPUS.preprints,
    ...CORPUS.solved_conjectures,
    ...CORPUS.archive_bundles,
  ];
}

function findPaperBySlug(slug: string): PaperRecord | undefined {
  const target = normalize(slug);
  return getAllPapers().find((p) => normalize(p.slug) === target);
}

function findRepoBySlug(slug: string): RepositoryEntry | undefined {
  const target = normalize(slug);
  return CORPUS.repositories.find((r) => normalize(r.slug) === target);
}

function makeBibtexKey(slug: string, year: number): string {
  const clean = slug.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");
  return `garman${year}_${clean}`;
}

function formatBibtexAndCff(
  slug: string,
  title: string,
  year: number,
  url: string,
  doi?: string,
  note?: string
): { bibtex: string; cff: string } {
  const key = makeBibtexKey(slug, year);
  const bibLines = [
    `@misc{${key},`,
    `  author       = {Garman, Drew},`,
    `  title        = {{${title}}},`,
    `  howpublished = {BeaconLight Research},`,
    `  year         = {${year}},`,
    `  url          = {${url}},`,
  ];
  if (doi) {
    bibLines.push(`  doi          = {${doi}},`);
  }
  if (note) {
    bibLines.push(`  note         = {${note.replace(/[{}]/g, "")}},`);
  }
  // Remove trailing comma on final field
  bibLines[bibLines.length - 1] = bibLines[bibLines.length - 1].replace(/,$/, "");
  bibLines.push(`}`);

  const cffLines = [
    `cff-version: 1.2.0`,
    `message: "If you use this work, please cite it as below."`,
    `title: "${title.replace(/"/g, '\\"')}"`,
    `authors:`,
    `  - family-names: "Garman"`,
    `    given-names: "Drew"`,
    `    email: "${CORPUS.contact}"`,
    `    affiliation: "${CORPUS.organization}"`,
    `url: "${url}"`,
    `repository-code: "${url}"`,
  ];
  if (doi) {
    cffLines.push(`doi: "${doi}"`);
  }
  cffLines.push(`license: "MIT"`);

  return {
    bibtex: bibLines.join("\n"),
    cff: cffLines.join("\n"),
  };
}

export function createBeaconLightMcpServer(): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // 1. search_papers
  server.registerTool(
    "search_papers",
    {
      title: "Search BeaconLight Mathematical Papers & Conjectures",
      description:
        "Search all BeaconLight Research 2027 arXiv preprints, solved conjectures, disproofs, archive bundles, and visual walkthrough guides by keyword, MSC2020 code, or resolution status.",
      inputSchema: {
        query: z
          .string()
          .describe(
            "Keyword or phrase to search across titles, bounds, domains, and slugs (empty string returns top entries)."
          ),
        msc_code: z
          .string()
          .optional()
          .describe(
            "Optional MSC2020 subject code filter (e.g. '05C50', '83C57', '52C17', '14C30', '68V20')."
          ),
        status: z
          .string()
          .optional()
          .describe(
            "Optional status filter (e.g. 'unconditional', 'disproved', 'conditional', 'partial_unconditional', 'certified_archive')."
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ query, msc_code, status }) => {
      const mscFilter = msc_code ? normalize(msc_code) : undefined;
      const statusFilter = status ? normalize(status) : undefined;

      const results = getAllPapers()
        .filter((paper) => {
          if (
            mscFilter &&
            !paper.msc2020.some((c) => normalize(c).includes(mscFilter))
          ) {
            return false;
          }
          if (statusFilter && !normalize(paper.status).includes(statusFilter)) {
            return false;
          }
          const searchable = [
            paper.slug,
            paper.title,
            paper.collection,
            paper.status,
            paper.scope,
            paper.msc2020.join(" "),
            "domain" in paper ? paper.domain : "",
            "exact_result" in paper ? paper.exact_result : "",
            "prior_benchmark" in paper ? paper.prior_benchmark : "",
            "arxiv_categories" in paper ? paper.arxiv_categories.join(" ") : "",
            "walkthrough_title" in paper && paper.walkthrough_title
              ? paper.walkthrough_title
              : "",
            "walkthrough_url" in paper && paper.walkthrough_url
              ? paper.walkthrough_url
              : "",
          ].join(" ");
          return matchesQuery(searchable, query);
        })
        .map((paper) => ({
          slug: paper.slug,
          collection: paper.collection,
          title: paper.title,
          status: paper.status,
          msc2020: paper.msc2020,
          exact_result: "exact_result" in paper ? paper.exact_result : undefined,
          scope: paper.scope,
          github_url: paper.github_url,
          walkthrough_url:
            "walkthrough_url" in paper ? paper.walkthrough_url : undefined,
          walkthrough_title:
            "walkthrough_title" in paper ? paper.walkthrough_title : undefined,
          doi: "doi" in paper ? paper.doi : undefined,
        }));

      const matchedSlugs = new Set(results.map((r) => r.slug));
      const matchingWalkthroughs = CORPUS.visual_walkthroughs.filter(
        (w) =>
          w.related_papers.some((slug) => matchedSlugs.has(slug)) ||
          matchesQuery(
            `${w.slug} ${w.title} ${w.summary} ${w.url} ${w.related_papers.join(" ")}`,
            query
          )
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                query,
                filters: { msc_code: msc_code ?? null, status: status ?? null },
                count: results.length,
                corpus_stats: CORPUS.stats,
                visual_walkthroughs: matchingWalkthroughs,
                results,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 2. get_paper
  server.registerTool(
    "get_paper",
    {
      title: "Get Paper or Conjecture Details",
      description:
        "Retrieve exact theorem statements, bounds, prior benchmark comparisons, unconditional vs. conditional scope, Lean 4.33.1 modules, visual walkthrough guides, and PDF/TeX/GitHub URLs for a paper or conjecture bundle by slug.",
      inputSchema: {
        slug: z
          .string()
          .min(1)
          .describe(
            "Paper or bundle slug (e.g. '2027-02-erdos-128', '2027-01-kerr-bstar', 'laplacian-adjacency-rank-bound')."
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ slug }) => {
      const paper = findPaperBySlug(slug);
      if (!paper) {
        const suggestions = getAllPapers()
          .filter((p) => matchesQuery(`${p.slug} ${p.title}`, slug))
          .slice(0, 8)
          .map((p) => ({ slug: p.slug, title: p.title }));

        return {
          isError: true,
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  error: `Paper or bundle not found for slug '${slug}'.`,
                  suggestions,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const relatedTheorems = CORPUS.lean_theorems
        .filter((t) => normalize(t.preprint_slug) === normalize(paper.slug))
        .map((t) => ({
          name: t.qualified_name,
          module: t.module,
          file_path: t.file_path,
          line: t.line,
          github_url: t.github_url,
        }));

      const relatedDisproofs = CORPUS.disproofs.filter(
        (d) => normalize(d.bundle_slug) === normalize(paper.slug)
      );

      const visualWalkthrough =
        CORPUS.visual_walkthroughs.find((w) =>
          w.related_papers.some((s) => normalize(s) === normalize(paper.slug))
        ) ?? null;

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                paper,
                visual_walkthrough: visualWalkthrough,
                lean4_theorems: relatedTheorems,
                disproofs: relatedDisproofs,
                contact: CORPUS.contact,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 3. search_lean_theorems
  server.registerTool(
    "search_lean_theorems",
    {
      title: "Search Lean 4.33.1 Formalized Theorems",
      description:
        `Search all ${CORPUS.stats.lean4_theorems_2027} public Lean 4.33.1 theorems and lemmas across the ${CORPUS.stats.lean4_modules_2027} standalone formalization modules with exact file paths, line numbers, signatures, and 0-sorry / standard-axioms verification metadata.`,
      inputSchema: {
        query: z
          .string()
          .describe(
            "Keyword, theorem name, or mathematical term (empty string lists theorems, optionally filtered by module)."
          ),
        module: z
          .string()
          .optional()
          .describe(
            "Optional module name or preprint slug filter (e.g. 'Erdos128Witness', 'AlanLewConj15', 'TammesExactCerts', '2027-05-borsuk-distlap-polytopes')."
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ query, module }) => {
      const modFilter = module ? normalize(module) : undefined;

      const matches = CORPUS.lean_theorems.filter((t) => {
        if (
          modFilter &&
          !normalize(t.module).includes(modFilter) &&
          !normalize(t.preprint_slug).includes(modFilter) &&
          !normalize(t.file_path).includes(modFilter)
        ) {
          return false;
        }
        const searchable = [
          t.name,
          t.qualified_name,
          t.module,
          t.preprint_slug,
          t.file_path,
          t.signature,
        ].join(" ");
        return matchesQuery(searchable, query);
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                query,
                module_filter: module ?? null,
                toolchain: CORPUS.toolchain,
                hygiene: {
                  sorry_count: CORPUS.stats.sorry_count,
                  native_decide_count: CORPUS.stats.native_decide_count,
                  custom_axioms: CORPUS.stats.custom_axioms,
                  allowed_axioms: CORPUS.allowed_axioms,
                },
                total_indexed_theorems: CORPUS.stats.lean4_theorems_2027,
                count: matches.length,
                theorems: matches,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 4. list_disproofs
  server.registerTool(
    "list_disproofs",
    {
      title: "List Verified Disproofs & Counterexamples",
      description:
        "Return all verified disproofs and falsified conjectures in the BeaconLight Research corpus with exact counterexamples, verification standards, and repository links.",
      inputSchema: {},
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async () => {
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                count: CORPUS.disproofs.length,
                verification_standard:
                  "Lean 4.33.1 + Mathlib (0 sorry, 0 native_decide, standard kernel axioms) and/or zero-float exact-arithmetic Python/C++17 verifiers.",
                disproofs: CORPUS.disproofs,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 5. get_bibtex
  server.registerTool(
    "get_bibtex",
    {
      title: "Generate BibTeX & CFF Citation",
      description:
        "Generate clean BibTeX and Citation File Format (CFF 1.2.0) citations for any BeaconLight Research paper, conjecture bundle, or public repository slug.",
      inputSchema: {
        slug: z
          .string()
          .min(1)
          .describe(
            "Paper, bundle, or repository slug (e.g. '2027-02-erdos-128', 'beaconlight-lean4-preprints-2027', 'solved-conjectures', 'cazenave-643-randic-spectral')."
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ slug }) => {
      const paper = findPaperBySlug(slug);
      if (paper) {
        const doi = "doi" in paper ? paper.doi : undefined;
        const note =
          paper.collection === "2027-preprints"
            ? "BeaconLight Research 2027 Preprint & Lean 4.33.1 Archive"
            : "BeaconLight Research Solved Conjectures Archive";
        const citation = formatBibtexAndCff(
          paper.slug,
          paper.title,
          paper.year,
          paper.github_url,
          doi,
          note
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  slug: paper.slug,
                  kind: paper.collection,
                  title: paper.title,
                  doi: doi ?? null,
                  ...citation,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const repo = findRepoBySlug(slug);
      if (repo) {
        const title = `BeaconLight Research: ${repo.slug}`;
        const citation = formatBibtexAndCff(
          repo.slug,
          title,
          2026,
          repo.url,
          repo.doi,
          repo.summary
        );
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  slug: repo.slug,
                  kind: "repository",
                  title,
                  doi: repo.doi ?? null,
                  ...citation,
                },
                null,
                2
              ),
            },
          ],
        };
      }

      return {
        isError: true,
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                error: `No paper, bundle, or repository found for slug '${slug}'.`,
                available_repositories: CORPUS.repositories.map((r) => r.slug),
                sample_preprints: CORPUS.preprints.map((p) => p.slug),
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 6. get_verification_guide
  server.registerTool(
    "get_verification_guide",
    {
      title: "Get 30-Second Independent Verification Guide",
      description:
        "Return exact Lean 4.33.1 independent verification commands, axiom audit commands, DRUstack verification skills repository links, and mathematician peer-review contact details (optionally scoped to a specific paper or bundle slug).",
      inputSchema: {
        slug: z
          .string()
          .optional()
          .describe(
            "Optional paper or bundle slug to receive targeted verification commands."
          ),
      },
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ slug }) => {
      const baseGuide = {
        toolchain: CORPUS.toolchain,
        allowed_axioms: CORPUS.allowed_axioms,
        hygiene_policy:
          "0 sorry, 0 admit, 0 native_decide (Lean.ofReduceBool), 0 custom axioms.",
        axiom_audit_command:
          "grep -rnE '\\b(sorry|admit|native_decide)\\b|^axiom\\b' --include='*.lean' .",
        verification_skills_repo: CORPUS.skills_repo,
        contact: {
          author: CORPUS.author,
          organization: CORPUS.organization,
          email: CORPUS.contact,
          peer_review_note:
            "Independent verification reports, counterexamples, referee critiques, and arXiv endorsement inquiries are welcomed via GitHub Issues or email.",
        },
      };

      if (!slug) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  ...baseGuide,
                  repositories: {
                    preprints_2027:
                      "https://github.com/BeaconLight-Research/beaconlight-lean4-preprints-2027",
                    solved_conjectures:
                      "https://github.com/idirectships/solved-conjectures",
                    drustack_skills: CORPUS.skills_repo,
                  },
                  visual_walkthroughs: CORPUS.visual_walkthroughs,
                  commands: {
                    clone_preprints:
                      "git clone https://github.com/BeaconLight-Research/beaconlight-lean4-preprints-2027.git && cd beaconlight-lean4-preprints-2027",
                    core_lean_zero_mathlib: [
                      "lean 2027-02-klein-e220/Challenge/Basic.lean",
                      "lean 2027-05-klein-e2046-lean4/KleinE2046Skeleton.lean",
                    ],
                    mathlib_modules: CORPUS.lean_modules
                      .filter((m) => m.requires_mathlib)
                      .map((m) => `lake env lean ${m.file_path}`),
                    solved_conjectures_python_only:
                      "git clone https://github.com/idirectships/solved-conjectures.git && cd solved-conjectures && ./scripts/verify_all.sh --python-only",
                    solved_conjectures_full_lean:
                      "MATHLIB_PROJECT_DIR=/path/to/mathlib4 ./scripts/verify_all.sh --require-lean",
                    clone_verification_skills:
                      `git clone ${CORPUS.skills_repo}.git && cd drustack-skills && shasum -a 256 -c skills/MANIFEST.sha256`,
                  },
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const paper = findPaperBySlug(slug);
      if (!paper) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  error: `No paper or bundle found for slug '${slug}'.`,
                  hint: "Call get_verification_guide() without a slug for repository-wide verification commands.",
                },
                null,
                2
              ),
            },
          ],
        };
      }

      const targetCommands: string[] = [];
      if (paper.collection === "2027-preprints") {
        targetCommands.push(
          "git clone https://github.com/BeaconLight-Research/beaconlight-lean4-preprints-2027.git && cd beaconlight-lean4-preprints-2027"
        );
        if (paper.lean_modules.length > 0) {
          for (const mod of paper.lean_modules) {
            targetCommands.push(
              mod.requires_mathlib
                ? `lake env lean ${mod.file_path}`
                : `lean ${mod.file_path}`
            );
          }
        } else if (paper.companion_repo) {
          targetCommands.push(
            `git clone ${paper.companion_repo}.git  # Companion Lean 4.33.1 modules & dyadic certificates`
          );
        }
      } else {
        targetCommands.push(
          "git clone https://github.com/idirectships/solved-conjectures.git && cd solved-conjectures"
        );
        targetCommands.push(`ls -la solves/${paper.slug}/`);
        targetCommands.push("./scripts/verify_all.sh --python-only");
        if (paper.has_lean4) {
          targetCommands.push(
            "MATHLIB_PROJECT_DIR=/path/to/mathlib4 ./scripts/verify_all.sh --require-lean"
          );
        }
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                slug: paper.slug,
                title: paper.title,
                github_url: paper.github_url,
                walkthrough_url:
                  "walkthrough_url" in paper ? paper.walkthrough_url : undefined,
                scope: paper.scope,
                ...baseGuide,
                commands: targetCommands,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  return server;
}
