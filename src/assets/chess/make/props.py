# ABOUT THIS FILE: draws the coach's helmet and Mirror's hand mirror in the same graphite, under the same light, as the chess pieces.
# Each is a height map (how far the surface stands out at every point), lit like render.js does it. Not part of the page.
#   python3 props.py /tmp/props        then copy the .webp files to src/assets/chess/
import sys,numpy as np
from PIL import Image
out=sys.argv[1]
def blur(a,s):
    r=max(1,int(3*s+.5));k=np.exp(-.5*(np.arange(-r,r+1)/max(s,1e-6))**2);k/=k.sum()
    for ax in(0,1):
        n=a.shape[ax]+2*r;m=1<<int(np.ceil(np.log2(n+1)));p=np.pad(a,[(r,r) if i==ax else(0,0) for i in(0,1)],mode='edge');K=np.fft.rfft(k,m);K=K[:,None] if ax==0 else K
        a=np.fft.irfft(np.fft.rfft(p,m,axis=ax)*K,m,axis=ax);a=a[2*r:n] if ax==0 else a[:,2*r:n]
    return a
def at(h,y,x):
    """h read between its points"""
    y=np.clip(y,0,h.shape[0]-1.01);x=np.clip(x,0,h.shape[1]-1.01);i=y.astype(int);j=x.astype(int);f=y-i;g=x-j
    return (h[i,j]*(1-g)+h[i,j+1]*g)*(1-f)+(h[i+1,j]*(1-g)+h[i+1,j+1]*g)*f
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
nz=lambda *v:(lambda l:[a/l for a in v])(np.sqrt(sum(a*a for a in v))+1e-9)
LAMP=nz(-.32,.86,.5)
def poly(X,Y,P):
    """distance to a polygon's edge, minus inside"""
    d=np.full(X.shape,1e9);ins=np.zeros(X.shape,bool)
    for (ax,ay),(bx,by) in zip(P,P[1:]+P[:1]):
        ex,ey=bx-ax,by-ay;wx,wy=X-ax,Y-ay;t=np.clip((wx*ex+wy*ey)/max(ex*ex+ey*ey,1e-9),0,1)
        d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c=(ay>Y)!=(by>Y);ins^=c&(X<ex*(Y-ay)/(ey if ey else 1e-9)+ax)
    return np.where(ins,-1,1)*np.sqrt(d)
def seg(X,Y,ax,ay,bx,by):
    ex,ey=bx-ax,by-ay;t=np.clip(((X-ax)*ex+(Y-ay)*ey)/(ex*ex+ey*ey),0,1);return np.hypot(X-ax-ex*t,Y-ay-ey*t)
def bez(p0,p1,p2,p3,n=40):
    t=np.linspace(0,1,n,endpoint=False)[:,None];p=[np.array(q,float) for q in(p0,p1,p2,p3)]
    return [tuple(v) for v in (1-t)**3*p[0]+3*t*(1-t)**2*p[1]+3*t*t*(1-t)*p[2]+t**3*p[3]]
def az(R,x,z,lo,hi):
    l=np.hypot(R[0],R[2])+1e-9;return ss(lo,hi,(R[0]*x+R[2]*z)/l)*np.minimum(1,l*1.6)
def room(R):
    """what graphite mirrors: a wide lamp above on the left, a tall window on the left, a rim light on the right, a dark room"""
    d=lambda *v:sum(a*b for a,b in zip(R,nz(*v)))
    win=az(R,-.62,.78,.86,.985)*ss(-1.25,-.35,R[1])*(1-.5*ss(.3,.9,R[1]));rim=az(R,.985,.17,.62,.93)*ss(-1,-.2,R[1])
    return .03+.12*ss(-.1,1,R[1])+1.15*ss(.72,.95,d(-.42,.74,.52))+.5*win+.62*rim+.16*ss(-.1,-.8,R[1])
