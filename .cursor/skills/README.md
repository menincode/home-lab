# Project skills (home-lab)

Cursor loads every `**/SKILL.md` under this folder recursively. The **skill name** is the directory that directly contains `SKILL.md` (for example `email-sequences`), not the group folder.

## Layout

```text
.cursor/skills/
├── README.md                 ← this file
├── n8n-official/             ← n8n-io/skills (15)
├── boring-marketing/         ← boringmarketer/boring-marketing-skills (32)
└── email-figma/              ← kingadow/email-design-md (4) + SETUP.md
```

## n8n-official (15)

| Skill | Focus |
|-------|--------|
| `using-n8n-skills-official` | **Start here** for any n8n / MCP work |
| `n8n-workflow-lifecycle-official` | Design, organize, finish workflows |
| `n8n-subworkflows-official` | Reusable sub-workflows |
| `n8n-expressions-official` | `{{ }}`, `$json`, `$node` |
| `n8n-node-configuration-official` | Node parameters |
| `n8n-code-nodes-official` | Code node / Edit Fields |
| `n8n-loops-official` | Loops, pagination |
| `n8n-agents-official` | n8n Agents |
| `n8n-ai-nodes-official` | AI nodes in workflows |
| `n8n-error-handling-official` | Errors, webhooks |
| `n8n-credentials-and-security-official` | Credentials |
| `n8n-binary-and-data-official` | Files, binary |
| `n8n-data-tables-official` | Data Tables |
| `n8n-debugging-official` | Debugging |
| `n8n-extending-mcp-official` | Beyond built-in MCP |

Source: [n8n-io/skills](https://github.com/n8n-io/skills)

## email-figma (4)

| Skill | Focus |
|-------|--------|
| `figma-email-readiness` | Audit Figma file (read-only) |
| `email-design` | Build email in Figma from brief + brand `EMAIL.md` |
| `email-design-review` | Blind review / score |
| `email-remix` | Re-layout an admired email in your brand |

Checklist: `email-figma/SETUP.md` (copy of `.cursor/SETUP.md`). Brand template: `docs/email-design/EMAIL.md`.

Source: [kingadow/email-design-md](https://github.com/kingadow/email-design-md)

## boring-marketing (32)

All skills sit in one flat folder so `${CLAUDE_SKILL_DIR}/../start-here/...` paths in the pack still resolve.

| Stage | Skills |
|-------|--------|
| **Start** | `start-here`, `brand-voice`, `positioning-angles`, `audience-research`, `competitive-intel` |
| **Get found** | `google-business-profile`, `local-seo-plan`, `service-area-pages`, `ai-search`, `site-audit`, `keyword-research`, `seo-content`, `programmatic-seo` |
| **Get chosen** | `reviews`, `first-screen-check`, `landing-page`, `direct-response-copy`, `lead-magnet` |
| **Get the call** | `paid-ads`, `google-ads-tracking`, `ads-incrementality-check`, `meta-ads`, `speed-to-lead`, `creative` |
| **Bring them back** | `email-sequences`, `newsletter`, `performance-review` |
| **Win clients** | `find-local-clients`, `pitch-the-fix` |
| **Market yourself** | `social-content`, `long-form-article`, `content-atomizer` |

Tools / API keys: `docs/boring-marketing/TOOLS.md`.

Source: [boringmarketer/boring-marketing-skills](https://github.com/boringmarketer/boring-marketing-skills)

## Updating a pack

Re-copy from upstream into the matching group folder (do not flatten back to `.cursor/skills/` root). For boring-marketing, keep all skills as siblings under `boring-marketing/`.