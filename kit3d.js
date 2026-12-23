// 3D-verktøykasse for Roadster Diagnose: materialer, deler, lys, kamera, etiketter. Krever three.js r128.
// Koordinater: P(x,y,z) bruker samme 400x320-rutenett som de enkle tegningene, med z ut mot deg.
window.K3=window.THREE&&(()=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),P=(x,y,z=0)=>V((x-200)/50,(160-y)/50,z);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sg=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)};
// ---- teksturer
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep,rep);t.anisotropy=4;return t};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const grain=tex(128,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=110+rnd()*110;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0)},2.6);
const brushed=tex(256,256,(g,w,h)=>{g.fillStyle='#999';g.fillRect(0,0,w,h);g.translate(w/2,h/2);for(let i=0;i<520;i++){const v=100+rnd()*130|0;g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=.7;const a=rnd()*7;g.beginPath();g.arc(0,0,i*.35,a,a+1+rnd()*4);g.stroke()}});
// ---- materialer
const C=h=>new T.Color(h).convertSRGBToLinear();
// Alle materialer får to felles brytere: uHot (delen du jobber med lyser oransje i kantene) og uFade (delen løses opp når den er tatt bort)
const HOTC=new T.Color('#ff5a12');
const MERK={hode:'uniform float uHot,uFade;uniform vec3 uHotC;\n',
 start:`if(uFade<.999&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>uFade)discard;\n`,
 slutt:`{float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),1.7);float l=dot(gl_FragColor.rgb,vec3(.3,.6,.1));gl_FragColor.rgb=mix(gl_FragColor.rgb,uHotC*(.8+.5*l),uHot*(.52+.48*fr));}\n`};
const patch=(m,ekstra)=>{const u=m.userData.u={uHot:{value:0},uFade:{value:1},uHotC:{value:HOTC}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);if(ekstra)ekstra(s);
  s.fragmentShader=MERK.hode+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+MERK.start).replace('#include <encodings_fragment>','#include <encodings_fragment>\n'+MERK.slutt)};
 m.customProgramCacheKey=()=>'merk'+(ekstra?ekstra.navn||'x':'');m.userData.ekstra=ekstra;return m};
const std=(h,m=0,r=.5,e={})=>patch(new T.MeshStandardMaterial({color:C(h),metalness:m,roughness:r,...e}));
const M={
 alu:std('#a9abad',.88,.36,{bumpMap:grain,bumpScale:.0022}),cast:std('#7f8183',.78,.5,{bumpMap:grain,bumpScale:.006}),
 steel:std('#d5d6d6',1,.2),sat:std('#b3b4b5',.95,.36),zink:std('#d6b970',.9,.32),dark:std('#4a4c4f',.7,.44),iron:std('#75645a',.5,.7,{bumpMap:grain,bumpScale:.008}),
 disc:std('#c2c3c4',.8,.33,{bumpMap:brushed,bumpScale:.002}),
 plast:std('#1b1c1e',.0,.46),plast2:std('#383a3d',.0,.55),rub:std('#141415',0,.86),grey:std('#6d6f72',.1,.6),
 white:std('#ebe9e2',0,.25),paint:std('#c3c6c9',.3,.34),red:std('#b51f14',.05,.38),blue:std('#1c66bd',.05,.42),yel:std('#e3a00c',.05,.42),grn:std('#4f9a22',.1,.42),
 hot:std('#f2470f',.05,.42),ny:std('#2f9e5b',.08,.42),brass:std('#c4902f',.9,.3),cu:std('#bb6636',.95,.32),lining:std('#5a4936',.05,.9,{bumpMap:grain,bumpScale:.008}),paper:std('#e3d2a8',0,.85),
 snitt:std('#6f8aa0',.0,.6),
 oil:std('#8a4204',.0,.12,{transparent:true,opacity:.92}),oilny:std('#d9920f',0,.1,{transparent:true,opacity:.88}),atf:std('#a8160c',0,.12,{transparent:true,opacity:.88}),
 water:std('#2f97e6',0,.06,{transparent:true,opacity:.78}),glass:std('#e6eef2',.0,.06,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}),
 cut:std('#aeb6bb',.2,.3,{transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide}),smoke:std('#15181b',.2,.08,{transparent:true,opacity:.86})};
