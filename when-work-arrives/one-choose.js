/* ONDURU · 첫 화면 전시: 폭이 좁으면 휴대폰 판(one-thread.js), 넓으면 PC 판(spatial-journey.js)을 세운다.
 * 두 판의 코드는 서로를 모른다. 휴대폰 판의 파일이 오지 않으면 지금처럼 PC 판 하나로 연다. */
(() => {
'use strict';
const wide=window.OnduruPlates,slim=window.OnduruThread;
if(!wide||!slim)return;
window.OnduruPlates={mount(host,options={}){
 const stage=host.parentElement,made={};let kind='',active=false,halt=false,locale=options.locale||'ko';      // halt: 바닥의 단추로 멈춤
 // 좁은 화면(폭 610 이하)과 눕힌 휴대폰
 const pick=()=>{const r=stage.getBoundingClientRect();return r.width<=610||(r.height<330&&matchMedia('(pointer:coarse)').matches)?'slim':'wide'};
 const stand=k=>made[k]||=(()=>{const box=document.createElement('section');box.style.cssText='position:absolute;inset:0;z-index:3';box.hidden=true;host.append(box);
  const api=(k==='slim'?slim:wide).mount(box,{...options,locale});return {play:c=>{box.hidden=false;api.play(c)},hide:()=>{api.hide();box.hidden=true},setPaused:api.setPaused,setLocale:api.setLocale,isPlaying:api.isPlaying,box,api}})();
 const now=()=>stand(kind);
 // 멈춰 둔 채로 폭이 바뀌면 새로 선 판도 멈춘 채로 둔다. 다시 재생한 뒤에 돌아오면 그 판도 재생한다(cut: 단추로 멈춘 판)
 const carry=m=>{if(halt&&m.isPlaying()){m.setPaused(true);m.cut=true}else if(!halt&&m.cut){m.cut=false;m.setPaused(false)}};
 const choose=()=>{const k=pick();if(k===kind)return;if(active&&kind)now().hide();kind=k;if(active){const m=now();m.play(locale);carry(m);options.onState?.()}};
 choose();stand(kind);new ResizeObserver(()=>{if(active)choose()}).observe(stage);
 return {play(code){locale=code;active=true;host.hidden=false;if(pick()===kind)now().play(code);else choose()},hide(){active=false;now().hide();host.hidden=true},
  setPaused(v){const m=now();halt=m.cut=v;m.setPaused(v)},setLocale(code){locale=code;for(const k in made)made[k].setLocale(code)},isPlaying:()=>now().isPlaying(),kind:()=>kind,made}
}};
})();
