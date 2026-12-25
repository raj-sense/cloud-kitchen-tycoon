/* The simulation. No drawing and no DOM in here, so it can run on its own in Node.
   Time is in game minutes. S is the whole save file: plain JSON only. */
let S=null;
const Sim=(()=>{
const R=Math.random, rnd=(a,b)=>a+R()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(R()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const X0=8, Y1=15;                       // kitchens always touch the street at row 15
let hooks={}; const emit=(k,...a)=>hooks[k]&&hooks[k](...a);
const PLAT={a:{n:'Khabo',share:.62,col:'#e23744'},b:{n:'Jhatpot',share:.38,col:'#ff8a1f'},own:{n:'Your app',share:0,col:'#2f7d4f'}};
const FKEYS=['sales','comm','ride','ingr','pack','wage','rent','power','ads','repair','other','int','build','res'];
const blank=()=>{const o={orders:0,late:0,stars:0,n:0,cancel:0,waste:0};FKEYS.forEach(k=>o[k]=0);return o};
const has=r=>!!S.res[r];
const cityN=K=>CITIES[K.city], cityNum=K=>NUM.cities[K.city];
const fp=(t,r)=>r%2?[EQ[t].d,EQ[t].w]:[EQ[t].w,EQ[t].d];
const lvl=K=>LEVELS[K.level], y0=K=>Y1-lvl(K).h+1, cx=K=>X0+3;
const id=()=>++S.ids;
const inr=v=>(v<0?'-':'')+'₹'+Math.abs(Math.round(v)).toLocaleString('en-IN');

function money(k,v,K){S.cash+=v;S.fin[S.fin.length-1][k]+=v;if(K)K.today.p=(K.today.p||0)+v}
const areaN=K=>AREAS[K.city][K.area||0],hub=K=>!!(S.hubs&&S.hubs[K.city]);
function news(m,kind='i',ref){S.news.unshift({m,k:kind,d:S.day,t:Math.floor(S.t),ref});if(S.news.length>80)S.news.pop();emit('news',m,kind)}
function award(k){if(S.awards[k])return;S.awards[k]=S.day;news('Award: '+AWARDS[k][0],'award');emit('award',k)}

/* ---------- demand ---------- */
const bump=(t,c,w)=>Math.exp(-((t-c)**2)/(2*w*w));
const curve=t=>.22+1.0*bump(t,13.2*60,48)+1.35*bump(t,20.4*60,66)+.35*bump(t,17*60,50);
let area=0;const areaCalc=()=>{area=0;for(let t=NUM.service.openHour*60;t<NUM.service.closeHour*60;t++)area+=curve(t)};
const rule=c=>RULES[c]||{},wk=()=>S&&S.mode==='week'&&S.week?S.week.m:{},wkDay=c=>(S.day-1)%7>4?rule(c).we||1:rule(c).wd||1;
const weekday=()=>[.88,.88,.92,.97,1.15,1.3,1.32][(S.day-1)%7];
const DAYN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const ev=(k,city)=>S.ev.find(e=>e.k===k&&(!e.city||!city||e.city===city));
const raining=K=>{const e=ev('rain',K.city);return !!(e&&S.t>=e.a&&S.t<=e.b)};
const powerCut=K=>{const e=ev('cut',K.city);return !!(e&&S.t>=e.a&&S.t<=e.b&&!K.items.some(i=>EQ[i.t].gen&&!i.broken))};
const cityOf=(b,c)=>b.city[c]||(b.city[c]={aw:.14,boost:S.day+4});
const cityPrice=(p,c)=>Math.round(p*NUM.cities[c].wealth/5)*5;
const worth=(b,d,c)=>d.price*NUM.cities[c].wealth*(1+NUM.cuisines[b.cu].brandPow*b.eq/100);
function menuIn(b,K){return MENU(b.cu).filter(d=>b.menu[d.id]&&b.menu[d.id].on&&stationsFor(K,d.st).some(i=>!i.broken))}
function priceF(b,K,m){if(!m.length)return 0;const r=sum(m,d=>cityPrice(b.menu[d.id].p,K.city)/worth(b,d,K.city))/m.length;
  return clamp(Math.pow(r,-NUM.cuisines[b.cu].priceSense*(rule(K.city).sens||1)),.02,1.5)}
const vegMix=(c,m)=>{const q=rule(c).meat;if(!q)return 1;const v=m.filter(isVeg).length/m.length;return q+(1.12-q)*v};
/* expected orders per normal day for a brand in one kitchen */
function potential(b,K,m=menuIn(b,K)){
  if(!m.length||!b.live[K.id])return 0;
  const c=NUM.cuisines[b.cu],C=cityNum(K),st=cityOf(b,K.city);
  const taste=CITIES[K.city].taste[b.cu]??1;
  const aw=clamp(st.aw+(st.boost>=S.day?.05:0)+[0,.03,.08,.15][b.ads],0,1.1);
  const conv=clamp((b.rating-(rule(K.city).picky&&b.cu==='biryani'?3.3:2.4))/(rule(K.city).picky&&b.cu==='biryani'?1:1.9),.05,1.25)*(.62+.095*Math.min(m.length,4))*(1+b.disc/100*2.2*(rule(K.city).disc||1));
  const rivals=S.brands.filter(o=>o.live[K.id]&&o.cu===b.cu).length;
  return c.market*AREA_REACH[K.area||0]*C.demand*taste*aw*conv*priceF(b,K,m)*NUM.service.demandAll/Math.pow(rivals,.75)*pull(b,K)*slack(K.city)*(ev('veg',K.city)?.55+.85*m.filter(isVeg).length/m.length:1)*vegMix(K.city,m)*(wk().demand||1);
}
/* ---------- rivals ---------- */
const rivalsIn=c=>S.rivals.filter(r=>r.city===c),atWar=r=>r.war>=S.day;
const press=(r,b,K)=>r.s*(r.cu===b.cu?1:.2)*(r.area===(K.area||0)?1:.5)*(atWar(r)?1.8:1);
const pull=(b,K)=>1.14/(1+NUM.costs.rivalPull*(rule(K.city).loyal||1)*sum(rivalsIn(K.city),r=>press(r,b,K))*(1-b.eq/180));
function addRival(city,cu,area){const used=S.rivals.filter(r=>r.city===city),opts=RIVALS.filter(r=>!used.some(u=>u.n===r[0])&&(!cu||r[1]===cu)),q=pick(opts.length?opts:RIVALS.filter(r=>!used.some(u=>u.n===r[0])));if(!q)return;const free=[0,1,2,3,4].filter(i=>!used.some(u=>u.area===i));if(!free.length)return;const r={id:id(),n:q[0],cu:q[1],col:q[2],city,area:free.includes(area)?area:pick(free),s:rnd(.28,.5),war:0,hit:0};S.rivals.push(r);return r}
function seedRivals(){S.rivals=[];for(const c in CITIES){const top=Object.entries(CITIES[c].taste).sort((a,b)=>b[1]-a[1])[0][0];addRival(c,S.brands[0]?S.brands[0].cu:top);addRival(c,top)}}
const buyout=r=>Math.round((NUM.costs.buyoutBase+NUM.costs.buyoutSize*r.s)*NUM.cities[r.city].demand/1000)*1000,undercutCost=r=>Math.round(NUM.costs.undercut*(1+r.s*2)*NUM.cities[r.city].demand/500)*500;
function buyRival(r){const c=buyout(r);if(S.cash<c)return'Not enough cash';if(!S.kitchens.some(K=>K.city===r.city))return'Open a kitchen in '+CITIES[r.city].n+' first';money('build',-c);S.rivals=S.rivals.filter(x=>x!==r);S.brands.forEach(b=>{if(b.city[r.city])b.city[r.city].aw=Math.min(1,b.city[r.city].aw+(b.cu===r.cu?.18*r.s+.05:.03))});award('rival');news('You bought '+r.n+' in '+CITIES[r.city].n+'. Its customers are yours to lose','good');return''}
function undercut(r){const c=undercutCost(r);if(S.cash<c)return'Not enough cash';if(r.hit>=S.day)return'That campaign is still running';money('ads',-c);r.hit=S.day+4;r.war=0;return''}
function rivalDay(){for(const r of S.rivals){const Ks=S.kitchens.filter(K=>K.city===r.city);let d=.007*(1.1-r.s);if(Ks.length){const b=S.brands.filter(b=>Ks.some(K=>b.live[K.id])).sort((a,b)=>(b.cu===r.cu)-(a.cu===r.cu))[0];if(b)d-=(b.rating-4.05)*(b.cu===r.cu?.05:.018)*(1+Ks.length*.12)}if(r.hit>=S.day)d-=.05;r.s=clamp(r.s+d,.08,1.15)}
  const mine=[...new Set(S.kitchens.map(K=>K.city))];
  for(const c of mine){const rs=rivalsIn(c),units=S.kitchens.filter(K=>K.city===c).length;if(S.day>5&&R()<.035+units*.008&&rs.length){const r=rs.reduce((a,b)=>b.s>a.s?b:a);if(!atWar(r)&&r.hit<S.day){r.war=S.day+4;offer('war',r.n+' cut its prices',r.n+' is running 30% off across '+CITIES[c].n+' for five days, and your orders there will drop while it lasts.',{r:r.id},['Answer with a campaign ('+inr(undercutCost(r))+')','Hold your price'])}}
    if(units>=3&&rs.length<4&&R()<.03){const K=pick(S.kitchens.filter(K=>K.city===c)),r=addRival(c,S.brands[0].cu,K.area||0);if(r)news(r.n+' opened near your '+areaN(K)+' kitchen','bad')}
    const me=sum(S.kitchens.filter(K=>K.city===c),K=>K.hist.length?K.hist[K.hist.length-1].o:0);if(me>120&&rs.every(r=>rivalOrders(r)<me))award('top')}}
const rivalOrders=r=>Math.round(NUM.cuisines[r.cu].market*NUM.cities[r.city].demand*(CITIES[r.city].taste[r.cu]??1)*r.s*.62*(atWar(r)?1.35:1));
const share=(b,p)=>!b.plat[p]?0:p==='own'?.4*b.eq/100:PLAT[p].share;
const loadF=K=>{const cooks=K.staff.filter(w=>w.role==='cook').length||.5;return clamp(1.35-K.orders.length/(cooks*7+6),.12,1)};
function dayMult(K){let m=weekday()*wkDay(K.city);if(ev('fest',K.city))m*=rule(K.city).fest||1.45;if(ev('match'))m*=1.2;if(ev('rain',K.city))m*=1.12;return m}
const nowMult=K=>{let m=weekday()*wkDay(K.city)*(S.t%1440>=1290?rule(K.city).late||1:rule(K.city).early||1);if(ev('fest',K.city))m*=rule(K.city).fest||1.45;if(ev('match')&&S.t>18.5*60)m*=1.5;if(raining(K))m*=1.3;return m};

/* ---------- costs ---------- */
const slack=c=>(ev('dry',c)?ev('dry',c).f:1)*(ev('sunk',c)?.6:1);
function brandDaily(b){const h=b.hist.slice(-3);return h.length?sum(h,x=>x.o)/h.length:0}
const saving=b=>{const c=NUM.cuisines[b.cu];return c.scaleMax*Math.min(1,Math.pow(brandDaily(b)/c.scaleAt,.7))};
function bulk(){let a=0,n=0;S.brands.forEach(b=>{const d=brandDaily(b)+.01;a+=saving(b)*d;n+=d});return n?a/n:0}
const ingPrice=g=>ING[g].c*GRADES[S.grade[g]].m*(1-bulk())*(ev('onion')&&(g==='veg'||g==='spice')?1.6:1)*(ev('deal')?.88:1)*(ev('padded')?1.18:1)*(ev('mandi')?.94:1);
const dishCost=(d,b)=>sum(Object.entries(d.ing),([g,q])=>ING[g].c*GRADES[S.grade[g]].m*q)*(1-(b?saving(b):bulk()));
const packCost=b=>[NUM.costs.packBasic,NUM.costs.packSpill,NUM.costs.packPremium][b.pack];
const commission=(b,p)=>p==='own'?NUM.costs.ownFee:NUM.costs[p==='a'?'commissionKhabo':'commissionJhatpot']-((b.plat.a?1:0)+(b.plat.b?1:0)===1?NUM.costs.exclusiveCut:0);

/* ---------- layout ---------- */
function stationsFor(K,st){return K.items.filter(i=>EQ[i.t].does&&EQ[i.t].does.includes(st))}
function itemAt(K,x,y){return K.items.find(i=>{const[w,d]=fp(i.t,i.r);return x>=i.x&&x<i.x+w&&y>=i.y&&y<i.y+d})}
const inside=(K,x,y)=>x>=X0&&x<X0+lvl(K).w&&y>=y0(K)&&y<=Y1;
const isPass=(K,x,y)=>y===Y1&&(x===cx(K)||x===cx(K)+1);
const PASS=K=>({id:'pass',t:'pass',x:cx(K),y:Y1,r:0});
const fpOf=i=>i.t==='pass'?[2,1]:fp(i.t,i.r);
const key=(x,y)=>x+y*64;
function gridOf(K,items=K.items){const g=new Set();items.forEach(i=>{const[w,d]=fpOf(i);for(let a=0;a<w;a++)for(let b=0;b<d;b++)g.add(key(i.x+a,i.y+b))});g.add(key(cx(K),Y1));g.add(key(cx(K)+1,Y1));return g}
let gridCache={};const grid=K=>gridCache[K.id]||(gridCache[K.id]=gridOf(K));
function around(i){const[w,d]=fpOf(i),o=[];for(let a=0;a<w;a++){o.push([i.x+a,i.y+d],[i.x+a,i.y-1])}for(let b=0;b<d;b++){o.push([i.x+w,i.y+b],[i.x-1,i.y+b])}
  return i.r%2?o.slice(w*2).concat(o.slice(0,w*2)):o}
function flood(K,g,sx,sy){const seen=new Map([[key(sx,sy),-1]]),q=[[sx,sy]];for(let n=0;n<q.length;n++){const[x,y]=q[n];
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,k=key(X,Y);if(!seen.has(k)&&inside(K,X,Y)&&!g.has(k)){seen.set(k,key(x,y));q.push([X,Y])}}}return seen}
function canPlace(K,t,x,y,r,ignore){
  const[w,d]=fp(t,r),its=K.items.filter(i=>i.id!==ignore);
  for(let a=0;a<w;a++)for(let b=0;b<d;b++){if(!inside(K,x+a,y+b))return'Outside the kitchen';if(isPass(K,x+a,y+b))return'That is the pickup counter';
    const o=its.find(i=>{const[W,D]=fp(i.t,i.r);return x+a>=i.x&&x+a<i.x+W&&y+b>=i.y&&y+b<i.y+D});if(o)return EQ[o.t].n+' is in the way'}
  const all=its.concat({t,x,y,r}),g=gridOf(K,all);
  if(g.has(key(cx(K),Y1-1))&&g.has(key(cx(K)+1,Y1-1)))return'Keep the pickup counter clear';
  const s=g.has(key(cx(K),Y1-1))?cx(K)+1:cx(K),f=flood(K,g,s,Y1-1);
  for(const i of all)if(!around(i).some(([a,b])=>f.has(key(a,b))))return'Staff could not reach '+(i.t===t&&i.x===x&&i.y===y?'it':'the '+EQ[i.t].n.toLowerCase());
  return''}
const reach=K=>{const g=grid(K),c=cx(K),x=g.has(key(c,Y1-1))?c+1:c;return flood(K,g,x,Y1-1)};
function relayout(K){delete gridCache[K.id];const g=grid(K),ok=reach(K);
  K.staff.forEach(w=>{const X=Math.round(w.x),Y=Math.round(w.y);if(g.has(key(X,Y))||!inside(K,X,Y)||!ok.has(key(X,Y))){const f=freeSpot(K,X,Y);w.x=f[0];w.y=f[1]}if(w.path)w.path=null;if(w.steps.length&&w.steps[0].t==='go')w.steps[0].fresh=1});
  const H={};for(let y=y0(K);y<=Y1;y++)for(let x=X0;x<X0+lvl(K).w;x++){let h=0;K.items.forEach(i=>{const e=EQ[i.t];if(!e.heat&&!e.cool)return;const[w,d]=fp(i.t,i.r),D=Math.hypot(x-(i.x+(w-1)/2),y-(i.y+(d-1)/2));
    if(e.heat)h+=e.heat*clamp(1.3-D*.33,0,1);else h-=e.cool*clamp(1.25-D*(e.cool>6?.22:.3),0,1)});H[key(x,y)]=Math.max(0,h)}
  K.heat=H;emit('layout',K)}
function freeSpot(K,x,y){const g=grid(K),ok=reach(K);let best=[cx(K),Y1-1],bd=1e9;for(let b=y0(K);b<=Y1;b++)for(let a=X0;a<X0+lvl(K).w;a++)if(!g.has(key(a,b))&&ok.has(key(a,b))){const d=(a-x)**2+(b-y)**2;if(d<bd){bd=d;best=[a,b]}}return best}
function place(K,t,x,y,r,free){const e=canPlace(K,t,x,y,r);if(e)return e;if(!free){if(S.cash<EQ[t].p)return'Not enough cash';money('build',-EQ[t].p)}
  const i={id:id(),t,x,y,r,wear:0,broken:0,jobs:[],use:0,fix:0};K.items.push(i);relayout(K);if(!free)emit('built',K,i);return''}
function autoplace(K,t,free,prefer){const L=lvl(K),c=[];for(let r=0;r<4;r+=t==='x'?1:1)for(let y=y0(K);y<=Y1;y++)for(let x=X0;x<X0+L.w;x++){
    const[w,d]=fp(t,r);let s=0;const e=EQ[t];
    const back=y===y0(K),leftW=x===X0,right=x+w===X0+L.w;
    if(prefer){s=-Math.abs(x-prefer[0])-Math.abs(y-prefer[1])-(r?1:0)}
    else{s=(back?6:0)+(leftW&&r%2?4:leftW?2:0)+(right?2:0)-(r===0?0:r===1?1:3)-Math.abs(x-X0-L.w/2)*.05;if(e.pack)s=-Math.abs(x-cx(K))-Math.abs(y-(Y1-2))*1.2-r;if(e.prep)s=-Math.abs(y-(y0(K)+2))-Math.abs(x-X0-2)*.4-r}
    c.push([s,x,y,r])}
  c.sort((a,b)=>b[0]-a[0]);for(const[,x,y,r]of c)if(!canPlace(K,t,x,y,r))return place(K,t,x,y,r,free);return'No room. Expand the kitchen first'}
function sell(K,i){const v=resale(i);i.jobs.forEach(j=>{const o=K.orders.find(o=>o.id===j.o);if(o)o.lines[j.i].s=2});
  K.staff.forEach(w=>{if(w.job&&(w.job.it===i.id||w.steps.some(s=>s.it===i.id)))drop(K,w)});
  K.orders.forEach(o=>o.lines.forEach(l=>{if(l.st===i.id)l.st=0}));
  K.items=K.items.filter(x=>x!==i);money('build',v);relayout(K);return v}
const resale=i=>Math.round(EQ[i.t].p*(.7-.35*i.wear/100));
function move(K,i,x,y,r){const e=canPlace(K,i.t,x,y,r,i.id);if(e)return e;i.x=x;i.y=y;i.r=r;relayout(K);return''}
function expand(K){const n=LEVELS[K.level+1];if(!n)return'This is the largest unit';if(S.cash<n.p)return'Not enough cash';money('build',-n.p);K.level++;relayout(K);news(areaN(K)+' kitchen expanded to '+n.w+' by '+n.h+' tiles','good');return''}

/* ---------- staff ---------- */
const wageFor=(role,skill,c)=>Math.round(NUM.costs[ROLES[role].w]*NUM.cities[c].wage*(wk().wage||1)*(.65+.7*skill/100)/10)*10;
function person(role,c,skill=Math.min(95,ri(28,78)+(rule(c).skill||0))){return{id:id(),n:pick(NAMES)+' '+pick(LAST),role,skill,wage:wageFor(role,skill,c),look:ri(0,9999)}}
function candidates(K){K.cand=['cook','cook','helper','packer','cleaner','mechanic','cook','helper'].map(r=>person(r,K.city))}
function hire(K,p){const f=freeSpot(K,cx(K),Y1-1);K.staff.push({...p,x:f[0],y:f[1],dir:1,energy:100,mood:65,steps:[],job:null,th:[],done:0,since:S.day,cd:0});K.cand=K.cand.filter(c=>c.id!==p.id);emit('staff')}
function fire(K,w){drop(K,w);K.staff=K.staff.filter(x=>x!==w);emit('staff')}
function train(w){const c=2500+w.skill*40;if(S.cash<c)return'Not enough cash';if(w.skill>=99)return'Nothing left to teach';money('other',-c);w.skill=Math.min(100,w.skill+7);w.mood=Math.min(100,w.mood+6);think(w,'Learned something new today');return''}
function think(w,m){if(w.th[0]&&w.th[0].m===m)return;w.th.unshift({m,t:Math.floor(S.t),d:S.day});if(w.th.length>7)w.th.pop();w.bub={m,at:S.t}}
function drop(K,w){const j=w.job;if(j){if(j.ls)j.ls.forEach(([o,i])=>{const O=K.orders.find(x=>x.id===o);if(O){const l=O.lines[i];if(l.s===1)l.s=0;if(l.s===3)l.s=2}});
    if(j.k==='cook'){const it=K.items.find(i=>i.id===j.it);if(it)it.jobs=it.jobs.filter(q=>q.end||q.w!==w.id)}
    if(j.k==='pack'){const O=K.orders.find(x=>x.id===j.o);if(O&&O.s==='packing')O.s='kitchen'}
    if(j.k==='fix'){const it=K.items.find(i=>i.id===j.it);if(it)it.fix=0}}
  w.job=null;w.steps=[];w.path=null;w.carry=null}

function pathTo(K,w,it){const g=grid(K);let sx=Math.round(w.x),sy=Math.round(w.y);if(g.has(key(sx,sy)))[sx,sy]=freeSpot(K,sx,sy);
  const f=flood(K,g,sx,sy);let best=null,bl=1e9;
  const goals=it.tile?[it.tile]:around(it);goals.forEach(([a,b],n)=>{let k=key(a,b);if(!f.has(k))return;let l=n*.3;K.staff.forEach(o=>{if(o!==w&&o.at===k)l+=3});let q=k;while(q!==-1&&l<99){l++;q=f.get(q)}if(l<bl){bl=l;best=k}});
  if(best===null)return null;const p=[];let q=best;while(q!==-1){p.push([q%64,q>>6]);q=f.get(q)}p.reverse();p.shift();w.at=best;return p}
const near=(K,w,list)=>list.reduce((b,i)=>{const d=Math.abs(i.x-w.x)+Math.abs(i.y-w.y);return!b||d<b[0]?[d,i]:b},null)?.[1];
const speedOf=w=>(1.35-.6*w.skill/100)*(w.energy<20?1.5:w.energy<40?1.15:1)*(w.mood<30?1.2:1);

const lineOrders=K=>K.orders.filter(o=>o.s==='kitchen');
function prepTask(K,w){const tabs=K.items.filter(i=>EQ[i.t].prep&&K.staff.filter(o=>o.job&&o.job.k==='prep'&&o.job.it===i.id).length<EQ[i.t].prep);if(!tabs.length)return;
  for(const o of lineOrders(K))for(let i=0;i<o.lines.length;i++)if(o.lines[i].s===0){const d=o.lines[i].d,ls=[];
    out:for(const p of lineOrders(K))for(let n=0;n<p.lines.length;n++)if(p.lines[n].s===0&&p.lines[n].d===d){ls.push([p.id,n]);if(ls.length>=5)break out}
    ls.forEach(([a,b])=>K.orders.find(x=>x.id===a).lines[b].s=1);
    const D=DISHES[d],t=near(K,w,tabs),cold=Object.keys(D.ing).some(g=>ING[g].cold),st=near(K,w,K.items.filter(i=>cold?EQ[i.t].coldS:EQ[i.t].dry));
    w.job={k:'prep',it:t.id,ls,d};w.steps=[];if(st)w.steps.push({t:'go',it:st.id},{t:'work',m:.4,it:st.id,c:'raw'});
    w.steps.push({t:'go',it:t.id},{t:'work',m:D.prep*(hub(K)?.5:1)*(1+.3*(ls.length-1)),it:t.id});return true}}
function cookTask(K,w){const cut=powerCut(K);
  for(const o of lineOrders(K))for(let i=0;i<o.lines.length;i++)if(o.lines[i].s===2){const d=o.lines[i].d,D=DISHES[d];
    const opts=stationsFor(K,D.st).filter(s=>!s.broken&&!(cut&&EQ[s.t].pw>=2)&&s.jobs.length<EQ[s.t].slots&&!K.staff.some(q=>q!==w&&q.job&&q.job.k==='cook'&&q.job.it===s.id));
    if(!opts.length)continue;const s=near(K,w,opts),ls=[],room=EQ[s.t].slots-s.jobs.length;
    out:for(const p of lineOrders(K))for(let n=0;n<p.lines.length;n++)if(p.lines[n].s===2&&p.lines[n].d===d){ls.push([p.id,n]);if(ls.length>=room)break out}
    ls.forEach(([a,b])=>{const l=K.orders.find(x=>x.id===a).lines[b];l.s=3;l.st=s.id;s.jobs.push({o:a,i:b,end:0,w:w.id})});
    w.job={k:'cook',it:s.id,ls,d};w.carry='raw';w.steps=[{t:'go',it:s.id},{t:'work',m:D.act*(EQ[s.t].auto?.4:1)*(1+(D.st==='handi'?.07:.22)*(ls.length-1)),it:s.id}];return true}}
function packTask(K,w){const tabs=K.items.filter(i=>EQ[i.t].pack&&K.staff.filter(o=>o.job&&o.job.k==='pack'&&o.job.it===i.id).length<EQ[i.t].pack);if(!tabs.length)return;
  const o=K.orders.find(o=>o.s==='kitchen'&&o.lines.every(l=>l.s===5));if(!o)return;o.s='packing';const t=near(K,{x:cx(K),y:Y1},tabs);
  w.job={k:'pack',it:t.id,o:o.id};w.steps=[];[...new Set(o.lines.map(l=>l.st))].forEach(s=>{if(K.items.some(i=>i.id===s))w.steps.push({t:'go',it:s},{t:'work',m:.15,it:s,c:'dish'})});
  w.steps.push({t:'go',it:t.id},{t:'work',m:.5+.25*Math.min(o.lines.length,10)+(b=>b?b.pack*.15:0)(brand(o.b)),it:t.id,c:'bag'},{t:'go',it:'pass'},{t:'work',m:.15,it:'pass'});return true}
function cleanTask(K,w,min=22){let best=null,b=min;for(const k in K.grime){const g=K.grime[k];if(g>b){const x=k%64,y=k>>6;if(grid(K).has(+k)||K.staff.some(o=>o.job&&o.job.tile&&o.job.tile[0]===x&&o.job.tile[1]===y))continue;const s=g-3*(Math.abs(x-w.x)+Math.abs(y-w.y));if(!best||s>best[0])best=[s,x,y]}}
  if(!best)return;w.job={k:'clean',tile:[best[1],best[2]]};w.steps=[{t:'go',tile:[best[1],best[2]]},{t:'work',m:1.6}];return true}
function fixTask(K,w){const i=K.items.find(i=>i.broken&&!i.fix)||K.items.find(i=>!i.fix&&i.wear>45&&!i.jobs.length);if(!i)return;i.fix=1;w.job={k:'fix',it:i.id};w.steps=[{t:'go',it:i.id},{t:'work',m:i.broken?26:14,it:i.id}];return true}
function restTask(K,w){const b=K.items.find(i=>EQ[i.t].rest&&K.staff.filter(o=>o.job&&o.job.k==='rest'&&o.job.it===i.id).length<EQ[i.t].rest);
  if(!b){if(!K.items.some(i=>EQ[i.t].rest))think(w,'There is nowhere to sit down');return}w.job={k:'rest',it:b.id};w.steps=[{t:'go',it:b.id},{t:'work',m:(100-w.energy)*.42,it:b.id}];return true}
const TASKS={cook:[cookTask,prepTask],helper:[prepTask,packTask],packer:[packTask,prepTask],cleaner:[cleanTask],mechanic:[fixTask]};

function finish(K,w){const j=w.job;w.job=null;w.carry=null;w.cd=0;if(!j)return;w.done++;w.skill=Math.min(100,w.skill+.012);
  if(j.k==='prep'){j.ls.forEach(([a,b])=>{const o=K.orders.find(x=>x.id===a);if(o&&o.lines[b].s===1)o.lines[b].s=2});dirty(K,w.x,w.y,1.2)}
  if(j.k==='cook'){const it=K.items.find(i=>i.id===j.it),D=DISHES[j.d];if(!it)return;const e=EQ[it.t];
    const g=Object.keys(D.ing),q=clamp(24+sum(g,k=>GRADES[S.grade[k]].q)/g.length+w.skill*.36+clean(K)*.12+(has('recipes')?5:0)+(hub(K)?4:0)-(w.energy<20?9:0)-(K.stale===S.day?16:0)+rnd(-5,5),5,100);
    it.jobs.forEach(q2=>{if(q2.w===w.id&&!q2.end)q2.end=now()+D.cook*(e.fast||1)});
    j.ls.forEach(([a,b])=>{const o=K.orders.find(x=>x.id===a);if(o&&o.lines[b].s===3){o.lines[b].s=4;o.lines[b].q=q}});
    it.use+=j.ls.length;it.wear=Math.min(100,it.wear+.16+.5*j.ls.length/e.slots);dirty(K,w.x,w.y,it.t==='fryer'||it.t==='wok'?4.5:2.4);
    if(it.wear>38&&R()<(it.wear-38)/2200){it.broken=1;it.bt=now();it.jobs.forEach(q=>{const o=K.orders.find(x=>x.id===q.o);if(o){o.lines[q.i].s=2}});it.jobs=[];news(e.n+' broke down in '+areaN(K)+(K.staff.some(s=>s.role==='mechanic')?'':S.autoTech?'. A technician is on the way':'. Click it to call a technician'),'bad',{k:K.id,it:it.id});think(w,'The '+e.n.toLowerCase()+' just died on me');emit('sound','break',K)}
    if(R()<.12)think(w,pick(q>78?['That one smelled perfect','Proud of this plate']:q<50?['I could do better with better ingredients','Hope they are not picky']:['Next ticket, please','Keep it moving']))}
  if(j.k==='pack'){const o=K.orders.find(x=>x.id===j.o);if(o){o.s='shelf';o.ready=now();if(o.bulk){complete(K,o,now());return}}}
  if(j.k==='clean'){const[x,y]=j.tile;K.grime[key(x,y)]=0;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const k=key(x+a,y+b);if(K.grime[k])K.grime[k]*=.45})}
  if(j.k==='fix'){const i=K.items.find(i=>i.id===j.it);if(i){i.fix=0;i.broken=0;i.wear=Math.max(0,i.wear-(45+w.skill*.4))}}
  if(j.k==='rest'){w.energy=100;w.mood=Math.min(100,w.mood+3);if(R()<.4)think(w,'That break helped')}}