for(const k of['oil','oilny','atf','water'])M[k].envMapIntensity=.45;for(const k of['glass','cut'])M[k].envMapIntensity=.3;
// ---- geometri
const crease=(geo,deg=40)=>{geo=geo.index?geo.toNonIndexed():geo;const p=geo.attributes.position,n=p.count,fn=[],map=new Map(),a=V(),b=V(),c=V(),k=Math.cos(deg*Math.PI/180);
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);b.sub(a);c.sub(a);const f=b.clone().cross(c),A=f.length();f.normalize();f.w=A;fn.push(f)}
 const key=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);
 for(let i=0;i<n;i++){const q=key(i);map.has(q)?map.get(q).push(i/3|0):map.set(q,[i/3|0])}
 const N=new Float32Array(n*3);for(let i=0;i<n;i++){const f=fn[i/3|0];a.set(0,0,0);for(const j of map.get(key(i)))if(fn[j].dot(f)>k)a.addScaledVector(fn[j],fn[j].w);a.normalize();N.set([a.x,a.y,a.z],i*3)}
 geo.setAttribute('normal',new T.BufferAttribute(N,3));return geo};
const mesh=(geo,mat,x=0,y=0,z=0)=>{const m=new T.Mesh(geo,typeof mat=='string'?M[mat]:mat);if(x.isVector3)m.position.copy(x);else m.position.set(x,y,z);if(m.material.isMeshStandardMaterial&&!m.material.userData.u)patch(m.material);m.castShadow=!m.material.transparent;m.receiveShadow=true;return m};
const grp=(...c)=>{const g=new T.Group();c.flat().forEach(o=>o&&g.add(o));return g};
const at=(o,x,y,z)=>{x.isVector3?o.position.copy(x):o.position.set(x,y,z);return o};
const rot=(o,x=0,y=0,z=0)=>{o.rotation.set(x,y,z);return o};
const shape=(pts,rad=0)=>{const s=new T.Shape(),n=pts.length;pts=pts.map(p=>new T.Vector2(p[0],p[1]));for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n],R=typeof rad=='number'?rad:rad[i],u=a.clone().sub(b),v=c.clone().sub(b),q=Math.min(R,u.length()/2,v.length()/2),p1=b.clone().addScaledVector(u.normalize(),q),p2=b.clone().addScaledVector(v.normalize(),q);i?s.lineTo(p1.x,p1.y):s.moveTo(p1.x,p1.y);q&&s.quadraticCurveTo(b.x,b.y,p2.x,p2.y)}s.closePath();return s};
const U=(x,y)=>[(x-200)/50,(160-y)/50];const sh2=(pts,rad=0)=>shape(pts.map(([x,y])=>U(x,y)),rad/50);
const hole=(s,x,y,r)=>{const h=new T.Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h);return s};
const ext=(s,z0,z1,mat,bev=.04,seg=10)=>{const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,z1-z0-2*bev),bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:3,curveSegments:seg});g.translate(0,0,z0+bev);return mesh(crease(g),mat)};
const box=(w,h,d,mat,R=.06,b)=>{b=b==null?Math.min(R,d*.3,.06):b;return ext(shape([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],R),-d/2,d/2,mat,b,6)};
const lat=(pts,mat,seg=56,a0=0,a1=Math.PI*2)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(p[0],1e-4),p[1])),seg,a0,a1);const u=g.attributes.uv,R=Math.max(...pts.map(p=>p[0])),H=Math.max(...pts.map(p=>p[1]))-Math.min(...pts.map(p=>p[1]));if((typeof mat=='string'?M[mat]:mat)!=M.disc)for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*R*(a1-a0),u.getY(i)*(H+R));return mesh(crease(g,32),mat)};
const ax=(o,a)=>{if(a=='x')o.rotation.z=-Math.PI/2;if(a=='z')o.rotation.x=Math.PI/2;return grp(o)};
const cyl=(R,h,mat,a='y',ch=.03,seg=48)=>{ch=Math.min(ch,R*.4,h*.3);return ax(lat([[0,-h/2],[R-ch,-h/2],[R,-h/2+ch],[R,h/2-ch],[R-ch,h/2],[0,h/2]],mat,seg),a)};
const pipe=(R,r,h,mat,a='y',ch=.02,seg=56)=>ax(lat([[r,-h/2],[R-ch,-h/2],[R,-h/2+ch],[R,h/2-ch],[R-ch,h/2],[r,h/2],[r,-h/2]],mat,seg),a);
const tub=(pts,R,mat,seg=60,cap=1)=>{pts=pts.map(p=>p.isVector3?p:V(...p));const cu=new T.CatmullRomCurve3(pts,false,'centripetal'),m=mesh(new T.TubeGeometry(cu,seg,R,12),mat);const g=grp(m);if(cap)for(const q of[pts[0],pts[pts.length-1]])g.add(mesh(new T.SphereGeometry(R*.995,12,8),mat,q));g.userData.cu=cu;return g};
class Hel extends T.Curve{constructor(R,h,n,fl=0){super();Object.assign(this,{R,h,n,fl})}getPoint(t){const a=t*this.n*Math.PI*2,k=this.fl;let y=t;if(k){const e=1/this.n*.8;y=t<e?t*.25:t>1-e?1-(1-t)*.25:e*.25+(t-e)/(1-2*e)*(1-e*.5)}return V(Math.cos(a)*this.R,y*this.h,Math.sin(a)*this.R)}}
const helix=(R,h,n,w,mat,fl=1)=>mesh(new T.TubeGeometry(new Hel(R,h,n,fl),Math.round(n*22),w,9),mat);
// strekkfjær mellom to punkter
const tension=(a,b,R,w,mat='steel')=>{const L=a.distanceTo(b),g=grp(at(helix(R,L*.66,Math.max(5,L*.66/w/2.6),w,mat,0),0,L*.17,0),mesh(new T.CylinderGeometry(w,w,L*.19,8),mat,0,L*.09,0),mesh(new T.CylinderGeometry(w,w,L*.19,8),mat,0,L*.91,0));g.position.copy(a);g.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return grp(g)};
const sector=(Ro,Ri,a0,a1,z0,z1,mat,bev=.02)=>{const s=new T.Shape();s.absarc(0,0,Ro,a0,a1,false);s.absarc(0,0,Ri,a1,a0,true);s.closePath();return ext(s,z0,z1,mat,bev,40)};
const gear=(R,n,w,mat,h=.12,bore=.12)=>{const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,d=Math.PI*2/n;for(const[k,q]of[[0,R-h],[.18,R-h],[.32,R],[.62,R],[.78,R-h]])pts.push([Math.cos(a+k*d)*q,Math.sin(a+k*d)*q])}return ext(hole(shape(pts),0,0,bore),-w/2,w/2,mat,.015,16)};
const kontakt=(w=.6,h=.42,d=.5,mat='plast',n=2)=>{const g=grp(box(w,h,d,mat,.05));for(let i=0;i<3;i++)g.add(at(box(w*.7,.03,.03,'plast2',.01),0,-h*.25+i*h*.25,d/2+.005));return g};
// ---- skruer. Aksen peker ut av hodet (+y)
const hex=(R)=>shape([0,1,2,3,4,5].map(i=>[Math.cos(i*Math.PI/3)*R,Math.sin(i*Math.PI/3)*R]),.02);
const torx=R=>shape([...Array(12)].map((_,i)=>{const a=i*Math.PI/6,q=i%2?R*.8:R;return[Math.cos(a)*q,Math.sin(a)*q]}),R*.16);
const skrue=(k,R,L,mat='zink')=>{const g=new T.Group(),h=R*.9;
 if(k=='mutter'){g.add(rot(ext(hole(hex(R),0,0,R*.5),0,h,mat,.02),-Math.PI/2));g.add(at(pipe(R*1.12,R*.5,.05,mat),0,.02,0))}
 else if(k=='senk'){g.add(at(lat([[0,-R*.35],[R*.5,-R*.35],[R,0],[R*.95,.03],[R*.45,.03],[R*.45,-R*.2],[0,-R*.2]],mat,32),0,0,0));g.add(at(ext(torx(R*.44),-.01,.012,'plast',0),0,.0,0));g.children[1].rotation.x=-Math.PI/2}
 else{g.add(rot(ext(k=='torx'?torx(R):hex(R),.04,h+.04,mat,.02),-Math.PI/2));g.add(at(cyl(R*1.28,.07,mat,'y',.02,32),0,.035,0));if(k=='torx')g.add(at(cyl(R*.45,.02,'dark','y',.005,20),0,h+.04,0))}
 if(L){const r=R*.5,pts=[[0,0],[r,0]],n=Math.min(26,Math.round(L/(R*.2)));for(let i=1;i<=n;i++){pts.push([r*(i%2?.8:1),-L*i/n])}pts.push([0,-L]);g.add(lat(pts,mat,18))}
 return g};
