/* ABOUT THIS FILE
   Draws the shapes of pieces.js in graphite (b) and porcelain (w) under one light from above. How to run it: pieces.js. */
const fs=require('fs'),P=require('./pieces.js');const [,,out='o',N0='576',only='pnbrqk',vars='wb']=process.argv,N=+N0;fs.mkdirSync(out,{recursive:true});
const PITCH=+(process.env.PITCH||13)*Math.PI/180,FOOT=+(process.env.FOOT||4.7);
const mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},nz=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]};
function grid(poly,x0,y0,w,h,st){const nx=Math.ceil(w/st)+1,ny=Math.ceil(h/st)+1,g=new Float32Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=x0+i*st,y=y0+j*st;let d=1e9,ins=false;
  for(let a=0,b=poly.length-1;a<poly.length;b=a++){const[ax,ay]=poly[a],[bx,by]=poly[b],ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay,L=ex*ex+ey*ey,t=L?Math.max(0,Math.min(1,(wx*ex+wy*ey)/L)):0,dx=wx-ex*t,dy=wy-ey*t;d=Math.min(d,dx*dx+dy*dy);if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)ins=!ins}
  g[j*nx+i]=(ins?-1:1)*Math.sqrt(d)}
 return(x,y)=>{let u=(x-x0)/st,v=(y-y0)/st;u=Math.max(0,Math.min(nx-1.001,u));v=Math.max(0,Math.min(ny-1.001,v));const i=u|0,j=v|0,f=u-i,k=v-j,o=j*nx+i;return mix(mix(g[o],g[o+1],f),mix(g[o+nx],g[o+nx+1],f),k)}}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4},smax=(a,b,k)=>-smin(-a,-b,k);