function dirty(K,x,y,a){const s=K.items.some(i=>EQ[i.t].wash)?.65:1,k=key(Math.round(x),Math.round(y));K.grime[k]=Math.min(100,(K.grime[k]||0)+a*s);const n=pick([1,-1,64,-64])+k;if(inside(K,n%64,n>>6)&&!grid(K).has(n))K.grime[n]=Math.min(100,(K.grime[n]||0)+a*.6*s)}
const clean=K=>{const L=lvl(K),t=L.w*L.h*.55;return clamp(100-sum(Object.values(K.grime),v=>v)/t*1.35,0,100)};
const now=()=>S.day*1440+S.t;
const working=['prep','cook','pack','clean','fix'];

function stepWorker(K,w,dt){
  const h=K.heat[key(Math.round(w.x),Math.round(w.y))]||0;
  if(w.job&&w.job.k!=='rest')w.energy=Math.max(0,w.energy-dt*(.15+h*.011));else if(!w.job)w.energy=Math.min(100,w.energy+dt*.05);
  if(h>8&&R()<dt*.004){think(w,'It is far too hot at this end');w.mood=Math.max(0,w.mood-2)}
  if(w.energy<15&&R()<dt*.006)think(w,'My feet are killing me');
  if(!w.job){w.cd-=dt;if(w.cd>0)return;
    if(w.energy<26&&restTask(K,w))return;
    for(const f of TASKS[w.role])if(f(K,w))return;
    w.cd=.35;if(w.energy<70&&!K.orders.length&&restTask(K,w))return;if(R()<.0015&&w.role!=='mechanic')think(w,'Quiet today');return}
  const s=w.steps[0];if(!s){finish(K,w);return}
  if(s.t==='go'){if(!w.path||s.fresh){delete s.fresh;const it=s.tile?{tile:s.tile}:s.it==='pass'?PASS(K):K.items.find(i=>i.id===s.it);w.path=it&&pathTo(K,w,it);if(!w.path){drop(K,w);w.cd=2;return}}
    let m=dt*4.4*(w.energy<20?.7:1);while(m>0&&w.path.length){const[tx,ty]=w.path[0],dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);if(d>.01)w.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);if(d<=m){w.x=tx;w.y=ty;w.path.shift();m-=d}else{w.x+=dx/d*m;w.y+=dy/d*m;m=0}}
    w.mv=1;if(!w.path.length){w.path=null;w.steps.shift();const it=s.it==='pass'?PASS(K):K.items.find(i=>i.id===s.it);if(it){const[a,b]=fpOf(it),X=clamp(w.x,it.x,it.x+a-1)-w.x,Y=clamp(w.y,it.y,it.y+b-1)-w.y;w.dir=X>0?0:X<0?2:Y>0?1:3}}}
  else{w.mv=0;if(s.m0===undefined){s.m0=s.m=s.m*(w.job.k==='rest'?1:speedOf(w)*(K.items.some(i=>EQ[i.t].kds)?.88:1))}s.m-=dt;if(w.job.k==='rest')w.energy=Math.min(100,w.energy+dt*2.4);if(s.m<=0){if(s.c)w.carry=s.c;w.steps.shift();if(!w.steps.length)finish(K,w)}}}

