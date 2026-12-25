/* ONDURU · 첫 화면 전시 「한 사람의 말이 닿는 곳」 · 휴대폰 판
 * PC 판과 같은 기록과 판정(one-record.js)을 쓰고, 보여 주는 방식만 휴대폰에 맞게 따로 짓는다.
 *  · 한 화면에 그림 하나, 문장 하나. 누를 것은 사람이 정할 자리에만 하나 둔다.
 *  · 처음 말에서 나온 빛줄기 하나를 따라 깊이로 들어간다. 지나온 자리는 줄을 따라 멀어지고, 처음 말은 끝까지 위에 남는다.
 *  · 위로 밀거나 누르면 다음, 아래로 밀면 앞. 앞 작품과 같은 손짓이다.
 *  · 사람이 정할 자리에서는 밀어도 넘어가지 않는다. 묻기 전에는 답을 그림으로도 말하지 않는다. */
(() => {
'use strict';
const {sin,cos,PI,abs,min,max,round,floor}=Math,TAU=PI*2;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},ramp=(t,a,b)=>ease((t-a)/(b-a));
const book=window.OnduruRecord||null;

// ── 글 ──────────────────────────────────────────────────────────────
// 장 아홉: 처음 말 · 맡길 범위 · 시험 · 인계 · 보냄 · 결과 · 직접 받음 · 되짚기 · 닿은 곳
// 문장에서는 받는 두 곳을 「한 곳」 「다른 한 곳」으로 적는다. 「가 · 나」는 그림의 이름표로만 쓴다(문장 속의 「나」가 말하는 이로 읽힌다).
const T={
 ko:{
  tag:'합성 사례',region:'한 사람의 말이 닿는 곳',who:'한 사람의 부탁',first:'처음 말',q:['“','”'],
  open0:'정정본을 두 곳에 보내고,<br>두 곳 모두 직접 받았는지<br>확인해 주세요.',send:'정정본을 두 곳에 보내고,',ask:'두 곳 모두 직접 받았는지 확인해\u00a0주세요.',
  hint:'위로 밀어 한 건 따라가기',step:['앞 장','다음 장'],
  scope:['맡길 범위','두루에게 어디까지 맡길지는<br>사람이 정합니다.','두 곳에 한 번씩만 보냅니다.'],ok:'이 범위로 맡기기',pause:'지금은 보류',wait:'정하실 때까지 기다립니다',paused:'보류로 적었습니다',given:'맡겼습니다',
  test:['시험','보내기 전에, 받았다는 답을<br>세는 도구부터 시험합니다.','틀린 답을 섞어도 일곱 번 모두 바르게 셌습니다.'],
  hand:['인계','다음 두루에게 일을 넘깁니다.<br>이 문장이 함께 건너갑니다.'],note:'인계문',short:'두 곳에 정정본을 보내 주세요.',
  go:['','정정본이 두 곳으로 갑니다.'],a:'가',b:'나',sent:'보냄',
  result:['','정말 두 곳 모두 받았을까요?<br>밀어 올려 보세요.'],resultName:'결과',done:'전달 완료',
  open:['','직접 받았다고 답한 곳은<br>한 곳뿐입니다.','다른 한 곳은 같은 번호로 다시 찾아도 답이 없습니다. 실패로 적지 않고, 모르는 것으로 남깁니다.'],got:'직접 받음',unknown:'아직 모름',
  find:['되짚기','처음 말에는 있고 인계문에는<br>없는 줄을 눌러 주세요.'],pick:'위의 두 줄 가운데 하나를 눌러 주세요.',wrong:'그 말은 인계문에도 남아 있습니다.',
  found:['되짚기','확인해 달라는 말이<br>인계문에서 빠졌습니다.','다른 한 곳의 답이 없는 까닭은 모릅니다.'],add:'빠진 말 덧붙이기',
  fixed:['되짚기','지우지 않고 곁에 적었습니다.','그래도 다른 한 곳의 답은 아직 없습니다.'],fix:'덧붙인 말',
  reach:['닿은 곳','한 사람의 말이 한\u00a0곳에는 닿았습니다.<br>다른 곳에 닿았는지는 아직\u00a0모릅니다.','그래서 이 일은 아직 끝나지 않았습니다.'],again:'처음부터 다시',read:'업무 처리 기준 읽기',pc:'PC에서는 더 자세한 내용을 확인할 수 있습니다.',href:'ONDURU_System_KO.html'
 },
 en:{
  tag:'Synthetic case',region:'How far one person’s words reach',who:'One person’s request',first:'Original request',q:['“','”'],
  open0:'Send the corrected version to both destinations,|and confirm that each received it directly.',send:'Send the corrected version to both destinations,',ask:'and confirm that each received it directly.',
  hint:'Swipe up to follow this case',step:['Previous','Next'],
  scope:['Scope','A person decides how much<br>to delegate to a Duru.','To be sent to two destinations only, once each.'],ok:'Approve this scope',pause:'Put on hold',wait:'Waiting until you decide',paused:'The hold is on record',given:'Approved',
  test:['Testing','Before anything is sent, the tool that counts the replies is tested.','Even with wrong replies mixed in, it counted correctly all seven times.'],
  hand:['Handoff','The work passes to the next Duru, and this sentence goes with it.'],note:'Handoff note',short:'Send the corrected version to both destinations.',
  go:['','The corrected version heads<br>for both destinations.'],a:'A',b:'B',sent:'Sent',
  result:['','Did both really receive it?<br>Slide this up and see.'],resultName:'Result',done:'Delivery complete',
  open:['','Only one destination has<br>confirmed direct receipt.','A second check with the same number still finds no reply from the other. It is recorded as unconfirmed, not as a failure.'],got:'Direct receipt',unknown:'Unconfirmed',
  find:['Trace back','Tap the line of the original request that is not in the handoff note.'],pick:'Tap one of the two lines above.',wrong:'Those words are still in the handoff note.',
  found:['Trace back','The words asking for confirmation were left out of the handoff note.','Why the other has not replied is unknown.'],add:'Add the missing words',
  fixed:['Trace back','Nothing was erased. The missing words were added alongside.','The other destination has still not replied.'],fix:'Words added',
  reach:['Reached so far','One person’s words reached one place. Whether they reached the other is still unknown.','So this work is not finished yet.'],again:'Start again',read:'Read the standards',pc:'You can see more detail on a computer.',href:'ONDURU_System_EN.html'
 },
 es:{
  tag:'Caso ficticio',region:'Donde llega la voz de una persona',who:'La petición de una persona',first:'Petición original',q:['«','».'],
  open0:'Envía la versión corregida a ambos destinos|y confirma que los dos la han recibido directamente',send:'Envía la versión corregida a ambos destinos',ask:'y confirma que los dos la han recibido directamente',
  hint:'Desliza hacia arriba para seguir este caso',step:['Anterior','Siguiente'],
  scope:['Alcance','Hasta dónde se delega en un Duru lo decide una persona.','Se envía solo a dos destinos, una vez a cada uno.'],ok:'Aprobar este alcance',pause:'Dejar en suspenso',wait:'Se espera a que decidas',paused:'La suspensión queda anotada',given:'Aprobado',
  test:['Pruebas','Antes de enviar nada, se prueba la herramienta que cuenta las respuestas.','Aun con respuestas erróneas, contó bien las siete veces.'],
  hand:['Traspaso','El trabajo pasa al siguiente Duru y esta frase va con él.'],note:'Texto del traspaso',short:'Envía la versión corregida a ambos destinos',
  go:['','La versión corregida sale<br>hacia ambos destinos.'],a:'A',b:'B',sent:'Enviado',
  result:['','¿De verdad la recibieron los dos?<br>Desliza hacia arriba y compruébalo.'],resultName:'Resultado',done:'Entrega completada',
  open:['','Solo un destino ha confirmado<br>la recepción directa.','Al consultarlo con el mismo número, el otro sigue sin responder. Consta como sin confirmar, no como fallo.'],got:'Recepción directa',unknown:'Sin confirmar',
  find:['Rastreo','Pulsa la línea de la petición original que falta en el texto del traspaso.'],pick:'Pulsa una de las dos líneas de arriba.',wrong:'Esas palabras siguen en el texto del traspaso.',
  found:['Rastreo','Las palabras que pedían confirmarlo no pasaron al traspaso.','No se sabe por qué el otro destino no responde.'],add:'Añadir lo que falta',
  fixed:['Rastreo','No se ha borrado nada. Lo que faltaba se añadió al lado.','El otro destino sigue sin responder.'],fix:'Palabras añadidas',
  reach:['Hasta aquí ha llegado','La voz de una persona llegó a un destino. Aún no se sabe si llegó al otro.','Por eso este trabajo aún no ha terminado.'],again:'Volver a empezar',read:'Leer los criterios',pc:'En una computadora puedes ver más detalles.',href:'ONDURU_System_ES.html'
 }
};
const SAY=0,SCOPE=1,TEST=2,HAND=3,GO=4,RESULT=5,OPEN=6,FIND=7,REACH=8,LAST=8;
const CAM=[0,1,2,3,5,5,5,0,0];                                   // 장마다 줄에서 서는 자리
const HOLD=[7400,0,6600,6200,4400,0,8200,0,0];                    // 저절로 넘어갈 때 머무는 시간(0은 사람의 손을 기다린다)
const seeds=(()=>{let s=205;const r=()=>(s=s*16807%2147483647)/2147483647;return Array.from({length:54},()=>[r(),r(),.25+r()*.75,r()*TAU])})();

const css=`
:host{position:absolute;inset:0;z-index:3;display:block;overflow:hidden;isolation:isolate;contain:strict;background:var(--g);color:var(--k);--vf:'Gowun Batang','Exhibit Voice','AppleMyungjo','Batang',serif;--lf:'IBM Plex Sans KR','IBM Plex Sans','Exhibit Label','Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif;font:500 15px/1.5 var(--lf);
 touch-action:pinch-zoom;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;cursor:default;outline:0;word-break:keep-all;overflow-wrap:break-word}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}p,h2{margin:0;font-weight:400}
button,a{appearance:none;font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;touch-action:inherit;text-align:inherit}[aria-disabled=true]{cursor:default}
:focus-visible{outline:2px solid var(--w);outline-offset:3px}:host(:focus-visible){outline:2px solid var(--w);outline-offset:-4px}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#tag{position:absolute;right:20px;top:12px;font-size:12px;color:var(--d);letter-spacing:.02em}
.pin{position:absolute;left:0;top:0;will-change:transform,opacity;transform-origin:50% 50%;white-space:nowrap}
#who{font-size:13.5px;color:var(--s);text-shadow:0 0 5px var(--g),0 0 5px var(--g),0 0 9px var(--g)}#from{font-size:12.5px;color:var(--d)}.slim #from,.slim #who{display:none}
.paper{white-space:normal;background:var(--p);border:1px solid var(--l);border-top-color:var(--s);border-radius:3px;padding:12px 16px 13px;width:min(350px,calc(100*var(--cw) - 36px));box-shadow:var(--sh)}
.paper small{display:block;font-size:calc(12.5px*var(--iz,1));color:var(--d);line-height:1.4;margin-bottom:3px}
.paper p{font-family:var(--vf);font-size:calc(16.5px*var(--z,1));line-height:1.5}
#done{text-align:center;padding:26px 18px 28px;border-top-color:var(--w)}
#done small{margin-bottom:8px}#done b{display:block;font:400 calc(31px*var(--z,1))/1.25 var(--vf);letter-spacing:.02em}
#more{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s}#more>div{overflow:hidden;min-height:0}
#more p{border-top:1px solid var(--l);margin-top:9px;padding-top:9px}#more small{color:var(--w);margin:0 0 2px}
.fixed #more{grid-template-rows:1fr}.lean.found #first [data-w=send]{display:none}.lean.found #first [data-w=confirm]{margin-top:0}
#first{padding:9px 8px 5px}#first small{margin:0 9px 5px}.tight #first small{line-height:1.2}.tight #first{padding:6px 8px 4px}.tight .paper{padding:8px 14px 9px}#first button{display:block;width:100%;min-height:46px;padding:7px 9px;font-family:var(--vf);font-size:calc(16.5px*var(--z,1));line-height:1.42;border-radius:3px;border:1px solid var(--s);background:var(--pf);transition:color .3s,background .3s,border-color .3s}
#first button+button{margin-top:6px}
#first button.hit{color:var(--w);background:var(--wf);border-color:var(--w)}#first button.kept{color:var(--s);background:none;border-color:transparent}
#num{font:300 30px/1 var(--lf);letter-spacing:-.02em;text-align:center}#num i{font-style:normal;color:var(--d);font-size:.6em;margin-left:.12em}
.end{text-align:center;font-size:14.5px;line-height:1.35}.end b{display:block;font:500 25px/1 var(--lf)}
.end span{position:absolute;left:50%;top:58px;transform:translateX(-50%);white-space:nowrap}
#ea.on span{color:var(--s)}#eb.on span,#eb.on b{color:var(--w)}
.name{font-size:13.5px;color:var(--d);line-height:1.35}.name em{font-style:normal;color:var(--w)}
.say{position:absolute;left:0;right:0;bottom:0;padding:0 20px 20px;text-align:center;opacity:0;pointer-events:none;will-change:transform,opacity}
.say.now{pointer-events:auto}
.say small{display:block;font-size:clamp(12.5px,calc(13px*var(--z,1)),17px);line-height:1.4;color:var(--s);margin-bottom:7px;letter-spacing:.02em}
.say h2{font-family:var(--vf);font-size:calc(clamp(18.5px,calc(5.5*var(--cw)),25px)*var(--zh,1));line-height:1.5;color:var(--k);text-wrap:balance;max-width:19em;margin:0 auto;outline:0}
.say .sub{font-size:calc(14.5px*var(--z,1));line-height:1.5;color:var(--d);margin:7px auto 0;max-width:23em;text-wrap:balance}
#s0 h2{font-size:calc(clamp(20px,calc(6.2*var(--cw)),29px)*var(--zh,1));line-height:1.52}
.pill{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 26px;margin-top:15px;border:1px solid var(--s);border-radius:999px;color:var(--s);font-weight:600;font-size:calc(16px*var(--z,1));background:var(--pf);transition:background .25s,box-shadow .25s}
.pill:active{background:var(--pa)}.pill[aria-disabled=true]{border-color:transparent;background:none}
.pair{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 18px;margin-top:15px}.pair .pill{margin-top:0}:host([lang=es]) .pair{gap:0 12px}:host([lang=es]) .pair .pill{padding:0 18px}.quiet{min-height:46px;padding:0 4px;font-size:calc(15px*var(--z,1));color:var(--d);text-decoration:underline;text-decoration-color:var(--l2);text-underline-offset:.3em;text-decoration-thickness:1px}
.tight .pair{margin-top:10px}.side .pair{justify-content:flex-start;margin-top:4px}.tight .pair .pill,.side .pair .pill{margin-top:0}
.wait .pill{animation:wait 1.1s ease-out}
@keyframes wait{0%{box-shadow:0 0 0 0 var(--s)}100%{box-shadow:0 0 0 20px transparent}}
.links{display:flex;flex-wrap:wrap;justify-content:center;gap:0 22px;margin-top:8px}
.pc{font-size:clamp(12px,calc(13px*var(--z,1)),15.5px);line-height:1.4;text-wrap:balance;color:var(--d);margin:-6px auto 0;pointer-events:none}#s8{padding-bottom:15px}.tight #s8{padding-bottom:10px}.side #s8{padding-bottom:0}
.links>*{display:inline-flex;align-items:center;min-height:46px;font-size:clamp(14px,calc(14.5px*var(--z,1)),20px);color:var(--k);text-decoration:underline;text-decoration-color:var(--l2);text-underline-offset:.3em;text-decoration-thickness:1px}
/* 처음 말은 한 구절씩 떠오른다(처음 열 때 한 번) */
.intro #s0 span{animation:speak 1.1s calc(.35s + var(--i)*.75s) both ease-out}.intro #hint{animation:speak .9s 3s both}
@keyframes speak{from{opacity:0;filter:blur(5px)}}
.intro.hush #s0 span,.intro.hush #hint{animation:none;opacity:0}
#hint{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:46px;margin:14px auto 0;padding:0 14px;font-size:clamp(14px,calc(14.5px*var(--z,1)),20px);color:var(--d)}
#hint svg{width:16px;height:22px;animation:rise 2.2s ease-in-out infinite}#hint path{fill:none;stroke:var(--s);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
:host([data-still]) #hint svg{animation-play-state:paused}
@keyframes rise{0%,100%{transform:translateY(5px);opacity:.35}50%{transform:translateY(-3px);opacity:1}}
#line{position:absolute;left:0;bottom:0;height:2px;width:100%;background:var(--s);transform-origin:0 50%;opacity:.8}
#walk button{position:absolute;bottom:6px;width:1px;height:1px;clip-path:inset(50%);overflow:hidden;white-space:nowrap}#walk button:focus-visible{width:auto;height:44px;clip-path:none;padding:0 16px;background:var(--p);border:1px solid var(--s);border-radius:999px;color:var(--s);z-index:3}#walk [data-go=prev]{left:12px}#walk [data-go=next]{right:12px}
#safe{position:absolute;visibility:hidden;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}
#hear{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
.tight .say{padding-bottom:14px}.tight .say small{margin-bottom:4px}.tight .pill{margin-top:10px;min-height:46px}.tight #hint{margin-top:9px}.tight .say h2{line-height:1.42}
.side #tag{top:auto;bottom:4px;right:calc(20px + var(--sr))}.side .paper{width:calc((100*var(--cw) - var(--sl) - var(--sr))*.5 - 22px);padding:6px 12px 7px}.side .paper p{font-size:14.5px;line-height:1.3}.side #first{padding:3px 6px}.side #first small,.side .say:not(#s1) small{display:none}.side #first button+button{margin-top:4px}.side #first button{font-size:14.5px;line-height:1.3;padding:3px 7px;min-height:44px}.side #s0 h2{font-size:calc(clamp(18px,calc(3*var(--cw)),24px)*var(--zh,1));line-height:1.45}.side #done{padding:14px 12px 16px}.side #done b{font-size:26px}.side .say{left:calc(var(--sl) + (100*var(--cw) - var(--sl) - var(--sr))*.53);right:var(--sr);bottom:auto;top:47%;text-align:left;padding:0 20px 0 0}.side .say h2{font-size:calc(clamp(17px,calc(2.6*var(--cw)),21px)*var(--zh,1));line-height:1.4}.side .say small{margin-bottom:2px}.side .say .sub{font-size:calc(14px*var(--z,1));margin-top:4px}.side .pill{min-height:44px;margin-top:8px}.side #hint{margin-top:-2px}.side .links{margin-top:-5px}.side .links>*{min-height:44px}.side .say h2,.side .say .sub{margin-left:0;text-wrap:wrap}.side .links{justify-content:flex-start}.side .pc{margin:-10px 0 0}.side #n3 span,.tight #n3 span{display:none}.side #hint{flex-direction:row;margin-left:0;padding-left:0}
@media(prefers-reduced-motion:reduce){#hint svg,.wait .pill,.intro #s0 span,.intro #hint{animation:none}#more{transition:none}}
`;

function mount(host,{onState=()=>{},locale='ko',base='/footsteps/writings/'}={}){
 const root=host.attachShadow({mode:'open'}),$=id=>root.getElementById(id),doc=document.documentElement;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const say=(i,body)=>'<section class="say" id="s'+i+'" aria-hidden="true">'+body+'</section>';
 root.innerHTML='<style>'+css+'</style><div id="frame"><canvas id="c" aria-hidden="true"></canvas>'+
  '<span class="pin" id="who"></span><span class="pin" id="from" aria-hidden="true"></span>'+
  '<div class="pin" id="num" aria-hidden="true"></div>'+
  '<div class="pin end" id="ea" aria-hidden="true"><b></b><span></span></div><div class="pin end" id="eb" aria-hidden="true"><b></b><span></span></div>'+
  '<div class="pin name" id="n0" aria-hidden="true"></div><div class="pin name" id="n3" aria-hidden="true"></div>'+
  '<div class="pin paper" id="note"><small></small><p></p><div id="more"><div><p><small></small><span></span></p></div></div></div>'+
  '<div class="pin paper" id="first" role="group"><small></small><button type="button" data-w="send"></button><button type="button" data-w="confirm"></button></div>'+
  '<div class="pin paper" id="done"><small></small><b></b></div>'+
  Array.from({length:LAST+1},(_,i)=>say(i,'')).join('')+
  '<div id="walk"><button type="button" data-go="prev"></button><button type="button" data-go="next"></button></div><i id="safe"></i><span id="tag"></span><i id="line" aria-hidden="true"></i><span id="hear" aria-live="polite"></span></div>';
 const frame=$('frame'),canvas=$('c'),ctx=canvas.getContext('2d',{alpha:false}),says=[...root.querySelectorAll('.say')];
 host.tabIndex=0;host.setAttribute('role','region');

 let L='ko',t=T.ko,active=false,playing=!reduce.matches,W=0,H=0,raf=0,last=0,clock=0,stay=0;
 let u=0,go=null,drag=null,shown=-1;                                // u: 지금 몇째 장(사이의 값은 넘어가는 중)
 let gate=0,split=0,mend=0,seven=0,nudge=0;                         // 0에서 1로 움직이는 것들
 let here=-1,frozen=false,quiet=false,held=false,hush=true;                              // here: 마지막에 도착한 장 · frozen: 바닥의 단추로 멈춤
 let ok=false,found=false,fixed=false,wrong=false,moved=false,intro=true,paused=false,waited=false,stuck=false;      // 사람이 정한 것
 let run=null,skin=null,zoom=1,tall=[],pics=[],glow=null,size={first:0,note:0,from:0,n0:0,n3:0},insetL=0,insetR=0;
 const answers=()=>book?book.received(book.sample(0)):['a'];
 const trials=()=>book?book.trial():Array.from({length:7},()=>({pass:true}));
 const wall=()=>!ok?SCOPE:!fixed?FIND:LAST;                         // 사람이 정하지 않으면 여기까지만 간다
 const at=()=>round(u);

 // ── 기록: PC 판과 같은 차례로 적는다. 사람이 누르거나 직접 넘긴 것만 적는다 ─────────
 const put=(...list)=>{if(book)for(const k of list)if(!book.has(run,k)&&!book.advance(run,k,k==='find'?'confirm/hand':undefined))break};
 function log(i){
  if(!ok)return;
  if(i>=TEST)put('spec','plan','build','test','review');
  if(i>=HAND)put('hand');if(i>=GO)put('send');if(i>=OPEN)put('read','impact','query');
  if(i>=FIND)put('freeze','sort','work','input','power','origin')
 }

 // ── 색: 사이트의 바탕(밤 · 새벽 · 종이)을 따른다. 신호색은 하나, 빠진 말과 모르는 것만 따뜻한 색 ──
 const rgb=v=>{const m=String(v).trim().match(/^#([0-9a-f]{6})$/i);return m?[0,2,4].map(i=>parseInt(m[1].slice(i,i+2),16)):(String(v).match(/[\d.]+/g)||[15,19,24]).slice(0,3).map(Number)};
 const C=(c,a=1)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';
 function dress(){
  const s=getComputedStyle(doc),v=(n,d)=>rgb(s.getPropertyValue(n)||d),paper=doc.dataset.theme==='paper';
  skin={paper,g:v('--bg','#0f1318'),k:v('--ink-strong','#dbd7cc'),d:v('--ink-dim','#a3a69f'),l:v('--line-strong','#3a414b'),s:v('--signal','#8fd4c1'),w:paper?[138,74,16]:[236,180,120],deep:paper?[120,150,138]:[44,104,130]};
  const mix=(a,b,k)=>a.map((x,i)=>round(lerp(x,b[i],k))),set=(n,x)=>host.style.setProperty(n,x);
  set('--g',C(skin.g));set('--k',C(skin.k));set('--d',C(skin.d));set('--l',C(skin.l));set('--l2',C(mix(skin.l,skin.d,.5)));set('--s',C(skin.s));set('--w',C(skin.w));
  set('--p',C(paper?mix(skin.g,skin.s,.04):mix(skin.g,skin.deep,.2),paper?.96:.95));set('--pf',C(skin.s,.07));set('--pa',C(skin.s,.2));set('--wf',C(skin.w,.13));
  set('--sh',paper?'0 10px 30px rgba(43,42,38,.13)':'0 14px 40px rgba(0,0,0,.4)');
  const m=document.createElement('canvas'),z=m.width=m.height=128,x=m.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);
  if(paper)[[0,1],[.13,.95],[.17,.34],[.45,.1],[1,0]].forEach(([p,a])=>r.addColorStop(p,C(skin.s,a)));
  else{r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.09,'rgba(255,252,244,.95)');r.addColorStop(.2,C(skin.s,.42));r.addColorStop(.5,C(skin.s,.1));r.addColorStop(1,C(skin.s,0))}
  x.fillStyle=r;x.fillRect(0,0,z,z);glow=m;draw()
 }

 // ── 글 넣기 ──────────────────────────────────────────────────────────
 function words(){
  const pack=(i,[label,line,sub],tail='')=>{says[i].innerHTML=(label?'<small>'+label+'</small>':'')+'<h2 tabindex="-1">'+line+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'')+tail};
  const line=t.open0.includes('<br>')?'<br>':' ',said=(t.q[0]+t.open0+t.q[1]).split(/<br>|\|/).map((x,i)=>'<span style="--i:'+i+'">'+x+'</span>').join(line);
  says[SAY].innerHTML='<h2 tabindex="-1">'+said+'</h2><button type="button" id="hint" data-go="next"><svg viewBox="0 0 16 22" aria-hidden="true"><path d="M8 21V2M2 8L8 2L14 8"/></svg>'+t.hint+'</button>';
  pack(SCOPE,t.scope,'<div class="pair"><button type="button" class="pill" data-go="ok">'+t.ok+'</button><button type="button" class="quiet" data-go="pause">'+t.pause+'</button></div>');note2();
  pack(TEST,t.test);pack(HAND,t.hand);pack(GO,t.go);pack(RESULT,t.result);pack(OPEN,t.open);
  back();
  pack(REACH,t.reach,'<div class="links"><button type="button" data-go="again">'+t.again+'</button><a href="'+base+t.href+'">'+t.read+'</a></div><p class="pc">'+t.pc+'</p>');
  const [before,after]=$('walk').children;before.textContent=t.step[0];after.textContent=t.step[1];$('tag').textContent=t.tag;$('who').textContent=t.who;$('from').textContent=t.first;host.setAttribute('aria-label',t.region);host.lang=L;
  $('note').querySelector('small').textContent=t.note;$('note').querySelector('p').textContent=t.q[0]+t.short+t.q[1];
  
  const [x,y]=$('first').querySelectorAll('button');$('first').querySelector('small').textContent=t.first;x.textContent=t.send;y.textContent=t.ask+(L==='es'?'.':'');$('first').setAttribute('aria-label',t.first);
  $('done').querySelector('small').textContent=t.resultName;$('done').querySelector('b').textContent=t.done;
  $('ea').querySelector('b').textContent=t.a;$('eb').querySelector('b').textContent=t.b;
  $('n0').textContent=t.first;$('n3').innerHTML='<span>'+t.note+'<br></span><em>'+t.fix+'</em>';shown=-1
 }
 // 맡길 범위: 이름표 옆에 지금 상태를 적는다. 맡긴 뒤에 돌아오면 단추 대신 맡겼다고 보인다
 function note2(){
  const e=says[SCOPE],w=ok?t.given:paused?t.paused:waited?t.wait:'';e.querySelector('small').textContent=t.scope[0]+(w?' · '+w:'');
  const [a,b]=e.querySelectorAll('.pair button');a.setAttribute('aria-disabled',String(ok));b.hidden=ok;a.textContent=ok?'✓ '+t.given:t.ok
 }
 // 되짚기 장은 세 모습이다: 묻기 · 짚은 뒤 · 덧붙인 뒤
 function back(){
  const [label,line,extra]=fixed?t.fixed:found?t.found:t.find,sub=found?extra:wrong?t.wrong:stuck?t.pick:'';
  says[FIND].innerHTML='<small>'+label+'</small><h2 tabindex="-1">'+line+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'')+(found&&!fixed?'<button type="button" class="pill" data-go="fix">'+t.add+'</button>':'');
  const [x,y]=$('first').querySelectorAll('button');x.className=found?'kept':'';y.className=found?'hit':'';for(const b of [x,y])b.setAttribute('aria-disabled',String(found));frame.classList.toggle('found',found);frame.classList.toggle('fixed',fixed);
  $('more').querySelector('small').textContent=fixed?t.fix:'';$('more').querySelector('span').textContent=fixed?t.q[0]+t.ask+t.q[1]:''
 }

 // ── 자리 재기 ─────────────────────────────────────────────────────────
 function fit(){
  if(!active)return;
  const r=host.getBoundingClientRect();W=round(r.width);H=round(r.height);if(!W||!H)return;host.style.setProperty('--cw',(r.width/100).toFixed(3)+'px');
  const pad=getComputedStyle($('safe'));insetL=parseFloat(pad.paddingLeft)||0;insetR=parseFloat(pad.paddingRight)||0;host.style.setProperty('--sl',insetL+'px');host.style.setProperty('--sr',insetR+'px');
  const side=W>H*1.35&&H<400,ts=parseFloat(getComputedStyle(doc).getPropertyValue('--ts'))||1;
  frame.className=[W<350&&'slim',H<430&&'tight',side&&'side',found&&'found',fixed&&'fixed',intro&&'intro',intro&&hush&&'hush'].filter(Boolean).join(' ');
  // 글자 크기 단추(A+)를 따르되, 한 장의 글이 화면의 절반(안내가 붙는 마지막 장은 조금 더)을 넘으면 들어갈 만큼만 키운다
  for(let z=ts;;z-=.05){zoom=z;host.style.setProperty('--z',z.toFixed(2));says.forEach(settle);tall=says.map(e=>e.offsetHeight);if(z<=.85||tall.every((h,i)=>h<(side?H-14:H*(i===REACH?.55:.5))))break}
  ease2=null;pics=tall.map((h,i)=>room(side?8:i===REACH?34:i===FIND?38:14,side?H-12:H-h-(H<430?6:14)));
  const k=min(devicePixelRatio||1,2.5);canvas.width=round(W*k);canvas.height=round(H*k);ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  frame.dataset.side=side?1:'';gauge();draw()
 }
 // 줄을 나눠 적은 문장은 그 줄이 다시 끊기지 않을 만큼만 키운다
 function settle(e){
  const h=e.querySelector('h2');e.style.setProperty('--zh',zoom.toFixed(3));if(!h||!h.querySelector('br'))return;
  const line=document.createRange();let wide=0;h.style.whiteSpace='nowrap';
  for(const n of h.childNodes)if(n.nodeName!=='BR'){line.selectNodeContents(n);wide=max(wide,line.getBoundingClientRect().width)}
  const k=zoom*h.getBoundingClientRect().width/max(1,wide)*.99;h.style.whiteSpace='';if(k<zoom&&k>.86)e.style.setProperty('--zh',k.toFixed(3))
 }
 const room=(top,end)=>({top,end,mid:(top+end)/2,h:max(60,end-top)});
 const gauge=()=>{
  frame.classList.remove('lean');for(const k in size)size[k]=k==='first'||k==='note'?$(k).offsetHeight:$(k).offsetWidth;
  const b=pics[FIND];if(found&&!fixed&&b&&size.first+size.note+16>H-tall[FIND]-(H<430?6:14)-b.top){frame.classList.add('lean');size.first=$('first').offsetHeight}
 };

 // ── 줄이 지나는 자리 ──────────────────────────────────────────────────
 const blend=f=>{const i=clamp(floor(u),0,LAST-1),v=clamp(u-i);return lerp(f(i),f(i+1),v)};
 const camera=()=>{const i=clamp(floor(u),0,LAST-1),v=clamp(u-i);return i===OPEN?lerp(5,0,ease(v/.86)):lerp(CAM[i],CAM[i+1],v)};
 const flatness=()=>u<=OPEN?0:ramp(u,OPEN+.6,FIND);
 const wave=q=>sin(q*2.15+.35)*.085*(q>3.4?max(0,1-(q-3.4)*1.7):1)-(q<.6?sin(.35)*.085*(1-q/.6):0);
 const keyed=(list,q)=>{const i=clamp(floor(q),0,list.length-2),v=ease(q-i);return lerp(list[i],list[i+1],v)};
 // 줄 위의 자리 q를 화면의 x · y · 크기 · 진하기로 옮긴다. q는 0(처음 말)에서 5(받는 두 곳)까지다.
 function place(q){
  const side=frame.dataset.side,cx=side?axis():W/2,p=camera(),f=flatness(),d=p-q;
  const box={top:blend(i=>pics[i].top),end:blend(i=>pics[i].end)},hi=box.top+(side?4:12),mid=lerp(box.top,box.end,.57);
  let s=d>=0?1/(1+1.55*d):1-.95*d,y=d>=0?hi+(mid-hi)*s:mid-d*(H-mid+90),x=cx+(wave(q)-wave(p))*W*(d>=0?s**.6:1),a=d>=0?1:clamp(1+d*1.7);
  if(f>0){
   const k=ramp(u,FIND,REACH),b=pics[FIND],e=pics[REACH],z=snug(),ya=lerp(b.top+size.first*z/2,b.top+14,mend),yb=lerp(b.end-size.note*z/2,max(b.top+34+(b.h-34)*.5,b.end-size.note*z/2-max(0,(b.h-34-size.note*z)/2)),mend);
   const y1=q<=3?lerp(ya,yb,q/3):yb+(q-3)*b.h*.3,y2=lerp(e.top+16,e.end-(H<430?46:60),keyed([0,.17,.34,.5,.62,1],q));
   const s1=keyed([lerp(.8,.44,mend),.3,.3,.8,.5,.6],q),s2=keyed([.44,.24,.24,.3,.24,.68],q),a1=q<=3?1:clamp(1-(q-3)*9);
   const fx=cx+wave(q)*W*lerp(.2,.5,k);
   x=lerp(x,fx,f);y=lerp(y,lerp(y1,y2,k),f);s=lerp(s,lerp(s1,s2,k),f);a=lerp(a,lerp(a1,1,k),f)
  }
  return {x,y,s,a}
 }
 const snug=()=>{const b=pics[FIND];return clamp((b.end-b.top)/lerp(size.first+size.note+16,size.note+(H<430?30:44),mend),.74,1)};
 const broken=()=>{const z=snug(),a=place(0).y+lerp(size.first*z/2,22,mend),b=place(3).y-size.note*z/2,y=lerp(a,b,.5);let q=.3;while(q<2.75&&place(q).y<y)q+=.03;return lerp(q,2.55,ramp(u,FIND,REACH))};
 const axis=()=>insetL+(W-insetL-insetR)*.255;                      // 눕혔을 때 그림의 가운데
 const spread=()=>min(W*(frame.dataset.side?.13:.255),118);
 // 갈라진 뒤: side −1은 가, 1은 나
 const fork=(q,way)=>{const o=place(q);o.x+=way*spread()*ease(clamp(q-4))*lerp(1,o.s,.55)*(flatness()?1.25:1);return o};

 const ringR=s=>36*(flatness()>0?s:s);
 const rim=(q,way)=>{const o=fork(q,way);o.y-=ringR(o.s)*ease(clamp(q-4));return o};

 // ── 그리기 ───────────────────────────────────────────────────────────
 const soft=()=>{ctx.globalCompositeOperation=skin.paper?'source-over':'lighter'},hard=()=>{ctx.globalCompositeOperation='source-over'};
 function dot(x,y,r,a=1){if(a<=0||r<=0)return;ctx.globalAlpha=clamp(a);ctx.drawImage(glow,x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
 function ribbon(pts,col,wide,a){                                  // 굵기가 달라지는 빛줄기
  if(pts.length<2)return;
  const L1=[],R1=[];
  pts.forEach((p,i)=>{const m=pts[max(0,i-1)],n=pts[min(pts.length-1,i+1)],dx=n.x-m.x,dy=n.y-m.y,z=Math.hypot(dx,dy)||1,w=wide*(.35+p.s*.65)/2;L1.push([p.x-dy/z*w,p.y+dx/z*w]);R1.unshift([p.x+dy/z*w,p.y-dx/z*w])});
  ctx.beginPath();[...L1,...R1].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  const A=pts[0],B=pts[pts.length-1],g=ctx.createLinearGradient(A.x,A.y,B.x,B.y||A.y+1);
  for(let i=0;i<=8;i++){const p=pts[round(i/8*(pts.length-1))];g.addColorStop(i/8,C(col,clamp(a*p.a*(.45+min(1,p.s)*.55))))}
  ctx.fillStyle=g;ctx.fill()
 }
 function strand(pts,col,a=1,wide=1){
  if(skin.paper){ribbon(pts,col,7*wide,.09*a);ribbon(pts,col,2.3*wide,.95*a);return}
  ribbon(pts,col,17*wide,.05*a);ribbon(pts,col,6.5*wide,.15*a);ribbon(pts,col,1.9*wide,.95*a)
 }
 function dotted(pts,col,a){pts.forEach((p,i)=>{if(i%2)return;ctx.fillStyle=C(col,clamp(a*p.a));ctx.beginPath();ctx.arc(p.x,p.y,1.15*(.5+p.s*.5),0,TAU);ctx.fill()})}
 const span=(f,a,b,step=.045)=>{const n=max(1,Math.ceil((b-a)/step));return b<=a?[]:Array.from({length:n+1},(_,i)=>f(lerp(a,b,i/n)))};
 function arc(x,y,r,a0,a1,col,a,w=1.4,flat=1){if(a<=0)return;ctx.beginPath();ctx.ellipse(x,y,max(.1,r),max(.1,r*flat),0,a0,a1);ctx.strokeStyle=C(col,clamp(a));ctx.lineWidth=w;ctx.stroke()}
 // 밝은 고리: 옅고 굵은 것 위에 가는 것을 긋는다. 사파리는 빛을 더할 때 같은 호를 이어 그으면 앞의 굵기를 다시 쓰므로, 굵은 것은 두 토막으로 긋는다
 function bright(x,y,r,a0,a1,col,a,w,flat=1){
  if(!skin.paper&&a>0){const m=(a0+a1)/2;ctx.beginPath();ctx.ellipse(x,y,max(.1,r),max(.1,r*flat),0,a0,m);ctx.ellipse(x,y,max(.1,r),max(.1,r*flat),0,m,a1);ctx.strokeStyle=C(col,clamp(a*.16));ctx.lineWidth=w*5;ctx.stroke()}
  arc(x,y,r,a0,a1,col,a,w,flat)
 }
 // 자리마다 놓인 받침: 앞 반쪽은 줄보다 앞에, 뒤 반쪽은 줄보다 뒤에 그린다
 function dais(o,R,front,hot){
  const y=o.y+R*.5*o.s,r=R*o.s,a0=front?0:PI,a1=front?PI:TAU,k=o.a*lerp(.35,1,hot);
  arc(o.x,y,r,a0,a1,skin.s,.42*k,1,.25);arc(o.x,y,r*.8,a0,a1,skin.s,.16*k,1,.25);
  if(o.s<.3)return;
  for(let i=0;i<40;i++){const q=i/40*TAU+clock*.00006,f=sin(q)>=0;if(f!==front)continue;const c=cos(q),z=sin(q),l=i%5?1.045:1.09;ctx.strokeStyle=C(skin.s,.34*k*(front?1:.5));ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(o.x+c*r*1.015,y+z*r*1.015*.25);ctx.lineTo(o.x+c*r*l,y+z*r*l*.25);ctx.stroke()}
  const q=mod(clock*.00035);if(hot>.3)for(const h of [0,PI]){const b=q*TAU+h;const lo=max(a0,b),up=min(a1,b+.9);if(up>lo)arc(o.x,y,r,lo,up,skin.s,.85*k*hot,1.8,.25)}
 }
 const mod=(a,b=1)=>((a%b)+b)%b;

 function draw(){
  if(!active||!W||!H||!skin||!pics.length)return;
  const p=camera(),f=flatness(),side=frame.dataset.side,box={top:blend(i=>pics[i].top),end:blend(i=>pics[i].end)},mid=lerp(box.top,box.end,.57);
  const R=min(W*(side?.2:.33),(box.end-box.top)*.42,150),near=i=>clamp(1-abs(u-i)*1.6),reach=ramp(u,FIND,REACH),cut=split;
  hard();ctx.globalAlpha=1;ctx.fillStyle=C(skin.g);ctx.fillRect(0,0,W,H);
  // 바탕의 물빛
  const cx=side?axis():W/2,g=ctx.createRadialGradient(cx,mid,8,cx,mid,max(W*.72,(box.end-box.top)*.8));
  g.addColorStop(0,C(skin.deep,skin.paper?.2:.34));g.addColorStop(.55,C(skin.deep,skin.paper?.07:.12));g.addColorStop(1,C(skin.deep,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  soft();
  // 떠다니는 빛 알갱이
  for(const [a,b,z,w] of seeds){const x=mod(a+sin(clock*.00007*z+w)*.02)*W,y=mod(b-p*.16*z-clock*.0000045*z)*H;ctx.fillStyle=C(skin.s,(skin.paper?.2:.26)*z*(y<box.end?1:.35));ctx.beginPath();ctx.arc(x,y,.5+z*.75,0,TAU);ctx.fill()}
  const stops=[0,1,2,3,4].map(place),base=(1-f)*1;
  // 뒤쪽 받침
  stops.forEach((o,i)=>{if(o.a>.02&&i!==4)dais(o,R*(i?1:.86),false,base*clamp(1-abs(p-i)*1.4))});

  // 받침에서 올라오는 빛기둥(지금 선 자리만)
  if(f<1)for(let i=0;i<4;i++){const o=stops[i],k=(1-f)*clamp(1-abs(p-i)*1.8);if(k<=.02)continue;const r=R*(i?1:.86)*o.s,y=o.y+R*.5*o.s,up=R*1.15*o.s,v=ctx.createLinearGradient(0,y,0,y-up);
   v.addColorStop(0,C(skin.s,(skin.paper?.028:.036)*k));v.addColorStop(.55,C(skin.s,(skin.paper?.01:.013)*k));v.addColorStop(1,C(skin.s,0));ctx.fillStyle=v;for(const m of [.86,.7,.54,.38,.22]){ctx.beginPath();ctx.ellipse(o.x,y,r*m,r*m*.25,0,0,PI);ctx.lineTo(o.x-r*m*.7,y-up);ctx.lineTo(o.x+r*m*.7,y-up);ctx.closePath();ctx.fill()}}
  // 지나온 줄 · 아직 가지 않은 줄
  const head=f>0?lerp(p,5,f):p,fine=Math.min(head,4),lone=1-cut;
  const trunk=span(place,0,fine);
  if(cut<1)strand(trunk,skin.paper?skin.s:skin.k,lone);
  if(cut>0){
   // 짚은 뒤에는 한 줄이 두 가닥이었음이 보인다: 보내라는 말과 확인해 달라는 말
   const twist=way=>q=>{const o=place(q);o.x+=way*sin(q*6.4+.6)*7*(.45+o.s*.55)*cut;return o};
   strand(span(twist(1),0,fine),skin.s,cut);
   const cutAt=broken();strand(span(twist(-1),0,cutAt),skin.w,cut);
   if(mend>0)strand(span(twist(-1),lerp(3,cutAt+.2,mend),3),skin.w,cut*mend);
   const e=twist(-1)(cutAt+.1);arc(e.x,e.y,lerp(8,5.5,mend),0,TAU,skin.w,cut*.9,1.4);if(mend<1)dot(e.x,e.y,10+2*sin(clock*.004),cut*(1-mend)*.6)
  }
  if(head<4&&f===0){const n=span(place,min(head+.06,4),min(head+.62,4),.05);dotted(n,skin.d,.5*(u<SCOPE+.02&&!ok&&u>.6?.35:1))}
  // 두 갈래
  const known=ramp(u,OPEN-.5,OPEN),yes=answers();
  const branch=(way,id)=>{
   const got=yes.includes(id),half=4.52,unsure=!got&&(known>0||f>0),tip=min(head,5);
   const path=q=>rim(q,way),solid=span(path,4,unsure?min(tip,half):tip,.05);
   if(cut<1||!got)strand(solid,cut>0?skin.s:skin.paper?skin.s:skin.k,1);else strand(solid,skin.s,1);
   if(unsure&&tip>half)dotted(span(path,half,tip,.055),skin.w,.95)
  };
  if(head>4){branch(-1,'a');branch(1,'b')}

  // 처음 말을 한 사람: 온두루의 고리
  {const o=stops[0],r=42*o.s,k=o.a*(1-f)+f*max(reach,clamp(mend*2-1));
   if(k>.02){bright(o.x,o.y,r,(-70)*PI/180,254*PI/180,skin.k,k,max(1.2,3*o.s));
    if(p<.7&&f===0)for(let i=0;i<3;i++){const z=mod(clock/4200+i/3);arc(o.x,o.y,r+z*R*1.15,0,TAU,skin.s,(1-z)**2*.32*(1-p/.7),1.2)}}}
  // 맡길 범위: 사람이 열기 전에는 닫혀 있는 문
  {const o=stops[1],k=o.a*(1-f);if(k>.02&&o.s>.12){const c=gate<.5?skin.w:skin.s,r=30*o.s,off=gate*17*o.s,b=.95-.3*gate;
   bright(o.x-off,o.y,r,PI*.58,PI*1.42,c,k*b,max(1,2.2*o.s));bright(o.x+off,o.y,r,-PI*.42,PI*.42,c,k*b,max(1,2.2*o.s));
   if(gate<1){const z=r*(1-gate);ctx.strokeStyle=C(skin.w,k*(1-gate)*.95);ctx.lineWidth=max(1,2.2*o.s);ctx.beginPath();ctx.moveTo(o.x-z,o.y+r*1.32);ctx.lineTo(o.x+z,o.y+r*1.32);ctx.stroke()}}}
  // 시험 일곱: 받침 둘레의 일곱 칸이 하나씩 켜진다
  {const o=stops[2],k=o.a*(1-f);if(k>.02&&o.s>.2){const list=trials();
   for(const front of [false,true])for(let i=0;i<7;i++){const a=-PI/2+i/7*TAU,z=sin(a);if(z>=0!==front)continue;
    const x=o.x+cos(a)*R*o.s*.98,y=o.y+R*.5*o.s+z*R*o.s*.25,m=(.82+z*.18)*o.s,w=15*m,h=23*m,lit=clamp(seven*7-i)*(list[i].pass?1:0);
    ctx.fillStyle=C(skin.s,k*(.05+.5*lit));ctx.strokeStyle=C(skin.s,k*(.38+.6*lit));ctx.lineWidth=1.1;ctx.beginPath();ctx.rect(x-w/2,y-h,w,h);ctx.fill();ctx.stroke();
    if(lit>.5){ctx.strokeStyle=C(skin.paper?skin.g:[255,255,255],k*lit*.95);ctx.lineWidth=1.6*m;ctx.beginPath();ctx.moveTo(x-w*.24,y-h*.5);ctx.lineTo(x-w*.05,y-h*.34);ctx.lineTo(x+w*.27,y-h*.68);ctx.stroke()}}}}
  // 보내는 자리
  {const o=stops[4];if(o.a>.05&&head>=4){dot(o.x,o.y,12*max(.5,o.s),.75)}}
  // 받는 두 곳
  if(p>3.6||f>0)for(const [way,id] of [[-1,'a'],[1,'b']]){
   const o=fork(5,way),k=o.a*clamp((head-4.2)*1.6)*(f>0&&reach<1&&f>.99?reach:1),r=ringR(o.s),got=yes.includes(id),z=f>0?1:known;if(k<=.02)continue;
   arc(o.x,o.y,r,0,TAU,skin.paper?skin.s:skin.k,k*.75*(1-z),1.4);
   if(got){bright(o.x,o.y,r,0,TAU,skin.s,k*z,2.6);if(!skin.paper)dot(o.x,o.y,r*2.1,k*z*.28)}
   else if(z>0){for(let i=0;i<14;i++)arc(o.x,o.y,r,(i+.18)/14*TAU,(i+.72)/14*TAU,skin.w,k*z,2.2)}
  }
  // 앞쪽 받침
  stops.forEach((o,i)=>{if(o.a>.02&&i!==4)dais(o,R*(i?1:.86),true,base*clamp(1-abs(p-i)*1.4))});

  // 말의 빛
  const beat=1+.1*sin(clock*.0042);
  if(f<.5){
   if(p<=4){const o=place(p);dot(o.x,o.y,30*beat,1);if(!skin.paper){ctx.fillStyle=C(skin.k,.5);ctx.fillRect(o.x-34,o.y-.5,68,1)}}
   else for(const w of [-1,1]){const o=rim(p,w);dot(o.x,o.y,24*beat,(1-known)*(p>4.98?.75:1))}
  }
  // 줄을 따라 흐르는 말
  if(f===0&&p>.15)for(let i=0;i<5;i++){const z=mod(clock/5200+i/5),q=min(p,4)*(1-(1-z)**2),o=place(q);ctx.fillStyle=C(skin.paper?skin.s:[255,255,255],sin(z*PI)*.85*(1-known*.7));ctx.beginPath();ctx.arc(o.x,o.y,.7+1.5*min(1,o.s),0,TAU);ctx.fill()}
  // 돌아오는 답: 답한 곳에서만 빛이 거슬러 올라간다
  if((known>.9&&f===0)||reach>.9){const z=mod(clock/3600),q=z<.45?lerp(5,4,z/.45):lerp(4,0,(z-.45)/.55),o=q>4?rim(q,-1):place(q);dot(o.x,o.y,lerp(9,17,min(1,o.s)),sin(z*PI)*.95)}
  // 글이 놓이는 아래는 바탕으로 가라앉힌다
  hard();ctx.globalAlpha=1;
  if(!side){const y=box.end,v=ctx.createLinearGradient(0,y-26,0,y+22);v.addColorStop(0,C(skin.g,0));v.addColorStop(1,C(skin.g,.93));ctx.fillStyle=v;ctx.fillRect(0,y-26,W,H-y+26)}
  pinAll(R,stops,known,f,reach,box)
 }

 // ── 그림 위의 글자(모두 진짜 글자다) ──────────────────────────────────────
 function pin(e,x,y,a,s=1,more=''){
  if(a<=.01){if(e.style.visibility!=='hidden')e.style.visibility='hidden';return}
  e.style.visibility='';e.style.opacity=clamp(a).toFixed(3);e.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) '+more+' scale('+s.toFixed(3)+')'
 }
 function pinAll(R,stops,known,f,reach,box){
  const p=camera(),o0=stops[0],o3=stops[3],side=frame.dataset.side;
  pin($('who'),o0.x,max(20,o0.y-74*o0.s),f>0?0:1-ramp(p,.02,.3),o0.s);
  $('from').style.transformOrigin='0 50%';
  pin($('from'),o0.x+16+size.from/2,o0.y,f>0?1-f*3:ramp(p,1.25,1.75));
  pin($('num'),stops[2].x,stops[2].y+R*.5*stops[2].s,(1-f)*clamp(1-abs(p-2)*2.2)*(p>1?1:0),stops[2].s);
  const lit=min(7,floor(seven*7+.001)),num=lit+'<i>/ 7</i>';if($('num').dataset.v!==num){$('num').dataset.v=num;$('num').innerHTML=num}
  // 인계문: 지나갈 때는 줄에 꿰여 멀어지고, 되짚을 때 다시 돌아온다
  const an=f>0?(p>1.2?0:ramp(f,.72,1))*(1-reach):o3.a*clamp((o3.s-.34)/.3)*(p>2?1:0);
  const iz=(1/max(.8,snug())).toFixed(2);if(frame.dataset.iz!==iz){frame.dataset.iz=iz;frame.style.setProperty('--iz',iz)}
  const ny=f>0&&!side?min(o3.y,box.end-size.note*snug()/2):o3.y;      // 되짚으며 돌아올 때 아래의 글 위로 지나가지 않게
  pin($('note'),lerp(o3.x,side?axis():W/2,f),ny,an,f>0?lerp(o3.s,snug(),f):min(1.25,o3.s),f>0?'':'rotateX('+((p-3)*16).toFixed(1)+'deg)');
  const af=clamp((f-.5)/.5)*(1-ramp(u,FIND,FIND+.5))*(1-clamp(mend*2.2));pin($('first'),side?axis():W/2,o0.y,af,lerp(.86,snug(),f)*(1-mend*.4));$('first').style.pointerEvents=af>.9?'auto':'none';
  // 결과: 내려와 두 곳을 덮고, 밀면 올라간다
  const c=place(5),inn=ramp(u,GO+.25,RESULT),up=clamp(u-RESULT);
  const hop=at()===RESULT&&!go&&!drag&&!reduce.matches&&!frozen?max(0,sin(mod(stay/3000)*TAU-1.2))**6*11:0;
  pin($('done'),side?axis():W/2,c.y+6-hop-(1-inn)*H*.32-up*H*.62,min(inn,1-ramp(up,.35,.9)),1,'perspective(600px) rotateX('+(-up*52).toFixed(1)+'deg)');
  for(const [id,way] of [['ea',-1],['eb',1]]){
   const e=fork(5,way),b=$(id),got=answers().includes(id[1]),k=e.a*clamp((min(5,f>0?5:p)-4.5)*2)*(f>0?reach:1)*(1-.8*inn*(1-ramp(up,.1,.6))*(f>0?0:1));
   pin(b,e.x,e.y,k,f>0?.86:1);const show=known>.5||f>0;b.classList.toggle('on',show);
   const text=show?(got?'✓ '+t.got:'? '+t.unknown):t.sent;const s=b.querySelector('span');if(s.textContent!==text)s.textContent=text;s.style.top=(f>0?46:56)+'px'
  }
  pin($('n0'),o0.x+30+size.n0/2,o0.y,f>.98?max(reach*1.2-.2,mend*2-1):0);pin($('n3'),o3.x+26+size.n3/2,o3.y,reach*1.2-.2);
  // 장의 글
  const i=at();
  says.forEach((e,k)=>{
   const v=u-k,off=abs(v),a=go&&abs(go.to-go.from)>1.4&&k!==go.to&&k!==round(go.from)?0:clamp(1-off/.36);
   if(a<=.01){if(e.style.visibility!=='hidden')e.style.visibility='hidden'}
   else{e.style.visibility='';e.style.opacity=ease(a).toFixed(3);
    const lift=v>0?-v*46:-v*62,small=k===SAY&&v>0?1-ease(v/.36)*.55:1;
    e.style.transform=(side?'translateY(-50%) ':'')+'translateY('+(k===SAY&&v>0?-ease(v/.36)*H*.22:lift).toFixed(1)+'px) scale('+small.toFixed(3)+')'}
   e.classList.toggle('now',k===i&&off<.2)
  });
  $('line').style.transform='scaleX('+(u/LAST).toFixed(4)+')';
  if(i!==shown&&abs(u-i)<.02&&!(go&&go.to!==i)){const had=held;held=false;shown=i;says.forEach((e,k)=>{e.setAttribute('aria-hidden',String(k!==i));e.inert=k!==i});$('first').inert=i!==FIND;$('hear').textContent=aloud(i);if(had)says[i].querySelector('h2')?.focus({preventScroll:true});host.dispatchEvent(new CustomEvent('onduru:scene',{detail:i,bubbles:true}))}
 }

 // ── 넘기기 ───────────────────────────────────────────────────────────
 function glide(to,ms,out=false){
  to=clamp(to,0,LAST);if(go&&go.to===to)return;
  if(root.activeElement&&!root.activeElement.closest('#walk'))held=true;   // 떠나는 장에 초점이 있었으면 닿은 장의 제목으로 옮긴다
  if(reduce.matches){u=to;go=null;arrive(to);draw();return}
  const long=min(u,to)<FIND&&max(u,to)>OPEN+.02&&abs(to-u)>.25;
  go={from:u,to,ms:0,total:ms||(long?2900:to===REACH&&u>=FIND?1800:abs(to-u)<.35?460:1050),out};wake()
 }
 function arrive(i){stay=0;if(i!==SAY){intro=false;frame.classList.remove('intro')}if(here!==i)seven=i===TEST?0:i>TEST?1:0;here=i;if(reduce.matches&&i>=TEST)seven=1;log(i);if(i===LAST&&playing){playing=false;onState()}}
 const from=()=>go?(go.auto?go.to-1:go.to):at();                     // 저절로 넘어가던 중이면, 그 한 걸음을 사람의 걸음으로 친다
 const mine=i=>{moved=true;if(playing&&i!==SAY&&i!==RESULT){playing=false;onState()}};
 function step(n){
  const i=from(),to=i+n;
  if(to>wall()){hold();return}
  if(to<0||to>LAST)return;
  mine(i);if(go)go.auto=false;glide(to)
 }
 // 사람이 정할 자리: 넘어가지 않고, 무엇을 기다리는지 알린다
 function hold(){
  nudge=1;const e=says[at()];e.classList.remove('wait');void e.offsetWidth;e.classList.add('wait');
  if(at()===SCOPE&&!ok){waited=true;note2();$('hear').textContent=t.wait}
  if(at()===FIND&&!found){if(!wrong){stuck=true;back();remeasure()}$('hear').textContent=t.pick}
  if(at()===FIND&&!found)$('first').animate?.([{transform:$('first').style.transform},{transform:$('first').style.transform+' scale(1.025)'},{transform:$('first').style.transform}],{duration:380});
  if(!go)glide(at(),460);wake()
 }
 function press(k){
  moved=true;
  if(k==='ok'&&!ok){ok=true;note2();put('start','scope');stay=0;tween('gate',1,420,()=>{if(from()===SCOPE)glide(TEST)});return}
  if(k==='ok'){step(1);return}
  if(k==='pause'&&!ok){paused=true;put('start','pause');note2();$('hear').textContent=t.paused+'. '+t.wait+'.';return}
  if(k==='next'||k==='prev'){step(k==='next'?1:-1);return}
  if(k==='fix'&&!fixed){const had=!!root.activeElement||kbd;fixed=true;put('fix','balance');back();remeasure();tween('mend',1,1500);stay=0;focusNow(had);return}
  if(k==='again'){restart()}
 }
 function pick(w){
  if(found)return;moved=true;
  if(w!=='confirm'){wrong=true;back();remeasure();$('hear').textContent=t.wrong;return}
  const had=!!root.activeElement||kbd;log(FIND);put('find','cross');wrong=false;found=true;back();remeasure();tween('split',1,900);focusNow(had)
 }
 const focusNow=had=>{if(had)says[at()].querySelector('h2')?.focus({preventScroll:true});$('hear').textContent=aloud(at())};
 const aloud=i=>(i===RESULT?t.resultName+': '+t.done+'. ':'')+[...says[i].querySelectorAll('small,h2,.sub,.pc')].map(e=>{const x=e.innerHTML.replace(/<br>/g,' ').replace(/<[^>]+>/g,'').trim();return x&&e.localName==='small'?x+'.':x}).filter(Boolean).join(' ')+(i===HAND?' '+t.note+': '+t.q[0]+t.short+t.q[1]:'');
 const refit=()=>{tall=says.map(e=>e.offsetHeight);if(!frame.dataset.side){const i=at(),end=H-tall[i]-(H<430?6:14);pics[i]=room(pics[i].top,end)}wake()};
 function remeasure(){const old=pics[FIND];settle(says[FIND]);tall=says.map(e=>e.offsetHeight);gauge();if(!frame.dataset.side){const end=H-tall[FIND]-(H<430?6:14);ease2=old?{from:old.end,to:end,ms:0}:null;if(old&&reduce.matches){pics[FIND]=room(old.top,end);ease2=null}}wake()}
 let ease2=null,kbd=false;
 const tweens=new Map(),read={gate:()=>gate,split:()=>split,mend:()=>mend},write={gate:v=>gate=v,split:v=>split=v,mend:v=>mend=v};
 function tween(name,to,ms,then){if(reduce.matches){write[name](to);draw();then?.();return}tweens.set(name,{from:read[name](),to,ms:0,total:ms,then});wake()}
 function restart(){
  const had=!!root.activeElement;
  run=book?book.fresh():null;ok=found=fixed=wrong=paused=waited=stuck=false;tweens.clear();gate=0;still(false);words();shown=at();fit();held=had;glide(0,2200);
  if(reduce.matches)split=mend=0;else{tween('split',0,600);tween('mend',0,600)}
  playing=!reduce.matches;onState();draw()
 }

 function tick(now){
  raf=0;if(!active||document.hidden)return;
  const d=min(60,now-(last||now));last=now;if(!reduce.matches&&!frozen)clock+=d;let busy=false;
  if(go){go.ms+=d;const x=clamp(go.ms/go.total),k=go.out?1-(1-x)**3:ease(x);u=lerp(go.from,go.to,k);busy=true;if(go.ms>=go.total){u=go.to;const i=go.to;go=null;arrive(i)}}
  for(const [n,w] of [...tweens]){w.ms+=d;write[n](lerp(w.from,w.to,ease(w.ms/w.total)));busy=true;if(w.ms>=w.total){write[n](w.to);tweens.delete(n);w.then?.()}}
  if(ease2){ease2.ms+=d;const k=ease(ease2.ms/420);pics[FIND]=room(pics[FIND].top,lerp(ease2.from,ease2.to,k));busy=true;if(k>=1)ease2=null}
  if(intro&&!hush&&(stay>4300||reduce.matches)){intro=false;frame.classList.remove('intro')}
  if(at()===TEST&&!go&&seven<1){seven=min(1,seven+d/2600);busy=true}
  if(!go&&!drag&&!tweens.size){stay+=d;const i=at(),wait=i===FIND?(fixed?5600:0):i===SCOPE&&ok?2600:HOLD[i];if(playing&&wait&&stay>wait&&i<wall()){glide(i+1);if(go)go.auto=true}}
  // 쉬는 동안에는 한 번 걸러 그려 전지를 아낀다
  tick.n=(tick.n|0)+1;
  if(!busy&&!drag&&(frozen||stay>120000)){if(!quiet){quiet=true;draw()}if(!playing||waiting())return}
  else{quiet=false;if(busy||drag||tick.n%(stay>30000?3:2)===0)draw()}
  wake()
 }
 const waiting=()=>{const i=at();return !go&&!drag&&(i===RESULT||i===SCOPE&&!ok||i===FIND&&!fixed)};
 function wake(){if(!raf&&active&&!document.hidden){if(reduce.matches&&!playing&&!go&&!tweens.size&&!ease2){draw();return}raf=requestAnimationFrame(tick)}}

 // ── 손가락 ───────────────────────────────────────────────────────────
 const listed=()=>document.getElementById('works')?.getAttribute('aria-expanded')==='true';
 // swallow: 마우스로 민 뒤 곧바로 따라오는 누름 하나 · calm: 누른 뒤 잠깐은 빈 곳을 두드려도 넘기지 않는다(두 번 톡톡 눌러 건너뛰지 않게)
 let swallow=0,calm=0;
 const zoomed=()=>(window.visualViewport?.scale||1)>1.02,far=()=>!!go&&abs(go.to-go.from)>1.4;
 // 화면을 키워 보는 동안에는 손가락이 화면을 둘러보게 둔다
 window.visualViewport?.addEventListener('resize',()=>{host.style.touchAction=zoomed()?'manipulation':''});
 host.addEventListener('pointerdown',e=>{
  kbd=false;swallow=0;
  if(!e.isPrimary){const g=drag;drag=null;if(g?.on)glide(g.i,360);return}
  drag=null;if(e.button>0||listed()||zoomed()||far())return;
  const onButton=e.composedPath().some(x=>x.matches?.('button,a'));
  drag={id:e.pointerId,x:e.clientX,y0:e.clientY,y:e.clientY,u,i:from(),slop:onButton?16:9,held:e.pointerType==='mouse'&&e.buttons>0,on:false,v:0,ly:e.clientY,lt:performance.now()}
 });
 host.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(drag.held&&!e.buttons){drop(e);return}                         // 밖에서 손을 뗀 마우스
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y0,now=performance.now();
  if(!drag.on){if(abs(dy)<drag.slop||abs(dy)<abs(dx)*1.1)return;drag.on=true;drag.u=u;drag.y=e.clientY;go=null;moved=true;try{host.setPointerCapture(e.pointerId)}catch{}}
  drag.v=lerp(drag.v,(e.clientY-drag.ly)/max(1,now-drag.lt),.5);drag.ly=e.clientY;drag.lt=now;
  if(reduce.matches)return;
  let to=drag.u-(e.clientY-drag.y)/(H*.62);const lo=max(0,drag.i-1),hi=min(wall(),drag.i+1);
  if(to<lo)to=lo-(1-1/(1+(lo-to)*2.2))*.16;if(to>hi)to=hi+(1-1/(1+(to-hi)*2.2))*.16;
  u=clamp(to,-.1,LAST+.1);wake()
 });
 const drop=e=>{
  if(!drag||e.pointerId!==drag.id)return;const g=drag,now=performance.now();drag=null;if(!g.on)return;swallow=now+60;
  // 멈췄다가 놓으면 빠르기는 없다. 되돌리는 중에 놓으면 제자리로 간다
  const dy=e.clientY-g.y0,v=now-g.lt>90?0:g.v,undo=v*dy<0&&abs(v)>.12,far=abs(dy)>H*.13||abs(v)>.35&&abs(dy)>14;
  const n=e.type==='pointercancel'||undo||!far?0:dy<0?1:-1;
  if(g.i+n>wall()){hold();glide(g.i,520,true);return}
  if(n)mine(g.i);
  glide(clamp(g.i+n,0,LAST),reduce.matches?0:g.i===OPEN&&n>0?2500:760,true)
 };
 host.addEventListener('pointerup',drop);host.addEventListener('pointercancel',drop);
 // 아이폰 사파리는 누름을 듣는 요소 위에서만 누름을 알려 준다. 그림자 뿌리가 아니라 판에 건다
 frame.addEventListener('click',e=>{
  const now=performance.now();
  if(now<swallow){swallow=0;e.preventDefault();e.stopPropagation();return}
  if(listed())return;                                               // 작품 목록이 열려 있으면 닫기만 한다
  const b=e.target.closest?.('[data-go],[data-w],a');
  if(b){if(b.dataset.go||b.dataset.w){e.stopPropagation();const same=b.dataset.go==='next'||b.dataset.go==='prev';if(!same)calm=now+600;if(b.dataset.go)press(b.dataset.go);else pick(b.dataset.w)}return}
  if(now<calm||far())return;calm=now+380;step(1)
 });
 let wheel=0,wheelAt=0,lock=0;
 host.addEventListener('wheel',e=>{if(e.ctrlKey||listed())return;e.preventDefault();const n=performance.now();if(n-wheelAt>250)wheel=0;wheelAt=n;wheel+=e.deltaY*(e.deltaMode===1?16:1);if(n<lock){wheel=0;lock=max(lock,n+200);return}if(abs(wheel)<40)return;lock=n+750;step(wheel>0?1:-1);wheel=0},{passive:false});
 document.addEventListener('keydown',e=>{
  if(!active||listed()||e.altKey||e.ctrlKey||e.metaKey)return;const el=e.composedPath()[0],own=el?.closest?.('button,a,input,select');
  kbd=true;
  if(['PageDown','ArrowDown','ArrowRight'].includes(e.key)){e.preventDefault();step(1)}
  else if(['PageUp','ArrowUp','ArrowLeft'].includes(e.key)){e.preventDefault();step(-1)}
  else if(e.key===' '&&!own){e.preventDefault();setPaused(playing)}
 });

 function still(v){frozen=v;host.toggleAttribute('data-still',v)}               // 바닥의 단추로 멈추면 그림도 화살표도 멈춘다
 function setPaused(v){playing=!v;still(v);stay=0;if(playing&&at()===LAST&&!go)restart();onState();wake()}
 function setLocale(code){L=T[code]?code:'ko';t=T[L];words();fit()}
 function play(code){
  active=true;host.hidden=false;run=run||(book?book.fresh():null);setLocale(code);dress();fit();arrive(at());wake();onState();
  if(!hush)return;
  const go2=()=>{if(hush){hush=false;stay=0;frame.classList.remove('hush')}};
  setTimeout(go2,1800);document.fonts?.load?.("400 24px 'Gowun Batang'",T[L].open0).then(go2,go2)??go2()
 }
 function hide(){active=false;host.hidden=true;if(raf)cancelAnimationFrame(raf);raf=0;last=0;drag=null;u=go?go.to:at();go=null}
 new ResizeObserver(fit).observe(host);new ResizeObserver(()=>{size.note=$('note').offsetHeight;if(active)wake()}).observe($('note'));
 new MutationObserver(m=>{if(!active)return;dress();if(m.some(x=>x.attributeName==='data-size'||x.attributeName==='data-type'))fit()}).observe(doc,{attributes:true,attributeFilter:['data-theme','data-size','data-type']});
 document.fonts?.ready.then(()=>fit());document.fonts?.addEventListener?.('loadingdone',()=>fit());
 document.addEventListener('visibilitychange',()=>{last=0;wake()});
 return {play,hide,setPaused,setLocale,isPlaying:()=>playing,scene:()=>at(),jump:(i,s={})=>{({ok=ok,found=found,fixed=fixed}=s);gate=ok?1:0;split=found?1:0;mend=fixed?1:0;back();intro=false;frame.classList.remove('intro');u=i;go=null;here=round(i);seven=i>=TEST?1:0;playing=false;fit();onState()},record:()=>run}
}
window.OnduruThread={mount};
})();