const pilrund=()=>{const R=1,g=new T.Group(),m=new T.MeshBasicMaterial({color:C('#ff4a14'),side:T.DoubleSide,transparent:true,depthTest:false});const a=mesh(new T.TorusGeometry(R,.085,10,40,4.3),m);a.rotation.x=Math.PI/2;a.rotation.z=0;a.scale.y=-1;const e=4.3,k=mesh(new T.ConeGeometry(.24,.5,16),m,Math.cos(e)*R,0,-Math.sin(e)*R);k.quaternion.setFromUnitVectors(V(0,1,0),V(-Math.sin(e),0,-Math.cos(e)));k.position.addScaledVector(V(-Math.sin(e),0,-Math.cos(e)),.16);g.add(a,k);g.traverse(o=>{o.castShadow=o.receiveShadow=false;o.renderOrder=9});return g};
const pil=(a,b)=>{const m=new T.MeshBasicMaterial({color:C('#ff4a14'),transparent:true,depthTest:false}),L=a.distanceTo(b),g=grp(mesh(new T.CylinderGeometry(.06,.06,L-.3,12),m,0,(L-.3)/2,0),mesh(new T.ConeGeometry(.17,.36,16),m,0,L-.18,0));g.position.copy(a);g.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());g.traverse(o=>{o.castShadow=o.receiveShadow=false;o.renderOrder=9});return g};
// sett inn skrue: pos, retning ut, vandring
const bolt=(par,k,R,L,pos,dir=V(0,0,1),tr=1,mat='zink')=>{const s=skrue(k,R,L,mat),b=grp(s);b.position.copy(pos);b.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());Object.assign(b.userData,{s,base:pos.clone(),dir:dir.clone().normalize(),tr,R,u:0,sn:1});par.add(b);return b};
const setB=(b,u=0,tq=0,ro=0)=>{const d=b.userData,q=tq?tq:u,du=q-(d.q??q);if(Math.abs(du)>1e-4&&Math.abs(du)<.4)d.sn=tq?-1:Math.sign(du);d.q=q;
 b.position.copy(d.base).addScaledVector(d.dir,d.tr*u);d.s.rotation.y=(tq?-tq*2:u*7)*Math.PI;const on=!ro&&q>.02&&q<.98;fade(b,1-sg(u,.82,1));glow(b,on?.55:0);
 if(on&&!d.pil){d.pil=pilrund();const k=Math.max(d.R*2.3,.3);d.pil.scale.setScalar(k);d.pil.position.y=d.R*1.1;b.add(d.pil)}
 if(d.pil){d.pil.visible=on;d.pil.scale.x=Math.abs(d.pil.scale.x)*(d.sn>0?1:-1)}};
