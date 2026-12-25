// n8n Code — runOnceForEachItem (after Batch decode hack URL)
const art = $('Prepare hack URL decode').item.json;
const batchText = String($json.data ?? $json.body ?? '');
const m = batchText.match(/garturlres[\\",\s]+(https?:\/\/[^"\\\s]+)/);
const publisherUrl = m?.[1] || '';

return {
  json: {
    title: art.title,
    pubDate: art.pubDate,
    link: art.link,
    contentSnippet: art.contentSnippet,
    creator: art.creator,
    publisherUrl,
  },
};