/* ---------- orders ---------- */
const brand=i=>S.brands.find(b=>b.id===i);
const capCold=K=>sum(K.items,i=>EQ[i.t].coldS||0)+40,capDry=K=>sum(K.items,i=>EQ[i.t].dry||0)+80;
const canMake=(K,d,n=1)=>Object.entries(d.ing).every(([g,q])=>(K.stock[g]||0)>=q*n);
function use(K,d){for(const g in d.ing){K.stock[g]-=d.ing[g];K.used[g]=(K.used[g]||0)+d.ing[g];
  if(!K.courier[g]&&K.stock[g]<(K.par[g]||20)*.06+d.ing[g]*2)K.courier[g]=now()+35}}
function newOrder(K,b,pl){const m=menuIn(b,K).filter(d=>canMake(K,d));if(!m.length){K.lost++;b.lost=(b.lost||0)+1;return}
  const wt=m.map(d=>Math.pow(cityPrice(b.menu[d.id].p,K.city)/worth(b,d,K.city),-NUM.cuisines[b.cu].priceSense)*(b.menu[d.id].pop||1));
  const pickD=()=>{let r=R()*sum(wt,x=>x);for(let i=0;i<m.length;i++)if((r-=wt[i])<=0)return m[i];return m[0]};
  let n=1;while(n<6&&R()<.46)n++;const lines=[];for(let i=0;i<n;i++){const d=pickD();if(!canMake(K,d))break;use(K,d);lines.push({d:d.id,s:0,q:0,st:0})}if(!lines.length)return;
  const gross=sum(lines,l=>cityPrice(b.menu[l.d].p,K.city)),amt=Math.round(gross*(1-b.disc/100));
  K.orders.push({id:id(),no:++S.no,b:b.id,pl,t0:now(),lines,s:'kitchen',amt,rider:0});emit('order',K,b)}
