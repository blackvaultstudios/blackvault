"""Generate original fictional forensic reference/trace images. No real biometric data."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import math
from pathlib import Path
root=Path(__file__).resolve().parents[1]/"assets"
W,H=320,400
y,x=np.mgrid[0:H,0:W]
def save(kind,i,ink,mask):
    rng=np.random.default_rng(110+i+100*(kind=="shoe"))
    # A scanned reference card, and a degraded impression using the identical source pattern.
    grain=rng.normal(0,5,(H,W))
    paper=np.clip(222+grain-6*np.cos(x/37)*np.cos(y/31),0,255)
    ref=np.clip(paper-ink*mask*163,0,255)
    img=Image.fromarray(ref.astype('uint8')).convert('RGB')
    img.save(root/f"lab-{kind}-{i}-ref.webp",quality=78)
    # A small affine rotation + translation of the same image simulates a lifted impression.
    a=Image.fromarray((ink*mask*255).astype('uint8')).rotate((i-1.5)*5+2,resample=Image.Resampling.BICUBIC,translate=(7,-5))
    trace=np.asarray(a)/255
    patch=np.clip((1.15-((x-145)/150)**4-((y-175)/235)**4),0,1)
    speck=rng.random((H,W))
    # Preserve identifying geometry; interruptions simulate a partial mark.
    trace=trace*patch*(0.78+0.22*np.sin(x/19+y/31)**2)*(speck>.065)
    p=np.clip(207+rng.normal(0,8,(H,W))-trace*150,0,255)
    Image.fromarray(p.astype('uint8')).convert('RGB').save(root/f"lab-{kind}-{i}-trace.webp",quality=78)
for i in range(4):
    X=(x-160)/1.0;Y=(y-194)/1.0
    # Four synthetic ridge fields (whorl, asymmetric loop, arch, double loop).
    if i==0:
        field=np.sqrt((X*.94)**2+(Y*.69)**2)+7*np.sin((X+Y)/38)
    elif i==1:
        field=np.sqrt((X+35+0.18*Y)**2+(Y*.55)**2)+0.36*X+5*np.sin(Y/37)
    elif i==2:
        field=Y*.8+50*np.exp(-(X/83)**2)*(1+.18*np.sin(Y/60))+4*np.sin(X/26)
    else:
        field=np.sqrt((X-27-.28*Y)**2+(Y*.64)**2)-.40*X+6*np.sin(Y/28)
    ridge=(np.cos(field*2*math.pi/(8.9+i*.35))>.12).astype(float)
    mask=np.clip(1-((X/127)**2+(Y/181)**2),0,.13)/.13
    # Fixed missing ridge fragments / islands, preserved across trace and known sample.
    rng=np.random.default_rng(200+i)
    for j in range(13):
        cx,cy=rng.integers(80,245),rng.integers(75,315)
        ridge[((x-cx)/rng.integers(3,8))**2+((y-cy)/rng.integers(2,5))**2<1]=0
    save("finger",i,ridge,mask)
for i in range(4):
    im=Image.new("L",(W,H));d=ImageDraw.Draw(im)
    # Shoe outline and independent tread motifs; heel and forefoot are separated.
    d.rounded_rectangle((86,22,234,260),radius=62,outline=255,width=5)
    d.rounded_rectangle((111,282,209,380),radius=20,outline=255,width=5)
    for row,cy in enumerate(range(55,243,38)):
        for cx in (112,160,208):
            if i==0:
                d.polygon([(cx,cy-13),(cx+15,cy),(cx,cy+13),(cx-15,cy)],fill=255);d.polygon([(cx,cy-5),(cx+6,cy),(cx,cy+5),(cx-6,cy)],fill=0)
            elif i==1:
                d.ellipse((cx-13,cy-13,cx+13,cy+13),outline=255,width=6);d.ellipse((cx-3,cy-3,cx+3,cy+3),fill=255)
            elif i==2:
                d.rounded_rectangle((cx-16,cy-10,cx+16,cy+10),radius=3,fill=255);d.line((cx-10,cy,cx+10,cy),fill=0,width=4)
            else:
                d.line((cx-15,cy-8,cx,cy+7,cx+15,cy-8),fill=255,width=8,joint="curve")
    for cy in (303,327,351):
        if i==0:d.polygon([(125,cy),(160,cy-8),(195,cy),(160,cy+8)],outline=255,width=5)
        elif i==1:
            for cx in (137,160,183):d.ellipse((cx-8,cy-8,cx+8,cy+8),outline=255,width=4)
        elif i==2:d.rectangle((125,cy-6,195,cy+6),fill=255)
        else:d.line((125,cy-7,160,cy+7,195,cy-7),fill=255,width=7)
    ink=np.asarray(im)/255
    save("shoe",i,ink,np.ones((H,W)))