// ---- markering og toning
const own=o=>{if(!o.userData.own){o.userData.own=[];o.userData.flat=[];o.traverse(m=>{if(!m.isMesh||!m.material.userData)return;if(m.material.isMeshBasicMaterial&&m.material.depthTest)o.userData.flat.push(m);if(m.material.userData.u&&!m.userData.eid){const e=m.material.userData.ekstra;m.material=m.material.clone();m.material.userData={};patch(m.material,e);m.userData.eid=1}if(m.userData.eid)o.userData.own.push(m)})}return o.userData.own};
const HOT=C('#ff4a14');
const glow=(o,a)=>{if(!a&&!o.userData.gl)return;o.userData.gl=a;const v=a?Math.min(1,.45+a*1.1):0;for(const m of own(o))m.material.userData.u.uHot.value=v};
const fade=(o,a)=>{o.visible=a>.02;if(a>.995&&!o.userData.fd)return;o.userData.fd=a<=.995;for(const m of own(o)){m.material.userData.u.uFade.value=a;m.castShadow=a>.5&&!m.material.transparent}for(const m of o.userData.flat)m.material.visible=a>.5};
const act=(o,u,k=.32)=>glow(o,u>.02&&u<.98?k:0);
// flytt del: u 0..1 langs v, tone ut på slutten
const ut=(o,u,v,f=.75)=>{const d=o.userData;d.hj=d.hj||o.position.clone();o.position.copy(d.hj).addScaledVector(v,u);act(o,u);fade(o,f<1?1-sg(u,f,1):1)};
const dråper=(par,n,mat='oil',R=.07)=>{const a=[...Array(n)].map(()=>{const m=mesh(new T.SphereGeometry(R,12,10),mat);m.scale.y=1.35;par.add(m);return m});return a};
const prikk=(txt,o,v=V(0,0,0))=>({txt,o,v});

