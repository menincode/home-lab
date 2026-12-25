// Shared thumbnail helpers for n8n Code nodes (paste or require logic inline)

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

/** Google News intermediate page og:image is the same G logo for every item */
function isGooglePlaceholderImage(url) {
  if (!url || typeof url !== 'string') return false;
  const u = url.toLowerCase();
  if (!u.includes('googleusercontent.com') && !u.includes('gstatic.com')) return false;
  if (u.includes('j6_co_fbogxhri9im864nl')) return true;
  if (u.includes('s0-w300') && u.includes('lh3.googleusercontent.com')) return true;
  if (/googleusercontent\.com\/[^/]*(news|favicon|logo)/i.test(u)) return true;
  return false;
}

function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (isGooglePlaceholderImage(url)) return false;
  return /^https?:\/\/\S+/i.test(url.trim());
}

module.exports = { pickImageFromHtml, isGooglePlaceholderImage, isValidImageUrl };