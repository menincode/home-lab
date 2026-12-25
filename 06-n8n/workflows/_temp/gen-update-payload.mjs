import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const js = fs
  .readFileSync(path.join(dir, '..', 'ai-digest-email', 'build-digest-email-html.js'), 'utf8')
  .replace(/^\/\/[^\n]*\n/, '');

const userContentExpr =
  "={{ (() => { const data = ($json.data || []).map((item) => ({ title: item.title, pubDate: item.pubDate, author: item.author, excerpt: String(item.conteudo || '').replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 380) })); return 'Chọn 3–5 tin AI nổi bật. Viết tiếng Việt. Mỗi tin các dòng: Tiêu đề, Ngày xuất bản, Tác giả, Tóm tắt (2-3 câu), Nguồn. Không Markdown.\\n\\n' + JSON.stringify(data); })() }}";

const payload = {
  workflowId: 'LuqInDj2ExjYETj1',
  versionName: 'Fix empty email body',
  versionDescription:
    'Add Code node for table-based HTML digest with RSS fallback; shorten OpenAI input; email reads $json.html',
  skillsUsed: ['using-n8n-skills-official', 'n8n-code-nodes-official'],
  operations: [
    {
      type: 'removeConnection',
      source: 'OpenAI Summary',
      target: 'Send AI digest by Email',
    },
    {
      type: 'addNode',
      node: {
        name: 'Build digest email HTML',
        type: 'n8n-nodes-base.code',
        typeVersion: 2,
        position: [704, -128],
        parameters: {
          mode: 'runOnceForAllItems',
          language: 'javaScript',
          jsCode: js,
        },
      },
    },
    {
      type: 'addConnection',
      source: 'OpenAI Summary',
      target: 'Build digest email HTML',
    },
    {
      type: 'addConnection',
      source: 'Build digest email HTML',
      target: 'Send AI digest by Email',
    },
    {
      type: 'setNodeParameter',
      nodeName: 'Send AI digest by Email',
      path: '/html',
      value: '={{ $json.html }}',
    },
    {
      type: 'updateNodeParameters',
      nodeName: 'OpenAI Summary',
      parameters: {
        modelId: {
          __rl: true,
          mode: 'list',
          value: 'gpt-4o-mini',
          cachedResultName: 'gpt-4o-mini',
        },
        options: {
          instructions:
            'Bạn là biên tập viên tin AI. Trả lời ngay nội dung cuối (không suy luận dài). Không Markdown. Chỉ dùng dữ liệu đầu vào.',
          maxTokens: 900,
          temperature: 0.2,
          store: false,
        },
        responses: {
          values: [
            {
              type: 'text',
              role: 'user',
              content: userContentExpr,
            },
          ],
        },
      },
    },
    {
      type: 'setNodeParameter',
      nodeName: 'Limit',
      path: '/maxItems',
      value: 6,
    },
  ],
};

const out = path.join(dir, 'update-payload.json');
fs.writeFileSync(out, JSON.stringify(payload));
console.log('wrote', out, fs.statSync(out).size);