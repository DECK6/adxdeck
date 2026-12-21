import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {applyState,holdInboxItems,holdInboxRows} from '../../../dash/state.mjs';
import {sanitizeRadar,makeKeyConfig,encryptDashboard} from '../lib.mjs';
import {decryptDashboard} from '../../../dash/core.mjs';
import {loadPreCollectedHolds} from '../build.mjs';

const radar=(id,items=[],preCollectedHolds=[])=>({
 schemaVersion:'radar.v1',id,title:id,updatedAt:'2026-12-21T12:00:00+09:00',
 occurrenceId:id+':current',runStatus:'VERIFIED',summary:'',items,preCollectedHolds
});
const item=(id,patch={})=>({id,title:id,status:'hold',holdKind:'blocker',applicationStatus:'not_applied',reason:'학위 요건',...patch});

test('each radar has its own hold list and includes expired holds without reviving them',()=>{
 for(const id of ['open-calls','lectures','grants','commissions']){
  const r=applyState(radar(id,[
   item(id+'-blocker',{deadlineDate:'2026-11-01'}),
   item(id+'-soft',{holdKind:'check'}),
   item(id+'-submitted',{applicationStatus:'submitted',resultStatus:'awaiting'}),
   item(id+'-review',{status:'conditional'}),
  ],[{id:id+'-intake',title:'사전 후보',reason:'자료 미확인'}]),[
   {radarId:id,itemId:id+'-review',applicationStatus:'on_hold',source:'dashboard-user'}
  ]);
  assert.deepEqual(holdInboxItems(r).map(x=>[x.kind,x.item.id]),[
   ['tracked',id+'-blocker'],['tracked',id+'-review'],['pre-collected',id+'-intake']
  ]);
 }
});

test('hold rows expose title, compact summary and reason, while detail remains selectable by source',()=>{
 const input=item('one',{title:'<script>yes</script>',summary:'가'.repeat(190),nextAction:'DETAIL_ONLY',fields:[{label:'기록',value:'DETAIL_ONLY'}]});
 const review=holdInboxRows(holdInboxItems(radar('open-calls',[input])));
 assert.match(review,/data-hold-detail="tracked"/);
 assert.match(review,/data-hold-id="one"/);
 assert.match(review,/&lt;script&gt;/);
 assert.doesNotMatch(review,/<script>|DETAIL_ONLY|data-submit|data-compare/);
 assert.match(review,/학위 요건/);
 assert.doesNotMatch(review,/가{130}/);
});

test('pre-collected rows are allowlisted, deduplicated, encrypted and kept out of normal items',async()=>{
 const records=[
  {id:'duplicate',title:'중복 후보',reason:'대기',officialUrl:'https://example.org/expo?utm_source=mail#link'},
  {id:'record',title:'유효 후보',reason:'증빙 필요',summary:'공식 요약',officialUrl:'https://example.org/rest',raw:'DO_NOT_EXPORT'},
  {id:'secret',title:'비밀 링크',reason:'검토',officialUrl:'https://example.org/do?token=private'},
  {id:'path',title:'내부 경로',reason:'경로 /Volumes/unsafe/private'},
 ];
 const input=radar('grants',[item('tracked',{officialUrl:'https://example.org/expo'})],records);
 const clean=sanitizeRadar(input);
 assert.equal(clean.items.length,1);
 assert.deepEqual(clean.preCollectedHolds.map(x=>x.id),['record']);
 assert.doesNotMatch(JSON.stringify(clean),/DO_NOT_EXPORT|private|unsafe/);
 const envelope=await encryptDashboard([input],await makeKeyConfig('hold-inbox-fixture'));
 assert.doesNotMatch(JSON.stringify(envelope),/유효 후보/);
 const decoded=await decryptDashboard(envelope,'hold-inbox-fixture');
 assert.equal(decoded.radars[0].preCollectedHolds[0].title,'유효 후보');
});

test('common sidecar and existing commission collection accept only the matching occurrence',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dexa-hold-test-'));
 const source={path:path.join(dir,'commission-radar.v1.json'),data:radar('commissions')};
 const sidecar=path.join(dir,'pre-collected-holds.v1.json');
 const checkpoint=path.join(dir,'candidate-state.json');
 fs.writeFileSync(sidecar,JSON.stringify({occurrence_id:'stale',items:[{title:'이전 기록',reason:'지난 회차'}]}));
 fs.writeFileSync(checkpoint,JSON.stringify({occurrence_id:source.data.occurrenceId,
  discoveryOnly:[{title:'발견',officialUrl:'https://example.org/discovery',reason:'본문 미독'}],
  screenedNotQualified:[{facts:{title:'선별'},scope:'웹훅 요청',officialUrl:'https://example.org/screened',reason:'경력 증빙 없음'}]
 }));
 assert.deepEqual(loadPreCollectedHolds(source).map(x=>x.title),['선별','발견']);
 fs.writeFileSync(sidecar,JSON.stringify({occurrence_id:source.data.occurrenceId,items:[{title:'현재 사전 기록',reason:'일자 미확인'}]}));
 assert.deepEqual(loadPreCollectedHolds(source).map(x=>x.title),['현재 사전 기록','선별','발견']);
});