const box=(x,y,z,a,b,c,r)=>{const u=Math.abs(x)-a+r,v=Math.abs(y)-b+r,w=Math.abs(z)-c+r;return Math.hypot(Math.max(u,0),Math.max(v,0),Math.max(w,0))+Math.min(Math.max(u,v,w),0)-r};
const seg=(x,y,L)=>{let d=1e9;for(let i=1;i<L.length;i++){const[ax,ay]=L[i-1],[bx,by]=L[i],ex=bx-ax,ey=by-ay,t=Math.max(0,Math.min(1,((x-ax)*ex+(y-ay)*ey)/(ex*ex+ey*ey)));d=Math.min(d,Math.hypot(x-ax-ex*t,y-ay-ey*t))}return d};
const LG={};
function sdf(t){const s=P[t],poly=s.prof.map(p=>[p[0],p[1]]);
 // mirror so that the axis is not an edge
 const full=[...poly.slice(1),...poly.slice(1,-1).reverse().map(([r,y])=>[-r,y])],g=grid(full,-1,-3,19,45,.1);
 const lathe=(x,y,z)=>g(Math.hypot(x,z),y);
 if(t==='p')return(x,y,z)=>smin(lathe(x,y,z),Math.hypot(x,y-s.ball[0][1],z)-s.ball[0][2],.5);
 if(t==='b'){const q=s.slit,a=q.a*Math.PI/180,c=Math.cos(a),n=Math.sin(a);return(x,y,z)=>{const dx=x-q.x,dy=y-q.y,u=dx*n+dy*c,v=dx*c-dy*n; // u along the cut, v across it
   const cut=box(v,u-1,z,q.w,q.depth,20,.3);return smin(smax(lathe(x,y,z),-cut,.35),Math.hypot(x,y-s.ball[0][1],z)-s.ball[0][2],.3)}}
 if(t==='r')return(x,y,z)=>{const q=s.slots;let d=lathe(x,y,z);const cut=Math.min(box(Math.abs(x)-q.x,y-q.y-6,z,q.w,6,20,.25));d=smax(d,-cut,.4);return d};
 if(t==='q')return(x,y,z)=>{const q=s.crown;let d=lathe(x,y,z);const k=[-1,-.5,0,.5,1],r=Math.hypot(x,z),u=x/Math.max(r,1);let near=9;for(const e of k)near=Math.min(near,Math.abs(u-e)/(Math.abs(e)>.8?.32:Math.abs(u)>.5&&e?.18:.25));
   const up=q.up*(1-Math.min(1,u*u)),lim=z<-.5?q.y-q.back:q.y+up-q.dip*Math.pow(Math.min(1,near),1.1); // five points, set out as they are seen
   if(r>7)d=smax(d,(y-lim)*.5,.3);
   for(const e of k){const R=q.R,X=R*e*.985,Z=R*Math.sqrt(1-e*e);d=smin(d,Math.hypot(x-X,y-q.y-.6-q.up*(1-e*e),z-Z)-q.b,.3)}
   return d};
 if(t==='k')return(x,y,z)=>{const Y=y-s.cross.y,c=Math.max(0,1);let d=lathe(x,y,z);const fl=v=>1.15+.1*Math.abs(v);
   const v=box(x,Y-4,z,1.35+.14*Math.abs(Y-4.6),4.6,1.6,.3),h=box(x,Y-4.7,z,4.5,1.3+.14*Math.abs(x),1.6,.3);return smin(d,Math.min(v,h),.4)};
 if(t==='n'){const G=grid(s.head.map(p=>[p[0],p[1]]),-15,5,29,35,.1);
   const K=L=>L.map(([a,b])=>[a*1.16,9.2+(b-9.8)*1.04]);const jaw=P.S([[-1.4,20.2],[.6,21.6],[1.2,24],[.2,26.4],[-1.6,27.4]].map(q=>K([q])[0]),6),mouth=K([[-11.9,18.9],[-9.1,19.9]]),crest=P.S([[1.2,33.2],[3.6,29.6],[5.2,25.4],[5.6,20.4],[5.1,15],[4.2,10]].map(q=>K([q])[0]),6),brow=P.S([[-7.4,28.2],[-5.6,28.8],[-3.9,28.3]].map(q=>K([q])[0]),5);
   const locks=[[[8.6,28.4],[4.6,27.6]],[[9.9,24],[5.4,23]],[[10.4,19.4],[5.8,18.4]],[[10.2,14.8],[5.4,13.8]]].map(K).map(([a,b])=>P.S([a,[(a[0]+b[0])/2,(a[1]+b[1])/2-.7],b],4));
   const ga=(d,w)=>Math.exp(-d*d/(w*w));const M=new Float32Array(300*360);const st=.1;
   for(let j=0;j<360;j++)for(let i=0;i<300;i++){const x=-15+i*st,y=5+j*st,d=-G(x,y);let R=5.2,q=Math.max(0,Math.min(1,d/R)),h=d<=0?0:5*Math.sqrt(1-(1-q)*(1-q));
     h+=1.3*ss(18,9,y)*ss(0,3,d);                                   // the chest grows into the foot
     h-=1.1*ga(seg(x,y,crest),.55);                                  // the mane's edge
     for(const L of locks)h-=.75*ga(seg(x,y,L),.42);
     h-=.7*ga(seg(x,y,jaw),.7);h+=.55*ga(Math.hypot(x+1,y-23.3),2.8);// cheek
     h-=1*ga(seg(x,y,mouth),.36);h-=1*ga(Math.hypot(x+11.8,(y-21.6)),.55);
     h+=.6*ga(seg(x,y,brow),.6);h-=1.35*ga(Math.hypot((x+6.5)/1.3,y-27.1),.75);
     M[j*300+i]=h}
   const T=(x,y)=>{let u=Math.max(0,Math.min(298.9,(x+15)/st)),v=Math.max(0,Math.min(358.9,(y-5)/st));const i=u|0,j=v|0,f=u-i,k=v-j,o=j*300+i;return mix(mix(M[o],M[o+1],f),mix(M[o+300],M[o+301],f),k)};
   return(x,y,z)=>{const e=G(x,y);let d=e>.6?Math.hypot(e,Math.max(0,Math.abs(z)-1)):Math.max(e,(Math.abs(z)-T(x,y))*.5);return smin(lathe(x,y,z),d,.7)}}}
// ---- light: a wide soft lamp overhead, a little in front; a dark room; a pale bounce from the board
const U=[0,Math.cos(PITCH),-Math.sin(PITCH)],F=[0,-Math.sin(PITCH),-Math.cos(PITCH)]; // screen up, view direction
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],lamp=nz([-.32,.86,.5]);
const az=(d,x,z,lo,hi)=>{const l=Math.hypot(d[0],d[2])||1;return ss(lo,hi,(d[0]*x+d[2]*z)/l)*Math.min(1,l*1.6)}; // a tall window standing in one direction
const room={b:d=>{const k=ss(.74,.93,dot(d,nz([-.42,.74,.52]))),win=az(d,-.62,.78,.86,.985)*ss(-1.25,-.35,d[1])*(1-.5*ss(.3,.9,d[1])),rim=az(d,.985,.17,.62,.93)*ss(-1,-.2,d[1]);
  return .02+.09*ss(-.1,1,d[1])+1.15*k+.5*win+.62*rim+.05*ss(-.2,-.9,d[1])},
 w:d=>{const s=dot(d,nz([-.45,.72,.55]));return .35+.4*ss(-.3,.8,d[1])+.6*ss(.7,.95,s)+.5*az(d,-.62,.78,.78,.98)}};