// støpt motordel: avrundet blokk med ribber, flens og skruer. o: {ribX,ribY,flens,skruer}
const stope=(w,h,d,mat='cast',o={})=>{const g=new T.Group();g.add(box(w,h,d,mat,Math.min(.16,h*.2),.06));const n=o.ribber??Math.round(w/.62);
 for(let i=0;i<n;i++){const x=-w/2+(i+.5)*w/n;for(const s of[1,-1])if(o.bak!==false||s>0)g.add(at(box(.07,h*.8,.1,mat,.03,.02),x,-h*.02,s*(d/2+.02)))}
 if(o.plugger)for(let i=0;i<o.plugger;i++){const x=-w/2+(i+.5)*w/o.plugger;g.add(at(cyl(.15,.05,'sat','z',.015,28),x,-h*.12,d/2+.02),at(pipe(.2,.15,.05,mat,'z',.01,28),x,-h*.12,d/2+.015))}
 if(o.flens)for(const y of o.flens){g.add(at(box(w+.16,.13,d+.16,mat,.05,.03),0,y,0));const k=o.skruer??Math.round(w/.7);for(let i=0;i<k;i++)for(const s of[1,-1]){const x=-w/2+(i+.5)*w/k;g.add(at(cyl(.085,.2,mat,'y',.02,16),x,y,s*(d/2+.07)),at(skrue('torx',.055,0,'dark'),x,y+(y>0?.09:.09),s*(d/2+.07)))}}
 return g};