function bulkOrder(K,b,n,mins){const m=menuIn(b,K);if(!m.length)return;const d=m.reduce((a,c)=>c.price>a.price?c:a,m[0]);const lines=[];for(let i=0;i<n;i++){for(const g in d.ing)K.stock[g]=(K.stock[g]||0)+d.ing[g];money('ingr',-dishCost(d,b),K);use(K,d);lines.push({d:d.id,s:0,q:0,st:0})}
  K.orders.push({id:id(),no:++S.no,b:b.id,pl:'own',t0:now(),lines,s:'kitchen',amt:Math.round(cityPrice(b.menu[d.id].p,K.city)*n*.95),rider:1,bulk:now()+mins});emit('order',K,b)}
const T={late:['Took {t} minutes. Lukewarm by then.','{t} minutes for this? I had given up.','Late again, {t} minutes.'],
  bad:['{d} was forgettable.','Bland {d}. Expected more.','{d} tasted like yesterday.'],price:['Good, but not at that price.','{d} is overpriced for what it is.'],spill:['Half the {d} was in the bag.','Lid came off, {d} everywhere.'],
  good:['{d} was spot on.','Ordering the {d} again tomorrow.','Best {d} I have had delivered.','Hot, on time, and the {d} was great.'],box:['Even the box is lovely. {d} was better.','Saved the box. Loved the {d}.'],ok:['Decent {d}.','{d} was fine.','Does the job.']};
function complete(K,o,at){const b=brand(o.b);K.orders=K.orders.filter(x=>x!==o);if(!b)return;
  const T0=at-o.t0,q=sum(o.lines,l=>l.q)/o.lines.length,d=DISHES[pick(o.lines).d],f=S.fin[S.fin.length-1];
  const fair=sum(o.lines,l=>worth(b,DISHES[l.d],K.city)),ratio=o.amt/fair;
  const spill=R()<[.09,.02,.01][b.pack]*(raining(K)?2.2:1)*(d.icon==='curry'||d.icon==='cup'?1.6:1);
  const lateBy=o.bulk?Math.max(0,(at-o.bulk)):Math.max(0,T0-NUM.service.lateAfter);
  let s=2.2+q/100*3.05-lateBy/NUM.service.lateStar-Math.max(0,ratio-1.04)*3.2+(b.pack===2?.18:0)-(spill?1.3:0)-(wk().critic&&q<60?1:0)+rnd(-.4,.4);const st=clamp(Math.round(s),1,5);
  const why=spill?'spill':lateBy>6?'late':ratio>1.18?'price':q<52?'bad':st>=5&&b.pack===2&&R()<.4?'box':st>=4?'good':'ok';
  money('sales',o.amt,K);const cm=o.bulk?0:o.amt*commission(b,o.pl)/100;money('comm',-cm,K);if(o.pl==='own'&&!o.bulk)money('ride',-NUM.costs.ownRide,K);money('pack',-packCost(b)*(o.bulk?o.lines.length*.5:1),K);
  f.orders++;f.stars+=st;f.n++;if(lateBy>0)f.late++;S.total++;K.done++;K.today.o++;K.today.s+=o.amt;
  b.orders++;b.today.o++;b.today.s+=o.amt;b.today.st+=st;b.today.why[why]=(b.today.why[why]||0)+1;b.today.t+=T0;o.lines.forEach(l=>b.sold[l.d]=(b.sold[l.d]||0)+1);
  b.rating+=(st-b.rating)/Math.min(70,14+b.orders*.5);
  if(R()<.35||st<=2){b.reviews.unshift({s:st,m:pick(T[why]).replace('{t}',Math.round(T0)).replace('{d}',d.n.toLowerCase()),d:S.day,t:Math.floor(S.t%1440),c:K.city});if(b.reviews.length>30)b.reviews.pop()}
  if(o.bulk)news('Bulk order '+(lateBy?'arrived late':'delivered on time')+': '+inr(o.amt),lateBy?'bad':'good');
  award('first');if(S.total>=100)award('hundred');if(S.total>=1000)award('thousand');if(S.total>=10000)award('tenk');if(f.orders>=100)award('rush');if(f.sales>=100000)award('lakh');
  emit('sale',K,o,st)}
function cancel(K,o){const b=brand(o.b);K.staff.forEach(w=>{if(w.job&&(w.job.o===o.id||(w.job.ls&&w.job.ls.some(l=>l[0]===o.id))))drop(K,w)});
  K.items.forEach(i=>i.jobs=i.jobs.filter(j=>j.o!==o.id));K.orders=K.orders.filter(x=>x!==o);K.riders.forEach(r=>{if(r.o===o.id&&r.ph!=='out')r.ph==='in'?r.o=0:setPh(r,'back',.8)});S.fin[S.fin.length-1].cancel++;
  if(b){b.rating+=(1-b.rating)/50;b.reviews.unshift({s:1,m:'Cancelled after more than an hour. Never again.',d:S.day,t:Math.floor(S.t),c:K.city});b.today.why.late=(b.today.why.late||0)+1}}
const setPh=(r,ph,d)=>{r.ph=ph;r.p=0;r.d=d};
const flooded=K=>{const e=ev('rain',K.city);return !!(e&&e.heavy&&raining(K))};
function stepRiders(K,dt){const slow=(flooded(K)?1.75:raining(K)?1.35:1)*(S.t%1440>=1080&&S.t%1440<1260?rule(K.city).rush||1:1);
  K.orders.forEach(o=>{if(!o.rider&&o.lines.every(l=>l.s>=3)){o.rider=1;const used=new Set(K.riders.map(r=>r.slot));let s=0;while(used.has(s))s++;K.riders.push({id:id(),o:o.id,pl:o.pl,slot:s,ph:'far',p:0,d:rnd(1,5)*slow,w:0,look:ri(0,999)})}});
  for(const r of K.riders){r.p+=dt/r.d;if(r.ph==='wait'){r.w+=dt;const o=K.orders.find(o=>o.id===r.o);if(!o){setPh(r,'back',.8);continue}if(o.s==='shelf'){o.s='out';r.has=1;setPh(r,'back',.8);
        const ride=NUM.service.rideBase*cityNum(K).traffic*slow*rnd(.65,1.35)*(has('fleet')?.85:1);K.out.push({o,at:now()+ride+1.5})}continue}
    if(r.p<1)continue;
    if(r.ph==='far')setPh(r,'in',2);else if(r.ph==='in')setPh(r,'walk',.8);else if(r.ph==='walk')setPh(r,'wait',1);else if(r.ph==='back')setPh(r,'out',2.2);else r.dead=1}
  K.riders=K.riders.filter(r=>!r.dead)}

