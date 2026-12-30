// The public Atom endpoint can fail during a release. Only consider uploads
// listed on this channel's Videos tab and confirmed by their own public player.
export const channel = 'UCql4ECTCGjDx5jFG65SIyZg';
export const videoId = /^[\w-]{11}$/;
const base = 'https://www.youtube.com';

function pageData(html, name) {
  // Do not execute scripts or assume that the JSON is the only assignment.
  const marker = 'var ' + name + ' = ';
  const at = html.indexOf(marker);
  if (at < 0) throw Error('missing data');
  const start = at + marker.length;
  if (html[start] !== '{') throw Error('invalid data');
  let depth = 0;
  let quoted = false;
  for (let i = start; i < html.length; i++) {
    const char = html[i];
    if (quoted && char === '\\') { i++; continue; }
    if (char === '"') quoted = !quoted;
    if (quoted) continue;
    if (char === '{') depth++;
    if (char === '}' && --depth === 0) return JSON.parse(html.slice(start,i+1));
  }
  throw Error('truncated data');
}

async function readPage(request, path, variable) {
  const response = await request(base + path, {redirect:'manual',signal:AbortSignal.timeout(2500)});
  if (!response.ok) throw Error('HTTP ' + response.status);
  const html = await response.text();
  if (html.length > 4 * 1024 * 1024) throw Error('oversize response');
  return pageData(html, variable);
}

async function publicIds(request) {
  const data = await readPage(request, '/channel/' + channel + '/videos', 'ytInitialData');
  if (data.metadata?.channelMetadataRenderer?.externalId !== channel) throw Error('wrong channel');
  const tabs = data.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
  const tab = tabs.find(t=>t.tabRenderer?.selected)?.tabRenderer;
  const path = tab?.endpoint?.commandMetadata?.webCommandMetadata?.url;
  if (!path?.endsWith('/videos')) throw Error('wrong tab');
  const ids = new Set();
  for (const row of tab.content?.richGridRenderer?.contents || []) {
    const tile = row.richItemRenderer?.content;
    const card = tile?.lockupViewModel;
    const id = card?.contentType === 'LOCKUP_CONTENT_TYPE_VIDEO' ? card.contentId : tile?.videoRenderer?.videoId;
    if (typeof id === 'string' && videoId.test(id)) ids.add(id);
  }
  return [...ids];
}

async function watch(request, id, now) {
  const data = await readPage(request, '/watch?v=' + id, 'ytInitialPlayerResponse');
  const film = data.videoDetails;
  const meta = data.microformat?.playerMicroformatRenderer;
  const published = Date.parse(meta?.publishDate);
  if (film?.videoId !== id || film.channelId !== channel || film.isPrivate !== false ||
      film.isUpcoming || film.isLiveContent || meta?.isUnlisted !== false ||
      data.playabilityStatus?.status !== 'OK' || !Number.isFinite(published) || published > now ||
      typeof film.shortDescription !== 'string') return null;
  return {id,published,description:film.shortDescription};
}

export async function recentPublicVideos(request, known, now) {
  const ids = await publicIds(request);
  const pending = ids.filter(id=>!known.has(id)).slice(0,3);
  const results = await Promise.allSettled(pending.map(id=>watch(request,id,now)));
  const videos = results.flatMap(row => row.status === 'fulfilled' && row.value ? [row.value] : []);
  if (pending.length && !videos.length) console.warn('work-feed: no confirmed public player');
  return videos;
}
