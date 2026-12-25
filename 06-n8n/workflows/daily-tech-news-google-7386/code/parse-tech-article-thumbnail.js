// n8n Code — runOnceForEachItem (after Fetch tech publisher HTML)
const art = $('Extract tech publisher URL').item.json;
const pubHtml = String($json.data ?? $json.body ?? '');

function pickImageFromHtml(html) {
  const s = String(html || '');
  const patterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/i,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image(?::src)?["']/i,
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m?.[1]) return m[1].trim();
  }
  return '';
}

function isGooglePlaceholderImage(url) {
  if (!url) return true;
  const u = String(url).toLowerCase();
  if (u.includes('j6_co_fbogxhri9im864nl')) return true;
  if (u.includes('lh3.googleusercontent.com') && u.includes('=s0-w')) return true;
  return false;
}

let imageUrl = '';
const candidate = pickImageFromHtml(pubHtml);
if (candidate && !isGooglePlaceholderImage(candidate)) imageUrl = candidate;

return {
  json: {
    title: art.title,
    pubDate: art.pubDate,
    link: art.link,
    contentSnippet: art.contentSnippet,
    creator: art.creator,
    imageUrl,
  },
};