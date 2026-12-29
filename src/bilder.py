"""Bereitet die PixelLab-Rohbilder auf: Treppenkanten glätten, zuschneiden, als WebP speichern.
Aufruf: python3 bilder.py <Rohordner> <Zielordner>"""
import sys,os,glob,cv2,numpy as np
R,Z=sys.argv[1:3]
def lese(n):
    im=cv2.imread(f'{R}/{n}.png',cv2.IMREAD_UNCHANGED)
    if im.shape[2]==3: im=np.dstack([im,np.full(im.shape[:2],255,np.uint8)])
    im[im[:,:,3]<110]=0; im[:,:,3]=np.where(im[:,:,3]>0,255,0); return im
def putzen(im,mind=.004):
    "lose Pixelreste entfernen"
    n,l,s,_=cv2.connectedComponentsWithStats((im[:,:,3]>0).astype(np.uint8),connectivity=8)
    g=s[1:,4].max() if n>1 else 1
    for k in range(1,n):
        if s[k,4]<g*mind+6: im[l==k]=0
    return im
def epx(a):
    "Scale2x: verdoppelt und rundet dabei Diagonalen ab"
    p=np.pad(a,((1,1),(1,1),(0,0)),'edge').astype(np.int32); E=p[1:-1,1:-1];B=p[:-2,1:-1];D=p[1:-1,:-2];F=p[1:-1,2:];H=p[2:,1:-1]
    q=lambda x,y:np.abs(x-y).sum(2)<54
    h,w=a.shape[:2];o=np.zeros((h*2,w*2,4),np.uint8);bd,bf,dh,hf,bh,df=q(B,D),q(B,F),q(D,H),q(H,F),q(B,H),q(D,F);f=~bh&~df
    for (y,x),m,v in(((0,0),bd,D),((0,1),bf,F),((1,0),dh,D),((1,1),hf,F)): o[y::2,x::2]=np.where((f&m)[:,:,None],v,E)
    return o
def glatt(im,ziel):
    u=epx(epx(im)); a=u[:,:,3:4].astype(np.float32)/255; p=np.dstack([u[:,:,:3]*a,a*255]).astype(np.float32)
    p=cv2.GaussianBlur(p,(0,0),1.5); A=np.clip((p[:,:,3:4]/255-.5)*2.2+.5,0,1); c=p[:,:,:3]/np.clip(p[:,:,3:4]/255,.02,1)
    c=np.clip(c+(c-cv2.GaussianBlur(c,(0,0),3))*.55,0,255); v=np.dstack([c*A,A*255]); f=ziel/im.shape[0]
    v=cv2.resize(v,(max(8,round(im.shape[1]*f)),ziel),interpolation=cv2.INTER_AREA)
    k=np.clip(v[:,:,3:4]/255,.004,1); return np.dstack([np.clip(v[:,:,:3]/k,0,255),v[:,:,3]]).astype(np.uint8)
def rand(im):
    y,x=np.where(im[:,:,3]>0); return y.min(),y.max()+1,x.min(),x.max()+1
def schreib(n,im,q=86): cv2.imwrite(f'{Z}/{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
def f(n,faktor):
    im=putzen(lese(n)); a,b,c,d=rand(im); im=im[a:b,c:d]; schreib(n if n[0]!='v' else n,glatt(im,round((b-a)*faktor)))
for p in sorted(glob.glob(R+'/*.png')):
    n=os.path.basename(p)[:-4]
    if n in('tor','tor2','sonne','wolke1') or n[:2]=='w_' or n[0]=='h' and n[1].isdigit(): continue
    if n[:2]=='m_': im=lese(n); schreib(n,glatt(im,320)[:,:,:3],82); continue
    f(n,1.6 if n[0]=='b' and n[1].isdigit() else 1.5 if n[0]=='v' else 1.25)
# Eingangstor ohne Bodenplatte
_t=lese('tor')[:172,8:184]; _t=putzen(_t); a,b,c,d=rand(_t); schreib('tor',glatt(_t[a:b,c:d],round((b-a)*1.8)))
# Laufstreifen: 8 Bilder mit gemeinsamem Ausschnitt
for k,n in enumerate(['g0','g1','g2','g3','g4','g5','g6','g7','g8','dog']):
    B=[putzen(lese(f'w_{n}_{i}'),.03) for i in range(8)]; r=np.array([rand(b) for b in B]); a,b,c,d=r[:,0].min(),r[:,1].max(),r[:,2].min(),r[:,3].max()
    schreib(f'w{k}',np.hstack([glatt(np.pad(x[a:b,c:d],((1,0),(2,2),(0,0))),round((b-a)*1.7)) for x in B]))
# Horizont: Lücken unterhalb der Linie füllen, gespiegelt anfügen, damit nichts abreißt
for a,(v,y0,col) in enumerate([(0,66,(201,169,90)),(1,66,(176,112,52)),(1,92,(85,154,95)),(0,34,(84,178,184))]):
    im=lese(f'h{a}{v}'); m=im[:,:,3]==0; m[:y0]=False; im[m]=(*col,255); im=putzen(im,.02); t=glatt(im,300); schreib(f'h{a}',np.hstack([t,t[:,::-1]]),84)
# Markenzeichen auf den Bussen durch eine neutrale Blume ersetzen
for n,(x,y,r) in {'b300':(50,179,15),'b301':(270,178,16),'b302':(34,171,15)}.items():
    p=f'{Z}/{n}.webp'; im=cv2.imread(p,cv2.IMREAD_UNCHANGED); cv2.circle(im,(x,y),r,(60,40,43,255),-1,cv2.LINE_AA); cv2.circle(im,(x,y),r-3,(205,235,250,255),-1,cv2.LINE_AA)
    for k in range(6): cv2.circle(im,(round(x+np.cos(k*1.047)*r*.42),round(y+np.sin(k*1.047)*r*.42)),round(r*.26),(80,120,240,255),-1,cv2.LINE_AA)
    cv2.circle(im,(x,y),round(r*.24),(90,215,255,255),-1,cv2.LINE_AA); schreib(n,im)
# Wassermasken für die Spiegelung (nur Waldsee und Nordsee)
for a in (0,1):
    im=cv2.imread(f'{Z}/h{a}.webp',cv2.IMREAD_UNCHANGED).astype(int); b,g,r,al=[im[:,:,k] for k in range(4)]; h=im.shape[0]
    m=((b>r+38)&(b>=g-6)&(al>200)); m[:int(h*(.66 if a==0 else .53))]=False
    m=cv2.morphologyEx(m.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); m=cv2.GaussianBlur(cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),(0,0),1.2)
    schreib(f'r{a}',np.dstack([np.full(m.shape+(3,),255,np.uint8),m]),70)
