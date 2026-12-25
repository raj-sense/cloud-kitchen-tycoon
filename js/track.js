/* Anonymous play data: where people stop and what they use. Sends nothing until KEY is set, and nothing if the player turns it off.
   Never sends brand names, typed text or anything else that identifies a person. */
const HOST='',KEY='';
const cfg=window.CKT_TRACK||{host:HOST,key:KEY},ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const rid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)),ready=!!(cfg.host&&cfg.key);
let on=ls.get('ckt-share')!=='0'&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1',id='',visit=rid(),q=[],isPlaying=()=>false,loaded=0,frames=0,used={},left=0,secs=0;
const t0=performance.now(),G=()=>{try{return S}catch(e){return null}};
if(ready&&on){id=ls.get('ckt-pid');ls.set('ckt-seen',id?'1':'0');if(!id){id=rid();ls.set('ckt-pid',id)}}
export const available=ready,sharing=()=>on;
export function share(v){on=!!v;ls.set('ckt-share',v?'1':'0');if(v&&ready&&!id){id=rid();ls.set('ckt-pid',id)}if(!v){q=[];id='';try{localStorage.removeItem('ckt-pid')}catch(e){}}}
const band=(v,a)=>{for(const x of a)if(v<x)return'under '+x;return a[a.length-1]+'+'};
function snap(){const s=G();if(!s||!isPlaying())return{stage:loaded?'start screen':'loading'};const g=s.guide;
  return{stage:'playing',mode:s.mode,city:s.kitchens[0]&&s.kitchens[0].city,day:s.day,hour:Math.floor(s.t%1440/60),kitchens:s.kitchens.length,cash:band(s.cash,[0,100000,300000,600000,1500000]),rating:s.brands[0]&&Math.round(s.brands[0].rating*10)/10,guide_step:g===-1?'hidden':g+1,minutes_played:Math.round(secs/6)/10}}
export function ev(name,p={}){if(!ready||!on)return;q.push({event:name,timestamp:new Date().toISOString(),properties:{distinct_id:id,$session_id:visit,$geoip_disable:true,$process_person_profile:false,...snap(),...p}});if(q.length>=20)flush()}
export function flush(last){if(!q.length||!ready||!on)return;const b=JSON.stringify({api_key:cfg.key,batch:q.splice(0)}),u=cfg.host.replace(/\/$/,'')+'/batch/';
  if(last&&navigator.sendBeacon&&navigator.sendBeacon(u,new Blob([b],{type:'text/plain'})))return;fetch(u,{method:'POST',body:b,keepalive:b.length<6e4,headers:{'Content-Type':'text/plain'}}).catch(()=>{})}
/* called once by main.js when the game is ready */
export function attach(playing){isPlaying=playing;loaded=1;ev('game_loaded',{load_seconds:Math.round((performance.now()-t0)/1000)});
  const h=Sim.hooks,wrap=(k,f)=>{const o=h[k];h[k]=(...a)=>{try{if(isPlaying())f(...a)}catch(e){}return o&&o(...a)}};
  wrap('day',f=>{ev('day_finished',{finished_day:G().day-1,orders:f.orders,late:f.late,cancelled:f.cancel,made_profit:Sim.op(f)>0,used:Object.keys(used)});used={}});
  wrap('award',k=>ev('award',{award:k}));wrap('end',k=>ev('game_over',{result:k}));wrap('offer',o=>ev('event_shown',{event_kind:o.k}));
  const a=Sim.answer;Sim.answer=(i,n)=>{const o=G().offers.find(x=>x.id===i);if(o&&isPlaying())ev('event_answered',{event_kind:o.k,choice:n+1});return a(i,n)};
  let gs=null;setInterval(()=>{if(document.hidden){frames=0;return}const s=G(),p=isPlaying(),fps=Math.round(frames/5);frames=0;if(!p){gs=null;return}secs+=5;
    if(gs!==null&&s.guide!==gs)ev(s.guide===-1?'guide_hidden':'guide_step_done',{step:gs+1});gs=s.guide;
    if(secs%60<5)ev('still_playing',{fps});if(q.length)flush()},5000)}
if(ready){ev('page_opened',{returning:ls.get('ckt-seen')==='1',screen:band(innerWidth,[600,1000,1400,1900]),touch:navigator.maxTouchPoints>0,from:(()=>{try{return new URL(document.referrer).hostname}catch(e){return'direct'}})()});flush();
  (function f(){frames++;requestAnimationFrame(f)})();
  addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a],[data-win]');if(!b||!isPlaying())return;if(b.dataset.win){used['window '+b.dataset.win]=1;return}const v=(b.dataset.v||'').split(':')[0];used[b.dataset.a+(/^[a-z]{2,12}$/.test(v)?' '+v:'')]=1},true);
  addEventListener('visibilitychange',()=>{if(document.hidden){left=Date.now();ev('left',{loading_text:loaded?undefined:(document.querySelector('#l-p')||{}).textContent,used:Object.keys(used)});flush(1)}else if(left){ev('came_back',{away_seconds:Math.round((Date.now()-left)/1000)})}})}
