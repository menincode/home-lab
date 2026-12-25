import {
  workflow,
  node,
  trigger,
  sticky,
  newCredential,
  ifElse,
  languageModel,
  expr,
} from '@n8n/workflow-sdk';

const scheduleDaily = trigger({
  type: 'n8n-nodes-base.scheduleTrigger',
  version: 1.4,
  config: {
    name: 'Schedule Daily Tech News',
    parameters: {
      rule: {
        interval: [{ triggerAtHour: 8 }],
      },
    },
  },
});

// Google News HTML scrape is often blocked (429/CAPTCHA from server IPs).
// RSS keeps the same source with reliable automation (common production tweak for template 7386).
const fetchGoogleNewsRss = node({
  type: 'n8n-nodes-base.rssFeedRead',
  version: 1.2,
  config: {
    name: 'Fetch Google Tech News RSS',
    alwaysOutputData: true,
    onError: 'continueRegularOutput',
    parameters: {
      url: 'https://news.google.com/rss/search?q=technology&hl=en-US&gl=US&ceid=US:en',
    },
  },
});

const limitArticles = node({
  type: 'n8n-nodes-base.limit',
  version: 1,
  config: {
    name: 'Limit to 15 headlines',
    parameters: { maxItems: 15 },
  },
});

const aggregateArticles = node({
  type: 'n8n-nodes-base.aggregate',
  version: 1,
  config: {
    name: 'Aggregate Tech Articles',
    parameters: {
      aggregate: 'aggregateAllItemData',
      include: 'specifiedFields',
      fieldsToInclude: 'title, pubDate, link, contentSnippet, creator',
    },
  },
});

const formatNewsData = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Format Tech News Data',
    parameters: {
      mode: 'manual',
      includeOtherFields: true,
      assignments: {
        assignments: [
          {
            id: 'formatted-tech-news',
            name: 'Formatted_Tech_News',
            type: 'string',
            value: expr(
              `={{ (() => { const items = Array.isArray($json.data) ? $json.data : []; const lines = items.map((item, i) => (i + 1) + '. ' + (item.title || 'No title') + ' | ' + (item.pubDate || '') + (item.creator ? ' | ' + item.creator : '')); const body = items.slice(0, 8).map((item, i) => '=== ARTICLE ' + (i + 1) + ' ===\\nTitle: ' + (item.title || '') + '\\nDate: ' + (item.pubDate || '') + '\\nSnippet: ' + (item.contentSnippet || '')).join('\\n\\n'); return 'DAILY TECH NEWS SUMMARY - ' + $now.setZone('Asia/Ho_Chi_Minh').toFormat('dd/MM/yyyy') + '\\n========================================================\\n\\nSource: Google News RSS — Technology\\nExtracted at: ' + $now.setZone('Asia/Ho_Chi_Minh').toFormat('HH:mm') + '\\n\\n📰 HEADLINES:\\n' + (lines.join('\\n') || 'No titles found') + '\\n\\n📄 CONTENT FOR AI:\\n' + (body || 'No article content found'); })() }}`,
            ),
          },
          {
            id: 'article-count',
            name: 'Article_Count',
            type: 'number',
            value: expr(
              `={{ Array.isArray($json.data) ? $json.data.length : 0 }}`,
            ),
          },
        ],
      },
    },
  },
});

const checkNewsFound = ifElse({
  version: 2.4,
  config: {
    name: 'Check if News Found',
    parameters: {
      conditions: {
        options: {
          caseSensitive: true,
          leftValue: '',
          typeValidation: 'strict',
        },
        combinator: 'and',
        conditions: [
          {
            id: 'has-articles',
            leftValue: expr('={{ $json.Article_Count }}'),
            rightValue: 1,
            operator: { type: 'number', operation: 'gte' },
          },
        ],
      },
    },
  },
});

