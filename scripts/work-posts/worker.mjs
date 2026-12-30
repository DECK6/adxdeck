import { publicNative, validSlug } from './catalog.mjs';
import { channel, videoId as idPattern, recentPublicVideos } from './youtube-public.mjs';

// The public channel is the source of truth. Never ship a list of future video IDs.
const source = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + channel;
const key = 'published-youtube-v1';

function workId(link) {
  try {
    const url = new URL(link);
    if (url.origin !== 'https://dexa.art') return;
    // Earlier uploads contain the gallery fragment. New uploads link directly to the film.
    if (url.pathname === '/works/') return url.hash.match(/^#work=([a-z0-9-]+)$/)?.[1];
    return url.pathname.match(/^\/works\/([a-z0-9-]+)(?:\/en)?\/?$/)?.[1];
  } catch { return; }
}

function singleWork(text) {
  const links = text.replaceAll('&amp;', '&').match(/https:\/\/dexa\.art\/works\/[^\s<>"']+/g) || [];
  const slugs = new Set(links.map(workId).filter(slug => slug && validSlug(slug)));
  if (slugs.size === 1) return [...slugs][0];
}

export function parseFeed(xml, now) {
  if (!xml.includes('<feed ') || !xml.includes('</feed>') ||
      !xml.split('<entry>', 1)[0].includes('<uri>https://www.youtube.com/channel/' + channel + '</uri>')) {
    throw Error('Unexpected public feed');
  }
  const entries = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1] || '';
    const published = Date.parse(entry.match(/<published>([^<]+)<\/published>/)?.[1]);
    if (!idPattern.test(id) || !entry.includes('<yt:channelId>' + channel + '</yt:channelId>') ||
        !Number.isFinite(published) || published > now) continue;
    const text = entry.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] || '';
    const slug = singleWork(text);
    if (slug) entries.push({slug, id, published});
  }
  return entries;
}

export async function publicPosts(history, requestFeed, now = Date.now()) {
  // An Atom feed is a sliding window. Keep confirmed releases when older entries roll off.
  let canWrite = true;
  const saved = await history.get(key, 'json').catch(() => { canWrite = false; return null; });
  const films = new Map(Object.entries(saved || {}).filter(([slug, entry]) =>
    validSlug(slug) && idPattern.test(entry?.id || '') && Number.isFinite(entry.published) && entry.published <= now));
  let entries = [];
  try {
    const response = await requestFeed(source, { redirect: 'manual', signal: AbortSignal.timeout(2750) });
    if (!response.ok) throw Error('Channel HTTP ' + response.status);
    const xml = await response.text();
    if (xml.length > 1024 * 1024) throw Error('Feed too large');
    entries = parseFeed(xml, now);
  } catch (error) {
    const category = /^(?:Channel HTTP \d{3}|Unexpected public feed|Feed too large)$/.test(error.message)
      ? error.message : error.name === 'TimeoutError' ? 'timeout' : 'transport ' + error.name;
    console.warn('work-feed:', category);
    try {
      const known = new Set([...films.values()].map(film => film.id));
      const videos = await recentPublicVideos(requestFeed, known, now);
      for (const {id,published,description} of videos) {
        const slug = singleWork(description);
        if (slug) entries.push({slug,id,published});
      }
    } catch (failure) {
      const label = /^(?:HTTP \d{3}|wrong channel|wrong tab|missing data|invalid data|oversize response|truncated data)$/.test(failure.message)
        ? failure.message : failure.name;
      console.warn('work-feed: public listing', label);
    }
    if (!films.size && !entries.length) throw error;
  }
  let changed = false;
  for (const {slug,id,published} of entries) {
    if ((films.get(slug)?.published ?? -1) >= published) continue;
    films.set(slug, {id,published});
    changed = true;
  }
  if (canWrite && changed) await history.put(key, JSON.stringify(Object.fromEntries(films))).catch(() => {});
  return Object.fromEntries([...films].map(([slug, film]) => [slug, film.id]));
}

export async function respond(request, env, cache, requestFeed) {
  const url = new URL(request.url);
  if (url.pathname !== '/v1/films.json') return new Response(null, { status: 404 });
  if (!['GET','HEAD'].includes(request.method)) return new Response(null, {status:405, headers:{Allow:'GET, HEAD'}});
  const cacheKey = new Request(url.origin + url.pathname);
  let response = await cache.match(cacheKey);
  if (!response) {
    const headers = {'Access-Control-Allow-Origin':'https://dexa.art','X-Content-Type-Options':'nosniff'};
    const [youtube, native] = await Promise.all([
      publicPosts(env.POSTS, requestFeed).catch(() => null),
      env.POSTS.get('published-native-v1', 'json').then(publicNative).catch(() => ({}))
    ]);
    const hasNative = Object.keys(native).length > 0;
    const data = {youtube:youtube || {}};
    if (hasNative) data.native = native;
    response = Response.json(data, {
      status:youtube || hasNative ? 200 : 503,
      headers:{...headers, 'Cache-Control':youtube ? 'public, max-age=120' : 'public, max-age=30'}
    });
    await cache.put(cacheKey, response.clone()).catch(() => {});
  }
  return request.method === 'HEAD' ? new Response(null, {status:response.status,headers:response.headers}) : response;
}

export default {
  fetch(request, env) {
    return respond(request, env, caches.default, fetch);
  }
};
