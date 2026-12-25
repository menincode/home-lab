// n8n Code node: Build digest email HTML (paste into node or keep as reference)
const ai = $input.first().json;

function pickAiText(j) {
  if (!j) return '';
  if (typeof j.text === 'string' && j.text.trim()) return j.text;
  if (typeof j.output === 'string' && j.output.trim()) return j.output;
  if (j.message?.content) return String(j.message.content);
  if (Array.isArray(j.output)) {
    for (const o of j.output) {
      const t = o?.content?.[0]?.text;
      if (typeof t === 'string' && t.trim()) return t;
    }
  }
  return '';
}

let bodyText = pickAiText(ai).trim();

const agg = $('Aggregate').first().json;
const items = Array.isArray(agg.data) ? agg.data : [];

function stripHtml(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function field(block, label) {
  const lines = block.split('\n');
  for (const line of lines) {
    const re = new RegExp('^' + label + '\\s*:\\s*(.+)$', 'i');
    const m = line.match(re);
    if (m) return m[1].trim();
  }
  return '';
}

const articles = [];

if (bodyText) {
  const chunks = bodyText.split(/\n(?=(?:\d+\.\s*)?Tiêu đề\s*:)/i).filter((c) => c.trim());
  for (const chunk of chunks) {
    const title = field(chunk, 'Tiêu đề');
    if (!title && !/tiêu đề\s*:/i.test(chunk)) continue;
    articles.push({
      title: title || chunk.split('\n')[0].replace(/^\d+\.\s*/, '').trim(),
      date: field(chunk, 'Ngày xuất bản') || 'Không rõ',
      author: field(chunk, 'Tác giả') || 'Không rõ',
      summary: field(chunk, 'Tóm tắt') || field(chunk, 'Nội dung'),
      source: field(chunk, 'Nguồn') || '',
    });
  }
}

if (articles.length === 0 && items.length) {
  for (const item of items.slice(0, 5)) {
    articles.push({
      title: item.title || 'Không có tiêu đề',
      date: item.pubDate || 'Không rõ',
      author: item.author || 'Không rõ',
      summary: stripHtml(item.conteudo).slice(0, 320),
      source: '',
    });
  }
}

const dateHdr = new Date().toLocaleDateString('vi-VN', {
  weekday: 'long',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const cards = articles
  .map(
    (a, i) => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;border:1px solid #e3e8f0;border-radius:12px;overflow:hidden;">
<tr><td style="padding:20px 22px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;">
<div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#2563eb;margin-bottom:8px;">Tin ${i + 1}</div>
<h2 style="margin:0 0 10px;font-size:17px;line-height:1.35;color:#172033;">${escapeHtml(a.title)}</h2>
<p style="margin:0 0 6px;font-size:13px;color:#5b6478;"><strong style="color:#172033;">Ngày xuất bản:</strong> ${escapeHtml(a.date)}</p>
<p style="margin:0 0 10px;font-size:13px;color:#5b6478;"><strong style="color:#172033;">Tác giả:</strong> ${escapeHtml(a.author)}</p>
<p style="margin:0;font-size:14px;line-height:1.65;color:#334155;">${escapeHtml(a.summary || 'Đang cập nhật tóm tắt.')}</p>
${a.source ? `<p style="margin:10px 0 0;font-size:12px;color:#748096;"><strong>Nguồn:</strong> ${escapeHtml(a.source)}</p>` : ''}
</td></tr></table>`,
  )
  .join('');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f6fb;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fb;padding:32px 16px;">
<tr><td align="center">
<table role="presentation" width="680" cellpadding="0" cellspacing="0" style="max-width:680px;width:100%;background:#ffffff;border:1px solid #e3e8f0;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px rgba(23,32,51,.08);">
<tr><td style="padding:28px 32px;background:linear-gradient(135deg,#172554,#2563eb);color:#ffffff;font-family:Arial,Helvetica,sans-serif;">
<div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;opacity:.78;">Daily AI News Digest</div>
<h1 style="margin:8px 0 4px;font-size:26px;line-height:1.2;">Bản tin AI hằng ngày</h1>
<div style="font-size:14px;opacity:.88;">${escapeHtml(dateHdr)}</div>
</td></tr>
<tr><td style="padding:24px 32px;font-family:Arial,Helvetica,sans-serif;">
${cards || '<p style="color:#b42318;margin:0;">Không có tin để hiển thị hôm nay.</p>'}
</td></tr>
<tr><td style="padding:18px 32px;border-top:1px solid #edf0f5;color:#748096;font-size:12px;font-family:Arial,Helvetica,sans-serif;text-align:center;">Tổng hợp tự động từ các nguồn RSS AI · n8n</td></tr>
</table></td></tr></table></body></html>`;

return [{ json: { html, articleCount: articles.length, aiTextLength: bodyText.length } }];