// ---- scene
let R,scene,cam,env,key,rim,floor,el,lab,svg,mkl,cur=null,cache={},view={az:.5,el:.3,d:9,t:V(0,0,0)},goal={},usr={az:0,el:0,z:1},W=0,Hh=0,defs={},knapper=[],ks={};
const init=(host)=>{
 R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:!!window.K3BILDE});R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setPixelRatio(Math.min(devicePixelRatio||1,2));
 scene=new T.Scene();cam=new T.PerspectiveCamera(30,1.25,.1,80);
 // fotostudio: stor myk lyskasse over, smale lyslister på sidene, mørkt gulv. Gir metallet kontrast.
 const es=new T.Scene();es.add(new T.Mesh(new T.BoxGeometry(20,14,20),new T.MeshBasicMaterial({color:C('#343537'),side:T.BackSide})));
 const pan=(w,h,x,y,z,i,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
 pan(9,4,0,6.7,1.5,4.2,'#fffaf2');pan(1.6,9,-9,1.5,3,6.5);pan(1.2,9,9,1,3,5,'#f2f6ff');pan(7,3,4,3,9,1.5,'#fff6ea');pan(4,5,-6,0,8.5,.9);pan(12,3,0,-6.5,3,.35,'#8a8580');pan(5,3.5,-3,2.5,-9,2.2,'#eaf0ff');pan(1.2,6,6.5,1,-7,3.5);
 const pm=new T.PMREMGenerator(R);env=pm.fromScene(es,.025).texture;scene.environment=env;
 key=new T.DirectionalLight(0xfffaf3,1.85);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:24});key.shadow.bias=-.0005;key.shadow.normalBias=.03;key.shadow.radius=2.2;scene.add(key,key.target);
 const fill=new T.DirectionalLight(0xe8eeff,.3);fill.position.set(6,2,3);scene.add(fill);rim=new T.DirectionalLight(0xffffff,.55);rim.position.set(3,4,-6);scene.add(rim);
 floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.2}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 el=R.domElement;el.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab';el.setAttribute('role','img');el.setAttribute('aria-label','3D-modell. Dra for å snu.');
 lab=document.createElement('div');lab.className='lab3';svg=document.createElementNS('http://www.w3.org/2000/svg','svg');lab.appendChild(svg);mkl=document.createElement('div');mkl.className='mk3';
 const pt=new Map();let last=0;
 el.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);try{el.setPointerCapture(e.pointerId)}catch{}if(e.timeStamp-last<300&&pt.size==1)api.reset();last=e.timeStamp;api.rort=true});
 el.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];if(pt.size==2){const o=[...pt].find(p=>p[0]!=e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);usr.z=cl(usr.z*d0/Math.max(20,d1),.35,1.8)}else{usr.az-=dx*.009;usr.el=cl(usr.el+dy*.006,-1.6,1.6)}pt.set(e.pointerId,[e.clientX,e.clientY]);api.dirty=true});
 for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,e=>pt.delete(e.pointerId));
 el.addEventListener('wheel',e=>{if(!e.ctrlKey&&!api.stor)return;e.preventDefault();usr.z=cl(usr.z*Math.exp(e.deltaY*.0015),.35,1.8);api.dirty=true},{passive:false});
 el.addEventListener('webglcontextlost',e=>{e.preventDefault();api.ok=false});el.addEventListener('webglcontextrestored',()=>{api.ok=true;api.dirty=true});
 if(host)api.host(host);new ResizeObserver(()=>{W=0;api.dirty=true}).observe(el);api.ok=true};
