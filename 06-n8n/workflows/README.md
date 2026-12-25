# n8n workflows (home-lab)

Backup và logic Code node cho stack `06-n8n`.

## Daily Tech News Digest — Google News

| | |
|---|---|
| **n8n ID** | `ccbznvanqQ1kqBPX` |
| **URL** | https://n8n.wmamedia.qzz.io/workflow/ccbznvanqQ1kqBPX |
| **Export JSON** | [`daily-tech-news-google-7386.workflow.json`](./daily-tech-news-google-7386.workflow.json) |
| **SDK (cũ / chưa sync 28 node)** | [`daily-tech-news-google-7386.workflow.ts`](./daily-tech-news-google-7386.workflow.ts) |

### Code trong repo (sync với node trên n8n)

- `build-tech-digest-email-html.js` → **Build Tech Digest HTML**
- `prepare-tech-url-decode.js` / `prepare-hack-url-decode.js`
- `extract-tech-publisher-url.js` / `extract-hack-publisher-url.js`
- `parse-tech-article-thumbnail.js` / `parse-hack-article-thumbnail.js`

### Backup workflow từ n8n → repo

1. Lấy JSON đầy đủ qua n8n MCP: `get_workflow_details` với `workflowId: ccbznvanqQ1kqBPX`, `detailLevel: full` (hoặc UI: workflow → ⋮ → Download).
2. Ghi ra file tạm, chạy:

```powershell
node .\06-n8n\workflows\export-workflow-json.mjs .\path\to\mcp-export.json .\06-n8n\workflows\daily-tech-news-google-7386.workflow.json
```

3. Commit + push (credential trên export chỉ là **id/tên** trên instance n8n, không chứa secret trong `parameters`).

### Restore vào n8n khác

Import `daily-tech-news-google-7386.workflow.json` → gán lại credential **OpenAI**, **SMTP** → chỉnh email `toEmail` nếu cần → test manual → publish schedule.

## AI digest (tham chiếu)

- `build-digest-email-html.js` — workflow `LuqInDj2ExjYETj1`