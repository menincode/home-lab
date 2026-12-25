// Google News RSS article link -> publisher URL (sync base64 path + optional async batch)
// Ref: https://gist.github.com/taylorludwig/28b0370c983a3f01dadd1d8b2cf6af3a

function extractArticleId(sourceUrl) {
  try {
    const url = new URL(sourceUrl);
    const parts = url.pathname.split('/').filter(Boolean);
    const idx = parts.indexOf('articles');
    if (url.hostname !== 'news.google.com' || idx < 0 || !parts[idx + 1]) return null;
    return parts[idx + 1].split('?')[0];
  } catch {
    return null;
  }
}

function decodeBase64ArticleId(base64) {
  if (!base64 || !/^[A-Za-z0-9+/=_-]+$/.test(base64)) return null;
  let str;
  try {
    const b64 = base64.replace(/-/g, '+').replace(/_/g, '/');
    str = Buffer.from(b64, 'base64').toString('binary');
  } catch {
    return null;
  }

  const prefix = Buffer.from([0x08, 0x13, 0x22]).toString('binary');
  if (str.startsWith(prefix)) str = str.slice(prefix.length);

  const suffix = Buffer.from([0xd2, 0x01, 0x00]).toString('binary');
  if (str.endsWith(suffix)) str = str.slice(0, -suffix.length);

  if (!str.length) return null;
  const bytes = Uint8Array.from(str, (c) => c.charCodeAt(0));
  let len = bytes[0];
  let start = 1;
  if (len >= 0x80 && bytes.length > 2) {
    len = bytes[1];
    start = 2;
  }
  const decoded = str.substring(start, start + len);
  if (/^https?:\/\//i.test(decoded)) return decoded;
  if (decoded.startsWith('AU_yqL') || decoded.startsWith('CBMi')) return null;
  return null;
}

async function fetchDecodedBatchExecute(httpRequest, articleId) {
  const s =
    '[[["Fbv4je","[\\"garturlreq\\",[[\\"en-US\\",\\"US\\",[\\"FINANCE_TOP_INDICES\\",\\"WEB_TEST_1_0_0\\"],null,null,1,1,\\"US:en\\",null,180,null,null,null,null,null,0,null,null,[1608992183,723341000]],\\"en-US\\",\\"US\\",1,[2,3,4,8],1,0,\\"655000234\\",0,0,null,0],\\"' +
    articleId +
    '\\"]",null,"generic"]]]';

  const raw = await httpRequest({
    method: 'POST',
    url: 'https://news.google.com/_/DotsSplashUi/data/batchexecute?rpcids=Fbv4je',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
      Referer: 'https://news.google.com/',
      'User-Agent': 'Mozilla/5.0 (compatible; DailyTechDigest/1.0)',
    },
    body: 'f.req=' + encodeURIComponent(s),
    timeout: 12000,
    json: false,
    ignoreHttpStatusErrors: true,
  });

  const text = String(raw);
  const header = '["garturlres","';
  const footer = '",';
  const hi = text.indexOf(header);
  if (hi < 0) return null;
  const start = hi + header.length;
  const end = text.indexOf(footer, start);
  if (end < 0) return null;
  return text.slice(start, end).replace(/\\u003a/g, ':').replace(/\\\//g, '/');
}

/**
 * @param {string} sourceUrl Google News articles/... link from RSS
 * @param {(opts: object) => Promise<unknown>} httpRequest n8n this.helpers.httpRequest
 */
async function decodeGoogleNewsUrl(sourceUrl, httpRequest) {
  const articleId = extractArticleId(sourceUrl);
  if (!articleId) return sourceUrl;

  const direct = decodeBase64ArticleId(articleId);
  if (direct) return direct;

  if (!httpRequest) return null;

  try {
    const batch = await fetchDecodedBatchExecute(httpRequest, articleId);
    if (batch && /^https?:\/\//i.test(batch)) return batch;
  } catch {
    /* batch decode failed */
  }

  return null;
}

module.exports = {
  decodeGoogleNewsUrl,
  extractArticleId,
  decodeBase64ArticleId,
};