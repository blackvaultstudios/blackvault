"""Render four original fictional CCTV reenactments as actual moving H.264 clips.
No real surveillance imagery or biometric data. Requires Pillow, numpy, ffmpeg."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
from pathlib import Path
import math, subprocess
ROOT=Path(__file__).resolve().parents[1]
W,H=640,360
FPS=12
font=ImageFont.load_default(size=13)
mono=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",12) if Path("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf").exists() else font
scenes=[
 ("cam-study-hall.mp4","CAM 02  STUDY HALL","19:22","19:56",None, (109,105,87)),
 ("cam-blackout-restore.mp4","CAM 05  ARCHIVE CORRIDOR","20:12","20:14","case",(93,70,67)),
 ("cam-ledger-office.mp4","CAM 07  ACCOUNTS OFFICE","09:44","09:45","binder",(83,100,100)),
 ("cam-room17-lobby.mp4","CAM 01  HOTEL LOBBY","07:24","07:25","coat",(107,96,74))
]
def scene(name,base):
 im=Image.new("RGB",(W,H),(30,34,32));d=ImageDraw.Draw(im)
 vp=(376,120)
 # Fixed wide-angle hallway, front wall and vanishing point.
 d.polygon([(0,0),(W,0),(480,106),(260,106)],fill=tuple(max(0,int(c*.65)) for c in base))
 d.polygon([(0,0),(260,106),(260,216),(0,H)],fill=base)
 d.polygon([(W,0),(480,106),(480,216),(W,H)],fill=tuple(int(c*.78) for c in base))
 d.rectangle((260,106,480,216),fill=tuple(int(c*.8) for c in base))
 d.polygon([(0,H),(260,216),(480,216),(W,H)],fill=(68,70,65))
 for x in range(-300,1000,100):d.line((x,H,*vp),fill=(48,52,49),width=1)
 for y in [234,257,291,333]:d.line((0,y,W,y),fill=(46,49,47),width=1)
 # Door opening with jambs, kick plates and high light panels.
 for ix,(x,y,h,w) in enumerate([(25,65,208,130),(175,108,129,63),(510,55,212,103)]):
  d.polygon([(x,y),(x+w,y+int(h*.16)),(x+w,y+h-int(h*.12)),(x,y+h)],fill=(38,41,40),outline=(118,117,103),width=3)
  d.line((x+7,y+6,x+7,y+h-8),fill=(84,88,80),width=3)
  d.ellipse((x+w-18,y+h*.56,x+w-13,y+h*.56+8),fill=(157,151,115))
 d.rectangle((341,134,404,215),fill=(26,31,29),outline=(112,115,103),width=3)
 d.rectangle((352,146,391,158),fill=(77,94,90))
 for x in [80,315,520]:
  d.polygon([(x,15),(x+85,15),(x+58,44),(x+20,44)],fill=(157,162,144))
 d.rectangle((0,300,W,360),fill=(53,58,55))
 d.line((0,300,W,300),fill=(71,76,71),width=2)
 if "HOTEL" in name:
  d.rectangle((25,245,125,310),fill=(59,54,44));d.rectangle((15,240,135,252),fill=(105,95,68))
  d.rectangle((550,243,622,295),fill=(57,57,42));d.rectangle((548,240,626,250),fill=(100,96,76))
 if "ARCHIVE" in name:d.rectangle((285,150,302,202),fill=(57,43,37));d.rectangle((444,145,467,206),fill=(59,42,37))
 return im
def person(draw,x,foot,scale,prop,step):
 h=int(82*scale);wid=int(22*scale); top=foot-h
 shade=(138,139,129) if prop=="coat" else (42,46,43)
 draw.ellipse((x-wid,foot-5,x+wid,foot+4),fill=(33,36,32))
 draw.ellipse((x-8*scale,top,x+8*scale,top+16*scale),fill=(125,124,111))
 draw.polygon([(x-wid*.65,top+17*scale),(x+wid*.65,top+17*scale),(x+wid*.8,top+48*scale),(x-wid*.78,top+48*scale)],fill=shade)
 swing=math.sin(step)*7*scale
 draw.line((x-6*scale,top+46*scale,x-10*scale+swing,foot),fill=(32,35,32),width=max(3,int(7*scale)))
 draw.line((x+7*scale,top+46*scale,x+11*scale-swing,foot),fill=(36,39,35),width=max(3,int(7*scale)))
 draw.line((x-wid*.6,top+21*scale,x-wid*.9,top+47*scale),fill=shade,width=max(3,int(7*scale)))
 draw.line((x+wid*.6,top+21*scale,x+wid*.83,top+47*scale),fill=shade,width=max(3,int(7*scale)))
 if prop=="case":
  draw.rounded_rectangle((x+12*scale,top+47*scale,x+43*scale,top+72*scale),radius=2,fill=(93,36,48),outline=(137,74,76),width=1)
  draw.arc((x+19*scale,top+42*scale,x+34*scale,top+54*scale),180,360,fill=(157,128,107),width=2)
 if prop=="binder":draw.rectangle((x+9*scale,top+27*scale,x+22*scale,top+51*scale),fill=(139,37,39),outline=(180,75,67),width=1)
def render(seq,name,t1,t2,prop,base):
 bg=scene(name,base); target=ROOT/"assets"/seq
 p=subprocess.Popen(["ffmpeg","-y","-hide_banner","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an","-c:v","libx264","-preset","medium","-crf","29","-pix_fmt","yuv420p","-movflags","+faststart",str(target)],stdin=subprocess.PIPE)
 rng=np.random.default_rng(1703)
 for i in range(FPS*10):
  sec=i/FPS; second=sec>=5; local=(sec%5)/5
  im=bg.copy();d=ImageDraw.Draw(im)
  if not(name.startswith("CAM 05") and not second):
   if not second: x=112+int(local*205);foot=285-int(local*63)
   else: x=330+int(local*244);foot=220+int(local*71)
   scale=0.75+(foot-220)/115
   person(d,x,foot,scale,prop if second or prop=="coat" else None,i*.55)
  if name.startswith("CAM 05") and not second:
   overlay=Image.new("RGB",(W,H),(54,5,7));im=Image.blend(im,overlay,.37)
  im=im.filter(ImageFilter.GaussianBlur(.65));arr=np.asarray(im).astype(np.int16)
  arr+=rng.integers(-4,5,size=(H,W,1),dtype=np.int16)
  arr[::3]=arr[::3]*88//100
  im=Image.fromarray(np.uint8(np.clip(arr,0,255)));d=ImageDraw.Draw(im)
  d.rectangle((0,0,W,26),fill=(8,12,12));d.rectangle((0,H-26,W,H),fill=(8,12,12))
  d.text((10,6),name,font=mono,fill=(198,218,193));d.text((W-175,6),(t2 if second else t1)+":"+str(int((sec%5)*2)).zfill(2)+"  REC",font=mono,fill=(211,223,201))
  d.text((10,H-21),"FICTIONAL CCTV RECONSTRUCTION  |  EXCERPT "+("B" if second else "A"),font=mono,fill=(201,204,183))
  p.stdin.write(im.tobytes())
 p.stdin.close()
 if p.wait():raise RuntimeError(seq)
 print(target.name,target.stat().st_size)
for spec in scenes:render(*spec)
