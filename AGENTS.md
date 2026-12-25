# Agent instructions (home-lab)

This project uses n8n. When working with workflows, nodes, expressions, or the n8n MCP tools, always start by loading the `using-n8n-skills-official` meta-skill and follow its routing into the matching capability skill before acting.

Official skill pack: [n8n-io/skills](https://github.com/n8n-io/skills) → `.cursor/skills/n8n-official/`. Index: `.cursor/skills/README.md`.

MCP: `n8n-mcp` in `.cursor/mcp.json` → instance `https://n8n.wmamedia.qzz.io` (Settings → Instance-level MCP).

## Email design (Figma)

Pack: [kingadow/email-design-md](https://github.com/kingadow/email-design-md) → `.cursor/skills/email-figma/`.

- Brand template: copy `docs/email-design/EMAIL.md` and fill in for your brand.
- Figma setup checklist: `.cursor/skills/email-figma/SETUP.md` (also `.cursor/SETUP.md`, `docs/email-design/SETUP.md`).
- Limonaia worked example: `docs/email-design/examples-limonaia/`.
- Before Figma MCP calls: load `figma-use` (Figma plugin skill). Needs Figma MCP with write access for design skills.

For **HTML email in n8n** (not Figma), use `n8n-email-template` instead.

## Marketing email & copy (Boring Marketing)

Pack: [boringmarketer/boring-marketing-skills](https://github.com/boringmarketer/boring-marketing-skills) — 32 skills in `.cursor/skills/boring-marketing/` (MIT).

**Email-focused:** `email-sequences` (welcome, nurture, quote follow-up, cold outbound, deliverability preflight), `newsletter`.

**Onboard a business first:** run `start-here` — it writes `./brand/` or `./brands/<slug>/` files other skills read (`voice-profile`, positioning, VOC). Optional: `MARKETING.md` at repo root.

**Optional ESP keys** (see `docs/boring-marketing/TOOLS.md`): `KIT_API_KEY`, `BEEHIIV_API_KEY`, `LOOPS_API_KEY`, `RESEND_API_KEY`, etc.

**How this differs:** kingadow = Figma design system; boring = sequences/copy + brand context; `n8n-email-template` = HTML bodies inside n8n nodes.