#!/usr/bin/env node
/**
 * OPSEC hygiene verification script for beaconlight-math-mcp.
 * Scans source, data, config, and documentation files for:
 *  - Local filesystem paths (/Users/, /home/)
 *  - Internal fleet hostnames or private infrastructure references
 *  - AI model/vendor internal names in mathematical corpus payloads
 *  - Private IP / internal proprietary project terms
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", ".wrangler"]);
const SKIP_FILES = new Set(["package-lock.json", "opsec_check.mjs"]);

const FORBIDDEN_PATTERNS = [
  { label: "local_mac_path", regex: /\/Users\/[A-Za-z0-9._-]+/g },
  { label: "local_linux_path", regex: /\/home\/[A-Za-z0-9._-]+/g },
  {
    label: "internal_node_name",
    regex: /\b(gus_berr|dj_berr|mama_berr|lab_berr|rex_berr|berr\.local|tailscale|ts\.net)\b/gi,
  },
  {
    label: "ai_model_name",
    regex: /\b(claude-3|claude-sonnet|claude-opus|gpt-4|gpt-5|o1-preview|o3-mini|gemini-2|gemini-1\.5|llama-3|deepseek-r1|qwen2\.5|ollama|grok-3)\b/gi,
  },
  {
    label: "private_ip_term",
    regex: /\b(autonomous\/universal|SPINE\.md|OPERATIONS\.md|GUSystems|AUTONOMY_OFF|sealed packet|bead-triage)\b/gi,
  },
];

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (entry.isFile()) {
      if (SKIP_FILES.has(entry.name)) continue;
      results.push(full);
    }
  }
  return results;
}

const files = walk(ROOT_DIR);
const violations = [];

for (const file of files) {
  const rel = path.relative(ROOT_DIR, file);
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    for (const rule of FORBIDDEN_PATTERNS) {
      rule.regex.lastIndex = 0;
      const match = rule.regex.exec(lines[i]);
      if (match) {
        violations.push({
          file: rel,
          line: i + 1,
          rule: rule.label,
          snippet: match[0],
        });
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`OPSEC CHECK FAILED (${violations.length} violations):`);
  for (const v of violations) {
    console.error(`  - ${v.file}:${v.line} [${v.rule}]: ${v.snippet}`);
  }
  process.exit(1);
}

console.log(`OPSEC CHECK PASSED: 0 leaks across ${files.length} files.`);