const openAiModel = languageModel({
  type: '@n8n/n8n-nodes-langchain.lmChatOpenAi',
  version: 1.3,
  config: {
    name: 'OpenAI Tech News Model',
    parameters: {
      model: { __rl: true, mode: 'list', value: 'gpt-4o-mini', cachedResultName: 'gpt-4o-mini' },
      responsesApiEnabled: false,
      options: { temperature: 0.3, maxTokens: 900 },
    },
    credentials: { openAiApi: newCredential('OpenAI account') },
  },
});

const aiAnalyzer = node({
  type: '@n8n/n8n-nodes-langchain.agent',
  version: 3.1,
  config: {
    name: 'AI Tech News Analyzer',
    executeOnce: true,
    parameters: {
      promptType: 'define',
      text: expr(
        `={{ 'Analyze and summarize today\\'s tech news (write in Vietnamese for the reader, keep source names in English when needed):\\n\\n' + $json.Formatted_Tech_News }}`,
      ),
      hasOutputParser: false,
      options: {
        systemMessage: `You are a tech industry analyst and news curator. Summarize the latest technology news into a concise daily briefing for tech professionals.

Include:
1. KEY TECH TRENDS — 2-3 major themes
2. MAJOR ANNOUNCEMENTS — product launches, M&A, company news
3. INDUSTRY IMPACT — brief ecosystem impact
4. EMERGING TECH — AI, cloud, security, etc.
5. WHAT TO WATCH — next 24-48 hours

Professional, accessible tone. Max 350 words. Use plain text with short sections (labels in CAPS), no Markdown headings (#) or bold (**).`,
        enableStreaming: false,
        maxIterations: 3,
      },
    },
    subnodes: { model: openAiModel },
  },
});

const sendDigestEmail = node({
  type: 'n8n-nodes-base.emailSend',
  version: 2.1,
  config: {
    name: 'Send Tech News Email',
    parameters: {
      fromEmail: 'noreply@n8n.wmamedia.qzz.io',
      toEmail: 'toinv.dev@gmail.com',
      subject: expr(
        `={{ '🌐 Daily Tech News Summary — ' + $now.setZone('Asia/Ho_Chi_Minh').toFormat('dd/MM/yyyy') }}`,
      ),
      emailFormat: 'text',
      text: expr('={{ $json.output }}'),
      options: { appendAttribution: false },
    },
    credentials: { smtp: newCredential('SMTP account') },
  },
});

const sendErrorAlert = node({
  type: 'n8n-nodes-base.emailSend',
  version: 2.1,
  config: {
    name: 'Send Error Alert',
    parameters: {
      fromEmail: 'noreply@n8n.wmamedia.qzz.io',
      toEmail: 'toinv.dev@gmail.com',
      subject: '⚠️ Tech News Workflow Alert — No Articles Found',
      emailFormat: 'text',
      text: expr(
        `={{ 'The daily tech news workflow ran but found no articles to process.\\n\\nPossible causes:\\n- Google News HTML structure changed\\n- Network connectivity\\n- CSS selectors need update\\n\\nTime: ' + $now.setZone('Asia/Ho_Chi_Minh').toFormat('ff') }}`,
      ),
      options: { appendAttribution: false },
    },
    credentials: { smtp: newCredential('SMTP account') },
  },
});

const workflowInfo = sticky(
  '🚀 Daily Tech News (n8n template 7386)\n\n• Google News RSS technology — 8:00 Asia/Ho_Chi_Minh\n• OpenAI summary (thay Llama/Ollama)\n• Email digest + alert khi không có tin',
  [],
  { color: 5, width: 420, height: 320 },
);

export default workflow(
  'daily-tech-news-google-7386',
  'Daily Tech News Digest - Google News',
  {
    settings: { timezone: 'Asia/Ho_Chi_Minh', executionOrder: 'v1' },
  },
)
  .add(workflowInfo)
  .add(scheduleDaily)
  .to(fetchGoogleNewsRss)
  .to(limitArticles)
  .to(aggregateArticles)
  .to(formatNewsData)
  .to(
    checkNewsFound
      .onTrue(aiAnalyzer.to(sendDigestEmail))
      .onFalse(sendErrorAlert),
  );