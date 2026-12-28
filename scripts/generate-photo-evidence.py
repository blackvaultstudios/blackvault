"""Generate original synthetic photographic comparison exhibits.
The pair is rendered from one fictional scene so geometry matches exactly."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
from pathlib import Path
import random
ROOT=Path(__file__).resolve().parents[1];W,H=880,560
fontp="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def font(size):return ImageFont.truetype(fontp,size) if Path(fontp).exists() else ImageFont.load_default(size=size)
def warehouse(plaque,wide=False):
 rng=random.Random(1986)
 im=Image.new("RGB",(W,H),(153,155,146));d=ImageDraw.Draw(im)
 # Fictional harbour warehouse elevation and perspective.
 d.polygon([(0,175),(610,106),(880,170),(880,417),(0,436)],fill=(110,109,98))
 for y in range(170,445,23):
  for x in range(-48,W,72):
   shift=36 if (y//23)%2 else 0;c=rng.randint(88,142);d.rectangle((x+shift,y,x+shift+69,y+20),fill=(c,c-3,c-8))
 d.polygon([(0,171),(610,95),(880,160),(880,189),(610,125),(0,203)],fill=(67,66,60))
 # Rectangular industrial doors and overhead panes.
 for x in [66,295,505]:
  d.rectangle((x,215,x+132,419),fill=(40,47,44),outline=(164,159,145),width=5)
  d.rectangle((x+13,232,x+119,280),fill=(105,110,103),outline=(47,48,42),width=3)
  for j in range(3):d.line((x+25+j*27,232,x+25+j*27,280),fill=(48,51,46),width=2)
 d.polygon([(0,435),(W,417),(W,H),(0,H)],fill=(125,126,116))
 for k in range(7):d.line((k*160-100,H,490+k*24,425),fill=(83,86,77),width=2)
 def worker(x,y,h):
  d.ellipse((x-12,y-h,x+12,y-h+24),fill=(72,70,64));d.rectangle((x-15,y-h+3,x+13,y-h+7),fill=(48,47,44))
  d.polygon([(x-12,y-h+22),(x+13,y-h+22),(x+21,y-29),(x-19,y-29)],fill=(66,68,64))
  d.line((x-8,y-30,x-13,y),fill=(47,48,43),width=9);d.line((x+7,y-30,x+13,y),fill=(47,48,43),width=9)
  d.line((x-12,y-h+28,x-30,y-42),fill=(72,75,69),width=9)
  d.line((x+12,y-h+28,x+27,y-47),fill=(72,75,69),width=9)
 worker(219 if not wide else 639,446,127);worker(424 if not wide else 285,448,118)
 # One deliberately altered area. Repeat the nearby brick pattern in replacement.
 x,y=706,330
 if plaque:
  d.rectangle((x-3,y-3,x+151,y+65),fill=(39,39,34));d.rectangle((x,y,x+148,y+62),fill=(176,172,147),outline=(61,62,54),width=3)
  d.text((x+74,y+17),"HARBOR TRUST",font=font(13),fill=(37,39,35),anchor="mm")
  d.text((x+74,y+42),"1986",font=font(25),fill=(31,34,30),anchor="mm")
  for a,b in [(x+7,y+7),(x+141,y+7),(x+7,y+55),(x+141,y+55)]:d.ellipse((a-2,b-2,a+2,b+2),fill=(60,60,50))
 else:
  for row in range(3):
   for col in range(3):
    bx=x+col*50;by=y+row*21;c=[112,126,98][col]
    d.rectangle((bx,by,bx+47,by+18),fill=(c,c-3,c-8))
 # Film grain, flattened monochrome, archival border.
 im=im.filter(ImageFilter.GaussianBlur(.4));a=np.array(im,dtype=np.int16);grain=np.random.default_rng(1986).normal(0,3.7,(H,W,1));im=Image.fromarray(np.uint8(np.clip(a+grain,0,255)))
 if wide:im=im.resize((790,485));canvas=Image.new("RGB",(W,H),(47,48,45));canvas.paste(im,(30,27));im=canvas
 d=ImageDraw.Draw(im);d.rectangle((0,H-30,W,H),fill=(25,27,24));d.text((15,H-24),"SYNTHETIC ARCHIVE EXHIBIT  |  FRAME "+("11" if wide else "12"),font=font(13),fill=(211,211,196))
 return im
for filename,p,w in [("evidence-harbor-original.webp",True,False),("evidence-harbor-replacement.webp",False,False),("evidence-harbor-frame11.webp",True,True)]:
 target=ROOT/"assets"/filename;warehouse(p,w).save(target,"WEBP",quality=89);print(filename,target.stat().st_size)