function stepKitchen(K,dt){const open=S.t>=NUM.service.openHour*60&&S.t<NUM.service.closeHour*60;
  if(open&&K.open){const lf=loadF(K),c=curve(S.t)/area*dt*nowMult(K);
    for(const b of S.brands){if(!b.live[K.id]||b.paused)continue;const m=menuIn(b,K);if(!m.length)continue;const p=potential(b,K,m);for(const pl in PLAT){const s=share(b,pl);if(s&&R()<p*s*c*lf)newOrder(K,b,pl)}}}
  const t=now(),cut=powerCut(K);
  for(const i of K.items)if(i.jobs.length){if(cut&&EQ[i.t].pw>=2){i.jobs.forEach(j=>{if(j.end)j.end+=dt});continue}
    let any=0;for(const j of i.jobs)if(j.end&&j.end<=t){const o=K.orders.find(o=>o.id===j.o);if(o&&o.lines[j.i].s===4)o.lines[j.i].s=5;j.x=1;any=1}if(any)i.jobs=i.jobs.filter(j=>!j.x)}
  for(const w of K.staff)stepWorker(K,w,dt);
  stepRiders(K,dt);
  for(const o of[...K.orders]){if(o.s==='out')continue;if(!o.bulk&&t-o.t0>85&&o.s==='kitchen')cancel(K,o)}
  if(K.out.length){const d=K.out.filter(x=>x.at<=t);if(d.length){K.out=K.out.filter(x=>x.at>t);d.forEach(x=>{K.orders=K.orders.filter(o=>o.id!==x.o.id);complete(K,x.o,x.at)})}}
  K.orders=K.orders.filter(o=>o.s!=='out');
  for(const g in K.courier)if(K.courier[g]<=t){const q=Math.max(12,Math.ceil((K.par[g]||30)*.3));K.stock[g]=(K.stock[g]||0)+q;money('ingr',-q*ingPrice(g)*1.3,K);delete K.courier[g]}
  for(const i of K.items){if(i.broken&&!i.tech&&!i.fix&&S.autoTech&&(!K.staff.some(w=>w.role==='mechanic')||t-(i.bt||0)>120))callTech(i);if(i.tech&&i.tech<=t){i.tech=0;i.broken=0;i.wear=5}}}

/* ---------- days ---------- */
function plan(K){const need={};let fore=has('forecast')?dayMult(K)*1.12:1.25;
  S.brands.forEach(b=>{const m=MENU(b.cu).filter(d=>b.menu[d.id].on&&stationsFor(K,d.st).length);if(!m.length||b.paused)return;const p=potential(b,K,m)*(share(b,'a')+share(b,'b')+share(b,'own'))*1.83/m.length;m.forEach(d=>{for(const g in d.ing)need[g]=(need[g]||0)+d.ing[g]*p*fore*S.buffer})});
  for(const g in need)need[g]=Math.ceil(need[g]+4);const f=(c,cap)=>{const l=Object.keys(need).filter(g=>!!ING[g].cold===c),t=sum(l,g=>need[g]);if(t>cap)l.forEach(g=>need[g]=Math.floor(need[g]*cap/t));return t/cap};
  K.full=[f(true,capCold(K)),f(false,capDry(K))];return need}
const localIng=(K,g)=>ingPrice(g)*(rule(K.city).far||1)*(g==='fish'?rule(K.city).fish||1:1);
function restock(K){K.par=plan(K);let c=0;const wet=rule(K.city).cut&&ev('rain',K.city)?rule(K.city).cut:1;for(const g in K.par){const q=(K.par[g]-(K.stock[g]||0))*(ev('stop')?.35:1)*wet;if(q>0){K.stock[g]=(K.stock[g]||0)+q;c+=q*localIng(K,g)*(hub(K)?1-NUM.costs.hubSave/100:1)}}money('ingr',-c,K);K.lastBuy=c;K.used={};K.lost=0;K.courier={}}
function spoil(K){let v=0;for(const g in K.stock){const i=ING[g],q=K.stock[g];if(q<=0)continue;const x=q*Math.min(1,1/Math.max(1,i.life-(i.cold&&wk().spoil?1:0))*(i.cold?1.25:1));K.stock[g]=q-x;v+=x*ingPrice(g)}S.fin[S.fin.length-1].waste+=v}
const rent=K=>NUM.cities[K.city].rent*AREA_RENT[K.area||0]*lvl(K).r;
const power=K=>sum(K.items,i=>(EQ[i.t].pw||0))*NUM.costs.powerUnit*10+120+sum(K.items,i=>i.use0?0:0);
const net=f=>sum(FKEYS,k=>f[k]), op=f=>net(f)-f.build;
const value=()=>S.cash-S.loan+sum(S.kitchens,K=>sum(K.items,resale))+Math.max(0,sum(S.fin.slice(-8,-1),op)/Math.max(1,S.fin.slice(-8,-1).length))*60+sum(S.brands,b=>b.eq*2500+brandDaily(b)*1500);
function endDay(){const f=S.fin[S.fin.length-1];
  S.kitchens.forEach(K=>{K.orders.slice().forEach(o=>cancel(K,o));K.out.forEach(x=>complete(K,x.o,x.at));K.out=[];K.riders=[];
    money('wage',-sum(K.staff,w=>w.wage)-(K.mgr?NUM.costs.wageManager*NUM.cities[K.city].wage:0),K);money('rent',-rent(K)*(wk().rent||1),K);money('power',-power(K),K);spoil(K);K.hist.push(K.today);if(K.hist.length>60)K.hist.shift();K.today={o:0,s:0,p:0};
    const deco=Math.min(16,sum(K.items,i=>EQ[i.t].mood||0)*1.6),cl=clean(K);
    [...K.staff].forEach(w=>{drop(K,w);if(w.temp)return;const base=wageFor(w.role,w.skill,K.city),h=sum(Object.values(K.heat),x=>x)/Object.keys(K.heat).length;
      const target=clamp(56+deco+(w.wage/base-1)*110-h*3.2-(cl<50?8:0)-(K.items.some(i=>EQ[i.t].rest)?0:9)-(w.energy<15?8:0),0,100);w.mood+=(target-w.mood)*.35;w.energy=100;w.steps=[];
      if(w.wage<base*.92)think(w,'I could earn more elsewhere');if(w.mood<24&&R()<.4){news(w.n+' quit the '+areaN(K)+' kitchen','bad');fire(K,w)}else if(w.mood<30)news(w.n+' is thinking of quitting','bad',{k:K.id,w:w.id})});
    for(const k in K.grime)K.grime[k]*=.72;candidates(K);if(K.mgr)manage(K)});
  for(const c in S.hubs)money('rent',-NUM.costs.hubDay*NUM.cities[c].wage);
  S.brands.forEach(b=>{const t=b.today,c=NUM.cuisines[b.cu],avg=t.o?t.st/t.o:b.rating;
    const adC=[0,NUM.costs.ads1,NUM.costs.ads2,NUM.costs.ads3][b.ads]+[0,NUM.costs.brand1,NUM.costs.brand2][b.camp];if(adC)money('ads',-adC);
    for(const ct in b.city){if(!S.kitchens.some(K=>K.city===ct&&b.live[K.id]))continue;const s=b.city[ct];const g=c.growth/NUM.cities[ct].compete*clamp((b.rating-3.1)/1.1,0,1.35)*[1,1.35,1.9,2.6][b.ads]*(1+b.eq/220);s.aw=clamp(s.aw+(1-s.aw)*g*(t.o?1:.1)-(b.rating<3.3?.012:0),.04,1)}
    if(t.o>4){const d=((avg-4.08)*6+(b.pack===2?1.1:b.pack?.35:0)+[0,1,2.6][b.camp]-b.disc*.05)*c.buzz*.62;b.eq=clamp(b.eq+(d>0?d*(1-b.eq/108):d),0,100)}
    b.hist.push({o:t.o,s:Math.round(t.s),r:+b.rating.toFixed(2),e:Math.round(b.eq),t:t.o?Math.round(t.t/t.o):0});if(b.hist.length>60)b.hist.shift();b.why=t.why;b.today={o:0,s:0,st:0,t:0,why:{}};if(b.eq>=60)award('loved')});
  money('int',-S.loan*NUM.costs.interestDay/100);
  if(S.rnow){const r=RESEARCH[S.rnow],p=Math.min(S.rfund,r.c-S.rprog);money('res',-p);S.rprog+=p;if(S.rprog>=r.c)unlock(S.rnow)}
  if(f.orders>=60&&!f.late)award('calm');
  f.value=Math.round(value());emit('day',f,S.day);
  S.kitchens.forEach(K=>{K.staff.filter(w=>w.temp).forEach(w=>fire(K,w))});slowDay(f);rivalDay();boardDay(f);
  S.day++;S.t=10*60+20;S.fin.push(blank());if(S.fin.length>120)S.fin.shift();
  S.ev=S.ev.filter(e=>e.until>=S.day);S.offers=S.offers.filter(o=>o.until>=S.day);
  morning();checkGoals()}
