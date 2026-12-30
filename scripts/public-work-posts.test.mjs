import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFeed, publicPosts, respond } from './work-posts/worker.mjs';

const channel = 'UCql4ECTCGjDx5jFG65SIyZg';
const now = Date.parse('2026-12-30T03:59:00Z');
const post = (link, id = 'qF2BHRS4LeE', published = '2026-12-30T00:14:34Z', author = channel) =>
  `<entry><yt:videoId>${id}</yt:videoId><yt:channelId>${author}</yt:channelId>
  <published>${published}</published><media:group><media:description>DECK
  ${link}
  #MediaArt</media:description></media:group></entry>`;
const feed = (...posts) => `<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015"><author><uri>https://www.youtube.com/channel/${channel}</uri></author>${posts.join('')}</feed>`;
const origin = 'https://dexa.art/works/';
const live = post(origin + '?lang=en#work=when-we-sang');
const next = post(origin + 'four-days-the-forest-walked/en/', 'ExampleA_01', '2026-12-30T04:00:00Z');

test('a scheduled upload needs public evidence, the right channel, one exact work address and a past publication date', () => {
  const xml = feed(live, next,
    post(origin + '#work=other', 'ExampleB_02', '2026-12-20T12:00:00Z', 'someone-else'),
    post(origin + '../unsafe/'), post(origin + 'missing-date/', 'ExampleB_02', 'none'),
    post('https://example.net/works/other/'), post(origin + 'one/ and ' + origin + 'two/'),
    post(origin + 'bad-id/', 'bad/format!'), post(origin + 'constructor/'));
  assert.deepEqual(parseFeed(xml, now).map(x => x.slug), ['when-we-sang']);
  assert.deepEqual(parseFeed(xml, now + 61000).map(x => x.slug), ['when-we-sang','four-days-the-forest-walked']);
  assert.deepEqual(parseFeed(feed(post(origin + 'ink-breath/'), post(origin + '#work=gyeol')), now).map(x => x.slug), ['ink-breath','gyeol']);
  assert.throws(() => parseFeed('<html>unavailable</html>', now));
  assert.throws(() => parseFeed(feed(live).replace(channel, 'other'), now));
});

function store() {
  const data = new Map();
  return {
    writes: 0,
    get: async key => data.has(key) ? JSON.parse(data.get(key)) : null,
    async put(key, value) { data.set(key, value); this.writes++; }
  };
}

test('public post lookup keeps confirmed history outside the feed, tolerates outages and writes only changes', async () => {
  const history = store();
  const read = (body, at = now) => publicPosts(history, async (url, options) => {
    assert.equal(url, 'https://www.youtube.com/feeds/videos.xml?channel_id=' + channel);
    assert.equal(options.redirect, 'manual', 'the worker must reject redirects without a runtime compatibility flag');
    return new Response(body);
  }, at);
  const expected = { 'when-we-sang': 'qF2BHRS4LeE' };
  assert.deepEqual(await read(feed(live, next)), expected);
  assert.deepEqual(await read(feed(live, next)), expected);
  assert.equal(history.writes, 1);
  const both = { ...expected, 'four-days-the-forest-walked':'ExampleA_01' };
  assert.deepEqual(await read(feed(next), now + 61000), both);
  assert.deepEqual(await read('<html>try again</html>', now + 62000), both);
  assert.deepEqual(await publicPosts(history, async () => {throw Error('offline');}, now + 64000), both);
  assert.equal(history.writes, 2);
  await assert.rejects(publicPosts(store(), async () => new Response('No', {status:503}), now));
});

