// n8n Code: dark 2-column Daily Tech Digest (tech + hacking) + og:image thumbnails
const ai = $input.first().json;

function pickAiText(j) {
  if (!j) return '';
  if (typeof j.output === 'string' && j.output.trim()) return j.output;
  if (typeof j.text === 'string' && j.text.trim()) return j.text;
  return '';
}

function isGooglePlaceholderImage(url) {
  const u = String(url || '').toLowerCase();
  if (u.includes('j6_co_fbogxhri9im864nl')) return true;
  if (u.includes('lh3.googleusercontent.com') && u.includes('=s0-w')) return true;
  return false;
}

function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (isGooglePlaceholderImage(url)) return false;
  return /^https?:\/\/\S+/i.test(url.trim());
}

const aiSummary = pickAiText(ai).trim();
const techItems = ($('Aggregate Tech Articles').first().json.data || []).slice(0, 15);
const hackItems = ($('Aggregate Hacking Articles').first().json.data || []).slice(0, 15);

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightFirstWord(label, word) {
  const safe = escapeHtml(label);
  const re = new RegExp('\\b(' + word + ')\\b', 'i');
  if (!re.test(label)) return safe;
  return safe.replace(
    re,
    '<span style="background-color:#C9A227;color:#0f0f0f;padding:2px 8px;border-radius:4px;font-weight:700;">$1</span>',
  );
}

function renderThumb(imageUrl, link) {
  if (!isValidImageUrl(imageUrl)) return '';
  const src = escapeHtml(imageUrl);
  const href = escapeHtml(link || '#');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px;">
<tr><td align="center" style="padding:0;">
<a href="${href}" style="text-decoration:none;display:block;">
<img class="digest-thumb" src="${src}" alt="" width="280" style="display:block;width:100%;max-width:280px;height:auto;border:0;border-radius:10px;outline:none;" />
</a>
</td></tr>
</table>`;
}

function renderArticles(items) {
  if (!items.length) {
    return '<p style="margin:16px 0;color:#9ca3af;font-size:14px;font-family:Arial,Helvetica,sans-serif;">Không có tin.</p>';
  }
  return items
    .map((item, idx) => {
      const title = escapeHtml(item.title || 'Untitled');
      const snippet = escapeHtml(
        (item.contentSnippet || '').replace(/\s+/g, ' ').trim().slice(0, 220) ||
          'No description available.',
      );
      const link = escapeHtml(item.link || '#');
      const thumb = renderThumb(item.imageUrl, item.link);
      const border = idx < items.length - 1 ? 'border-bottom:1px solid #2d2d2d;' : '';
      return `<div style="padding:16px 0;${border}">
<h3 style="margin:0 0 10px;font-size:15px;line-height:1.35;font-weight:700;color:#ffffff;font-family:Arial,Helvetica,sans-serif;">${title}</h3>
${thumb}
<p style="margin:0 0 10px;font-size:13px;line-height:1.55;color:#a3a3a3;font-family:Arial,Helvetica,sans-serif;">${snippet}</p>
<p style="margin:0;font-size:13px;font-family:Arial,Helvetica,sans-serif;"><a href="${link}" style="color:#60a5fa;text-decoration:none;font-weight:500;">Learn more →</a></p>
</div>`;
    })
    .join('');
}

const thumbCount =
  techItems.filter((i) => isValidImageUrl(i.imageUrl)).length +
  hackItems.filter((i) => isValidImageUrl(i.imageUrl)).length;

const dateHdr = new Date().toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const introBlock = aiSummary
  ? `<tr><td colspan="3" style="padding:0 0 20px;font-family:Arial,Helvetica,sans-serif;">
<div style="padding:16px 18px;background:#1c1c1c;border:1px solid #2a2a2a;border-radius:8px;">
<p style="margin:0 0 8px;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#9ca3af;">TÓM TẮT AI</p>
<p style="margin:0;font-size:14px;line-height:1.6;color:#d1d5db;white-space:pre-wrap;">${escapeHtml(aiSummary)}</p>
</div>
</td></tr>`
  : '';

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<style type="text/css">
@media only screen and (max-width: 620px) {
  .digest-col { display:block !important; width:100% !important; max-width:100% !important; }
  .digest-gutter { display:none !important; width:0 !important; height:16px !important; }
  .digest-inner { padding-left:0 !important; padding-right:0 !important; }
  .digest-thumb { max-width:100% !important; }
}
</style>
</head>
<body style="margin:0;padding:0;background-color:#121212;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#121212;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" class="digest-inner" style="max-width:640px;width:100%;">
<tr><td style="padding:8px 8px 20px;font-family:Arial,Helvetica,sans-serif;">
<p style="margin:0 0 8px;font-size:22px;line-height:1.3;color:#ffffff;font-weight:700;">
<span style="margin-right:6px;">⚡</span>${highlightFirstWord('Daily Tech Digest', 'Daily')}
</p>
<p style="margin:0;font-size:14px;color:#9ca3af;">${escapeHtml(dateHdr)}</p>
</td></tr>
${introBlock}
<tr>
<td class="digest-col" width="48%" valign="top" style="padding:8px;vertical-align:top;font-family:Arial,Helvetica,sans-serif;">
<div style="padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid #2d2d2d;">
<p style="margin:0;font-size:16px;font-weight:700;color:#ffffff;">
<span style="margin-right:4px;">🧠</span>${highlightFirstWord('Top Tech Headlines', 'Top')}
</p>
</div>
${renderArticles(techItems)}
</td>
<td class="digest-gutter" width="4%" style="font-size:0;line-height:0;">&nbsp;</td>
<td class="digest-col" width="48%" valign="top" style="padding:8px;vertical-align:top;font-family:Arial,Helvetica,sans-serif;">
<div style="padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid #2d2d2d;">
<p style="margin:0;font-size:16px;font-weight:700;color:#ffffff;">
<span style="margin-right:4px;">🔓</span>${highlightFirstWord('Hacking & Breaches', 'Hacking')}
</p>
</div>
${renderArticles(hackItems)}
</td>
</tr>
<tr><td colspan="3" style="padding:20px 8px 0;border-top:1px solid #2d2d2d;font-size:12px;color:#6b7280;text-align:center;font-family:Arial,Helvetica,sans-serif;">
Google News · n8n
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

return [
  {
    json: {
      html,
      techCount: techItems.length,
      hackCount: hackItems.length,
      articleCount: techItems.length + hackItems.length,
      thumbCount,
      hasAiSummary: Boolean(aiSummary),
    },
  },
];