function unlock(k){S.res[k]=S.day;S.rnow=null;S.rprog=0;news('Research done: '+RESEARCH[k].n,'good');emit('research',k);const n=Object.keys(RESEARCH).find(r=>!S.res[r]&&(!RESEARCH[r].need||S.res[RESEARCH[r].need]));if(n&&S.rfund)S.rnow=n}
function morning(){
  const cs=[...new Set(S.kitchens.map(k=>k.city))];
  cs.forEach(c=>{if(R()<(wk().rain||CITIES[c].rain)){const a=pick([12,18.5,19.5])*60;const heavy=R()<({mumbai:.35,kolkata:.3,chennai:.3,bengaluru:.25}[c]||rule(c).heavy||.1);S.ev.push({k:'rain',city:c,until:S.day,a,b:a+rnd(90,200),heavy});news(heavy?'Cloudburst warning for '+CITIES[c].n+'. Roads will be waterlogged and rides very slow':'Rain expected in '+CITIES[c].n+' today. More orders, slower rides',heavy?'bad':undefined)}});
  const todays=S.mode==='week'?(S.week.cal[S.day]||[]).concat(wk().festDay===S.day?['fest']:[]):S.day>4&&R()<.42?[pick(['match','fest','onion','cut','inspect','inspect','influ','bulk','bulk','poach','deal','veg'])]:[];
  if(S.mode!=='week'&&S.day>4&&!todays.includes('bulk')){const q=S.kitchens.find(K=>rule(K.city).bulk);if(q&&R()<rule(q.city).bulk)todays.push('bulk')}
  for(const k of todays){const K=k==='bulk'&&S.kitchens.find(K=>rule(K.city).bulk&&R()<.6)||pick(S.kitchens),b=pick(S.brands.filter(b=>b.live[K.id]))||S.brands[0],c=K.city,cn=CITIES[c].n;
    if(k==='veg'&&!ev('veg',c)){S.ev.push({k,city:c,until:S.day+2});news(VEGDAYS[c]+' in '+cn+'. For three days vegetarian menus gain and meat-heavy ones lose orders')}
    if(k==='match'){S.ev.push({k,until:S.day});news('India plays tonight. Expect a dinner surge everywhere')}
    if(k==='fest'){festival(c)}
    if(k==='onion'&&!ev('onion')){S.ev.push({k,until:S.day+3});news('Onion and oil prices jump 60% for four days','bad')}
    if(k==='cut'){const a=pick([12.5,19])*60;S.ev.push({k,city:c,until:S.day,a,b:a+75});news('Power cut planned in '+cn+' at '+clock(a)+(K.items.some(i=>EQ[i.t].gen)?'. The generator will cover it':'. Fryers, ovens and steamers will stop'),'bad')}
    if(k==='inspect')S.ev.push({k,kid:K.id,until:S.day,a:rnd(13,17)*60}),news('A food safety officer visits the '+cn+' kitchen this afternoon');
    if(k==='influ'&&b)offer(k,b.n+' caught a food blogger’s eye','She has 4 lakh followers and wants a free tasting. If the food is good, thousands will hear about it. If it is not, they will hear that too.',{b:b.id,c},['Send a tasting (₹2,500)','Decline']);
    if(k==='bulk'&&b&&menuIn(b,K).length){const n=ri(10,16+Math.min(24,Math.round(brandDaily(b)/6)));const w=pick([['Office lunch','A company'],['Sangeet dinner','A wedding family'],['Housing society meet','A residents’ association'],['Para club feast','A neighbourhood club'],['Birthday party','A family']]);offer(k,w[0]+' for '+n,w[1]+' in '+cn+' wants '+n+' boxes from '+b.n+'. No commission. They need them within 100 minutes of accepting.',{b:b.id,kid:K.id,n},['Take it','Pass'])}
    if(k==='poach'&&K.staff.length){const w=K.staff.reduce((a,b)=>b.skill>a.skill?b:a);offer(k,w.n+' has another offer','A rival in '+cn+' offered 18% more. '+w.n.split(' ')[0]+' is your most skilled person there.',{kid:K.id,w:w.id},['Match it (₹'+Math.round(w.wage*1.18)+' a day)','Let them go'])}
    if(k==='deal'&&!ev('deal'))offer(k,'Wholesaler wants your business','Pay a deposit now and every ingredient costs 12% less for the next ten days.',{p:Math.round(3000+sum(S.kitchens,K=>K.lastBuy||0)*.45)},['Sign','Not now'])}
  S.kitchens.forEach(restock);trouble()}
function festival(c){if(ev('fest',c))return;S.ev.push({k:'fest',city:c,until:S.day+3});news(FEST[c]+' has started in '+CITIES[c].n+'. Orders up '+Math.round(((rule(c).fest||1.45)-1)*100)+'% for four days','good')}
/* ---------- investors ---------- */
const nextRound=()=>ROUNDS[S.round||0],roundCash=()=>{const r=nextRound();return r?Math.round(value()*r.pct/(100-r.pct)*r.x*(S.trust||1)/50000)*50000:0};
const canRaise=()=>{const r=nextRound();return r?S.board?'Meet your current investors’ target first':S.kitchens.length<2?'Investors want to see two kitchens':value()<r.at?'Company must be worth '+inr(r.at)+' first':'':'No more rounds to raise'};
function raise(){const e=canRaise();if(e)return e;const r=nextRound(),c=roundCash(),o=Math.max(80,...S.fin.slice(-4,-1).map(f=>f.orders));S.cash+=c;S.raised=(S.raised||0)+c;S.stake=Math.round((S.stake??100)*(100-r.pct))/100;S.round=(S.round||0)+1;S.board={orders:Math.round(o*1.5/10)*10,by:S.day+18};award('funded');news(r.n+' closed: '+inr(c)+' for '+r.pct+'%. Investors want '+S.board.orders+' orders in a day by day '+S.board.by,'good');return''}
function boardDay(f){if(f.orders>=200&&S.ev.some(e=>e.k==='fest'&&S.kitchens.some(K=>K.city===e.city)))award('puja');const b=S.board;if(!b)return;if(f.orders>=b.orders){S.board=null;S.trust=Math.min(1.4,(S.trust||1)+.15);award('board');news('Investor target met. The next round will be priced higher','good')}else if(S.day>=b.by){S.board=null;S.trust=Math.max(.5,(S.trust||1)-.3);news('Investor target missed. The next round will be priced lower','bad')}}
/* ---------- the three things that go wrong: people, suppliers, and days when the phone stays quiet ---------- */
const first=w=>w.n.split(' ')[0],awayN=K=>(K.away||[]).length;
function sendOff(K,w,days){drop(K,w);K.staff=K.staff.filter(x=>x!==w);(K.away=K.away||[]).push({w,back:S.day+days});emit('staff')}
function comeBack(){S.kitchens.forEach(K=>{if(!K.away)return;K.away=K.away.filter(a=>{if(a.back>S.day)return true;const f=freeSpot(K,cx(K),Y1-1);Object.assign(a.w,{x:f[0],y:f[1],energy:100,steps:[],job:null,cd:0,path:null,carry:null});K.staff.push(a.w);news(a.w.n+' is back at work in '+areaN(K));return false})});emit('staff')}
function agency(K,role){const w=person(role,K.city,ri(38,55));w.wage=Math.round(w.wage*1.9/10)*10;hire(K,w);K.staff[K.staff.length-1].temp=1;news('An agency '+ROLES[role].n.toLowerCase()+' is covering in '+areaN(K)+' today')}
const topIng=(K,f=()=>true)=>Object.keys(K.par).filter(g=>K.par[g]>8&&f(g)).sort((a,b)=>K.par[b]*ING[b].c-K.par[a]*ING[a].c)[0];
const marketCost=(K,g)=>Math.round(Math.max(0,K.par[g]-(K.stock[g]||0))*ingPrice(g)*1.9);
function trouble(){comeBack();if(S.day<4||S.offers.length||S.day<(S.calmTill||0)||R()>.34)return;
  const K=pick(S.kitchens),big=K.staff.length,A=areaN(K),k=pick(['noshow','advance','quarrel','village','short','padded','dues','stale','dry'].filter(x=>x!==S.lastTrouble));let g,w;const done=()=>{S.lastTrouble=k;S.calmTill=S.day+2};
  if(k==='noshow'&&big>2){w=pick(K.staff);const c=Math.round(wageFor(w.role,46,K.city)*1.9/10)*10;sendOff(K,w,1);offer(k,first(w)+' did not turn up',w.n+', '+ROLES[w.role].n.toLowerCase()+' in '+A+', is not answering the phone. Lunch starts soon.',{kid:K.id,role:w.role},['Call an agency (about ₹'+c+')','Run short today']);done()}
  if(k==='advance'&&big){w=pick(K.staff);const p=Math.round(w.wage*8/500)*500;offer(k,first(w)+' wants an advance',w.n+' in '+A+' asks for '+inr(p)+' today for a family matter.',{kid:K.id,w:w.id,p},['Give it ('+inr(p)+')','Say no']);done()}
  if(k==='quarrel'&&big>3){const a=pick(K.staff),b=pick(K.staff.filter(x=>x!==a));offer(k,first(a)+' and '+first(b)+' are not talking','They had a shouting match at the pass in '+A+'. Boxes are waiting while they argue about whose fault it was.',{kid:K.id,w:a.id,w2:b.id},['Send both home to cool off','Tell them to get on with it','Sit them down (₹1,200 lunch)']);done()}
  if(k==='village'&&big>3){const l=K.staff.slice().sort(()=>R()-.5).slice(0,2),p=sum(l,w=>w.wage*3);offer(k,'Two people want to go home',first(l[0])+' and '+first(l[1])+' have train tickets and want three days off from '+A+'.',{kid:K.id,w:l[0].id,w2:l[1].id,p},['Let them go','Pay double to stay ('+inr(p)+')','Refuse']);done()}
  if(k==='short'&&(g=topIng(K))){K.stock[g]=Math.floor((K.stock[g]||0)*.12);const c=marketCost(K,g);offer(k,'Short delivery: '+ING[g].n.toLowerCase(),'The van reached '+A+' with almost no '+ING[g].n.toLowerCase()+'. The supplier says it is on the way. It is not.',{kid:K.id,g},['Buy at the corner market ('+inr(c)+')','Sell what you can']);done()}
  if(k==='padded'&&!ev('padded')&&!ev('mandi')){offer(k,'The bills look wrong','Your buyer is paying well above the market rate, and the supplier is his cousin. Ingredients will cost 18% more while this goes on.',{kid:K.id},['Go to the mandi yourself (₹2,000)','Replace him today','Let it go for now']);done()}
  if(k==='dues'&&!ev('stop')){const p=Math.round((1500+sum(S.kitchens,K=>K.lastBuy||0)*.7)/100)*100;offer(k,'Suppliers want their money','They say the dues have been pending for weeks and want '+inr(p)+' today, or the vans stop.',{p},['Pay ('+inr(p)+')','Offer half','Tell them to wait']);done()}
  if(k==='stale'&&(g=topIng(K,g=>NONVEG.has(g)&&g!=='egg')||topIng(K,g=>ING[g].cold))){offer(k,'The '+ING[g].n.toLowerCase()+' smells off','It reached '+A+' in a van with no ice. Your cook does not want to use it.',{kid:K.id,g},['Throw it out','Use it today','Throw it out and buy fresh ('+inr(Math.round(K.par[g]*ingPrice(g)*1.9))+')']);done()}
  if(k==='dry'&&S.day>8&&!ev('dry')&&!ev('fest',K.city)){const c=K.city;S.ev.push({k:'dry',city:c,until:S.day+3,f:.5});const p=Math.round((1500+sum(S.kitchens.filter(k=>k.city===c),k=>k.staff.length)*260)/100)*100;offer(k,'The orders have stopped','It is the end of the month in '+CITIES[c].n+' and the screen has been quiet since morning. It could last four days.',{c,p,kid:K.id},['Flyers and phone calls ('+inr(p)+')','Send two people home unpaid','Wait it out']);done()}}
