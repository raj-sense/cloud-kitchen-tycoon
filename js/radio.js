/* The kitchen radio and the people on the floor. One file of clips, fetched after the game has started. */
let ac=null,B=null,busy=0,track=null,name='',gain=null,last=0,lastK='',songs=0;
const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return ac.decodeAudioData(u.buffer)};
export async function start(ctx){if(ac||busy)return;busy=1;ac=ctx;try{const j=await(await fetch('assets/audio.json')).json(),o={};for(const k in j)o[k]=await dec(j[k]);gain=ac.createGain();gain.gain.value=0;gain.connect(ac.destination);B=o}catch(e){busy=0;ac=null}}
/* loops are cut with .3 s of spare sound at both ends, so the join falls on a beat */
const LOOP={loop:[.3,14.7],puja:[.3,7.5]};
function put(n){if(track){const t=track;t.g.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>{try{t.s.stop()}catch(e){}},1200)}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=B[n];g.gain.value=0;g.gain.setTargetAtTime(1,ac.currentTime,.12);s.connect(g).connect(gain);const l=LOOP[n];if(l){s.loop=true;s.loopStart=l[0];s.loopEnd=l[1];s.start(0,l[0])}else s.start();track={s,g,t:ac.currentTime};name=n}
/* called a few times a second: the song now and then, tabla and sitar in between, dhak while the festival is on */
export function tick(on,fest){if(!B)return;gain.gain.setTargetAtTime(on?.2:0,ac.currentTime,.3);if(!on&&!track)return;const age=track?ac.currentTime-track.t:0;
  if(!track){put('song');songs=1;return}if(name==='song'){if(age>39.5)put(fest?'puja':'loop');return}
  if(age>(name==='puja'?43:115)){put('song');return}if(fest&&name==='loop'&&age>14)put('puja');else if(!fest&&name==='puja')put('loop')}
/* a line from the floor. Rare enough to stay welcome */
export function say(k,on,gap=11){if(!B||!on||!B['b_'+k])return;const t=ac.currentTime;if(t-last<gap||(k===lastK&&t-last<gap*3.2))return;last=t;lastK=k;const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;s.buffer=B['b_'+k];s.playbackRate.value=.96+Math.random()*.09;g.gain.value=.55;s.connect(g);if(p){p.pan.value=Math.random()*1.2-.6;g.connect(p).connect(ac.destination)}else g.connect(ac.destination);gain.gain.setTargetAtTime(.09,t,.05);s.start()}
export const debug=()=>({ready:!!B,name,state:ac&&ac.state,clips:B?Object.keys(B).length:0});