def light(h,U,soft=1.):
    """h in units, U = points per unit. Gives normal, mirrored direction, open sky, lamp light"""
    gy,gx=np.gradient(h*U);n=nz(-gx,gy,np.ones_like(h));R=[2*n[2]*n[0],2*n[2]*n[1],2*n[2]*n[2]-1]
    occ=np.ones_like(h)
    for s,k in((.35,.9),(1.,.5),(2.6,.22)):occ*=1/(1+np.maximum(0,blur(h,s*U)-h)*k*2)
    sh=np.ones_like(h);yy,xx=np.mgrid[:h.shape[0],:h.shape[1]].astype(np.float32)
    for i in range(1,26):
        t=i*.32;o=at(h,yy-LAMP[1]*t*U,xx+LAMP[0]*t*U)
        sh=np.minimum(sh,1-ss(0,.35*soft+.05*t,o-(h+LAMP[2]*t+.05)))
    key=np.maximum(0,sum(a*b for a,b in zip(n,LAMP)))*(.2+.8*blur(sh,.12*U))
    return n,R,occ,key
def graphite(h,U,gain=1.,rough=.35):
    n,R,occ,key=light(h,U);fr=(1-n[2])**4;sp=sum(room(nz(R[0]+a*rough,R[1]+b*rough,R[2]+c*rough)) for a,b,c in((0,0,0),(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(.7,.7,0),(-.7,-.7,0),(0,0,1)))/8
    amb=.6+.4*n[1];L=.006+.03*amb*occ+.06*key+sp*occ*(.2+.5*fr);L*=gain;return L*.42+1.5*np.maximum(0,L-.11),n,occ,key
tone=lambda L:np.clip(L/(1+L*.12),0,1)**(1/2.2)
def save(name,rgb,al,q,width,quality=86):
    """rgb and al (0..1) made q times smaller"""
    H,W=al.shape;H-=H%q;W-=W%q;pre=np.dstack([rgb[:H,:W]*al[:H,:W,None],al[:H,:W]]).reshape(H//q,q,W//q,q,4).mean((1,3));a=pre[...,3:]
    im=np.dstack([np.where(a>0,pre[...,:3]/np.maximum(a,1e-4),0),a]);Image.fromarray((im*255).clip(0,255).round().astype(np.uint8),'RGBA').save(f'{out}/{name}.webp',quality=quality,alpha_quality=90,method=6)
    print(name,im.shape,len(open(f'{out}/{name}.webp','rb').read()))
def grid(w,h,U):return np.meshgrid((np.arange(int(w*U))+.5)/U,(np.arange(int(h*U))+.5)/U)

def helmet(U=15,q=3):
    X,Y=grid(64,64,U);x=X-32;ax=np.abs(x)
    side=bez((32,8.5),(42.5,8.5),(49.5,16),(49.5,27))+[(49.5,39.5)]+bez((49.5,39.5),(49.5,47.1),(43.2,53.9),(32,58.5))
    P=side+[(64-a,b) for a,b in side[::-1] if a>32.01]
    d=-poly(X,Y,P);al=np.clip(d*U+.5,0,1)
    # half the width at every height, from the outline; the helmet is round, with a keel down its front
    w=np.interp(Y[:,0],[p[1] for p in side]+[58.5],[p[0]-32 for p in side]+[0])[:,None]+1e-3
    u=np.clip(ax/w,0,1);h=.82*w*np.sqrt(np.maximum(0,1-u*u))+2.6*np.clip(1-u,0,1)*ss(0,9,w)
    h=np.where(d>0,h,0)
    # the skull plate lies over the face plate; a raised rim runs round the edge
    brow=26.3+.35*np.abs(x)**1.0*.0
    h+=.7*ss(-.15,.15,brow-Y)
    rim=1-ss(1.0,1.35,d);h+=.75*rim*np.sqrt(np.clip(1-((d-.6)/.95)**2,0,1))
    # the groove down the middle, above and below the visor
    for a,b in((10.5,24.4),(37.4,54.6)):h-=1.5*(1-ss(.5,.95,seg(X,Y,32,a,32,b)))
    # visor: a raised frame round a deep slot
    V=[(16.2,26.2),(47.8,26.2),(45.4,35),(18.6,35)];v=poly(X,Y,V)
    h+=1.1*(1-ss(.75,1.25,np.abs(v-.55)))*(d>.2)
    slot=v<0;depth=ss(0,.55,-v)
    face=h.copy();h=h-depth*6
    # breathing slits, three on each side, and a rivet at each cheek
    S=[(22,40.5,27.6,40.5),(22.6,44,27.6,44),(23.6,47.5,27.6,47.5)];cut=np.full(X.shape,9.)
    for a,b,c,e in S:cut=np.minimum(cut,np.minimum(seg(X,Y,a,b,c,e),seg(X,Y,64-a,b,64-c,e)))
    h-=3.2*(1-ss(.62,.98,cut))-.35*np.exp(-((cut-1.35)/.4)**2)
    riv=np.minimum(np.hypot(X-18.6,Y-38.2),np.hypot(X-45.4,Y-38.2));h+=1.0*np.sqrt(np.clip(1-(riv/1.25)**2,0,1))-.35*np.exp(-((riv-1.5)/.3)**2)
    # more rivets under the crest line
    h=blur(h,.1*U)
    L,n,occ,key=graphite(h,U,1.5,.26)
    L*=1-.9*(1-ss(.5,.85,cut));L=np.where(slot,L*(1-.97*depth),L)
    L*=mixs(.75,1.12,ss(56,12,Y))
    col=np.dstack([tone(L*c) for c in(1,1,1.1)])
    # the visor's light falls on the metal round it
    dist=np.sqrt(np.maximum(0,ax-9)**2*.55+(Y-30.7)**2*1.5);spill=np.exp(-(dist/4.2)**2)*np.where(slot,.62*np.exp(-(ax/13)**2-((Y-30.6)/2.6)**2),.5*(.35+.65*occ))
    red=np.dstack([spill*1.,spill*.13,spill*.11]);col=1-(1-col)*(1-red*.62*np.where(slot,1,1)[...,None])
    # the crest: its colour is the app's accent, drawn in the page; here only its light and shade
    C=poly(X,Y,[(29.6,3.5),(34.4,3.5),(35.2,11),(28.8,11)]);m=np.clip(.5-C*U*.8-.7,0,1)*(1-al)
    ch=blur(2.3*np.sqrt(np.clip(1-(1-np.clip(-C/1.9,0,1))**2,0,1)),.2*U);n2,_,_,k2=light(ch,U);g=np.clip(k2*1.05-.62,-.5,.24);g-=.5*ss(6.2,8.6,Y)
    A=al+m*np.clip(np.abs(g),0,.7);tint=np.where(g>0,1.,0.)[...,None]*np.ones(3);rgb=np.where((al>.001)[...,None],col,tint)
    save('helmet',rgb,A,q,64)
mixs=lambda a,b,t:a+(b-a)*t

def turned(X,Y,prof):
    """a turned handle seen from the front: prof = (height on the page, radius)"""
    r=np.interp(Y,[p[0] for p in prof],[p[1] for p in prof],left=0,right=0);return r,np.sqrt(np.maximum(0,r*r-(X-32)**2))
def mirror(U=20,q=2,metal='graphite'):
    X,Y=grid(64,82,U);cy=27.5;rx,ry=19.2,22.7
    # distance to the oval, near enough for a thin ring
    f=np.sqrt(((X-32)/rx)**2+((Y-cy)/ry)**2);g=np.sqrt(((X-32)/rx**2)**2+((Y-cy)/ry**2)**2)/np.maximum(f,1e-6);d=(f-1)/np.maximum(g,1e-6)
    ring=np.sqrt(np.clip(1-(d/2.15)**2,0,1))*2.6;lip=.6*np.exp(-((d+1.75)/.35)**2)
    P=[(47.5,2.2),(48.6,2.6),(49.6,4.6),(50.6,5.4),(51.5,5.4),(52.2,4.5),(52.8,2.9),(54.2,2.45),(55.4,3.3),(56.2,3.7),(57,3.3),(57.8,2.7),(61,3.),(66,3.7),(70,3.75),(74,3.2),(75.6,2.7),(76.4,3.9),(77.4,4.3),(78.6,3.9),(79.6,2.6),(80.1,0)]
    ys=np.linspace(47.5,80.1,600);R0=np.interp(ys,[p[0] for p in P],[p[1] for p in P]);k=np.hanning(23);k/=k.sum();prof=list(zip(ys,np.convolve(np.pad(R0,11,mode='edge'),k,'valid')))
    r,hd=turned(X,Y,prof);hd=np.where((Y>47.5)&(d>.6),hd,0)
    h=np.maximum(np.where(d<2.15,ring+lip*(d<0),0),hd*.95);al=np.clip(np.maximum(2.15-d,np.where((Y>49)&(Y<80.1),(r-np.abs(X-32))*.93,-9))*U+.5,0,1)
    h=blur(h,.06*U);L,n,occ,key=graphite(h,U,1.6,.2);col=np.dstack([tone(L*c) for c in((1,1,1.1) if metal=='graphite' else (1.5,.93,.5))])
    if metal!='graphite':col=np.dstack([tone((L*1.15+.05)*c) for c in(1.35,.8,.4)])
    # the glass: it shows an empty bright room, and the board that lies in front of it
    gl=d<-2.05+.12;t=(Y-cy+ry)/(2*ry);x=X-32
    sky=mixs(1,.66,ss(0,.62,t));sky+=.0
    lampb=ss(.35,-.05,np.abs((x+6)+(Y-14)*.35)/16)*ss(.02,.12,t)*ss(.5,.3,t)
    G=np.dstack([sky*c for c in(.93,.94,.985)])
    hz=cy+3.5;z=np.maximum(Y-hz,1e-3);wx=(x+2)/(z+1.2)*3.;wz=26/(z+1.2)
    chk=np.sign(np.sin(wx*np.pi/1.15)*np.sin(wz*np.pi/1.15));w=ss(.6,6,z)
    flo=mixs(.70,.69+.155*chk,w);F=np.dstack([flo*c for c in(.93,.94,.99)])
    G=np.where((Y>hz)[...,None],F,G);G=np.dstack([blur(G[...,i],.10*U) for i in range(3)])
    # a slanted sheen, and the ground edge of the glass: bright below, dark under the frame's upper edge
    s=(x*.78+(Y-cy)*.62);sheen=.16*ss(-13,-12.6,s)*ss(-4,-4.4,s)+.10*ss(-2.4,-2,s)*ss(.2,-.2,s);G=1-(1-G)*(1-sheen[...,None])
    e=-(d+2.05);bev=ss(1.5,1.35,e);nb=nz((X-32)/rx**2,-(Y-cy)/ry**2,0*X+1e-6);lb=.5+.5*(-(nb[0]*LAMP[0]+nb[1]*LAMP[1]));G=mixs(G,np.dstack([(.5+.5*lb)*c for c in(.93,.94,1)]),(bev*.75)[...,None])
    G*=(1-.62*np.exp(-np.maximum(0,e)/.9)*ss(.2,-1,(Y-cy)/ry))[...,None];G*=(1-.35*np.exp(-np.maximum(0,e)/.35))[...,None]
    m=ss(-1.9,-2.0,d)[...,None];col=mixs(col,np.clip(G,0,1),m)
    save('mirror' if metal=='graphite' else 'mirror-bronze',col,al,q,64)
which=sys.argv[2] if len(sys.argv)>2 else 'hmb'
if 'h' in which:helmet()
if 'm' in which:mirror()
if 'b' in which:mirror(16,2,'bronze')