test('only a public read endpoint exists, with a stable cache key and bounded response', async () => {
  const memory = new Map();
  const cache = { match: async key => memory.get(key.url)?.clone(), put: async (key,r) => memory.set(key.url,r) };
  const env = { POSTS:store() };
  let calls = 0;
  const run = (path, method = 'GET') => respond(new Request('https://example.workers.dev'+path,{method}),env,cache,async () => {calls++;return new Response(feed(live));});
  assert.equal((await run('/v1/films.json', 'POST')).status,405);
  assert.equal((await run('/admin')).status,404);
  assert.equal(calls,0);
  const result = await run('/v1/films.json');
  assert.equal(result.headers.get('access-control-allow-origin'), 'https://dexa.art');
  assert.deepEqual(await result.json(), {youtube:{'when-we-sang':'qF2BHRS4LeE'}});
  assert.equal((await run('/v1/films.json?ignored=1','HEAD')).status,200);
  assert.equal(calls,1);
});

import fs from 'node:fs';
import vm from 'node:vm';

test('live posts fill all matching cards once in order, invalid and unconfirmed IDs stay absent', async () => {
  const rows = ['ink-breath','ink-breath','gyeol','seoul-underside','when-we-sang'].map((filmSocials,i) => ({
    dataset:{filmSocials,filmTitle:'Work '+i}, hidden:i!==4,
    children:i===4?[{href:'https://www.youtube.com/watch?v=qF2BHRS4LeE'}]:[],
    querySelectorAll() { return this.children; },
    insertBefore(a, next) { this.children.splice(next ? this.children.indexOf(next) : this.children.length,0,a); }
  }));
  let upcoming = {};
  let native = {};
  const events = {};
  const callbacks = [];
  const doc = {
    hidden:false,
    querySelectorAll() { return rows; },
    addEventListener(name,fn) { events[name]=fn; },
    createElement() { return {setAttribute(k,v){this[k]=v;}}; }
  };
  vm.runInNewContext(fs.readFileSync(new URL('../works/posts.js',import.meta.url),'utf8'), {
    document:doc, window:{addEventListener(name,fn){events[name]=fn;}},
    setTimeout(fn) {callbacks.push(fn);return 1;}, clearTimeout(){}, AbortSignal,
    fetch:async()=>({ok:true,json:async()=>({youtube:upcoming,native})})
  });
  await new Promise(done=>setImmediate(done));
  assert.equal(rows[0].children.length,0);
  upcoming = {'ink-breath':'ExampleA_01',gyeol:'javascript:alert(1)','when-we-sang':'ExampleB_02'};
  await callbacks.shift()();
  for (const row of rows.slice(0,2)) {
    assert.equal(row.hidden,false);
    assert.equal(row.children.length,1);
    assert.equal(row.children[0].href,'https://www.youtube.com/watch?v=ExampleA_01');
    assert.equal(row.children[0].target,'_blank');
    assert.equal(row.children[0].rel,'noopener noreferrer');
    assert.match(row.children[0].innerHTML,/#social-youtube/);
  }
  assert.ok(rows[2].hidden && rows[3].hidden);
  assert.equal(rows[4].children[0].href,'https://www.youtube.com/watch?v=qF2BHRS4LeE');
  native = {
    'ink-breath':{threads:'ExampleB_02',instagram:'reel/ExampleA_01',linkedin:'activity:1234567890123456789'},
    gyeol:{instagram:'../invalid',linkedin:'javascript:alert(1)',threads:'https://invalid.example/'},
    'seoul-underside':{instagram:'reel/ExampleA_01',threads:'ExampleB_02'}
  };
  await events.visibilitychange();
  for (const row of rows.slice(0,2)) {
    assert.deepEqual(row.children.map(a=>a.href),[
      'https://www.youtube.com/watch?v=ExampleA_01',publicReel,publicActivity,publicThread]);
  }
  assert.ok(rows[2].hidden);
  assert.equal(rows[3].hidden,false);
  upcoming['seoul-underside']='ExampleC_03';
  native['seoul-underside'].linkedin='activity:1234567890123456789';
  await events.visibilitychange();
  await events.visibilitychange();
  assert.equal(rows[1].children.length,4);
  assert.deepEqual(rows[3].children.map(a=>a.href),[
    'https://www.youtube.com/watch?v=ExampleC_03',publicReel,publicActivity,publicThread]);
  for (const [index, label] of ['YouTube','Instagram','LinkedIn','Threads'].entries()) {
    const link = rows[3].children[index];
    assert.equal(link.innerHTML.split('</svg>')[1],label);
    assert.ok(link.innerHTML.includes('#social-'+label.toLowerCase()));
    assert.equal(link['aria-label'],label+' · Work 3');
  }
});

import { mergeProof, nativeManifest, publicNative } from './work-posts/catalog.mjs';

const publicReel = 'https://www.instagram.com/dexaart/reel/ExampleA_01/';
const publicThread = 'https://www.threads.com/@dexaart/post/ExampleB_02';
const publicActivity = 'https://www.linkedin.com/feed/update/urn:li:activity:1234567890123456789/';
const proof = (url, extra = {}) => ({
  id:'example', url, same:true, title:true, author:true, video:1,
  checkedAt:'2026-12-30T04:01:00Z', ...extra
});

test('verified native posts fill missing services exactly once in stable order after release', () => {
  const catalog = {works:[{id:'example',social:['https://www.youtube.com/watch?v=qF2BHRS4LeE']}]};
  const input = [proof(publicThread), proof(publicReel), proof(publicActivity)];
  const at = now + 121000;
  const result = mergeProof(catalog, input, at);
  assert.equal(catalog.works[0].social.length,1,'do not partially patch the input');
  assert.deepEqual(result.works[0].social.slice(1),[publicReel,publicActivity,publicThread]);
  assert.deepEqual(mergeProof(result,input,at),result);
  assert.deepEqual(nativeManifest(result),{example:{
    instagram:'reel/ExampleA_01',linkedin:'activity:1234567890123456789',threads:'ExampleB_02'
  }});
  for (const row of [
    proof(publicReel,{author:false}),proof(publicReel,{title:false}),proof(publicReel,{video:0}),
    proof(publicReel,{same:false}),proof(publicReel,{id:'no-such-film'}),
    proof(publicReel,{checkedAt:'never'}),proof(publicReel,{checkedAt:'2030-01-01T00:00:00Z'}),
    proof(publicReel.replace('/dexaart/','/someone/')),proof(publicActivity+'?draft=1'),
    proof('https://www.threads.com/@dexaart'),proof('https://www.youtube.com/watch?v=ExampleA_01')
  ]) assert.throws(()=>mergeProof(catalog,[row],at));
  assert.throws(()=>mergeProof(result,[proof(publicReel.replace('ExampleA','ExampleB'))],at));
});

test('only the expected native ID fields are public even if storage is malformed', async () => {
  const good = {instagram:'reel/ExampleA_01',linkedin:'activity:1234567890123456789',threads:'ExampleB_02'};
  const raw = {example:{...good,draft:'unpublished'},constructor:good,'../bad':good,
    malformed:{instagram:'javascript:alert(1)',threads:'https://example.org/',linkedin:'user:42'}};
  assert.deepEqual(publicNative(raw),{example:good});
  const history = store();
  await history.put('published-native-v1',JSON.stringify(raw));
  const response = await respond(new Request('https://example.workers.dev/v1/films.json'),
    {POSTS:history},{match:async()=>null,put:async()=>{}},async()=>{throw Error('offline');});
  assert.equal(response.status,200);
  assert.deepEqual(await response.json(),{youtube:{},native:{example:good}});
});

test('a failed history read never overwrites confirmed videos with a partial feed', async () => {
  let writes = 0;
  const store = { get:async()=>{throw Error('read unavailable');},put:async()=>{writes++;} };
  assert.deepEqual(await publicPosts(store,async()=>new Response(feed(live)),now),{'when-we-sang':'qF2BHRS4LeE'});
  assert.equal(writes,0);
});

const listed = (ids, author = channel) => {
  const contents = ids.map(contentId => ({
    richItemRenderer: {content: {lockupViewModel: {contentId, contentType:'LOCKUP_CONTENT_TYPE_VIDEO'}}}
  }));
  const tabRenderer = {selected:true,endpoint:{commandMetadata:{webCommandMetadata:{url:'/@dexa_generative_art/videos'}}},content:{richGridRenderer:{contents}}};
  const data = {metadata:{channelMetadataRenderer:{externalId:author}},contents:{twoColumnBrowseResultsRenderer:{tabs:[{tabRenderer}]}}};
  return '<script>var ytInitialData = ' + JSON.stringify(data) + ';</script>';
};
function player(id, details = {}, micro = {}, status = 'OK') {
  const data = {
    videoDetails:{videoId:id,channelId:channel,shortDescription:'A film }; with a quote " and a link\n'+origin+'?lang=en#work=example',isPrivate:false,...details},
    playabilityStatus:{status},
    microformat:{playerMicroformatRenderer:{publishDate:'2026-12-30T03:56:00Z',isUnlisted:false,...micro}}
  };
  return '<script>var ytInitialPlayerResponse = ' + JSON.stringify(data) + ';var tail = {};</script>';
}

test('Atom 503 can recover a newly public film from the official channel videos tab and the matching public player', async () => {
  const history = store();
  const initial = {'when-we-sang':'qF2BHRS4LeE'};
  assert.deepEqual(await publicPosts(history,async()=>new Response(feed(live)),now),initial);
  const requested=[];
  const query = async (url,options) => {
    assert.equal(options.redirect,'manual');
    requested.push(url);
    if(url.includes('/feeds/')) return new Response('',{status:503});
    if(url.endsWith('/videos'))return new Response(listed(['qF2BHRS4LeE','ExampleA_01','bad!','ExampleA_01']));
    return new Response(player('ExampleA_01'));
  };
  const recovered={...initial,example:'ExampleA_01'};
  assert.deepEqual(await publicPosts(history,query,now),recovered);
  assert.deepEqual(requested,[
    'https://www.youtube.com/feeds/videos.xml?channel_id='+channel,
    'https://www.youtube.com/channel/'+channel+'/videos',
    'https://www.youtube.com/watch?v=ExampleA_01'
  ]);
  assert.deepEqual(await publicPosts(history,query,now),recovered);
  assert.equal(requested.filter(url=>url.includes('/watch')).length,1,'never re-read a known video');
  assert.equal(history.writes,2);
});

test('channel fallback rejects unlisted, wrong, private, forthcoming, blocked, ambiguous or malformed players',async()=>{
  const id='ExampleA_01';
  const invalid = [
    player(id,{isPrivate:true}),player(id,{channelId:'other'}),player(id,{isUpcoming:true}),
    player(id,{}, {isUnlisted:true}),player(id,{isLiveContent:true}),player('ExampleB_02'),
    player(id,{}, {publishDate:'2030-01-01T04:00:00Z'}),player(id,{}, {publishDate:'unknown'}),
    player(id,{}, {},'LOGIN_REQUIRED'),player(id,{shortDescription:origin+'one/ and '+origin+'two/'}),
    '<script>var ytInitialPlayerResponse = alert(1);</script>'
  ];
  for(const body of invalid){
    const history=store();
    await publicPosts(history,async()=>new Response(feed(live)),now);
    const load=async url=>url.includes('/feeds/')?new Response('',{status:503}):
      new Response(url.endsWith('/videos')?listed([id]):body);
    assert.deepEqual(await publicPosts(history,load,now),{'when-we-sang':'qF2BHRS4LeE'});
    assert.equal(history.writes,1);
  }
  let calls=0;
  await assert.rejects(publicPosts(store(),async url=>{
    calls++;
    return url.includes('/feeds/')?new Response('',{status:503}):new Response(listed([id],'wrong channel'));
  },now));
  assert.equal(calls,2);
});
