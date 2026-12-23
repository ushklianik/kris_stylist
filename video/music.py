# Фоновая музыка собственного сочинения: музыкальная шкатулка, бас, бубенцы. python3 music.py <сек>
import numpy as np, wave, sys
SR=44100; D=float(sys.argv[1]); N=int(SR*D); out=np.zeros((N+SR*3,2)); rng=np.random.default_rng(4)
bpm=112; b=60/bpm; hz=lambda m:440*2**((m-69)/12)
def add(t,s,g,p=0):
    i=int(t*SR)
    if i>=N: return
    s=s[:len(out)-i]; out[i:i+len(s),0]+=s*g*(1-p*.5); out[i:i+len(s),1]+=s*g*(1+p*.5)
def bell(m,d=1.6):
    t=np.arange(int(SR*d))/SR; w=hz(m)
    return (np.sin(2*np.pi*w*t)*np.exp(-3.2*t)+.35*np.sin(2*np.pi*3.01*w*t)*np.exp(-7*t)+.12*np.sin(2*np.pi*5.4*w*t)*np.exp(-14*t))*np.minimum(1,t*400)
def bass(m,d=.5):
    t=np.arange(int(SR*d))/SR; return (np.sin(2*np.pi*hz(m)*t)+.25*np.sin(4*np.pi*hz(m)*t))*np.exp(-4*t)*np.minimum(1,t*200)
def pad(ms,d):
    t=np.arange(int(SR*d))/SR; e=np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4); return sum(np.sin(2*np.pi*hz(m)*t+.6*np.sin(2*np.pi*.4*t)) for m in ms)*e
def jingle():
    n=int(SR*.09); x=rng.normal(size=n); x=np.diff(x,prepend=0); x=np.diff(x,prepend=0); return x*np.exp(-np.arange(n)/SR*55)*.3
def kick():
    t=np.arange(int(SR*.18))/SR; return np.sin(2*np.pi*(48*t+9*(1-np.exp(-28*t))/1.6))*np.exp(-18*t)
prog=[(48,[60,64,67,71]),(45,[57,60,64,67]),(41,[57,60,65,69]),(43,[59,62,67,71])]
mel=[[79,None,76,79,None,83,79,None],[76,None,72,76,None,79,76,None],[77,None,81,79,None,77,76,None],[74,None,79,74,None,83,81,79]]
t=0;bar=0
while t<D:
    r,ch=prog[bar%4]; add(t,pad([c for c in ch],4*b+.3),.018)
    for k in range(8):
        tt=t+k*b/2; add(tt,bell(ch[(k*2+bar)%4]+12,1.0),.055,(-1)**k*.5)
        if bar>=1 and (m:=mel[bar%4][k]) and not (bar%8 in(6,) and k>4): add(tt,bell(m,1.8),.13,.15)
        if bar>=2: add(tt+(b*.04 if k%2 else 0),jingle(),.10 if k%2==0 else .055,.3)
    for k in(0,1.5,2,3): add(t+k*b,bass(r if k!=1.5 else r+7),.15)
    if bar>=2:
        for k in(0,2): add(t+k*b,kick(),.28)
    t+=4*b;bar+=1
L=int(.09*SR*3); wet=out.copy(); wet[L:]+=out[:-L]*.22; wet=wet[:N]
f=int(SR*1.6); wet[-f:]*=np.linspace(1,0,f)[:,None]**1.3; wet/=np.abs(wet).max()/.8
w=wave.open('audio/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((wet*32767).astype('<i2').tobytes())
