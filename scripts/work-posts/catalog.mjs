// Only canonical public post URLs belong in the site catalog. Capture just the
// platform identifier for the public service, never a caption or review record.
export const networks = [
  ['YouTube', /^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/],
  ['Instagram', /^https:\/\/www\.instagram\.com\/dexaart\/((?:reel|p)\/[\w-]{1,64})\/$/],
  ['LinkedIn', /^https:\/\/www\.linkedin\.com\/feed\/update\/urn:li:((?:activity|ugcPost):\d{1,22})\/$/],
  ['Threads', /^https:\/\/www\.threads\.com\/@dexaart\/post\/([\w-]{1,64})$/]
];

export const validSlug = slug => typeof slug === 'string' && slug.length <= 100 &&
  /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !(slug in Object.prototype);

function identify(url) {
  for (const [name, pattern] of networks) {
    const match = typeof url === 'string' && url.match(pattern);
    if (match) return [name.toLowerCase(), match[1]];
  }
  throw Error('Expected a canonical DEXA post URL');
}

export function mergeProof(catalog, rows, now = Date.now()) {
  const result = structuredClone(catalog);
  if (!Array.isArray(rows) || !rows.length) throw Error('No confirmed posts supplied');
  for (const row of rows) {
    const film = result.works.find(item => item.id === row.id);
    const at = Date.parse(row.checkedAt);
    if (!film || row.author !== true || row.same !== true || row.title !== true ||
        !Number.isInteger(row.video) || row.video < 1 || !Number.isFinite(at) || at > now) {
      throw Error('Missing publication evidence for ' + row.id);
    }
    const [service] = identify(row.url);
    if (service === 'youtube') throw Error('The public channel feed verifies YouTube');
    const links = new Map((film.social || []).map(url => [identify(url)[0],url]));
    if (links.has(service) && links.get(service) !== row.url) {
      throw Error('Refusing to replace an existing ' + service + ' link for ' + film.id);
    }
    links.set(service, row.url);
    film.social = networks.map(([name]) => links.get(name.toLowerCase())).filter(Boolean);
  }
  return result;
}

export function nativeManifest(catalog) {
  const result = {};
  for (const film of catalog.works) {
    if (!validSlug(film.id)) throw Error('Unexpected work ID');
    const native = (film.social || []).map(identify).filter(([name]) => name !== 'youtube');
    if (new Set(native.map(([name]) => name)).size !== native.length) throw Error('Duplicate service for ' + film.id);
    if (native.length) result[film.id] = Object.fromEntries(native);
  }
  return result;
}

export function publicNative(saved) {
  const result = {};
  const fields = {
    instagram:/^(?:reel|p)\/[\w-]{1,64}$/,
    linkedin:/^(?:activity|ugcPost):\d{1,22}$/,
    threads:/^[\w-]{1,64}$/
  };
  for (const [slug, row] of Object.entries(saved || {})) {
    if (!validSlug(slug)) continue;
    for (const [name, pattern] of Object.entries(fields)) {
      const code = row?.[name];
      if (typeof code === 'string' && pattern.test(code)) (result[slug] ??= {})[name] = code;
    }
  }
  return result;
}
