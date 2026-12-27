/* Hoardings for the other games by the same maker. Pictures are fetched after the street or the map is up. */
import * as T from './vendor/three-kit.js';
const NAMES=['gully','nometer','pickle','highway','pg','kohima'],tex={};let n=Math.floor(Math.random()*NAMES.length);
function load(k){return tex[k]||(tex[k]=new Promise(ok=>new T.TextureLoader().load(`ads/${k}.jpg`,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;ok(t)},undefined,()=>{})))}
/* the painted face alone, w by h, facing +z */
export function face(w,h,lit){const m=lit?new T.MeshBasicMaterial({color:'#39444a'}):new T.MeshStandardMaterial({color:'#39444a',roughness:.75}),o=new T.Mesh(new T.PlaneGeometry(w,h),m);
  load(NAMES[n++%NAMES.length]).then(t=>{m.map=t;m.color.set('#fff');if(!lit){m.emissive.set('#fff');m.emissiveMap=t;m.emissiveIntensity=0;o.userData.sign=1}m.needsUpdate=true});return o}
/* a face on two posts, y is the height of its lower edge */
export function hoarding(w,h,y,lit){const g=new T.Group(),steel=new T.MeshStandardMaterial({color:'#4a5257',metalness:.6,roughness:.5}),s=w/6.4,box=(a,b,c,X,Y,Z)=>{const o=new T.Mesh(new T.BoxGeometry(a,b,c),steel);o.position.set(X,Y,Z);o.castShadow=true;g.add(o)};
  for(const x of[-.33,.33])box(.16*s,y+h*.95,.16*s,x*w,(y+h*.95)/2,-.2*s);box(w+.16*s,h+.16*s,.1*s,0,y+h/2,-.07*s);box(w+.3*s,.06*s,.5*s,0,y-.12*s,.2*s);const f=face(w,h,lit);f.position.y=y+h/2;g.add(f);return g}
