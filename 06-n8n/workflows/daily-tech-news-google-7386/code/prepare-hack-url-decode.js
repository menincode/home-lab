// n8n Code — runOnceForEachItem (after Fetch hack page HTML)
const article = $('Limit hacking headlines').item.json;
const googleHtml = String($json.data ?? $json.body ?? '');

function extractArticleId(sourceUrl) {
  const m = String(sourceUrl || '').match(/\/articles\/([^?/#]+)/);
  return m?.[1] || null;
}

const articleId = extractArticleId(article.link);
const sg = googleHtml.match(/data-n-a-sg="([^"]+)"/)?.[1] || '';
const ts = googleHtml.match(/data-n-a-ts="([^"]+)"/)?.[1] || '';

let batchBody = '';
if (articleId && sg && ts) {
  const inner = JSON.stringify([
    'garturlreq',
    [
      ['X', 'X', ['X', 'X'], null, null, 1, 1, 'US:en', null, 1, null, null, null, null, null, 0, 1],
      'X',
      'X',
      1,
      [1, 1, 1],
      1,
      1,
      null,
      0,
      0,
      null,
      0,
    ],
    articleId,
    Number(ts),
    sg,
  ]);
  batchBody = 'f.req=' + encodeURIComponent(JSON.stringify([[['Fbv4je', inner, null, '1']]]));
}

return {
  json: {
    title: article.title,
    pubDate: article.pubDate,
    link: article.link,
    contentSnippet: article.contentSnippet,
    creator: article.creator,
    batchBody,
  },
};