/* late food pushes you down the app, and then the orders thin out */
function slowDay(f){const q=S.ev.find(e=>e.k==='sunk'),bad=f.orders?(f.late+f.cancel*2)/f.orders:0;
  if(q&&bad<.1&&f.orders>10){S.ev=S.ev.filter(e=>e!==q);news('On time again. The apps have moved you back up','good')}
  else if(!q&&S.day>4&&f.orders>=25&&bad>.34){const c=S.kitchens.slice().sort((a,b)=>b.hist[b.hist.length-1].o-a.hist[a.hist.length-1].o)[0].city;S.ev.push({k:'sunk',city:c,until:S.day+3});news('Too many late orders. The apps have pushed you down the list in '+CITIES[c].n+'. Deliver on time for a day to climb back','bad')}
  if(S.ev.some(e=>e.k==='dry'&&e.until===S.day)&&op(f)>0)award('dry')}
function offer(k,h,m,d,o){S.offers.push({id:id(),k,h,m,d,o,until:S.day});emit('offer',S.offers[S.offers.length-1])}
function answer(oid,n){const o=S.offers.find(x=>x.id===oid);if(!o)return;S.offers=S.offers.filter(x=>x!==o);const d=o.d,b=brand(d.b),K=S.kitchens.find(k=>k.id===d.kid);
  if(o.k==='influ'&&!n&&b){money('ads',-2500);const good=b.rating>=4.1||R()<.35;const c=cityOf(b,d.c);if(good){c.aw=Math.min(1,c.aw+.12);b.eq=Math.min(100,b.eq+9*NUM.cuisines[b.cu].buzz);news('The blogger loved '+b.n,'good')}else{b.eq=Math.max(0,b.eq-6);news('The blogger was not impressed by '+b.n,'bad')}}
  if(o.k==='war'&&!n){const r=S.rivals.find(r=>r.id===d.r);if(r){const e=undercut(r);if(e)news('Could not pay for the campaign','bad')}}
  const W=K&&K.staff.find(w=>w.id===d.w),W2=K&&K.staff.find(w=>w.id===d.w2),up=(w,v)=>{if(w)w.mood=clamp(w.mood+v,0,100)};
  if(o.k==='noshow'&&K&&!n)agency(K,d.role);
  if(o.k==='advance'&&W){if(!n){money('wage',-d.p,K);up(W,28);think(W,'They helped when I needed it')}else{up(W,-22);think(W,'I asked once. I will not ask again')}}
  if(o.k==='quarrel'&&K){if(n===0)[W,W2].forEach(w=>{if(w){up(w,8);sendOff(K,w,1)}});if(n===1){up(W,-16);up(W2,-16)}if(n===2){money('other',-1200);if(R()<.7){up(W,6);up(W2,6);news('They are talking again','good')}else{up(W,-10);news('Lunch did not help. '+first(W||{n:'One of them'})+' is still angry','bad')}}}
  if(o.k==='village'&&K){if(n===0)[W,W2].forEach(w=>{if(w){up(w,16);sendOff(K,w,3)}});if(n===1)money('wage',-d.p,K);if(n===2)[W,W2].forEach(w=>{if(!w)return;up(w,-20);if(R()<.35){news(w.n+' went anyway','bad');sendOff(K,w,3)}})}
  if(o.k==='short'&&K&&!n){const c=marketCost(K,d.g);money('ingr',-c,K);K.stock[d.g]=K.par[d.g]}
  if(o.k==='padded'){if(n===0){money('other',-2000);S.ev.push({k:'mandi',until:S.day+5});news('You know the real rates now. Ingredients cost 6% less for six days','good')}if(n===1&&K){const g=topIng(K);if(g)K.stock[g]=Math.floor((K.stock[g]||0)*.4);news('New buyer on the job. '+(g?ING[g].n+' is running low in '+areaN(K)+' today':''))}if(n===2)S.ev.push({k:'padded',until:S.day+6})}
  if(o.k==='dues'){if(n===0)money('ingr',-d.p);else if(n===1){money('ingr',-Math.round(d.p/2));if(R()<.6)news('They took half and kept the vans running','good');else stopVans()}else stopVans()}
  if(o.k==='stale'&&K){if(n!==1)K.stock[d.g]=0;if(n===1)K.stale=S.day;if(n===2){money('ingr',-Math.round(K.par[d.g]*ingPrice(d.g)*1.9),K);K.stock[d.g]=K.par[d.g]}}
  if(o.k==='dry'){const e=ev('dry',d.c);if(n===0&&e){money('ads',-d.p);e.f=.8;news('The regulars picked up. Orders are coming in again','good')}if(n===1&&K)K.staff.slice().sort((a,b)=>a.skill-b.skill).slice(0,Math.min(2,K.staff.length-2)).forEach(w=>{up(w,-9);sendOff(K,w,3)})}
  if(o.k==='bulk'&&!n&&b&&K)bulkOrder(K,b,d.n,100);
  if(o.k==='poach'&&K){const w=K.staff.find(w=>w.id===d.w);if(w){if(n){news(w.n+' left for a rival','bad');fire(K,w)}else{w.wage=Math.round(w.wage*1.18);w.mood=Math.min(100,w.mood+15)}}}
  if(o.k==='deal'&&!n){money('other',-d.p);S.ev.push({k:'deal',until:S.day+9});news('Wholesale deal signed: 12% off for ten days','good')}}
function stopVans(){S.ev.push({k:'stop',until:S.day+1});news('The vans have stopped. Tomorrow’s delivery will be a third of what you need','bad')}
function inspections(){S.ev.filter(e=>e.k==='inspect'&&!e.done&&S.t>=e.a).forEach(e=>{e.done=1;const K=S.kitchens.find(k=>k.id===e.kid);if(!K)return;const c=clean(K);
  if(c>=82){news('Inspection in '+areaN(K)+': top grade','good');award('spotless');S.brands.forEach(b=>{if(b.live[K.id])b.eq=Math.min(100,b.eq+3)})}else if(c>=55)news('Inspection in '+areaN(K)+': passed, with notes on the floor');else{money('other',-12000);news('Inspection failed in '+areaN(K)+'. Fined ₹12,000. Hire a cleaner','bad');S.brands.forEach(b=>{if(b.live[K.id])b.eq=Math.max(0,b.eq-6)})}})}
