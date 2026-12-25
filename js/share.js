/* The picture and links players can post. Drawn from the live game, nothing is uploaded. */
import * as W from './world.js';
export const URL0='https://raj-sense.github.io/cloud-kitchen-tycoon/';
let img='';export const image=()=>img;
const short=v=>{const a=Math.abs(v),s=v<0?'-':'';return a>=1e7?s+'₹'+(a/1e7).toFixed(2)+' cr':a>=1e5?s+'₹'+(a/1e5).toFixed(2)+' lakh':Sim.inr(v)};
const week=()=>S.mode==='week'&&S.week;
export const score=()=>S.week.score??Sim.weekScore();
export const link=()=>week()&&S.week.score!=null?URL0+'#beat='+S.week.w+'.'+S.week.score:URL0;
export function words(){const b=S.brands[0],n=S.kitchens.length,cs=new Set(S.kitchens.map(k=>k.city)).size,where=cs>1?cs+' Indian cities':CITIES[S.kitchens[0].city].n;
  if(week())return S.week.score!=null?`I ran ${b.n} in ${where} for 14 days and scored ${short(score())}. Same city, same problems, your turn.`:`I am running ${b.n} in ${where} in this week’s Cloud Kitchen Tycoon challenge.`;
  if(S.over==='broke')return`I ran ${b.n} in ${where} for ${S.day-1} days, then the bank called. Think you can do better?`;
  return`Day ${S.day} of ${b.n}: ${n} kitchen${n>1?'s':''} in ${where}, ${b.rating.toFixed(1)} stars, worth ${short(Sim.value())}.`}
export function draw(){const c=document.createElement('canvas');c.width=1200;c.height=675;const g=c.getContext('2d'),v=W.shot(),b=S.brands[0],F='"Barlow Condensed","Arial Narrow",sans-serif';
  const r=Math.max(1200/v.width,675/v.height),w=v.width*r,h=v.height*r;g.drawImage(v,(1200-w)/2,(675-h)/2,w,h);
  let f=g.createLinearGradient(0,675,0,150);f.addColorStop(0,'rgba(14,10,8,.96)');f.addColorStop(.55,'rgba(14,10,8,.72)');f.addColorStop(1,'rgba(14,10,8,0)');g.fillStyle=f;g.fillRect(0,0,1200,675);
  const T=(s,x,y,z,col='#fff',wt=700,al='left',max=1080)=>{do{g.font=`${wt} ${z}px ${F}`;z-=2}while(g.measureText(s).width>max&&z>14);g.fillStyle=col;g.textAlign=al;g.textBaseline='alphabetic';g.fillText(s,x,y)};
  g.fillStyle=b.col;g.fillRect(60,322,10,150);
  const cs=new Set(S.kitchens.map(k=>k.city)).size,head=week()?(S.week.score!=null?'Scored '+short(score()):'Score so far '+short(score())):S.over==='broke'?`Went broke on day ${S.day-1}`:S.over==='won'?'Every goal met':'Worth '+short(Sim.value());
  T(b.n,92,374,64,'#ffb52e');T(head,92,464,96);
  const best=Math.max(0,...S.kitchens.map(k=>Math.max(k.today.o,...k.hist.map(x=>x.o)))),st=[[S.day-1||1,'days'],[S.kitchens.length,S.kitchens.length>1?'kitchens':'kitchen'],[cs>1?cs+' cities':CITIES[S.kitchens[0].city].n,cs>1?'':CUISINES[b.cu].n],[b.rating.toFixed(1),'stars'],[best,'best day, orders']];
  let x=92;for(const[a,l]of st){T(String(a),x,546,46);const w1=g.measureText(String(a)).width;T(l,x,578,24,'#cbbfb2',600);x+=Math.max(w1,g.measureText(l).width)+44}
  T('Cloud Kitchen Tycoon',92,636,30,'#fff');T(week()?'Weekly challenge. Same kitchen for everyone.':'Run your own kitchen. Free in a desktop browser.',1140,636,24,'#cbbfb2',600,'right',700);
  img=c.toDataURL('image/jpeg',.9);return img}
