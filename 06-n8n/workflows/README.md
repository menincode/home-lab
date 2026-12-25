# n8n workflows (home-lab)

```text
workflows/
├── README.md
├── daily-tech-news-google-7386/   # Google News RSS digest (2 cột + thumb)
│   ├── workflow.json              # Import vào n8n
│   ├── workflow.ts                # SDK cũ (tham chiếu)
│   ├── code/                      # jsCode sync với Code nodes
│   └── lib/                       # helper test local
├── ai-digest-email/               # LuqInDj2ExjYETj1
├── tools/                         # Script hỗ trợ repo
│   └── export-workflow-json.mjs
└── _temp/                         # Payload MCP one-off (không runtime)
```

## Daily Tech News Digest

Chi tiết: [`daily-tech-news-google-7386/README.md`](./daily-tech-news-google-7386/README.md)

## Backup workflow → repo

1. `get_workflow_details` (`workflowId: ccbznvanqQ1kqBPX`, `detailLevel: full`) hoặc Download từ UI n8n.
2. Chạy:

```powershell
node .\06-n8n\workflows\tools\export-workflow-json.mjs .\mcp-export.json .\06-n8n\workflows\daily-tech-news-google-7386\workflow.json
```

3. Commit + push.

## Restore

Import `daily-tech-news-google-7386/workflow.json` → gán credential OpenAI + SMTP → test → publish.