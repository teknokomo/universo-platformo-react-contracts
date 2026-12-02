<!-- ontoindex:start -->

# OntoIndex — Code Intelligence

This project is indexed by OntoIndex as **universo-platformo-react-contracts**. Use the OntoIndex MCP tools to understand code, assess impact, and navigate safely.

> Always query OntoIndex first. Repo queries refresh stale indexes in the background; dirty edits use the automatic overlay. Use stale/refreshing results with freshness labels; verify edited or new code from source. Never fall back to grep-only because the index is stale. Manual `ontoindex analyze` is only for immediate refresh with no active job. Sub-agents never start reindex jobs; refresh-on-query covers them.

## Always Do

Use OntoIndex in this order:

1. **Explore/search** — MCP `search({action: "semantic", repo: "universo-platformo-react-contracts", query: "concept"})` to find execution flows instead of grepping.
2. **Inspect context** — MCP `inspect({action: "context", repo: "universo-platformo-react-contracts", target: "symbolName"})` for a symbol's callers, callees, and execution flows.
3. **Impact before edits** — MCP `impact({action: "symbol", repo: "universo-platformo-react-contracts", target: "symbolName", direction: "upstream"})` or CLI `ontoindex impact --repo universo-platformo-react-contracts <symbol>`; report the blast radius and MUST warn on HIGH or CRITICAL risk before editing.
4. **Verify scope before commit** — MCP `audit({action: "verify_diff", repo: "universo-platformo-react-contracts", scope: "all"})` or CLI `ontoindex detect-changes --repo universo-platformo-react-contracts` to confirm only expected symbols and execution flows changed.

## Never Do

- NEVER edit a function, class, or method without first running MCP `impact` or CLI `ontoindex impact` on it.
- NEVER ignore HIGH or CRITICAL risk warnings from impact analysis.
- NEVER rename symbols with find-and-replace — use MCP `refactor({action: "rename", ...})` which understands the call graph.
- NEVER commit changes without step 4 verification.

## Resources

| Resource                                                             | Use for                                  |
| -------------------------------------------------------------------- | ---------------------------------------- |
| `ontoindex://repo/universo-platformo-react-contracts/context`        | Codebase overview, check index freshness |
| `ontoindex://repo/universo-platformo-react-contracts/clusters`       | All functional areas                     |
| `ontoindex://repo/universo-platformo-react-contracts/processes`      | All execution flows                      |
| `ontoindex://repo/universo-platformo-react-contracts/process/{name}` | Step-by-step execution trace             |

## CLI

| Task                                         | Read this skill file                                          |
| -------------------------------------------- | ------------------------------------------------------------- |
| Start here, any task                         | `.claude/skills/ontoindex/ontoindex-navigation/SKILL.md`      |
| Understand architecture / "How does X work?" | `.claude/skills/ontoindex/ontoindex-exploring/SKILL.md`       |
| Blast radius / "What breaks if I change X?"   | `.claude/skills/ontoindex/ontoindex-impact-analysis/SKILL.md` |
| Trace bugs / "Why is X failing?"             | `.claude/skills/ontoindex/ontoindex-debugging/SKILL.md`       |
| Rename / extract / split / refactor          | `.claude/skills/ontoindex/ontoindex-refactoring/SKILL.md`     |
| Tools, resources, schema reference           | `.claude/skills/ontoindex/ontoindex-guide/SKILL.md`           |
| Index, status, clean, wiki CLI commands      | `.claude/skills/ontoindex/ontoindex-cli/SKILL.md`             |

<!-- ontoindex:end -->

## Repository Scope

This repository contains analyzed, versioned contracts and stable shared components for the current Universo Platformo React / Express / TypeScript stack. It is not a universal cross-stack specification store.

## Rules

-   Do not copy whole Platformo packages into this repository. Every export needs a documented consumer and dependency-graph justification.
-   Keep Platformo-internal runtime implementation behind Platformo APIs/adapters.
-   Use TypeScript, 2-space indentation, English comments, and centralized versions in `pnpm-workspace.yaml`.
-   New packages use dual CJS/ESM builds with format-appropriate declarations and `dist/` entry points.
-   Consumed manifests must not contain unresolved `workspace:` or `catalog:` protocols.
-   Do not weaken PNPM security/build settings to make installation pass.
-   Do not publish packages, push branches, change history, or modify releases without explicit owner approval.
-   Run package lint, tests, build and Prettier before marking work complete.