const clock=t=>{t=Math.floor(t)%1440;const h=Math.floor(t/60),m=t%60;return(h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm')};

const stat={
  perDay:()=>Math.max(0,...S.fin.map(f=>f.orders)),rating:()=>Math.max(0,...S.brands.filter(b=>b.orders>=60).map(b=>b.rating)),cost:()=>Math.max(0,...S.brands.map(b=>saving(b)*100)),
  love:()=>Math.max(0,...S.brands.map(b=>b.eq)),aov:()=>Math.max(0,...S.brands.map(b=>{const h=b.hist[b.hist.length-1];return h&&h.o>=10?h.s/h.o:0})),
  profit:()=>S.fin.length>1?Math.max(0,...S.fin.slice(0,-1).map(op)):0,units:()=>S.kitchens.length,kitchens:()=>new Set(S.kitchens.map(k=>k.city)).size,value:()=>value()};
const goals=()=>MODES[S.mode].goals.map(([k,v,t])=>({k,v,t,now:stat[k](),ok:stat[k]()>=v-1e-9}));
function checkGoals(){const m=MODES[S.mode];if(S.mode==='week'){if(!S.over&&S.day>14){S.over='week';S.week.score=weekScore();emit('end','week')}else if(!S.over&&S.cash<-350000){S.over='broke';emit('end','broke')}return}if(S.over||!m.goals.length)return;if(goals().every(g=>g.ok)){S.over='won';emit('end','won');return}
  if(S.day>m.days){S.over='time';emit('end','time');return}
  if(S.cash<-150000&&!S.warned){S.warned=1;news('You are ₹1.5 lakh overdrawn. The bank is calling','bad')}
  if(S.cash<-350000){S.over='broke';emit('end','broke')}}

/* ---------- setting up ---------- */
function addKitchen(city,cu,free,area=0){
  const K={id:id(),city,area,mgr:false,level:0,items:[],staff:[],orders:[],riders:[],out:[],stock:{},par:{},used:{},courier:{},grime:{},heat:{},today:{o:0,s:0,p:0},hist:[],done:0,lost:0,open:true,cand:[],full:[0,0]};
  S.kitchens.push(K);const Y=y0(K);
  const st=[...new Set(MENU(cu).slice(0,3).map(d=>d.st))];if(!st.length)st.push('range');let x=X0;
  st.forEach(s=>{const t={handi:'handi',range:'range',tawa:'tawa',wok:'wok',fryer:'fryer',steamer:'steamer',tandoor:'tandoor',oven:'oven',cold:'cold'}[s];if(!place(K,t,x,Y,0,1))x+=EQ[t].w});
  if(cu==='biryani')place(K,'handi',x,Y,0,1);if(['rolls','burger','south'].includes(cu)&&!place(K,'tawa',x,Y,0,1))x++;
  place(K,'fridge',X0+7,Y,0,1);place(K,'rack',X0+6,Y,0,1);place(K,'prep',X0+1,Y+2,0,1);place(K,'pack',X0+4,Y+3,0,1);place(K,'plant',X0,Y1,0,1);place(K,'bench',X0+6,Y1,0,1);
  ['cook','helper','packer'].forEach(r=>{const p=person(r,city,52);hire(K,p)});if(cu!=='x')hire(K,person('cook',city,44));candidates(K);relayout(K);return K}
function addBrand(o){const m={};MENU(o.cu).forEach((d,i)=>m[d.id]={on:i<4,p:d.price,pop:rnd(.75,1.3)});
  const b={id:id(),n:o.n,cu:o.cu,col:o.col,menu:m,pack:0,plat:{a:1,b:1,own:0},ads:0,camp:0,disc:0,rating:3.9,orders:0,eq:4,city:{},live:{},reviews:[],sold:{},hist:[],today:{o:0,s:0,st:0,t:0,why:{}},why:{},born:S.day,paused:false};S.brands.push(b);return b}
const brandFee=()=>S.brands.length?25000+S.brands.length*15000:0;
function launch(o){const f=brandFee();if(S.cash<f)return'Not enough cash';if(f)money('ads',-f);const b=addBrand(o);S.kitchens.forEach(K=>{b.live[K.id]=true});S.kitchens.forEach(K=>{cityOf(b,K.city);const p=plan(K);K.par=p;for(const g in p)if(!(K.stock[g]>0)){K.stock[g]=p[g];money('ingr',-p[g]*ingPrice(g))}});
  S.kitchens.forEach(K=>{if(S.brands.filter(b=>b.live[K.id]).length>=3)award('multi')});news(b.n+' is live on the apps','good');return b}
function start(mode,o){let m=MODES[mode],W=null;if(mode==='week'){const p=weekPlan(o.w);W={w:p.w,m:Object.assign({},...p.tw.map(t=>t[2])),tw:p.tw.map(t=>[t[0],t[1]]),cal:p.cal,beat:o.beat||0};o={...o,city:p.city,cu:p.cu};m={...m,cash:W.m.cash||m.cash}}areaCalc();gridCache={};
  S={v:1,mode,ids:0,no:1000,day:1,t:10*60+40,cash:m.cash,loan:m.loan,company:o.company||o.n,kitchens:[],brands:[],fin:[blank()],res:{},rnow:null,rprog:0,rfund:0,awards:{},news:[],ev:[],offers:[],grade:{},hubs:{},reserve:100000,rivals:[],guide:0,buffer:1.1,cur:0,total:0,over:null,autoTech:true,cv:2};if(W)S.week=W;
  Object.keys(ING).forEach(g=>S.grade[g]=1);if(mode==='free')Object.keys(RESEARCH).forEach(r=>S.res[r]=1);
  const b=addBrand(o),K=addKitchen(o.city,o.cu,true);b.live[K.id]=true;cityOf(b,o.city);if(W)cityOf(b,o.city).aw=.45;seedRivals();if(wk().rivals)S.rivals.forEach(r=>r.s=Math.min(1,r.s*wk().rivals));restock(K);news(o.n+' opens in '+CITIES[o.city].area+', '+CITIES[o.city].n,'good');return S}
function load(j){areaCalc();gridCache={};S=j;S.hubs=S.hubs||{};S.reserve=S.reserve??100000;S.guide=S.guide??0;S.kitchens.forEach(K=>{K.area=K.area||0;K.mgr=!!K.mgr});S.kitchens.forEach(K=>{relayout(K)});if(!S.rivals)seedRivals();else if(!S.cv)for(const c of['jaipur','ahmedabad','kochi','chandigarh','indore','guwahati','bhubaneswar','varanasi'])if(!S.rivals.some(r=>r.city===c)){const top=Object.entries(CITIES[c].taste).sort((a,b)=>b[1]-a[1])[0][0];addRival(c,S.brands[0].cu);addRival(c,top)}S.cv=2;return S}
/* weekly challenge score: 14 days of profit, scaled by how much people like you */
const weekScore=()=>{const p=sum(S.fin.slice(0,-1).slice(-14),op);return Math.round(p*(p>0?S.brands[0].rating/4:1))};

function step(dt){S.t+=dt;for(const K of S.kitchens)stepKitchen(K,dt);inspections();
  if(S.t>=NUM.service.closeHour*60&&(S.t>25.5*60||S.kitchens.every(K=>!K.orders.length&&!K.out.length&&!K.riders.length)))endDay();}
const loanMax=()=>1000000+S.kitchens.length*500000;
function loan(v){v=Math.min(v,S.cash>0||v>0?v:0);const max=loanMax();if(v>0)v=Math.min(v,max-S.loan);else v=-Math.min(-v,S.loan,Math.max(0,S.cash));S.loan+=v;S.cash+=v;if(S.loan<=0&&v<0)award('debt')}
function callTech(i){if(i.tech)return'Already on the way';const c=callCost(i);if(S.cash<c)return'Not enough cash';money('repair',-c);i.tech=now()+45;return''}
/* ---------- running a chain ---------- */
const freeAreas=c=>AREAS[c].map((n,i)=>i).filter(i=>!S.kitchens.some(K=>K.city===c&&(K.area||0)===i));
const unitCost=(city,src)=>{const here=S.kitchens.some(K=>K.city===city);let c=NUM.cities[city].open*(here?NUM.costs.secondUnit/100:1);if(src){for(let i=1;i<=src.level;i++)c+=LEVELS[i].p;c+=Math.max(0,sum(src.items,i=>EQ[i.t].p)-130000)*.9}return Math.round(c/1000)*1000};
function openUnit(city,area,src,copy){const c=unitCost(city,copy?src:null);if(S.cash<c)return'Not enough cash';if(S.kitchens.some(K=>K.city===city&&(K.area||0)===area))return'You already have a kitchen there';
  const bs=S.brands.filter(b=>!src||b.live[src.id]),main=bs[0]||S.brands[0],first=!S.kitchens.some(K=>K.city===city);money('build',-c);const K=addKitchen(city,main.cu,true,area);
  if(copy&&src){K.level=src.level;K.items=src.items.map(i=>({id:id(),t:i.t,x:i.x,y:i.y,r:i.r,wear:0,broken:0,jobs:[],use:0,fix:0}));K.staff=[];relayout(K);src.staff.forEach(w=>hire(K,person(w.role,city,Math.round(clamp(w.skill-8,35,80)))));candidates(K)}
  (bs.length?bs:[main]).forEach(b=>{b.live[K.id]=true;const s=cityOf(b,city);if(first)s.aw=clamp(.08+b.eq/100*.3,.1,.4)});K.mgr=S.kitchens.length>2;restock(K);
  if(new Set(S.kitchens.map(k=>k.city)).size>1)award('city2');if(S.kitchens.length>=5)award('five');news('Kitchen open in '+areaN(K)+', '+CITIES[city].n,'good');return K}
function closeUnit(K){if(S.kitchens.length<2)return'You need at least one kitchen';K.items.slice().forEach(i=>money('build',resale(i)*.8));K.orders.slice().forEach(o=>cancel(K,o));K.out.forEach(x=>complete(K,x.o,x.at));const i=S.kitchens.indexOf(K);S.kitchens.splice(i,1);S.brands.forEach(b=>delete b.live[K.id]);S.cur=Math.min(S.cur>i?S.cur-1:S.cur,S.kitchens.length-1);if(!S.kitchens.some(k=>k.city===K.city)&&S.hubs[K.city])delete S.hubs[K.city];news(areaN(K)+' kitchen closed','bad');return''}
const hubCost=c=>Math.round(NUM.costs.hubOpen*NUM.cities[c].wage/1000)*1000;
function openHub(c){if(S.kitchens.filter(K=>K.city===c).length<2)return'Open a second kitchen in '+CITIES[c].n+' first';if(S.cash<hubCost(c))return'Not enough cash';money('build',-hubCost(c));S.hubs[c]=S.day;award('hub');news('Central kitchen open in '+CITIES[c].n,'good');return''}
/* A manager looks at the last few days and staffs and equips the kitchen for a little more than that. */
function manage(K){const h=K.hist.slice(-3);if(!h.length)return;const n=Math.max(sum(h,x=>x.o)/h.length,h[h.length-1].o)*1.12,log=[],cnt=r=>K.staff.filter(w=>w.role===r).length;
  const want={cook:Math.max(2,Math.ceil(n/26)),helper:Math.max(1,Math.ceil(n/(hub(K)?70:42))),packer:Math.max(1,Math.ceil(n/34)),cleaner:n>150?2:1,mechanic:n>55?1:0};
  for(const r in want){let q=0;while(cnt(r)<want[r]&&q<3&&S.cash>S.reserve*.4){const c=K.cand.filter(p=>p.role===r).sort((a,b)=>b.skill-a.skill)[0]||person(r,K.city);hire(K,c);q++}if(q)log.push('hired '+q+' '+ROLES[r].n.toLowerCase()+(q>1?'s':''));if(cnt(r)>want[r]+1){const w=K.staff.filter(w=>w.role===r).sort((a,b)=>a.skill-b.skill)[0];fire(K,w);log.push('let a '+ROLES[r].n.toLowerCase()+' go')}}
  K.staff.forEach(w=>{const b=wageFor(w.role,w.skill,K.city);if(w.mood<42&&w.wage<b*1.25)w.wage=Math.round(w.wage*1.07/10)*10});
  const num=t=>K.items.filter(i=>i.t===t).length,list=[],need={};S.brands.forEach(b=>{if(!b.live[K.id])return;const m=MENU(b.cu).filter(d=>b.menu[d.id].on),o=n*(S.brands.filter(x=>x.live[K.id]).length>1?.65:1);m.forEach(d=>need[d.st]=(need[d.st]||0)+o*1.83/m.length*(d.cook+d.act+4))});
  const T={handi:'handi',range:'range',tawa:'tawa',wok:'wok',fryer:'fryer',steamer:'steamer',tandoor:'tandoor',oven:'oven',cold:'cold'};
  for(const st in need){const cap=sum(stationsFor(K,st),i=>EQ[i.t].slots*(EQ[i.t].slots>5?.55:.75))*200;if(need[st]>cap)list.push(st==='handi'&&has('bulk')&&n>140?'megahandi':T[st])}
  if(num('pack')<Math.ceil(want.packer/2))list.unshift('pack');if(sum(K.items,i=>EQ[i.t].prep||0)<want.helper+1)list.push('prep');if(!num('bench')||num('bench')<K.staff.length/11)list.push('bench');if(K.full[0]>1)list.push(n>150?'coldroom':'fridge');if(K.full[1]>1)list.push('rack');if(n>45&&!num('sink'))list.push('sink');if(n>50&&num('hood')<n/110)list.push('hood');if(n>70&&has('kds')&&!num('kds'))list.push('kds');
  let full=false;for(const t of list){if(S.cash-EQ[t].p<S.reserve)continue;const e=autoplace(K,t);if(e)full=true;else log.push('bought a '+EQ[t].n.toLowerCase())}
  const nx=LEVELS[K.level+1];if(nx&&(full||n>62*(K.level+1))&&S.cash-nx.p>S.reserve*1.5&&n>34*(K.level+1)&&!expand(K))log.push('expanded the unit');
  K.mlog=log.length?log.join(', '):'nothing needed changing';K.mday=S.day}
const callCost=i=>Math.round(NUM.costs.tech+EQ[i.t].p*.05);
return{rule,weekScore,nextRound,roundCash,canRaise,raise,festival,rivalsIn,atWar,buyout,undercutCost,buyRival,undercut,rivalOrders,pull,areaN,hub,freeAreas,unitCost,openUnit,closeUnit,openHub,hubCost,loanMax,manage,hooks,start,load,step,PLAT,FKEYS,X0,Y1,y0,cx,lvl,fp,inr,clock,DAYN,has,ev,raining,flooded,powerCut,potential,share,menuIn,cityPrice,worth,saving,bulk,ingPrice,dishCost,packCost,commission,stationsFor,itemAt,inside,isPass,canPlace,place,autoplace,sell,resale,move,expand,hire,fire,train,wageFor,candidates,brand,capCold,capDry,clean,rent,power,net,op,value,brandDaily,addBrand,launch,brandFee,answer,goals,loan,callTech,callCost,now,plan,cityOf,key,unlock,areaCalc,news,weekday,dayMult,loadF};
})();
