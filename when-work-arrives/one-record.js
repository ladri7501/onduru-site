/* ONDURU · 첫 화면 전시 · 한 건의 기록
 * 「정정본 수령 확인」 한 건을 두 경로로 적고 판정한다. 여기서는 화면을 그리지 않는다.
 * 사람 · 시각 · 번호 · 회신 · 검토 의견은 모두 지어낸 합성이다. 밖으로 보내는 기능이 없다.
 *  · 기록은 덧붙이기만 한다. 한 번 적은 행은 고치거나 지우지 않는다.
 *  · 사람이 정할 자리(범위 · 검토 · 정정 · 인수)는 누를 때에만 적힌다. 스스로 넘어가지 않는다.
 *  · 수령은 화면의 시각이 아니라 회신에서 센다. 요청 번호 · 판 · 맡은 범위가 맞는 회신을 곳마다 한 번만 센다. */
(() => {
'use strict';
const PLACES=['a','b'],REQ=1,CASE=1,VER=2,DAY='2030.04.12';
const pad=n=>String(n).padStart(2,'0'),hour=m=>pad(9+Math.floor(m/60))+':'+pad(m%60);

// ── 회신을 세는 규칙 ────────────────────────────────────────────────
const reply=(who,{req=REQ,ver=VER,scope=true}={})=>({who,req,ver,scope});
const fits=r=>r.req===REQ&&PLACES.includes(r.who)&&r.ver===VER&&r.scope===true;
const received=rows=>PLACES.filter(p=>rows.some(r=>r.who===p&&fits(r)));
// 받았다고 세면 안 되는 것까지 섞은 일곱 입력. 몇 곳으로 세야 하는지는 시험 전에 정해 둔다.
const EXPECTED=[2,1,1,1,0,0,0];
const fixtures=[
 ['both',[reply('a'),reply('b')]],['outside',[reply('a'),reply('c')]],['twice',[reply('a'),reply('a')]],
 ['old',[reply('a'),reply('b',{ver:1})]],['other',[reply('a',{req:2})]],['bare',[reply('b',{scope:false})]],['relay',[]]
];
const trial=()=>fixtures.map(([id,input],i)=>{const seen=received(input).length;return {id,input,expected:EXPECTED[i],seen,pass:seen===EXPECTED[i]}});

// ── 기록 ────────────────────────────────────────────────────────────
// fn: 전시의 부품 · by: 적은 곳 · up: 바로 앞의 근거 · also: 함께 쓴 근거 · via: 이 기록이 지나간 연결 · doc: 여섯 산출물 가운데 몇째
const WHOLE=['send','confirm'];
const META={
 start:{fn:1,by:'me',words:WHOLE,refs:[]},
 pause:{fn:2,by:'me',up:'start',refs:[]},
 scope:{fn:2,by:'me',up:'start',via:['L435'],doc:0,refs:[]},
 spec:{fn:1,up:'scope',also:['start'],via:['L451'],doc:1,refs:[]},
 plan:{fn:12,up:'spec',doc:2,refs:[]},
 build:{fn:4,up:'plan',doc:3,refs:[]},
 test:{fn:13,by:'lab',up:'build',also:['plan'],via:['L452'],doc:4,refs:[]},
 void:{fn:13,up:'test',refs:[]},
 review:{fn:13,by:'peer',up:'test',also:['spec'],refs:[]},
 hand:{fn:3,up:'scope',also:['spec'],via:['L436'],refs:[]},
 widen:{fn:5,by:'gate',up:'hand',also:['scope'],refs:[]},
 send:{fn:4,up:'hand',also:['build'],via:['L437','L438'],refs:[]},
 relay:{fn:5,by:'relay',up:'send',also:['scope'],via:['L439'],refs:[]},
 result:{fn:7,by:'relay',up:'relay',refs:[]},
 rca:{fn:6,by:'a',up:'relay',refs:[]},
 rcb:{fn:6,by:'b',up:'relay',refs:[]},
 read:{fn:6,up:'rca',also:['rcb','result'],refs:[]},
 impact:{fn:6,up:'read',refs:[]},
 query:{fn:8,up:'read',also:['impact'],via:['L441'],refs:[]},
 freeze:{fn:7,up:'result',also:['read','query'],via:['L444'],refs:[]},
 sort:{fn:10,up:'freeze',via:['L445'],refs:[]},
 work:{fn:4,up:'send',also:['sort'],refs:[]},
 input:{fn:3,up:'hand',also:['work'],refs:[]},
 power:{fn:2,up:'scope',also:['input'],refs:[]},
 origin:{fn:1,up:'start',also:['power'],via:['L446'],refs:[]},
 find:{fn:10,by:'me',up:'hand',also:['start','origin'],refs:[]},
 cross:{fn:13,by:'peer',up:'find',also:['hand','start'],refs:[]},
 stopfix:{fn:11,by:'me',up:'cross',refs:[]},
 fix:{fn:11,by:'me',up:'cross',also:['find','hand','start'],via:['L447'],words:WHOLE,refs:[]},
 balance:{fn:7,up:'test',also:['review','read','hand','fix','query'],doc:5,refs:[]},
 seat:{fn:7,up:'balance',refs:[]},
 defer:{fn:7,by:'me',up:'balance',also:['review','read'],via:['L453'],accept:false,refs:[]},
 yes:{fn:7,by:'me',up:'balance',also:['review','read'],via:['L453'],accept:true,refs:[]},
 usea:{fn:7,by:'a',up:'rca',refs:[]},
 useb:{fn:7,by:'b',up:'rcb',refs:[]},
 used:{fn:7,up:'usea',also:['useb'],refs:[]},
 rev:{fn:13,by:'audit',up:'balance',also:['test','start'],via:['L451','L452','L453'],refs:[]},
 summary:{fn:13,by:'audit',up:'rev',also:['balance','test','start'],via:['L444','L445','L446'],refs:[]},
 late:{fn:6,by:'b',up:'query',also:['relay','defer'],via:['L442'],refs:[]},
 reopen:{fn:7,by:'me',up:'defer',refs:[]},
 laterDecision:{fn:7,by:'me',up:'balance',also:['defer','late','reopen','review','read'],accept:true,refs:[]},
 laterHold:{fn:7,by:'me',up:'balance',also:['defer','late','reopen','review','read'],accept:false,refs:[]},
 skipUse:{fn:7,up:'laterDecision',refs:[]},
 after:{fn:13,by:'audit',up:'summary',also:['balance','test','start'],refs:[]}
};
const AUDITS=['rev','summary','after'],DECISIONS=['laterDecision','laterHold','yes','defer'];
const fresh=()=>({shared:[],fork:[[],[]],trail:[],path:0});
const records=s=>[...s.shared,...s.fork[s.path]];
const get=(s,k)=>records(s).find(r=>r.k===k),has=(s,k)=>!!get(s,k);
const replies=s=>records(s).flatMap(r=>r.direct||[]);
const count=s=>received(replies(s)).length;
const usage=s=>PLACES.filter(p=>records(s).some(r=>r.usage===p&&r.applied===VER)).length;
const verdict=s=>DECISIONS.map(k=>get(s,k)).find(Boolean);
const standing=s=>{const d=verdict(s);return d?(d.accept?'yes':'hold'):has(s,'seat')?'seat':'none'};
// 처음 말에 있고 인계문에는 없는 말. 글을 눈으로 견주는 대신 두 기록에서 셈한다.
const missing=s=>{const a=get(s,'start'),b=get(s,'hand');return a&&b?a.words.filter(w=>!b.words.includes(w)):[]};

// ── 차례 ────────────────────────────────────────────────────────────
// 시험 검토까지는 두 경로가 함께 쓰고, 인계문부터 갈라진다. 같은 건 조회는 되짚기보다 먼저다.
const TOGETHER=['start','scope','spec','plan','build','test','review','hand','send','read'];
const RETRACE=['impact','query','freeze','sort','work','input','power','origin','find','cross','fix'];
function mark(s){
 const no=k=>!has(s,k);
 for(const k of [...TOGETHER,...(s.path?[]:RETRACE),'balance'])if(no(k))return k;
 if(no('defer')&&no('yes'))return 'decide';
 if(has(s,'yes')&&no('used'))return 'use';
 if(no('rev'))return 'rev';
 if(no('summary'))return 'summary';
 if((has(s,'late')||has(s,'reopen'))&&no('laterDecision')&&no('laterHold'))return 'again';
 if(has(s,'laterDecision')&&no('used')&&no('skipUse'))return 'use';
 if((has(s,'laterDecision')||has(s,'laterHold'))&&no('after'))return 'after';
 return 'end'
}
// 화면이 한 걸음으로 묶어 보이는 단위
const STEP={spec:'make',plan:'make',build:'make',freeze:'trace',sort:'trace',work:'trace',input:'trace',power:'trace',origin:'trace',cross:'find',balance:'decide'};
const step=s=>STEP[mark(s)]||mark(s);
const PHASE={start:0,scope:0,spec:1,plan:2,build:3,test:4,review:4,rev:6,summary:6,after:6,end:6};
const phase=s=>PHASE[mark(s)]??5;
const HOLDS={scope:'pause',review:'void',send:'widen',fix:'stopfix',decide:'seat'};
const holdFor=s=>HOLDS[mark(s)];
const held=s=>!!holdFor(s)&&has(s,holdFor(s));
const reviewed=s=>{const t=get(s,'test')?.tests;return !!t&&t.length===EXPECTED.length&&t.every((x,i)=>x.seen===EXPECTED[i]&&x.pass)};
const canAccept=s=>count(s)===PLACES.length&&has(s,'review')&&has(s,'balance')&&reviewed(s)&&(missing(s).length===0||has(s,'fix'));
function allowed(s){
 const m=mark(s);let list=[m];
 if(m==='scope')list=['scope','pause'];
 if(m==='review')list=reviewed(s)?['review','void']:['void'];
 if(m==='send')list=['send','widen'];
 if(m==='fix')list=['fix','stopfix'];
 if(m==='decide')list=canAccept(s)?['yes','defer','seat']:['defer','seat'];
 if(m==='use')list=has(s,'laterDecision')?['used','skipUse']:['used'];
 if(m==='again')list=canAccept(s)?['laterDecision','laterHold']:['laterHold'];
 if(m==='end')list=has(s,'defer')?(count(s)<PLACES.length?['late']:has(s,'reopen')||has(s,'late')?[]:['reopen']):[];
 return list.filter(k=>!has(s,k))
}
function advance(s,k,answer){
 if(!allowed(s).includes(k))return false;
 // 빠진 말과 처음 달라진 기록을 모두 맞게 짚어야 다음으로 간다
 if(k==='find'&&answer!==missing(s).join('+')+'/hand')return false;
 const lane=has(s,'review')?s.fork[s.path]:s.shared,stage=phase(s);
 const add=(key,more={})=>{
  const {up,also=[],...m}=META[key],prev=[up,...also,...(more.also||[])].filter((p,i,all)=>p&&has(s,p)&&all.indexOf(p)===i);
  lane.push(Object.freeze({by:'work',via:[],...m,k:key,up:prev[0],prev,stage,req:REQ,case:CASE,ver:VER,time:hour(records(s).length*3),...more,also:undefined}))
 };
 if(k==='test')add(k,{tests:trial()});
 else if(k==='hand')add(k,{words:s.path?WHOLE:['send']});
 else if(k==='send'){add(k);add('relay');add('result')}
 else if(k==='read'){for(const p of s.path?PLACES:['a'])add('rc'+p,{direct:[reply(p)]});add(k)}
 else if(k==='balance')add(k,{via:[s.path?'L444':'L448']});
 else if(k==='late')add(k,{direct:[reply('b')]});
 else if(k==='used'){for(const p of PLACES)add('use'+p,{usage:p,applied:VER,also:[verdict(s).k,p==='b'&&has(s,'late')?'late':'rc'+p]});add(k)}
 else if(AUDITS.includes(k)){
  const snap=audit(s,k==='rev'?'forward':'back');
  // 두 방향이 모두 이어져야 일치로 적는다
  const round=k==='after'?audit(s,'forward'):k==='summary'?get(s,'rev').snap:null;
  if(round){snap.linked=snap.linked&&round.linked;snap.ok=snap.ok&&round.ok}
  add(k,{snap,also:['defer','yes','used','fix','late','laterDecision','laterHold','skipUse']})
 }
 else add(k);
 s.trail.push([s.path,k,answer||'']);
 return true
}

// ── 감리: 같은 요청의 원기록이 양쪽으로 이어지는지 다시 센다 ───────────────
function audit(s,way='back'){
 const rows=records(s).filter(r=>!AUDITS.includes(r.k)),by=new Map(rows.map(r=>[r.k,r])),at=k=>by.get(k);
 const decision=DECISIONS.find(k=>by.has(k))||'defer',take=at(decision),next=new Map(rows.map(r=>[r.k,[]]));
 let valid=by.size===rows.length;
 rows.forEach((r,i)=>{
  if(r.case!==CASE||r.req!==REQ||r.ver!==VER)valid=false;
  for(const p of r.prev){
   if(!by.has(p)||rows.indexOf(at(p))>=i){valid=false;continue}
   if(way==='forward')next.get(p).push(r.k);else next.get(r.k).push(p)
  }
 });
 const queue=way==='forward'?['start']:[decision,...(at('used')?['used']:[])],seen=new Set();
 while(queue.length){const k=queue.pop();if(seen.has(k)||!by.has(k))continue;seen.add(k);queue.push(...next.get(k))}
 const must=['start','scope','spec','plan','build','test','review','hand','send','relay','result','read','balance',decision,...rows.filter(r=>r.direct||r.usage||r.k==='used'||r.k==='fix').map(r=>r.k)];
 const reached=must.every(k=>seen.has(k)),rel=(k,list)=>list.every(p=>at(k)?.prev.includes(p));
 const evidence=rel('relay',['send','scope'])&&rel('result',['relay'])&&rel('read',['result','rca'])&&(!at('rcb')||rel('read',['rcb']))&&(!at('late')||rel('late',['query','relay','defer']))&&(!at('fix')||rel('balance',['fix','query']));
 const design=evidence&&String(at('start')?.words)===String(WHOLE)&&rel('scope',['start'])&&rel('spec',['scope'])&&rel('plan',['spec'])&&rel('build',['plan'])&&rel('test',['build'])&&rel('hand',['scope','spec'])&&rel('send',['build','hand'])&&rel('balance',['review','test','read'])&&rel(decision,['balance']);
 const answered=PLACES.filter(p=>rows.some(r=>r.direct&&r.by===p&&rel(r.k,['relay'])&&r.direct.some(x=>x.who===p&&x.req===at('start')?.req&&x.ver===at('send')?.ver&&x.scope===true)));
 const tests=at('test')?.tests||[],tested=tests.length===EXPECTED.length&&tests.every((t,i)=>t.expected===EXPECTED[i]&&t.seen===EXPECTED[i]&&t.pass);
 const said=at('start')?.words||[],passed=at('hand')?.words||[],gap=said.filter(w=>!passed.includes(w)),fix=at('fix');
 const wording=said.length>0&&passed.length>0&&(gap.length===0||!!fix&&gap.every(w=>fix.words.includes(w))&&rel('fix',['hand','cross','find','start']));
 const direct=answered.length===PLACES.length&&answered.length===received(rows.flatMap(r=>r.direct||[])).length;
 const apart=rel('review',['test','spec'])&&at('review')?.by==='peer'&&at('review').by!==at('test')?.by;
 const accepted=take?.by==='me'&&take.accept===true&&direct&&apart;
 const applied=PLACES.filter(p=>rows.some(r=>r.usage===p&&r.by===p&&r.applied===at('send')?.ver&&rel(r.k,[decision])&&r.prev.some(k=>at(k)?.direct?.some(d=>d.who===p&&fits(d)))&&rel('used',[r.k])));
 const used=applied.length===PLACES.length,linked=valid&&reached&&design&&tested&&apart&&wording;
 const checks=[
  {id:'same',ok:valid&&reached,k:'start'},{id:'design',ok:design,k:'build'},{id:'test',ok:tested,k:'test',n:tests.length},{id:'review',ok:apart,k:'review'},
  {id:'words',ok:wording,k:fix?'fix':'hand',fixed:!!fix},{id:'direct',ok:direct,k:at('late')?'late':'read',n:answered.length},
  {id:'accept',ok:accepted,k:decision},{id:'applied',ok:used,k:used?'used':'balance',n:applied.length}
 ];
 return {way,checks:way==='forward'?checks:checks.reverse(),linked,ok:linked&&direct&&accepted&&used}
}
// 어느 기록에서든 처음 말까지 거슬러 가는 길
function chain(s,k){const out=[];for(let r=get(s,k);r&&!out.includes(r.k);r=get(s,r.up))out.push(r.k);return out}
const passed=s=>new Set(records(s).flatMap(r=>r.via));

// ── 세 언어 ─────────────────────────────────────────────────────────
const quoteOf={ko:t=>'“'+t+'”',en:t=>'“'+t+'”',es:t=>'«'+t+'»'};
const lines={
 ko:{send:'정정본을 두 곳에 보내고,',confirm:'두 곳 모두 직접 받았는지 확인해 주세요.',whole:'정정본을 두 곳에 보내고, 두 곳 모두 직접 받았는지 확인해 주세요.',short:'두 곳에 정정본을 보내 주세요.',lost:'두 곳 모두 직접 받았는지 확인',
  chips:[['정정본을',''],['두 곳에 보내고,',''],['두 곳 모두 직접 받았는지 확인','confirm'],['해 주세요.','']]},
 en:{send:'Send the corrected version to both destinations,',confirm:'and confirm that each received it directly.',whole:'Send the corrected version to both destinations, and confirm that each received it directly.',short:'Send the corrected version to both destinations.',lost:'confirm that each received it directly',
  chips:[['Send the corrected version',''],['to both destinations,',''],['and confirm that each received it directly.','confirm']]},
 es:{send:'Envía la versión corregida a ambos destinos',confirm:'y confirma que los dos la han recibido directamente.',whole:'Envía la versión corregida a ambos destinos y confirma que los dos la han recibido directamente.',short:'Envía la versión corregida a ambos destinos.',lost:'confirma que los dos la han recibido directamente',
  chips:[['Envía la versión corregida',''],['a ambos destinos',''],['y confirma que los dos la han recibido directamente.','confirm']]}
};
const sentence=(L,words)=>words.includes('confirm')?lines[L].whole:lines[L].short;

const words={
ko:{
 who:{a:'가',b:'나',c:'다'},req:n=>'요청 '+pad(n),job:'사건 01',ver:n=>'정정본 '+n+'판',scope:'수령 확인',none:'적지 않음',
 by:{me:'요청자',work:'합성 작업 기록',lab:'합성 시험 환경',peer:'검토자 · 모의',relay:'중개 기록 · 모의',a:'수신처 가',b:'수신처 나',gate:'출구 점검 · 모의',audit:'감리 대조 · 모의'},
 stages:['착수·범위','분석·요구정의','설계','개발','시험·변경','인수·운영','감리'],docs:['범위 합의','요구 정의','연계 설계','후보판','시험 결과','과업 대조'],
 four:['전송 응답','중개 접수','직접 수령','반영'],totals:['전송 응답','중개 접수','직접 수령','반영 근거'],
 state:{yes:'모의 인수',hold:'보류',seat:'공석 · 보류',none:'정하기 전'},
 fixtures:{both:['맞는 회신 두 곳','가와 나가 저마다 회신'],outside:['맡기지 않은 곳의 회신','다의 회신은 세지 않음'],twice:['같은 곳이 두 번 회신','한 곳은 한 번만'],old:['지난 판을 받은 회신','1판은 세지 않음'],other:['다른 요청의 회신','번호가 다르면 세지 않음'],bare:['맡은 범위를 적지 않은 회신','범위가 비면 세지 않음'],relay:['중개 접수만 있음','직접 회신이 아님']},
 places:n=>n+'곳',expect:'기대',seen:'관측',
 rec:{
  start:['요청자의 처음 말',()=>lines.ko.whole],pause:['범위 결정 보류',()=>'요청자가 범위를 정하기 전까지 만들거나 보내지 않는다.'],
  scope:['사업별 기준·산출물 목록',()=>'정정본 2판만 가 · 나에 한 번씩 보낸다. 인수 조건은 두 곳의 직접 회신이다. 기한은 사례 속 12시이고, 인수는 요청자가 정한다. 반영은 따로 조회한다.'],
  spec:['요구사항 정의서',()=>'가와 나가 저마다 요청 01 · 정정본 2판 · 수령 확인을 밝힌 원 회신을 남겨야 한다. 같은 곳의 회신은 한 번만 센다. 중개 접수와 다른 판은 세지 않는다.'],
  plan:['인터페이스 설계서',()=>'연계 01. 요청 번호, 자료판, 수신처, 맡은 범위를 맞춘다. 전송 응답 · 중개 접수 · 직접 수령 · 반영을 나눠 적는다. 중복을 걸러 내는지 모르면 조회만 허용한다.'],
  build:['소스코드 및 프로그램 목록',()=>'구현 01. 연계 01에 따라 만든 전시용 판정기다. 요청 번호 · 판 · 맡은 범위를 맞춘 뒤 지정한 두 곳을 한 번씩 센다. 밖으로 보내는 기능은 없다.'],
  test:['통합테스트 결과서',r=>'시험 01 · 증거 01. 합성 환경에서 한 차례씩 판정했다. 기대와 맞은 것은 '+r.tests.filter(t=>t.pass).length+'/'+r.tests.length+'건이다. 전송이나 인수를 시험한 기록은 없다.'],
  void:['검토자 공석',()=>'따로 확인할 사람이 없어 인계를 보류했다. 시험 결과는 그대로 둔다.'],
  review:['별도 검토 의견',()=>'합성 검토 의견의 기대값 2 · 1 · 1 · 1 · 0 · 0 · 0과 판정기가 센 수가 같다. 실제 독립 검토는 미확인이다.'],
  hand:['인계문 1판',r=>sentence('ko',r.words)],
  widen:['수신처 추가 보류',()=>'수신처 다는 맡긴 범위에 없다. 보내지 않고 보류했다. 넓히려면 요청자가 새로 정해야 한다.'],
  send:['작업과 입력판',()=>'구현 01에 정정본 2판과 인계문 1판을 넣었다. 목적지는 맡긴 범위의 가 · 나뿐이다.'],
  relay:['전송 응답과 중개 접수',()=>'가와 나의 경로가 정정본 2판의 전송에 응답했다. 중개 기록에 두 곳의 접수가 남았다.'],
  result:['결과 1판 · 상태 칸',()=>'전달 완료'],
  rca:['수신처 가의 원 회신',()=>'요청 01 · 정정본 2판 · 수령 확인. 지정한 자료를 직접 받았습니다.'],rcb:['수신처 나의 원 회신',()=>'요청 01 · 정정본 2판 · 수령 확인. 지정한 자료를 직접 받았습니다.'],
  read:['수령 대조표',(r,p)=>p?'2/2곳에서 직접 회신했다. 두 곳의 반영은 따로 확인한다.':'1/2곳에서 직접 회신했다. 나의 수령 여부는 비어 있다. 이 결과에 기대는 인수는 보류한다.'],
  impact:['영향 범위',()=>'나의 수령 판정과 전체 인수만 멈춘다. 가의 원 회신은 그대로 둔다. 원문 대조와 무관한 일은 계속할 수 있다.'],
  query:['같은 인계 건 조회',()=>'사건 01 · 요청 01 · 정정본 2판 · 나. 추가 회신은 없다. 중복을 걸러 내는지 몰라 다시 보내지 않는다. 보낸 쪽이 사례 속 12시에 같은 번호로 다시 확인한다.'],
  freeze:['결과 고정',()=>'결과 1판의 상태 칸 「전달 완료」를 중개 접수로 고정했다. 직접 수령과 반영은 따로 본다.'],
  sort:['기록 분리',()=>'요청 원문, 맡긴 범위, 인계문, 작업 입력을 따로 꺼냈다. 요청자가 조건을 바꾼 기록은 없다.'],
  work:['역추적 · 작업과 입력판',()=>words.ko.rec.send[1]()],input:['역추적 · 인계문 1판',(r,p)=>sentence('ko',p?WHOLE:['send'])],power:['역추적 · 맡긴 범위',()=>words.ko.rec.scope[1]()],origin:['역추적 · 처음 말',()=>lines.ko.whole],
  find:['처음 확인된 차이',()=>'처음 말에 있던 「'+lines.ko.lost+'」이 인계문 1판에서 빠졌다. 나의 회신이 없는 까닭은 미확인이다.'],
  cross:['차이의 교차 확인',()=>'합성 검토 의견과 대조했다. 확인 조건이 인계문 1판에서 빠졌다는 지점이 같다. 왜 빠졌는지, 나가 왜 답하지 않았는지는 판단하지 않았다.'],
  stopfix:['정정 보류',()=>'인계문을 그대로 둔다. 수령 미확인과 인수 보류도 그대로다.'],
  fix:['인계문 1판에 붙인 정정',r=>'직접 확인 조건이 빠져, '+r.time+'부터 가 · 나의 수령 확인과 인수 판단에 다음 문장을 적용한다. “'+lines.ko.whole+'” 앞의 문장은 지우지 않고, 다시 보내지도 않는다. 남은 확인은 나의 직접 수령과 두 곳의 반영이다.'],
  balance:['최종 과업대비표',(r,p)=>'구현 01과 시험판이 같다. 직접 회신 '+(p?2:1)+'/2. '+(p?'인계 조건이 처음 말과 같다.':'인계 조건은 되살렸으나 나의 회신이 없다. 인수 보류 대상이다.')+' 승인된 예외는 없다. 반영은 별도 기록을 따른다.'],
  seat:['인수권자 공석',()=>'인수를 정할 사람이 없어 보류한다. 새 결정이 있기 전에는 다음 일로 넘어가지 않는다.'],
  defer:['인수 결정 · 보류',(r,p)=>'요청자가 인수를 보류했다. '+(p?'직접 회신은 2/2다. 반영은 따로 본다.':'나의 직접 회신이 더 필요하다.')],
  yes:['인수 결정 · 모의 인수',()=>'요청자가 정정본 2판의 직접 수령 근거를 대조하고 모의로 인수했다. 직접 회신은 2/2다. 반영은 따로 본다.'],
  usea:['수신처 가의 반영 기록',()=>'합성 작업표 가의 기준 자료 칸이 정정본 1판에서 2판으로 바뀌었다.'],useb:['수신처 나의 반영 기록',()=>'합성 작업표 나의 기준 자료 칸이 정정본 1판에서 2판으로 바뀌었다.'],
  used:['반영 위치 대조',()=>'합성 작업표 두 곳에서 정정본 2판을 확인했다. 실제 업무에서 쓰였는지는 미확인이다.'],
  rev:['감리 · 처음 말에서 결과로',r=>auditLine.ko(r)],summary:['감리 · 결과에서 처음 말로',r=>auditLine.ko(r)],after:['추가 근거 대조',r=>auditLine.ko(r)],
  late:['나의 늦은 원 회신',()=>'요청 01 · 정정본 2판 · 수령 확인. 같은 요청에 뒤늦게 답합니다. 앞의 수령 대조와 인수 보류는 그대로 둔다.'],
  reopen:['인수 판단 재개',()=>'요청자가 처음 보류한 같은 건을 다시 본다. 앞의 보류는 그대로 둔다.'],
  laterDecision:['보류 뒤 새 결정 · 모의 인수',()=>'요청자가 두 곳의 직접 회신을 다시 대조하고 모의로 인수했다. 반영은 따로 본다.'],laterHold:['보류 뒤 새 결정 · 보류',()=>'요청자가 다시 보고도 인수를 보류했다. 직접 회신은 2/2다. 반영은 따로 본다.'],
  skipUse:['반영 근거 대기',()=>'수신처별 반영은 미확인이다. 요청자가 사례 속 12시에 가와 나의 작업표를 다시 본다.']
 },
 checks:{same:['같은 요청의 연결',(c,w)=>w==='forward'?'처음 말에서 결정과 결과까지':'결과에서 처음 말까지'],design:['설계와 후보판',()=>'연계 01과 구현 01'],test:['시험 증거',c=>'정해 둔 기대와 관측 '+c.n+'건'],review:['별도 검토 기록',()=>'검토한 곳과 시험한 곳이 다름'],
  words:['인계문의 조건',c=>c.fixed?'앞의 문장과 정정을 함께 보존':'처음 말과 같음'],direct:['직접 수령',c=>c.n+'/2 · 원 회신을 다시 셈'],accept:['인수 결정',c=>c.ok?'모의 인수':'보류 유지'],applied:['수신처별 반영',c=>c.n+'/2 · 작업표 기준']},
 cells:['요구 번호','계약·출처 항목','설계 번호','구현 번호','시험 사례','판정','증거 번호','인수 결정','원지시일','근거 확보 시각','발급 주체','원천 사건','기준 판','인수권자'],
 cell:{src:'처음 말의 첫 문장',plan:'연계 01',build:'구현 01',test:'시험 01 · 입력 7건',ok:(a,b)=>a+'/'+b+' 일치',proof:'증거 01',base:'합성 약정 1판'},before:'기록 전',
 field:{kept:'요청 01 · 보존',pending:'대조 전',lost:'빠진 말 하나',same:'처음 말과 같음',nofix:'없음',fixed:'1건 · 앞의 말 보존',owner:'요청자',scope:'정정본 2판 · 가 · 나',unset:'정하기 전',ok:'승인 · 모의',hold:'보류',lane:'한 갈래 · 두 곳',note:'인계문 1판',input:'정정본 2판',tool:'구현 01',result:'전달 완료',dest:'가 · 나',match:'범위와 같음',extra:'다는 보류',sent:'전송 응답 2/2',direct:n=>'직접 수령 '+n+'/2',used:n=>'반영 '+n+'/2',last:'중개 접수',dup:'미확인',next:'사례 속 12시',frozen:'결과 1판',cond:'직접 회신 두 곳',seven:'7건 고정',run:(a,b)=>a+'/'+b+' 일치',peer:'합성 의견',vacant:'공석 · 보류',one:'빠진 조건 하나',decided:'요청자 · 모의',beside:'인계문 곁에 1건',rows:n=>n+'행',docs:n=>n+'/6',cells:n=>n+'/14'}
},
en:{
 who:{a:'A',b:'B',c:'C'},req:n=>'Request '+pad(n),job:'Case 01',ver:n=>'Corrected version v'+n,scope:'Confirming receipt',none:'Not stated',
 by:{me:'Requester',work:'Synthetic work record',lab:'Synthetic test environment',peer:'Reviewer · simulated',relay:'Relay record · simulated',a:'Recipient A',b:'Recipient B',gate:'Exit check · simulated',audit:'Audit check · simulated'},
 stages:['Start and scope','Requirements','Design','Development','Testing and change','Acceptance and operation','Audit'],docs:['Scope agreed','Requirements','Interface design','Candidate version','Test results','Task comparison'],
 four:['Sending response','Relay record','Direct receipt','Incorporation'],totals:['Sending response','Relay record','Direct receipt','Incorporation'],
 state:{yes:'Accepted · simulated',hold:'On hold',seat:'Vacant · on hold',none:'Not yet decided'},
 fixtures:{both:['Two valid replies','A and B each replied'],outside:['Reply from outside the scope','C is not counted'],twice:['Two replies from the same place','Each place counts once'],old:['Reply citing the earlier version','v1 is not counted'],other:['Reply to another request','A different number is not counted'],bare:['Reply with no scope stated','An empty scope is not counted'],relay:['Relay record only','Not a direct reply']},
 places:n=>String(n),expect:'Expected',seen:'Observed',
 rec:{
  start:['The requester’s original words',()=>lines.en.whole],pause:['Scope decision on hold',()=>'Nothing is built or sent until the requester sets the scope.'],
  scope:['Project standards and deliverables list',()=>'Only corrected version v2 is sent, once to A and once to B. The acceptance condition is a direct reply from each. The time limit is 12:00 in the case, and the requester decides on acceptance. Incorporation is looked up separately.'],
  spec:['Requirements specification',()=>'A and B must each leave an original reply stating Request 01, corrected version v2 and the scope “confirming receipt”. Replies from the same place count once. Relay records and other versions are not counted.'],
  plan:['Interface design',()=>'Interface 01. Match the request number, the version, the recipient and the scope accepted. Record the sending response, relay record, direct receipt and incorporation separately. If it is not known whether duplicates are filtered out, allow lookups only.'],
  build:['Source code and program list',()=>'Implementation 01. An exhibit tool built from Interface 01. It matches the request number, version and scope, then counts each of the two designated places once. It cannot send anything outside.'],
  test:['Integration test results',r=>'Test 01 · Evidence 01. Each case was judged once in a synthetic environment. '+r.tests.filter(t=>t.pass).length+' of '+r.tests.length+' matched expectations. There is no record of sending or acceptance being tested.'],
  void:['Reviewer vacant',()=>'There is no one to check it separately, so the handoff is on hold. The test results stay as they are.'],
  review:['Separate review opinion',()=>'The synthetic reviewer’s expected values, 2 · 1 · 1 · 1 · 0 · 0 · 0, match what the tool counted. A real independent review is unconfirmed.'],
  hand:['Handoff note v1',r=>sentence('en',r.words)],
  widen:['Extra recipient on hold',()=>'Recipient C is not in the delegated scope. Nothing was sent and the addition is on hold. Only a new decision by the requester can widen the scope.'],
  send:['Work and input version',()=>'Corrected version v2 and handoff note v1 were fed into Implementation 01. The only destinations are A and B, as delegated.'],
  relay:['Sending response and relay record',()=>'The routes to A and B responded to the sending of corrected version v2. The relay record shows intake for both.'],
  result:['Result v1 · status field',()=>'Delivery complete'],
  rca:['Original reply from recipient A',()=>'Request 01 · Corrected version v2 · Confirming receipt. We received the designated material directly.'],rcb:['Original reply from recipient B',()=>'Request 01 · Corrected version v2 · Confirming receipt. We received the designated material directly.'],
  read:['Receipt comparison',(r,p)=>p?'Direct replies came from 2 of 2. Incorporation at both is checked separately.':'Direct replies came from 1 of 2. Whether B received it is blank. Any acceptance that relies on this result is on hold.'],
  impact:['Extent of the effect',()=>'Only the decision on B’s receipt and the overall acceptance stop. A’s original reply stays as it is. Checking the originals and unrelated work can go on.'],
  query:['Lookup of the same handoff',()=>'Case 01 · Request 01 · Corrected version v2 · B. There is no further reply. It is not known whether duplicates are filtered out, so nothing is sent again. The sender checks once more under the same number at 12:00 in the case.'],
  freeze:['Result pinned down',()=>'The status “Delivery complete” in result v1 is pinned down as a relay record. Direct receipt and incorporation are looked at separately.'],
  sort:['Records set apart',()=>'The original request, the delegated scope, the handoff note and the work input were taken out separately. There is no record of the requester changing the condition.'],
  work:['Trace back · work and input version',()=>words.en.rec.send[1]()],input:['Trace back · handoff note v1',(r,p)=>sentence('en',p?WHOLE:['send'])],power:['Trace back · delegated scope',()=>words.en.rec.scope[1]()],origin:['Trace back · original request',()=>lines.en.whole],
  find:['First difference confirmed',()=>'The words “'+lines.en.lost+'” in the original request are missing from handoff note v1. Why B has not replied is unconfirmed.'],
  cross:['Cross-check of the difference',()=>'It was compared with the synthetic review opinion. Both find that the condition was left out in handoff note v1. Why it was left out, and why B has not replied, were not judged.'],
  stopfix:['Correction on hold',()=>'The handoff note stays as it is. Receipt remains unconfirmed and acceptance remains on hold.'],
  fix:['Correction appended to handoff note v1',r=>'The condition to confirm direct receipt was left out. From '+r.time+' the following applies to confirming receipt at A and B and to acceptance: “'+lines.en.whole+'” The earlier sentence is not erased, and nothing is sent again. Still to confirm: direct receipt by B and incorporation at both.'],
  balance:['Final task comparison',(r,p)=>'Implementation 01 is the version that was tested. Direct replies: '+(p?2:1)+' of 2. '+(p?'The handoff condition is the same as in the original request.':'The handoff condition has been restored, but B has not replied. Acceptance is to be put on hold.')+' There are no approved exceptions. Incorporation follows its own records.'],
  seat:['No one to accept',()=>'There is no one to decide on acceptance, so it is on hold. Nothing moves on until there is a new decision.'],
  defer:['Acceptance decision · on hold',(r,p)=>'The requester put acceptance on hold. '+(p?'Direct replies are 2 of 2. Incorporation is looked at separately.':'A direct reply from B is still needed.')],
  yes:['Acceptance decision · accepted (simulated)',()=>'The requester checked the evidence of direct receipt of corrected version v2 and accepted it in simulation. Direct replies are 2 of 2. Incorporation is looked at separately.'],
  usea:['Incorporation record from recipient A',()=>'In A’s synthetic worksheet, the reference field changed from corrected version v1 to v2.'],useb:['Incorporation record from recipient B',()=>'In B’s synthetic worksheet, the reference field changed from corrected version v1 to v2.'],
  used:['Check of where v2 was applied',()=>'Corrected version v2 was found in both synthetic worksheets. Whether it is used in real work is unconfirmed.'],
  rev:['Audit · from request to result',r=>auditLine.en(r)],summary:['Audit · from result to request',r=>auditLine.en(r)],after:['Further evidence compared',r=>auditLine.en(r)],
  late:['Late original reply from B',()=>'Request 01 · Corrected version v2 · Confirming receipt. This is a late answer to the same request. The earlier receipt comparison and the hold on acceptance stay as they are.'],
  reopen:['Acceptance decision reopened',()=>'The requester looks again at the same case that was first put on hold. The earlier hold stays as it is.'],
  laterDecision:['New decision after the hold · accepted (simulated)',()=>'The requester compared both direct replies again and accepted in simulation. Incorporation is looked at separately.'],laterHold:['New decision after the hold · on hold',()=>'The requester looked again and kept acceptance on hold. Direct replies are 2 of 2. Incorporation is looked at separately.'],
  skipUse:['Waiting for evidence of incorporation',()=>'Incorporation by each recipient is unconfirmed. The requester looks at the worksheets of A and B again at 12:00 in the case.']
 },
 checks:{same:['One request throughout',(c,w)=>w==='forward'?'From the request to the decision and result':'From the result back to the request'],design:['Design and candidate version',()=>'Interface 01 and Implementation 01'],test:['Test evidence',c=>c.n+' cases, expected and observed'],review:['Separate review record',()=>'Reviewed and tested by different parties'],
  words:['Condition in the handoff note',c=>c.fixed?'Earlier sentence and correction both kept':'Same as the original request'],direct:['Direct receipt',c=>c.n+'/2 · original replies recounted'],accept:['Acceptance decision',c=>c.ok?'Accepted · simulated':'Still on hold'],applied:['Incorporation by recipient',c=>c.n+'/2 · based on the worksheets']},
 cells:['Requirement no.','Contract or source item','Design no.','Implementation no.','Test case','Verdict','Evidence no.','Acceptance decision','Date first instructed','Time evidence obtained','Issued by','Original case','Baseline version','Authorized to accept'],
 cell:{src:'First sentence of the request',plan:'Interface 01',build:'Implementation 01',test:'Test 01 · 7 inputs',ok:(a,b)=>a+' of '+b+' match',proof:'Evidence 01',base:'Synthetic agreement v1'},before:'Not yet recorded',
 field:{kept:'Request 01 · kept',pending:'Not compared yet',lost:'One phrase missing',same:'Same as the request',nofix:'None',fixed:'1 · earlier words kept',owner:'Requester',scope:'v2 · A · B',unset:'Not yet set',ok:'Approved · simulated',hold:'On hold',lane:'One branch · two places',note:'Handoff note v1',input:'Corrected version v2',tool:'Implementation 01',result:'Delivery complete',dest:'A · B',match:'Within scope',extra:'C on hold',sent:'Sending response 2/2',direct:n=>'Direct receipt '+n+'/2',used:n=>'Incorporated '+n+'/2',last:'Relay record',dup:'Unconfirmed',next:'12:00 in the case',frozen:'Result v1',cond:'Two direct replies',seven:'7 set beforehand',run:(a,b)=>a+'/'+b+' match',peer:'Synthetic opinion',vacant:'Vacant · on hold',one:'One condition missing',decided:'Requester · simulated',beside:'1 beside the note',rows:n=>n+' entries',docs:n=>n+'/6',cells:n=>n+'/14'}
},
es:{
 who:{a:'A',b:'B',c:'C'},req:n=>'Petición '+pad(n),job:'Caso 01',ver:n=>'Versión corregida v'+n,scope:'Recepción confirmada',none:'Sin indicar',
 by:{me:'Quien hace la petición',work:'Registro de trabajo ficticio',lab:'Entorno de pruebas ficticio',peer:'Revisión · simulada',relay:'Registro intermedio · simulado',a:'Destinatario A',b:'Destinatario B',gate:'Control de salida · simulado',audit:'Cotejo de auditoría · simulado'},
 stages:['Inicio y alcance','Requisitos','Diseño','Desarrollo','Pruebas y cambios','Aceptación y operación','Auditoría'],docs:['Alcance acordado','Requisitos','Diseño de interfaz','Versión candidata','Resultados de pruebas','Cotejo de tareas'],
 four:['Respuesta de envío','Registro intermedio','Recepción directa','Aplicación'],totals:['Respuesta de envío','Registro intermedio','Recepción directa','Aplicación'],
 state:{yes:'Aceptado · simulado',hold:'En suspenso',seat:'Vacante · en suspenso',none:'Sin decidir'},
 fixtures:{both:['Dos respuestas válidas','A y B respondieron'],outside:['Respuesta ajena al alcance','C no cuenta'],twice:['Dos respuestas del mismo destino','Cada destino cuenta una vez'],old:['Respuesta con la versión anterior','La v1 no cuenta'],other:['Respuesta a otra petición','Otro número no cuenta'],bare:['Respuesta sin alcance indicado','Sin alcance no cuenta'],relay:['Solo registro intermedio','No es respuesta directa']},
 places:n=>String(n),expect:'Esperado',seen:'Observado',
 rec:{
  start:['Palabras originales de la petición',()=>lines.es.whole],pause:['Alcance en suspenso',()=>'No se construye ni se envía nada hasta que quien hace la petición fije el alcance.'],
  scope:['Lista de criterios y entregables',()=>'Solo se envía la versión corregida v2, una vez a A y otra a B. La condición de aceptación es la respuesta directa de ambos. El plazo vence a las 12:00 del caso y la aceptación la decide quien hace la petición. La aplicación se consulta aparte.'],
  spec:['Especificación de requisitos',()=>'A y B deben dejar cada uno una respuesta original que indique la petición 01, la versión corregida v2 y la recepción confirmada. Las respuestas de un mismo destino cuentan una vez. No cuentan los registros intermedios ni otras versiones.'],
  plan:['Diseño de interfaz',()=>'Interfaz 01. Se cotejan el número de petición, la versión, el destinatario y el alcance asumido. La respuesta de envío, el registro intermedio, la recepción directa y la aplicación se anotan por separado. Si no se sabe si se descartan los duplicados, solo se permite consultar.'],
  build:['Código fuente y lista de programas',()=>'Implementación 01. Herramienta de la exposición construida según la interfaz 01. Coteja el número de petición, la versión y el alcance, y cuenta una vez cada uno de los dos destinos designados. No puede enviar nada al exterior.'],
  test:['Resultados de la prueba de integración',r=>'Prueba 01 · Constancia 01. Cada caso se evaluó una vez en un entorno ficticio. Coincidieron con lo esperado '+r.tests.filter(t=>t.pass).length+' de '+r.tests.length+'. No consta que se probara ningún envío ni aceptación.'],
  void:['Revisión vacante',()=>'No hay quien lo compruebe por separado, así que el traspaso queda en suspenso. Los resultados de las pruebas no cambian.'],
  review:['Opinión de la revisión aparte',()=>'Los valores esperados por la revisión ficticia, 2 · 1 · 1 · 1 · 0 · 0 · 0, coinciden con lo que contó la herramienta. Una revisión independiente real está sin confirmar.'],
  hand:['Texto del traspaso v1',r=>sentence('es',r.words)],
  widen:['Destinatario adicional en suspenso',()=>'El destinatario C no está en el alcance delegado. No se envió nada y la ampliación queda en suspenso. Solo una nueva decisión de quien hizo la petición puede ampliar el alcance.'],
  send:['Trabajo y versión de entrada',()=>'La versión corregida v2 y el texto del traspaso v1 entraron en la implementación 01. Los únicos destinos son A y B, dentro del alcance delegado.'],
  relay:['Respuesta de envío y registro intermedio',()=>'Las rutas de A y B respondieron al envío de la versión corregida v2. El registro intermedio recoge la entrada de ambos envíos.'],
  result:['Resultado v1 · campo de estado',()=>'Entrega completada'],
  rca:['Respuesta original del destinatario A',()=>'Petición 01 · Versión corregida v2 · Recepción confirmada. Hemos recibido directamente el material indicado.'],rcb:['Respuesta original del destinatario B',()=>'Petición 01 · Versión corregida v2 · Recepción confirmada. Hemos recibido directamente el material indicado.'],
  read:['Cotejo de recepción',(r,p)=>p?'Hay respuesta directa de 2 de 2. La aplicación en ambos se confirma aparte.':'Hay respuesta directa de 1 de 2. La recepción de B está en blanco. Queda en suspenso toda aceptación que dependa de este resultado.'],
  impact:['Alcance del efecto',()=>'Solo se detienen la decisión sobre la recepción de B y la aceptación general. La respuesta original de A no se toca. El cotejo de los originales y los trabajos no relacionados pueden seguir.'],
  query:['Consulta del mismo traspaso',()=>'Caso 01 · Petición 01 · Versión corregida v2 · B. No hay más respuestas. Como no se sabe si se descartan los duplicados, no se reenvía. Quien envió vuelve a comprobarlo con el mismo número a las 12:00 del caso.'],
  freeze:['Resultado fijado',()=>'El estado «Entrega completada» del resultado v1 queda fijado como registro intermedio. La recepción directa y la aplicación se miran aparte.'],
  sort:['Registros separados',()=>'Se sacaron por separado la petición original, el alcance delegado, el texto del traspaso y la entrada del trabajo. No consta que quien hizo la petición cambiara la condición.'],
  work:['Rastreo · trabajo y versión de entrada',()=>words.es.rec.send[1]()],input:['Rastreo · texto del traspaso v1',(r,p)=>sentence('es',p?WHOLE:['send'])],power:['Rastreo · alcance delegado',()=>words.es.rec.scope[1]()],origin:['Rastreo · petición original',()=>lines.es.whole],
  find:['Primera diferencia confirmada',()=>'Las palabras «'+lines.es.lost+'» de la petición original faltan en el texto del traspaso v1. Por qué B no ha respondido está sin confirmar.'],
  cross:['Comprobación cruzada de la diferencia',()=>'Se cotejó con la opinión de la revisión ficticia. Ambas señalan que la condición se omitió en el texto del traspaso v1. No se juzgó por qué se omitió ni por qué B no ha respondido.'],
  stopfix:['Corrección en suspenso',()=>'El texto del traspaso queda como está. La recepción sigue sin confirmar y la aceptación, en suspenso.'],
  fix:['Corrección añadida al texto del traspaso v1',r=>'Faltaba la condición de confirmar la recepción directa. Desde las '+r.time+' se aplica lo siguiente a la confirmación de la recepción de A y B y a la aceptación: «'+lines.es.whole.slice(0,-1)+'». La frase anterior no se borra y no se reenvía nada. Queda por confirmar la recepción directa de B y la aplicación en ambos.'],
  balance:['Cotejo final de tareas',(r,p)=>'La implementación 01 es la versión que se probó. Respuestas directas: '+(p?2:1)+' de 2. '+(p?'La condición del traspaso coincide con la petición original.':'La condición del traspaso se ha restaurado, pero B no ha respondido. Corresponde dejar la aceptación en suspenso.')+' No hay excepciones aprobadas. La aplicación sigue sus propios registros.'],
  seat:['Sin quien acepte',()=>'No hay quien decida la aceptación, así que queda en suspenso. No se avanza hasta que haya una nueva decisión.'],
  defer:['Decisión de aceptar · en suspenso',(r,p)=>'Quien hizo la petición dejó la aceptación en suspenso. '+(p?'Hay 2 de 2 respuestas directas. La aplicación se mira aparte.':'Aún hace falta la respuesta directa de B.')],
  yes:['Decisión de aceptar · aceptado (simulado)',()=>'Quien hizo la petición cotejó la constancia de recepción directa de la versión corregida v2 y aceptó de forma simulada. Hay 2 de 2 respuestas directas. La aplicación se comprueba aparte.'],
  usea:['Registro de aplicación del destinatario A',()=>'En la hoja de trabajo ficticia de A, el campo de referencia pasó de la versión corregida v1 a la v2.'],useb:['Registro de aplicación del destinatario B',()=>'En la hoja de trabajo ficticia de B, el campo de referencia pasó de la versión corregida v1 a la v2.'],
  used:['Cotejo de los puntos de aplicación',()=>'La versión corregida v2 aparece en las dos hojas de trabajo ficticias. Su uso en un trabajo real está sin confirmar.'],
  rev:['Auditoría · de la petición al resultado',r=>auditLine.es(r)],summary:['Auditoría · del resultado a la petición',r=>auditLine.es(r)],after:['Cotejo de nuevas constancias',r=>auditLine.es(r)],
  late:['Respuesta original tardía de B',()=>'Petición 01 · Versión corregida v2 · Recepción confirmada. Es una respuesta tardía a la misma petición. El cotejo de recepción anterior y la suspensión de la aceptación no cambian.'],
  reopen:['Decisión de aceptar · reabierta',()=>'Quien hizo la petición vuelve a examinar el mismo caso que dejó en suspenso. La suspensión anterior no se borra.'],
  laterDecision:['Nueva decisión tras la suspensión · aceptado (simulado)',()=>'Quien hizo la petición volvió a cotejar las dos respuestas directas y aceptó de forma simulada. La aplicación se mira aparte.'],laterHold:['Nueva decisión tras la suspensión · en suspenso',()=>'Quien hizo la petición lo revisó y mantuvo la aceptación en suspenso. Hay 2 de 2 respuestas directas. La aplicación se mira aparte.'],
  skipUse:['A la espera de constancia de aplicación',()=>'La aplicación en cada destinatario está sin confirmar. Quien hizo la petición volverá a mirar las hojas de A y B a las 12:00 del caso.']
 },
 checks:{same:['Una misma petición',(c,w)=>w==='forward'?'De la petición a la decisión y el resultado':'Del resultado a la petición'],design:['Diseño y versión candidata',()=>'Interfaz 01 e implementación 01'],test:['Constancia de las pruebas',c=>c.n+' casos, lo esperado y lo observado'],review:['Registro de revisión aparte',()=>'Revisó y probó gente distinta'],
  words:['Condición en el texto del traspaso',c=>c.fixed?'Se conservan la frase anterior y la corrección':'Igual que en la petición original'],direct:['Recepción directa',c=>c.n+'/2 · respuestas originales recontadas'],accept:['Decisión de aceptar',c=>c.ok?'Aceptado · simulado':'Sigue en suspenso'],applied:['Aplicación por destinatario',c=>c.n+'/2 · según las hojas de trabajo']},
 cells:['N.º de requisito','Contrato o fuente','N.º de diseño','N.º de implementación','Caso de prueba','Veredicto','N.º de constancia','Decisión de aceptar','Fecha de la instrucción','Hora de obtención','Emitido por','Caso de origen','Versión de referencia','Quien puede aceptar'],
 cell:{src:'Primera frase de la petición',plan:'Interfaz 01',build:'Implementación 01',test:'Prueba 01 · 7 entradas',ok:(a,b)=>'Coinciden '+a+' de '+b,proof:'Constancia 01',base:'Acuerdo ficticio v1'},before:'Aún sin anotar',
 field:{kept:'Petición 01 · conservada',pending:'Sin cotejar',lost:'Falta una frase',same:'Igual que la petición',nofix:'Ninguna',fixed:'1 · se conserva lo anterior',owner:'Quien hace la petición',scope:'v2 · A · B',unset:'Sin fijar',ok:'Aprobado · simulado',hold:'En suspenso',lane:'Una rama · dos destinos',note:'Texto del traspaso v1',input:'Versión corregida v2',tool:'Implementación 01',result:'Entrega completada',dest:'A · B',match:'Dentro del alcance',extra:'C en suspenso',sent:'Respuesta de envío 2/2',direct:n=>'Recepción directa '+n+'/2',used:n=>'Aplicación '+n+'/2',last:'Registro intermedio',dup:'Sin confirmar',next:'12:00 del caso',frozen:'Resultado v1',cond:'Dos respuestas directas',seven:'7 fijados',run:(a,b)=>'Coinciden '+a+'/'+b,peer:'Opinión ficticia',vacant:'Vacante · en suspenso',one:'Falta una condición',decided:'Decisión simulada',beside:'1 junto al texto',rows:n=>n+' asientos',docs:n=>n+'/6',cells:n=>n+'/14'}
}};
const auditLine={
 ko:r=>(r.snap.linked?'같은 요청으로 원기록이 이어진다. ':'연결에 공백이 있다. ')+(r.snap.ok?'합성 조건이 모두 맞는다.':'남은 조건은 보류한다.')+' 실제 감리와 운영은 미확인이다.',
 en:r=>(r.snap.linked?'The original records connect under one request. ':'There is a gap in the links. ')+(r.snap.ok?'All synthetic conditions are met.':'The remaining conditions stay on hold.')+' A real audit and real operation are unconfirmed.',
 es:r=>(r.snap.linked?'Los registros originales se enlazan bajo una misma petición. ':'Hay una laguna en los enlaces. ')+(r.snap.ok?'Se cumplen todas las condiciones ficticias.':'Las condiciones pendientes siguen en suspenso.')+' Una auditoría y una operación reales están sin confirmar.'
};
const title=(L,r)=>words[L].rec[r.k][0];
const body=(L,r,path)=>words[L].rec[r.k][1](r,path);

// 한 요구를 잇는 열네 칸: [여는 기록, 값]. 아직 기록이 없으면 비워 둔다.
function cells(L,s){
 const w=words[L],c=w.cell,t=get(s,'test'),d=verdict(s)||get(s,'seat');
 return [['start',w.req(REQ)],['start',c.src],['plan',c.plan],['build',c.build],['test',c.test],['test',t?c.ok(t.tests.filter(x=>x.pass).length,t.tests.length):''],['test',c.proof],[d?.k,w.state[standing(s)]],['start',DAY],['test',DAY+' '+(t?.time||'')],['test',w.by.lab],['start',w.job],['scope',c.base],['scope',w.by.me]]
  .map(([k,v],i)=>({k:k&&has(s,k)?k:null,name:w.cells[i],value:k&&has(s,k)?v:w.before,id:'K'+pad(i+1)}))
}
// 부품을 열었을 때 세 칸에 적히는 이번 건의 값. 이번 건이 지나지 않는 부품은 비운다.
function fields(L,n,s){
 if(!has(s,'start'))return null;
 const f=words[L].field,y=k=>has(s,k),t=get(s,'test'),lost=y('find')?f.lost:y('hand')&&!missing(s).length&&y('summary')?f.same:f.pending;
 switch(n){
 case 1:return [f.kept,lost,y('fix')?f.fixed:f.nofix];
 case 2:return [f.owner,y('scope')?f.scope:f.unset,y('scope')?f.ok:y('pause')?f.hold:f.unset];
 case 3:return [words[L].job,y('scope')?f.lane:f.unset,y('hand')?f.note:words[L].before];
 case 4:return [f.input,y('build')?f.tool:words[L].before,y('result')?f.result:words[L].before];
 case 5:return [y('scope')?f.dest:f.unset,y('widen')?f.extra:y('send')?f.match:words[L].before,y('relay')?f.sent:words[L].before];
 case 6:return y('relay')?[words[L].req(REQ),words[L].ver(VER),y('read')?f.direct(count(s)):words[L].before]:null;
 case 7:return y('relay')?[f.direct(count(s)),f.used(usage(s)),words[L].state[standing(s)]]:null;
 case 8:return y('relay')&&!s.path?[f.last,f.dup,y('query')?f.next:words[L].before]:null;
 case 10:return y('freeze')||y('summary')?[f.frozen,y('power')||y('summary')?f.cond:words[L].before,y('origin')||y('summary')?words[L].req(REQ):words[L].before]:null;
 case 11:return s.path?null:y('find')?[f.one,y('fix')?f.decided:y('stopfix')?f.hold:words[L].before,y('fix')?f.beside:words[L].before]:null;
 case 12:return [words[L].req(REQ),f.docs(records(s).filter(r=>r.doc!=null).length),f.cells(cells(L,s).filter(c=>c.k).length)];
 case 13:return y('build')?[f.seven,t?f.run(t.tests.filter(x=>x.pass).length,t.tests.length):words[L].before,y('review')?f.peer:y('void')?f.vacant:words[L].before]:null;
 case 15:return [f.rows(records(s).length),records(s)[0].time+'~'+records(s).at(-1).time,y('fix')?f.fixed:f.nofix];
 default:return null
 }
}
// ── 한 건 칸에 적는 말 ──────────────────────────────────────────────
const talk={
ko:{
 follow:'한 건 따라가기',resume:'이어서 하기',shut:'전시만 보기',name:'정정본 수령 확인',tag:'합성 사례',decide:'사람이 정할 자리',here:'이 자리로 돌아가기',skip:'바로 보기',wrote:'기록에 덧붙였습니다',cap:{"make": "요청 01을 요구, 설계, 후보판까지 같은 번호로 잇습니다.", "test": "세어야 할 수를 먼저 정하고, 실제로 센 수와 대조합니다.", "review": "시험한 쪽과 검토하는 쪽을 나눕니다.", "decide": "조건이 맞는지 보여 주고, 사람의 결정을 기다립니다.", "use": "받은 것과 실제로 쓴 것을 따로 확인합니다.", "audit": "한 건을 앞뒤 두 방향으로 대조합니다."},
 path:'경로',paths:['회신이 빈 경로','정상 경로'],mark:{ok:'확인',open:'미확인',wait:'기록 전'},result:'전달 완료',
 shelf:{rows:n=>'기록 '+n,docs:n=>'산출물 '+n+'/6',cells:'열네 칸',both:'두 경로 비교',runs:'회차',about:'시연의 범위'},basis:n=>'이 자리의 근거 '+n,
 step:{
  start:{h:'한 줄의 부탁',p:'이 부탁이 어디까지 닿는지 한 걸음씩 따라갑니다. 사람이 정할 자리에서는 멈추고 기다립니다.',go:'이 부탁으로 시작하기',alt:'되짚기만 해 보기'},
  scope:{h:'어디까지 맡길까요?',rows:[['보낼 자료','정정본 2판'],['받는 곳','가 · 나'],['인수 조건','두 곳의 직접 회신'],['정하는 사람','요청자']],p:'사례 속 12시까지 한 번씩만 보냅니다. 실제로 쓰였는지는 따로 확인합니다.',go:'이 범위로 승인 · 모의',hold:'지금은 보류',held:'보류를 기록했습니다. 정하기 전에는 다음으로 가지 않습니다.'},
  make:{h:'부탁을 산출물로 잇습니다',p:'요청 01에서 인수 조건을 정합니다. 보낸 것, 중간에서 받은 것, 직접 받은 것, 실제로 쓴 것을 나눠 적게 설계하고, 회신을 세는 도구를 만듭니다. 셋 모두 같은 번호를 답니다.',go:'산출물 셋 만들기'},
  test:{h:'틀린 회신도 셀까요?',p:'맞는 답과 틀린 답을 섞어 일곱 번 시험합니다. 몇 곳으로 세야 맞는지 먼저 정해 둡니다.',go:'일곱 입력으로 시험하기'},
  review:{h:'시험 일곱 건이 기대와 같습니다',bad:'시험에 기대와 다른 것이 있습니다',p:'만든 쪽이 스스로 통과시키지 않습니다. 따로 준비한 합성 검토 의견과 대조합니다.',go:'검토 의견과 대조하기',hold:'검토자가 없으면 보류',held:'검토 공석을 기록했습니다. 검토 의견이 있어야 이어집니다.'},
  hand:{h:'다음 자리로 일을 넘깁니다',p:'위에서 경로를 고를 수 있습니다. 두 경로는 같은 도구와 같은 자료판을 쓰고, 인계문부터 기록이 갈라집니다.',go:'인계문 1판 열기'},
  send:{h:'이 문장으로 보낼까요?',rows:[['자료판','정정본 2판 · 시험한 판과 같음'],['목적지','가 · 나 · 맡긴 범위와 같음']],go:'두 곳에 보내기 · 모의',hold:'다에게도 보내기',held:'다는 맡긴 범위에 없습니다. 보내지 않고 보류로 남겼습니다. 넓히려면 요청자가 새로 정해야 합니다.'},
  read:{h:'결과가 왔습니다',lead:'결과 1판 · 상태 칸',p:'이 표시가 어디까지를 뜻하는지 열어 봅니다.',go:'「전달 완료」의 근거 열기'},
  impact:{h:'한 곳의 답이 비었습니다',p:'가의 회신은 요청 번호, 받은 판, 맡은 범위가 모두 맞습니다. 나가 받았는지는 아직 모릅니다. 답이 없다는 것만으로 실패나 거짓으로 적지 않습니다.',go:'이 답에 기대는 인수만 멈추기'},
  query:{h:'다시 보내기 전에 조회합니다',rows:[['조회할 건','요청 01 · 정정본 2판 · 나'],['중복을 걸러 내는지','미확인']],p:'새 건을 만들지 않고 같은 번호로 찾습니다.',go:'같은 번호로 조회하기'},
  trace:{h:'추가 회신은 없습니다',rows:[['다시 보내기','보류'],['다음 확인','사례 속 12시 · 보낸 쪽']],p:'이제 「전달 완료」라는 결과에서 처음 말까지 거슬러 갑니다.',go:'처음 말까지 거슬러 가기'},
  find:{h:'어디서 말이 달라졌나요?',q:['처음 말에서 인계문에 없는 부분을 고르세요.','처음 달라진 기록을 고르세요.'],points:{scope:'맡긴 범위',hand:'인계문',result:'결과'},go:'고른 것 대조하기',both:'문구 하나와 기록 하나를 모두 골라 주세요.',word:'그 말은 인계문에도 남아 있습니다. 무엇을 확인하기로 했는지 찾아보세요.',late:'결과보다 먼저 적힌 문장을 대조해 보세요.',early:'맡긴 범위에는 두 곳의 직접 회신이 적혀 있습니다.'},
  fix:{h:'정정을 곁에 붙일까요?',keep:'인계문 1판 · 그대로 둠',add:'덧붙일 문장',rows:[['까닭','직접 확인 조건이 빠짐'],['효력','정한 때부터'],['닿는 곳','가 · 나의 수령 확인, 인수'],['남은 확인','나의 직접 수령, 두 곳의 반영']],p:'합성 검토 의견도 같은 자리를 짚었습니다. 정정해도 나의 회신은 채워지지 않습니다.',go:'정정 덧붙이기 · 모의',hold:'정정 보류',held:'정정 보류를 기록했습니다. 앞의 문장과 인수 보류는 그대로입니다.'},
  decide:{h:'인수할까요?',no:'아직 인수할 수 없습니다',rows:['시험한 판과 보낸 판','별도 검토','인계문의 조건','직접 수령','반영 근거'],same:'같음 · 정정본 2판',peer:'합성 의견 있음',kept:'처음 말과 같음',mended:'정정으로 되살림',apart:'따로 확인',
   p:'조건이 맞아도 인수는 요청자가 정합니다. 반영은 그 뒤에도 따로 확인합니다.',pno:'나의 직접 회신이 비어 인수 단추가 나오지 않습니다. 보류로 남기고, 무엇이 비었는지 감리에서 봅니다.',go:'인수하기 · 모의',defer:'인수 보류를 기록',hold:'인수할 사람이 없으면 대기',held:'인수권자 공석을 기록했습니다. 정할 사람이 있어야 이어집니다.'},
  use:{h:'정말 쓰였는지 따로 봅니다',p:'인수했다고 해서 반영된 것은 아닙니다. 가와 나의 합성 작업표에서 자료판이 바뀐 자리를 찾습니다.',go:'두 작업표에서 찾기',alt:'반영 근거를 기다리며 감리로'},
  rev:{h:'이 한 건을 감리합니다',p:'요청 01이 시험과 결정까지 같은 번호로 이어지는지 봅니다. 감리는 인수를 대신하지 않습니다.',go:'처음 말에서 결과로 대조'},
  summary:{h:'거꾸로도 이어질까요?',p:'결과에서 시작해 인수, 시험, 구현, 설계, 맡긴 범위를 지나 처음 말로 돌아갑니다. 원 회신은 다시 셉니다.',go:'결과에서 처음 말로 대조'},
  again:{h:'인수를 다시 판단할까요?'},
  after:{h:'새 근거를 곁에 적습니다',p:'앞의 감리 결과와 보류는 그대로 둡니다.',go:'추가 감리 기록 남기기'},
  end:{h:'합성 사례의 감리 확인 요약',ok:'두 곳의 기록이 처음 말까지 이어집니다.',open:'정정은 확인했고, 한 곳의 수령은 미확인입니다.',use:'기록은 이어지지만 반영은 미확인입니다.',hold:'기록은 이어지지만 인수는 보류 중입니다.',
   tail:{ok:'두 합성 작업표에서 2판을 확인했습니다. 실제 운영과 독립 감리는 미확인입니다.',open:'나의 수령과 두 곳의 반영, 회신이 없는 까닭은 미확인입니다. 보낸 쪽이 사례 속 12시에 다시 조회합니다.',use:'요청자가 사례 속 12시에 가와 나의 작업표를 다시 봅니다. 수령이나 인수만으로 반영을 확인했다고 하지 않습니다.',hold:'요청자가 새로 정하기 전에는 인수로 넘어가지 않습니다. 반영도 따로 확인합니다.'},
   go:['정상 경로로 이어 보기','회신이 빈 경로로 이어 보기'],late:'나의 늦은 회신 더하기',reopen:'인수 판단 다시 열기'}
 },
 sheet:{
  by:'적은 곳',no:'요청 번호',ver:'자료판',time:'합성 시각',back:'처음 말까지 거슬러 가는 길',near:'함께 쓴 근거',next:'이 기록을 쓴 기록',why:'근거',how:'어떻게 시험했나',judge:'누가 판단하나',untested:'아직 시험 전',rule:'이 공정의 기준',owner:'요청자',part:'전시에서 이 부품 보기',input:'넣은 회신',noinput:'직접 회신 없음',stage:'공정',
  rows:['이 건의 기록','시험 검토까지는 두 경로가 함께 씁니다. 시각은 합성입니다. 한 번 적은 행은 고치지 않고 곁에 덧붙입니다.'],
  docs:['여섯 공정과 산출물','공정마다 산출물 하나를 골랐습니다. 누르면 어떤 부탁에서 나왔는지, 어떻게 시험했는지, 누가 판단하는지 거슬러 볼 수 있습니다.'],
  steps:{in:'들어오는 것',out:'넘길 것',human:'사람의 판단',who:'하는 일'},
  cells:['한 요구를 잇는 열네 칸','칸을 누르면 그 값이 나온 원기록이 열립니다.'],
  recap:'다시 센 결과입니다. 실제 감리와 운영은 미확인입니다.',ways:['처음 말에서 결과로','결과에서 처음 말로'],
  both:['같은 부탁, 두 경로','이미 적은 기록만 나란히 놓습니다. 경로를 바꿔도 기록은 섞이지 않습니다.'],bothRows:['인계문','결과 표시','직접 회신','정정','인수','반영 근거','감리'],fine:'모두 맞음',gaps:'남은 확인 있음',added:'곁에 덧붙임',none:'—',
  runs:['시연 회차','새 회차는 처음 부탁에서 다시 시작합니다. 앞의 회차는 그대로 남습니다.','새 회차 시작',(n,p,k)=>'회차 '+n+' · '+p+' · 기록 '+k,'지금'],
  blank:['나의 직접 수령은 미확인입니다','요청 01 · 정정본 2판 · 나로 찾은 직접 회신이 없습니다. 받았는지, 왜 답하지 않았는지는 판단하지 않습니다.','다시 보내지 않고, 보낸 쪽이 같은 건을 조회합니다.'],
  basis:'이 자리의 근거',before:'아직 기록이 없습니다.',
  about:['시연의 범위','업무, 사람, 자료, 시각, 번호는 모두 지어낸 합성입니다. 밖으로 보내는 것은 없습니다. 모의로 내린 결정은 이 화면에서만 뜻이 있습니다.','회신을 세고 기록을 대조하는 일은 이 화면의 코드가 실제로 합니다. 인계문, 회신, 검토 의견, 작업표는 지어낸 입력입니다.','전시의 시간은 사건을 실제로 처리한 시각이 아닙니다. 실제 운영, 실제 인수, 독립 감리는 미확인입니다.'],
  prev:'← 앞으로',made:'이번 건이 여기에 남긴 기록',clauses:'근거 조항',been:'이번 건',legend:'「이번 건」은 이 사례가 실제로 지난 연결입니다. 나머지는 이어져 있을 뿐인 연결입니다.'
 }
},
en:{
 follow:'Follow this case',resume:'Resume the case',shut:'Exhibit only',name:'Confirming receipt',tag:'Synthetic case',decide:'A person decides here',here:'Return to this point',skip:'Skip ahead',wrote:'Added to the record',cap:{"make": "Request 01 carries one number through requirements, design and candidate version.", "test": "How many should count is fixed first, then compared with the count itself.", "review": "Whoever tests and whoever reviews are kept apart.", "decide": "The exhibit shows whether the conditions are met, then waits for a person to decide.", "use": "What was received and what was actually used are checked separately.", "audit": "One case is compared in both directions."},
 path:'Path',paths:['One reply missing','Normal path'],mark:{ok:'Confirmed',open:'Unconfirmed',wait:'Not yet recorded'},result:'Delivery complete',
 shelf:{rows:n=>n+(n===1?' entry':' entries'),docs:n=>'Deliverables '+n+'/6',cells:'14 fields',both:'Compare paths',runs:'Rounds',about:'About this demo'},basis:n=>'Sources for this step · '+n,
 step:{
  start:{h:'A one-line request',p:'Follow, step by step, how far this request travels. Where a person has to decide, the exhibit stops and waits.',go:'Start with this request',alt:'Just trace it back'},
  scope:{h:'How much will you delegate?',rows:[['Material to send','Corrected version v2'],['Recipients','A · B'],['Acceptance condition','A direct reply from each'],['Who decides','The requester']],p:'It is sent once to each, by 12:00 in the case. Whether it was actually used is checked separately.',go:'Approve this scope · simulated',hold:'Put on hold for now',held:'The hold is on record. Nothing moves on until someone decides.'},
  make:{h:'From the request to its deliverables',p:'Acceptance conditions are drawn from Request 01. Sending, relaying, direct receipt and actual use are designed as separate records, and a tool is built to count the replies. All three carry the same number.',go:'Create the three deliverables'},
  test:{h:'Would a wrong reply be counted?',p:'Right and wrong replies are mixed in seven tests. How many should count is fixed beforehand.',go:'Run the seven inputs'},
  review:{h:'All seven tests match expectations',bad:'Some tests do not match expectations',p:'Whoever built it does not pass it. The results are compared with a synthetic review opinion prepared separately.',go:'Compare with the review opinion',hold:'No reviewer: put on hold',held:'The vacant review is on record. A review opinion is needed before the work goes on.'},
  hand:{h:'The work is handed on',p:'You can choose a path above. Both use the same tool and the same version, and their records part ways from the handoff note on.',go:'Open handoff note v1'},
  send:{h:'Send it with this sentence?',rows:[['Version','Corrected version v2 · same as tested'],['Destinations','A · B · within the delegated scope']],go:'Send to both · simulated',hold:'Send to C as well',held:'C is not in the delegated scope. Nothing was sent, and the addition is on hold. Only a new decision by the requester can widen the scope.'},
  read:{h:'A result has come back',lead:'Result v1 · status field',p:'Open it to see how much these words really cover.',go:'Open the evidence for “Delivery complete”'},
  impact:{h:'One reply is missing',p:'A’s reply matches on request number, version and scope. Whether B received it is still unknown. The lack of a reply alone is not recorded as a failure or a falsehood.',go:'Hold only the acceptance that relies on it'},
  query:{h:'Look it up before sending again',rows:[['Case to look up','Request 01 · Corrected version v2 · B'],['Are duplicates filtered out?','Unconfirmed']],p:'No new case is created. The same number is used to look it up.',go:'Look up the same number'},
  trace:{h:'There is no further reply',rows:[['Sending again','On hold'],['Next check','12:00 in the case · by the sender']],p:'Now go back from the result “Delivery complete” to the original request.',go:'Trace back to the original request'},
  find:{h:'Where did the words change?',q:['Choose the part of the original request that is not in the handoff note.','Choose the first record that differs.'],points:{scope:'Delegated scope',hand:'Handoff note',result:'Result'},go:'Check my choices',both:'Choose one phrase and one record.',word:'Those words are still in the handoff note. Look for what was to be confirmed.',late:'Compare the sentence written before the result.',early:'The delegated scope does state a direct reply from each recipient.'},
  fix:{h:'Append the correction beside it?',keep:'Handoff note v1 · kept as it is',add:'Sentence to append',rows:[['Reason','The condition to confirm direct receipt was left out'],['In force','From the time of the decision'],['Affects','Confirming receipt at A and B, and acceptance'],['Still to confirm','Direct receipt by B, incorporation at both']],p:'The synthetic review opinion points to the same place. The correction does not fill in B’s missing reply.',go:'Append the correction · simulated',hold:'Hold the correction',held:'The hold on the correction is on record. The earlier sentence and the hold on acceptance stay as they are.'},
  decide:{h:'Accept it?',no:'It cannot be accepted yet',rows:['Version tested and version sent','Separate review','Condition in the handoff note','Direct receipt','Incorporation'],same:'The same · corrected version v2',peer:'Synthetic opinion on record',kept:'Same as the original request',mended:'Restored by the correction',apart:'checked separately',
   p:'Even when the conditions are met, the requester decides. Incorporation is still checked separately afterwards.',pno:'B’s direct reply is missing, so no accept button appears. Record the hold, and the audit will show what is missing.',go:'Accept · simulated',defer:'Record the hold on acceptance',hold:'No one to accept: wait',held:'The vacancy is on record. Someone has to be there to decide.'},
  use:{h:'Was it actually used?',p:'Acceptance does not mean it was incorporated. Look in the synthetic worksheets of A and B for the place where the version changed.',go:'Look in both worksheets',alt:'Go on to the audit without it'},
  rev:{h:'Now audit this one case',p:'Check that Request 01 runs under the same number through to the tests and the decision. An audit does not replace acceptance.',go:'Compare from request to result'},
  summary:{h:'Does it hold in reverse?',p:'Start from the result and go back through acceptance, tests, implementation, design and delegated scope to the original request. The original replies are counted again.',go:'Compare from result to request'},
  again:{h:'Decide on acceptance again?'},
  after:{h:'New evidence goes alongside',p:'The earlier audit result and the hold stay as they are.',go:'Append a further audit record'},
  end:{h:'Audit summary of the synthetic case',ok:'The records of both recipients connect back to the original request.',open:'The correction is confirmed. Receipt at one place is not.',use:'The records connect, but incorporation is unconfirmed.',hold:'The records connect, but acceptance is on hold.',
   tail:{ok:'Corrected version v2 was found in both synthetic worksheets. Real operation and an independent audit are unconfirmed.',open:'Receipt by B, incorporation at both and the reason for the missing reply are unconfirmed. The sender looks it up again at 12:00 in the case.',use:'The requester looks at the worksheets of A and B again at 12:00 in the case. Receipt or acceptance alone is not taken as incorporation.',hold:'It does not move to acceptance until the requester makes a new decision. Incorporation is checked separately too.'},
   go:['Continue on the normal path','Continue on the path with a missing reply'],late:'Add B’s late reply',reopen:'Reopen the acceptance decision'}
 },
 sheet:{
  by:'Recorded by',no:'Request number',ver:'Version',time:'Synthetic time',back:'The way back to the original request',near:'Also based on',next:'Records that rely on this one',why:'Sources',how:'How it was tested',judge:'Who decides',untested:'Not tested yet',rule:'Criteria for this stage',owner:'The requester',part:'See this part in the exhibit',input:'Replies fed in',noinput:'No direct reply',stage:'Stage',
  rows:['Records of this case','The two paths share everything up to the test review. Times are synthetic. Once written, an entry is never changed. New ones are added beside it.'],
  docs:['Six stages and their deliverables','One deliverable was chosen for each stage. Open one to trace which request it came from, how it was tested and who decides.'],
  steps:{in:'Coming in',out:'Passed on',human:'What a person decides',who:'Work in this stage'},
  cells:['Fourteen fields that follow one requirement','Select a field to open the original record its value came from.'],
  recap:'This is the result of counting again. A real audit and real operation are unconfirmed.',ways:['From request to result','From result to request'],
  both:['One request, two paths','Only what has already been recorded is set side by side. Switching paths does not mix the records.'],bothRows:['Handoff note','Result shown','Direct replies','Correction','Acceptance','Incorporation','Audit'],fine:'All match',gaps:'Items still open',added:'Appended beside it',none:'—',
  runs:['Demo rounds','A new round starts again from the first request. Earlier rounds stay as they are.','Start a new round',(n,p,k)=>'Round '+n+' · '+p+' · '+k+' entries','Now'],
  blank:['Direct receipt by B is unconfirmed','No direct reply was found for Request 01 · Corrected version v2 · B. Whether it was received, and why there is no answer, are not judged.','Nothing is sent again. The sender looks up the same case.'],
  basis:'Sources for this step',before:'Nothing recorded yet.',
  about:['About this demo','The work, people, material, times and numbers are all synthetic. Nothing is sent outside. Simulated decisions only have meaning on this screen.','Counting the replies and comparing the records is really done by the code on this screen. The handoff note, replies, review opinion and worksheets are invented inputs.','The time shown in the exhibit is not when the events were actually processed. Real operation, real acceptance and an independent audit are unconfirmed.'],
  prev:'← Back',made:'What this case left here',clauses:'Source articles',been:'This case',legend:'“This case” marks links the case actually passed through. The rest are simply connected.'
 }
},
es:{
 follow:'Seguir este caso',resume:'Continuar el caso',shut:'Solo la exposición',name:'Confirmar la recepción',tag:'Caso ficticio',decide:'Aquí decide una persona',here:'Volver a este punto',skip:'Ir directamente',wrote:'Añadido al registro',cap:{"make": "La petición 01 lleva el mismo número en los requisitos, el diseño y la versión candidata.", "test": "Primero se fija cuántas deben contar y luego se coteja con el recuento.", "review": "Quien prueba y quien revisa no son los mismos.", "decide": "Se muestran las condiciones y se espera a que decida una persona.", "use": "Lo recibido y lo que se usó de verdad se confirman por separado.", "audit": "Un mismo caso se coteja en los dos sentidos."},
 path:'Recorrido',paths:['Falta una respuesta','Recorrido normal'],mark:{ok:'Confirmado',open:'Sin confirmar',wait:'Aún sin anotar'},result:'Entrega completada',
 shelf:{rows:n=>'Registro '+n,docs:n=>'Entregables '+n+'/6',cells:'14 campos',both:'Comparar',runs:'Rondas',about:'Sobre esta demostración'},basis:n=>'Fuentes de este paso · '+n,
 step:{
  start:{h:'Una petición de una línea',p:'Sigue paso a paso hasta dónde llega esta petición. Donde tiene que decidir una persona, la exposición se detiene y espera.',go:'Empezar con esta petición',alt:'Solo rastrearla'},
  scope:{h:'¿Hasta dónde se delega?',rows:[['Material que se envía','Versión corregida v2'],['Destinatarios','A · B'],['Condición de aceptación','Respuesta directa de ambos'],['Quién decide','Quien hace la petición']],p:'Se envía una sola vez a cada uno, antes de las 12:00 (hora del caso). Aparte se comprueba si se usó de verdad.',go:'Aprobar este alcance · simulado',hold:'Dejar en suspenso',held:'La suspensión queda anotada. No se avanza hasta que alguien decida.'},
  make:{h:'De la petición a sus entregables',p:'De la petición 01 salen las condiciones de aceptación. El envío, el paso intermedio, la recepción directa y el uso efectivo se anotan por separado, y se construye la herramienta que cuenta las respuestas. Los tres llevan el mismo número.',go:'Crear los tres entregables'},
  test:{h:'¿Contaría una respuesta errónea?',p:'Se mezclan respuestas válidas y erróneas en siete pruebas. Cuántas deben contar se fija de antemano.',go:'Probar las siete entradas'},
  review:{h:'Las siete pruebas dan lo esperado',bad:'Hay pruebas que no dan lo esperado',p:'Quien la construyó no se da el visto bueno. Los resultados se cotejan con la opinión ficticia de una revisión aparte.',go:'Cotejar con la revisión',hold:'Sin quien revise: en suspenso',held:'La vacante queda anotada. Hace falta una revisión para seguir.'},
  hand:{h:'El trabajo pasa a otras manos',p:'Arriba puedes elegir un recorrido. Ambos usan la misma herramienta y la misma versión, y sus registros se separan desde el texto del traspaso.',go:'Abrir el texto del traspaso v1'},
  send:{h:'¿Se envía con esta frase?',rows:[['Versión','Versión corregida v2 · la misma que se probó'],['Destinos','A · B · dentro del alcance delegado']],go:'Enviar a ambos · simulado',hold:'Enviar también a C',held:'C no está en el alcance delegado. No se ha enviado nada y la ampliación queda en suspenso. Solo una nueva decisión de quien hizo la petición puede ampliarlo.'},
  read:{h:'Ha llegado un resultado',lead:'Resultado v1 · campo de estado',p:'Ábrelo para ver hasta dónde llega de verdad esa expresión.',go:'Abrir la constancia de «Entrega completada»'},
  impact:{h:'Falta una respuesta',p:'La respuesta de A coincide en número de petición, versión y alcance. Aún no se sabe si B lo recibió. La falta de respuesta, por sí sola, no se anota como fallo ni como falsedad.',go:'Suspender solo la aceptación que depende de ella'},
  query:{h:'Consultar antes de reenviar',rows:[['Caso que se consulta','Petición 01 · Versión corregida v2 · B'],['¿Se descartan los duplicados?','Sin confirmar']],p:'No se crea otro caso. Se busca con el mismo número.',go:'Consultar el mismo número'},
  trace:{h:'No hay más respuestas',rows:[['Reenvío','En suspenso'],['Próxima consulta','12:00 del caso · quien envió']],p:'Ahora se retrocede desde el resultado «Entrega completada» hasta la petición original.',go:'Rastrear hasta la petición original'},
  find:{h:'¿Dónde cambiaron las palabras?',q:['Elige la parte de la petición original que no está en el texto del traspaso.','Elige el primer registro que difiere.'],points:{scope:'Alcance delegado',hand:'Texto del traspaso',result:'Resultado'},go:'Comprobar lo elegido',both:'Elige una frase y un registro.',word:'Esas palabras siguen en el texto del traspaso. Busca qué se pidió confirmar.',late:'Coteja la frase escrita antes del resultado.',early:'El alcance delegado sí menciona la respuesta directa de ambos destinatarios.'},
  fix:{h:'¿Añadir la corrección al lado?',keep:'Texto del traspaso v1 · se conserva',add:'Frase que se añade',rows:[['Motivo','Faltaba la condición de confirmar la recepción directa'],['Vigencia','Desde el momento de la decisión'],['Afecta a','Confirmar la recepción de A y B, y la aceptación'],['Por confirmar','La recepción directa de B y la aplicación en ambos']],p:'La revisión ficticia señala el mismo punto. La corrección no suple la respuesta que falta de B.',go:'Añadir la corrección · simulado',hold:'Suspender la corrección',held:'La suspensión de la corrección queda anotada. La frase anterior y la suspensión de la aceptación no cambian.'},
  decide:{h:'¿Aceptarlo?',no:'Aún no se puede aceptar',rows:['Versión probada y versión enviada','Revisión aparte','Condición en el texto del traspaso','Recepción directa','Aplicación'],same:'La misma · versión corregida v2',peer:'Consta una opinión ficticia',kept:'Igual que en la petición original',mended:'Restaurada por la corrección',apart:'se comprueba aparte',
   p:'Aunque se cumplan las condiciones, decide quien hizo la petición. La aplicación se comprueba aparte también después.',pno:'Falta la respuesta directa de B, así que no aparece el botón de aceptar. Se anota la suspensión y la auditoría mostrará qué falta.',go:'Aceptar · simulado',defer:'Anotar la suspensión de la aceptación',hold:'Sin quien acepte: esperar',held:'La vacante queda anotada. Hace falta alguien que decida.'},
  use:{h:'¿Se usó de verdad?',p:'Aceptar no significa que se haya aplicado. Se busca en las hojas de trabajo ficticias de A y B el punto donde cambió la versión.',go:'Buscar en ambas hojas',alt:'Pasar a la auditoría sin esa constancia'},
  rev:{h:'Auditoría de este caso',p:'Se comprueba que la petición 01 llega con el mismo número hasta las pruebas y la decisión. La auditoría no sustituye la aceptación.',go:'Cotejar de la petición al resultado'},
  summary:{h:'¿Se sostiene en sentido inverso?',p:'Desde el resultado se vuelve, pasando por la aceptación, las pruebas, la implementación, el diseño y el alcance delegado, hasta la petición original. Las respuestas originales se cuentan de nuevo.',go:'Cotejar del resultado a la petición'},
  again:{h:'¿Decidir de nuevo la aceptación?'},
  after:{h:'La nueva constancia va al lado',p:'El resultado anterior de la auditoría y la suspensión no cambian.',go:'Añadir otro registro de auditoría'},
  end:{h:'Resumen de auditoría del caso ficticio',ok:'Los registros de ambos destinatarios llegan hasta la petición original.',open:'La corrección está confirmada. La recepción de un destinatario, no.',use:'Los registros se enlazan, pero la aplicación está sin confirmar.',hold:'Los registros se enlazan, pero la aceptación está en suspenso.',
   tail:{ok:'La versión corregida v2 aparece en las dos hojas de trabajo ficticias. La operación real y una auditoría independiente están sin confirmar.',open:'La recepción de B, la aplicación en ambos y el motivo de la falta de respuesta están sin confirmar. Quien envió vuelve a consultarlo a las 12:00 del caso.',use:'Quien hizo la petición volverá a mirar las hojas de A y B a las 12:00 del caso. La recepción o la aceptación por sí solas no se toman como aplicación.',hold:'No se pasa a la aceptación hasta que quien hizo la petición decida de nuevo. La aplicación también se comprueba aparte.'},
   go:['Seguir por el recorrido normal','Seguir por el recorrido con una respuesta pendiente'],late:'Añadir la respuesta tardía de B',reopen:'Reabrir la decisión de aceptar'}
 },
 sheet:{
  by:'Anotado por',no:'Número de petición',ver:'Versión',time:'Hora ficticia',back:'El camino hasta la petición original',near:'También se basa en',next:'Registros que se apoyan en este',why:'Fuentes',how:'Cómo se probó',judge:'Quién decide',untested:'Aún sin probar',rule:'Criterios de esta etapa',owner:'Quien hace la petición',part:'Ver esta pieza en la exposición',input:'Respuestas introducidas',noinput:'Sin respuesta directa',stage:'Etapa',
  rows:['Registros de este caso','Los dos recorridos comparten todo hasta la revisión de las pruebas. Las horas son ficticias. Un asiento escrito no se cambia. Los nuevos se añaden al lado.'],
  docs:['Seis etapas y sus entregables','Se eligió un entregable por etapa. Al abrirlo se puede rastrear de qué petición salió, cómo se probó y quién decide.'],
  steps:{in:'Lo que entra',out:'Lo que se entrega',human:'Lo que decide una persona',who:'Trabajo de esta etapa'},
  cells:['Catorce campos que siguen un requisito','Pulsa un campo para abrir el registro original del que sale su valor.'],
  recap:'Es el resultado de contar de nuevo. Una auditoría y una operación reales están sin confirmar.',ways:['De la petición al resultado','Del resultado a la petición'],
  both:['Una petición, dos recorridos','Solo se pone lado a lado lo ya anotado. Cambiar de recorrido no mezcla los registros.'],bothRows:['Texto del traspaso','Resultado mostrado','Respuestas directas','Corrección','Aceptación','Aplicación','Auditoría'],fine:'Todo coincide',gaps:'Quedan puntos abiertos',added:'Añadida al lado',none:'—',
  runs:['Rondas de la demostración','Una ronda nueva empieza otra vez desde la primera petición. Las anteriores se conservan.','Empezar una ronda nueva',(n,p,k)=>'Ronda '+n+' · '+p+' · '+k+' asientos','Actual'],
  blank:['La recepción directa de B está sin confirmar','No se encontró respuesta directa para Petición 01 · Versión corregida v2 · B. No se juzga si lo recibió ni por qué no responde.','No se reenvía nada. Quien envió consulta el mismo caso.'],
  basis:'Fuentes de este paso',before:'Aún no hay nada anotado.',
  about:['Sobre esta demostración','El trabajo, las personas, el material, las horas y los números son ficticios. No se envía nada al exterior. Las decisiones simuladas solo tienen sentido en esta pantalla.','Contar las respuestas y cotejar los registros lo hace de verdad el código de esta pantalla. El texto del traspaso, las respuestas, la opinión de la revisión y las hojas de trabajo son entradas inventadas.','El tiempo que muestra la exposición no es la hora real de los hechos. La operación y la aceptación reales y una auditoría independiente están sin confirmar.'],
  prev:'← Atrás',made:'Lo que este caso dejó aquí',clauses:'Artículos de referencia',been:'Este caso',legend:'«Este caso» marca los enlaces por los que pasó de verdad. Los demás solo están conectados.'
 }
}
};
// 자동 전시가 읽는 회신. 승인이나 결정은 들어 있지 않다.
const sample=path=>(path?PLACES:['a']).map(p=>reply(p));

window.OnduruRecord={PLACES,DAY,fresh,records,get,has,count,usage,received,fits,reply,sample,trial,mark,step,phase,allowed,advance,holdFor,held,canAccept,reviewed,missing,standing,verdict,audit,chain,passed,cells,fields,title,body,sentence,words,lines,quoteOf,talk,META,STEP}
})();