const size=()=>{const p=el.parentNode;if(!p)return;const b=p.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height);if(w!=W||h!=Hh){W=w;Hh=h;if(w&&h){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();svg.setAttribute('viewBox',`0 0 ${w} ${h}`)}}};
const v3=V(),bx=new T.Box3(),inv=new T.Matrix4();
// festepunkt på selve delen: nærmeste punkt på delens boks til der etiketten er tenkt
const feste=l=>{if(l.fast||!l.o.isObject3D)return l.v;l.o.updateWorldMatrix(true,true);inv.copy(l.o.matrixWorld).invert();const b=new T.Box3();let n=0;l.o.traverse(m=>{if(!m.isMesh||!m.geometry||m.material.depthTest===false)return;m.geometry.boundingBox||m.geometry.computeBoundingBox();bx.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(inv);b.union(bx);n++});if(!n||b.isEmpty())return l.v;const c=b.getCenter(V()),s=b.getSize(V()).multiplyScalar(.39);b.set(c.clone().sub(s),c.clone().add(s));return b.clampPoint(l.v,V())};
const etiketter=(m,k)=>{let d='';const L=(m.lab||[]).filter(l=>{l.o.getWorldPosition(v3);v3.copy(l.f);l.o.localToWorld(v3);v3.project(cam);let vis=(l.nar?l.nar():true)&&v3.z<1;for(let q=l.o;q;q=q.parent)if(!q.visible)vis=false;l.x=(v3.x*.5+.5)*W;l.y=(-v3.y*.5+.5)*Hh;vis=vis&&l.x>2&&l.x<W-2&&l.y>4&&l.y<Hh-4;if(!vis){l.e.style.display='none';l.px=null}return vis});
 if(!L.length){svg.innerHTML='';return}const cx=W/2,cy=Hh/2,bunn=Hh-(api.tekst?52:12);
 for(const l of L){l.w=l.w||l.e.offsetWidth||l.txt.length*7+14;l.e.style.display='';const sx=l.x<cx?-1:1,sy=l.y<cy?-1:1;l.tx=cl(l.x+sx*(30+l.w/2),l.w/2+6,W-l.w/2-6);l.ty=cl(l.y+sy*(10+Math.abs(l.y-cy)*.16),16,bunn-6)}
 for(let q=0;q<8;q++)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],ox=(a.w+b.w)/2+6-Math.abs(a.tx-b.tx),oy=25-Math.abs(a.ty-b.ty);if(ox>0&&oy>0){const s=a.ty<=b.ty?-1:1;a.ty=cl(a.ty+s*oy/2,16,bunn-6);b.ty=cl(b.ty-s*oy/2,16,bunn-6)}}
 for(const l of L){if(l.px==null){l.px=l.tx;l.py=l.ty}l.px+=(l.tx-l.px)*k;l.py+=(l.ty-l.py)*k;l.e.style.transform=`translate(${l.px.toFixed(1)}px,${l.py.toFixed(1)}px) translate(-50%,-50%)`;const kx=cl(l.x,l.px-l.w/2+6,l.px+l.w/2-6);d+=`<path d="M${l.x.toFixed(1)} ${l.y.toFixed(1)}L${kx.toFixed(1)} ${l.py.toFixed(1)}"/><circle cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" r="3"/>`}svg.innerHTML=d};
// knapper: sett på plass, skyv fra hverandre så ingen dekker en annen, og tegn strek til der delen sitter
const punkter=k=>{const L=[];for(const b of knapper){v3.copy(b.v);if(b.o)b.o.localToWorld(v3);v3.project(cam);b.x=(v3.x*.5+.5)*W;b.y=(-v3.y*.5+.5)*Hh;const inne=v3.z<1&&b.x>-20&&b.x<W+20&&b.y>-20&&b.y<Hh+20;b.e.style.visibility=inne?'':'hidden';if(!inne)continue;b.w=b.w||b.e.offsetWidth||32;b.h=b.h||b.e.offsetHeight||32;b.tx=b.x;b.ty=b.y;L.push(b)}
 const topp=api.topp||8;for(let q=0;q<30;q++){for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],ox=(a.w+b.w)/2+7-Math.abs(a.tx-b.tx),oy=(a.h+b.h)/2+7-Math.abs(a.ty-b.ty);if(ox<=0||oy<=0)continue;if(ox<oy*1.15){const s=(a.tx<=b.tx?-1:1)*ox*.26;a.tx+=s;b.tx-=s}else{const s=(a.ty<=b.ty?-1:1)*oy*.26;a.ty+=s;b.ty-=s}}for(const a of L){a.tx=cl(a.tx,a.w/2+6,W-a.w/2-6);a.ty=cl(a.ty,a.h/2+topp,Hh-a.h/2-26)}}
 let d='';for(const b of L){if(b.px==null){b.px=b.tx;b.py=b.ty}b.px+=(b.tx-b.px)*k;b.py+=(b.ty-b.py)*k;b.e.style.transform=`translate(${b.px.toFixed(1)}px,${b.py.toFixed(1)}px) translate(-50%,-50%)`;if(!b.fri&&Math.hypot(b.px-b.x,b.py-b.y)>11)d+=`<path d="M${b.x.toFixed(1)} ${b.y.toFixed(1)}L${b.px.toFixed(1)} ${b.py.toFixed(1)}"/><circle cx="${b.x.toFixed(1)}" cy="${b.y.toFixed(1)}" r="3.5"/>`}svg.innerHTML+=d};
