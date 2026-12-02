export interface LeanModuleSummary {
  module: string;
  file_path: string;
  theorem_count: number;
  requires_mathlib: boolean;
  github_url: string;
}

export interface PreprintEntry {
  slug: string;
  collection: "2027-preprints";
  title: string;
  author: string;
  affiliation: string;
  contact: string;
  year: number;
  domain: string;
  arxiv_categories: string[];
  msc2020: string[];
  status: string;
  scope: string;
  exact_result: string;
  prior_benchmark: string;
  has_pdf: boolean;
  has_tex: boolean;
  lean_modules: LeanModuleSummary[];
  github_url: string;
  pdf_url?: string;
  tex_url?: string;
  walkthrough_url?: string;
  walkthrough_title?: string;
  companion_repo?: string;
  doi?: string;
}

export interface VisualWalkthroughEntry {
  slug: string;
  title: string;
  url: string;
  summary: string;
  related_papers: string[];
}

export interface SolvedConjectureEntry {
  slug: string;
  collection: "solved-conjectures";
  rank: number;
  title: string;
  source_reference: string;
  exact_result: string;
  prior_benchmark: string;
  verification_coverage: string;
  has_lean4: boolean;
  status: string;
  scope: string;
  msc2020: string[];
  doi?: string;
  github_url: string;
  pdf_url?: string;
  tex_url?: string;
  year: number;
}

export interface ArchiveBundleEntry {
  slug: string;
  collection: "solved-conjectures-archive";
  title: string;
  verification_coverage: string;
  has_lean4: boolean;
  lean_artifact: string;
  status: string;
  scope: string;
  msc2020: string[];
  github_url: string;
  year: number;
}

export interface DisproofEntry {
  id: string;
  problem: string;
  source: string;
  bundle_slug: string;
  domain: string;
  msc2020: string[];
  counterexample: string;
  verification: string;
  doi?: string;
  github_url: string;
}

export interface LeanModuleEntry {
  module: string;
  preprint_slug: string;
  file_path: string;
  loc: number;
  theorem_count: number;
  requires_mathlib: boolean;
  toolchain: string;
  sorry_count: number;
  admit_count: number;
  native_decide_count: number;
  custom_axioms: number;
  allowed_axioms: string[];
  github_url: string;
}

export interface LeanTheoremEntry {
  name: string;
  qualified_name: string;
  kind: string;
  module: string;
  preprint_slug: string;
  file_path: string;
  line: number;
  signature: string;
  requires_mathlib: boolean;
  toolchain: string;
  sorry_count: number;
  native_decide_count: number;
  custom_axioms: number;
  allowed_axioms: string[];
  github_url: string;
}

export interface RepositoryEntry {
  slug: string;
  url: string;
  doi?: string;
  msc2020: string[];
  summary: string;
}

export interface CorpusStats {
  preprints_2027_manuscripts: number;
  preprints_2027_entries: number;
  lean4_modules_2027: number;
  lean4_theorems_2027: number;
  sorry_count: number;
  native_decide_count: number;
  custom_axioms: number;
  solved_conjectures_flagship: number;
  solved_conjectures_archive: number;
  solved_conjectures_unconditionally_closed_problems: number;
  verified_disproofs: number;
  zenodo_archived_papers: number;
  public_repositories: number;
  visual_walkthroughs: number;
}

export interface CorpusIndex {
  schema_version: string;
  organization: string;
  author: string;
  contact: string;
  license_code: string;
  license_manuscripts: string;
  toolchain: string;
  allowed_axioms: string[];
  skills_repo: string;
  stats: CorpusStats;
  repositories: RepositoryEntry[];
  visual_walkthroughs: VisualWalkthroughEntry[];
  preprints: PreprintEntry[];
  solved_conjectures: SolvedConjectureEntry[];
  archive_bundles: ArchiveBundleEntry[];
  disproofs: DisproofEntry[];
  lean_modules: LeanModuleEntry[];
  lean_theorems: LeanTheoremEntry[];
}