const DIR=(()=>{const a=[];const n=30;for(let i=0;i<n;i++){const y=1-(i+.5)/n,r=Math.sqrt(1-y*y),p=i*2.39996;a.push([r*Math.cos(p),y,r*Math.sin(p)])}return a})();
for(const t of only){const f0=sdf(t),z0={k:.945,q:.98}[t]||1,f=(x,y,z)=>f0(x/z0,y/z0,z/z0)*z0,px=45/N,W={};for(const c of vars)W[c]=Buffer.alloc(N*N*4);
 const march=(o,d,max,mn=.004)=>{let s=0;for(let i=0;i<150&&s<max;i++){const h=f(o[0]+d[0]*s,o[1]+d[1]*s,o[2]+d[2]*s);if(h<mn)return s;s+=h*.8}return-1};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const X=(i+.5)*px-22.5,Yv=45-(j+.5)*px-FOOT; // the foot's middle stands FOOT above the edge
  const o=[X,U[1]*Yv-F[1]*50,U[2]*Yv-F[2]*50];const s=march(o,F,100);if(s<0)continue;
  const p=[0,1,2].map(k=>o[k]+F[k]*s),e=.045,n=nz([f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)]);
  const q=p.map((v,k)=>v+n[k]*.12),v=F.map(a=>-a);let sky=0,wt=0,floor=0;
  // open sky and board seen from here
  for(const D of DIR)for(const sg of[1,-1]){const d=[D[0],D[1]*sg,D[2]],c=dot(n,d);if(c<=.02)continue;wt+=c;const hit=march(q,d,14,.02)>=0;if(!hit){const m=c;if(d[1]>0)sky+=m*(.45+1.1*Math.pow(Math.max(0,dot(d,lamp)),3));else floor+=m*.5}}
  const amb=(sky+floor*(+process.env.FL||.8))/wt,nl=Math.max(0,dot(n,lamp)),key=nl*(nl>0&&march(q,lamp,30,.01)>=0?.25:1),fr=Math.pow(1-Math.max(0,dot(n,v)),4),ndv=Math.max(0,dot(n,v));
  const R=nz(n.map((a,k)=>2*dot(n,v)*a-v[k]));
  for(const c of vars){let sp=0;const jit=c==='b'?.2:.3;for(const J of[[0,0,0],[jit,0,0],[-jit,0,0],[0,jit,0],[0,-jit,0],[0,0,jit],[0,0,-jit]])sp+=room[c](nz([R[0]+J[0],R[1]+J[1],R[2]+J[2]]));sp/=7;const occ=ss(0,.5,amb);
   let L,col;if(c==='b'){L=.004+.01*amb+.02*key+sp*occ*(.17+.5*fr)+(.075*az(n,-.52,.85,.8,1)+.03*az(n,.97,.24,.8,1))*(.4+.6*occ);L=L*.5+1.5*Math.max(0,L-.075);const rim=(1-ss(.08,.42,ndv))*(1-ss(.75,.95,n[1]))*(1-ss(.7,.95,-n[1]))*ss(.25,.9,occ);L+=.007+.24*rim;col=[1-.12*rim,1-.02*rim,1.1+.16*rim]}
   else{L=.13+.5*amb+.52*key+sp*occ*(.13+.12*fr);L*=mix(.3,1,ss(0,.62,ndv))*(1-.32*ss(.05,1,n[0]))*(1-.25*(1-ss(-.9,.1,n[1])));col=[.975,.98,1.04]}
   const g=x=>{x=c==='w'?x/(1+Math.pow(Math.max(0,x-.55),2)*.55):x/(1+x*.12);return Math.round(255*Math.max(0,Math.min(1,Math.pow(x,1/2.2))))};
   const k=(j*N+i)*4,B=W[c];B[k]=g(L*col[0]);B[k+1]=g(L*col[1]);B[k+2]=g(L*col[2]);B[k+3]=255}}
 for(const c of vars)fs.writeFileSync(`${out}/${c}${t}.rgba`,W[c]);console.log(t)}