const api={ok:false,dirty:true,stor:false,rort:false,tekst:'',dt:0,def:(n,f)=>defs[n]=f,init,
 host(h){if(el.parentNode!=h){h.appendChild(el);h.appendChild(lab);h.appendChild(mkl);W=0;api.dirty=true}},reset(){usr={az:0,el:0,z:1};api.dirty=true},
 stil(o){floor.material.opacity=o.skygge;R.toneMappingExposure=o.lys;api.dirty=true},
 // knapper oppå modellen: [{e: element, v: punkt i modellen, o: del}]
 knapper(L){mkl.textContent='';knapper=L||[];knapper.forEach(k=>mkl.appendChild(k.e));api.dirty=true},
 get(n){if(!cache[n]){const m=defs[n](api);m.g=m.g||new T.Group();m.g.visible=false;scene.add(m.g);cache[n]=m;(m.lab||[]).forEach(l=>{l.f=feste(l);l.e=document.createElement('span');l.e.textContent=l.txt})}return cache[n]},
 info(){return R.info.render},
 bilde(type='image/webp',q=.9){return el.toDataURL(type,q)},
 // rec: [modellnavn, [parametre]]  c: kamera {az,el,d,t} som overstyrer modellens eget
 frame(rec,dt,c,snap){size();if(!W||!Hh)return;api.tekst='';api.dt=dt;api.snap=snap||!cur;const m=api.get(rec[0]);m.up(...rec[1]);
  const ny=m!=cur;if(ny){if(cur)cur.g.visible=false;m.g.visible=true;cur=m;[...lab.querySelectorAll('span')].forEach(e=>e.remove());(m.lab||[]).forEach(l=>{lab.appendChild(l.e);l.px=null;l.w=0})}
  goal={...m.cam,...(m.kam&&m.kam()||{}),...(c||{})};const k=ny||snap?1:1-Math.exp(-dt*4.5);
  view.az+=(goal.az-view.az)*k;view.el+=(goal.el-view.el)*k;view.d+=(goal.d-view.d)*k;view.t.lerp(V(...(goal.t||[0,0,0])),k);
  const e=cl(view.el+usr.el,-1.45,1.45),a=view.az+usr.az,asp=cam.aspect<1.25?1.25/cam.aspect:1,d=view.d*usr.z*Math.min(asp,2.4);
  cam.position.set(view.t.x+Math.sin(a)*Math.cos(e)*d,view.t.y+Math.sin(e)*d,view.t.z+Math.cos(a)*Math.cos(e)*d);cam.lookAt(view.t);
  floor.visible=m.gulv!=null&&e>-.02;if(m.gulv!=null)floor.position.y=m.gulv;
  if(m.lys)key.position.set(...m.lys);else key.position.set(-3.5,7,6);
  R.render(scene,cam);cam.updateMatrixWorld();if(!api.utenEtikett)etiketter(m,ny||snap?1:.22);
  if(knapper.length)punkter(ny||snap?1:.25);
  return api.tekst},
 V,P,U,cl,sg,M,C,std,patch,tex,mesh,grp,at,rot,shape,sh2,hole,ext,box,lat,ax,cyl,pipe,tub,Hel,helix,tension,sector,gear,kontakt,hex,torx,skrue,bolt,setB,pilrund,pil,own,glow,fade,act,ut,dråper,prikk,crease,rnd,stope};
return api})();
