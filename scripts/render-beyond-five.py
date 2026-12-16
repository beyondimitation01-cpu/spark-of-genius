from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, os, subprocess
import numpy as np
W,H,FPS,D=1280,720,24,80
OUT='/tmp/b5film/frames'; os.makedirs(OUT,exist_ok=True)
chapters=[('THE UNITED NATIONS','One room. 193 voices.','193','THE COMMON TABLE',(39,113,220)),('MALLS','Where the city meets itself.','24/7','THE EVERYDAY ECONOMY',(237,111,135)),('JOBS','Every path starts with one door.','1','THE WORK OF TOMORROW',(58,190,126)),('POLITICS','Power has a shape. Watch it move.','5','THE SHAPE OF POWER',(226,82,91)),('OTHER ORGANIZATIONS','Everything else that holds us together.','12','THE WIDER NETWORK',(155,115,231))]
navy=(5,10,22); gold=(245,194,81)
backgrounds={}
for key,col in enumerate([(39,113,220)]+[x[4] for x in chapters]):
 yy,xx=np.mgrid[0:180,0:320]; dist=np.sqrt(((xx-213)/162)**2+((yy-88)/90)**2); glow=np.maximum(0,1-dist)**2*.12
 backgrounds[key]=Image.fromarray(np.uint8(np.clip(np.array(navy)[None,None,:]+glow[:,:,None]*np.array(col)[None,None,:],0,255))).resize((W,H),Image.Resampling.BILINEAR)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def ft(size,b=False): return ImageFont.truetype(bold if b else font,size)
def ease(x): return max(0,min(1,x))**2*(3-2*max(0,min(1,x)))
def draw(t):
 ci=max(0,min(4,int((t-16)/12)))
 im=backgrounds[ci+1 if t>=16 else 0].copy()
 d=ImageDraw.Draw(im,'RGBA')
 # starfield
 for i in range(100):
  x=(i*173+int(t*(i%4+1)*5))%W; y=(i*97)%H; d.ellipse((x,y,x+2,y+2),fill=(160,185,219,75))
 if t<8:
  d.text((76,250),'Every day...',font=ft(70,True),fill=(245,247,252,255))
 elif t<16:
  d.text((76,220),'FIVE WORLDS',font=ft(22,True),fill=(*gold,255)); d.text((76,280),'quietly decide',font=ft(62,True),fill=(245,247,252,255)); d.text((76,355),'how we live.',font=ft(62,True),fill=(245,247,252,255))
 elif t<30:
  # dotted globe
  gx,gy=850,365; r=190
  d.ellipse((gx-r,gy-r,gx+r,gy+r),outline=(*gold,70),width=2)
  for i in range(320):
   a=i*2.399+t*.12; z=1-2*(i+.5)/320; rr=r*math.sqrt(1-z*z); x=gx+rr*math.cos(a); y=gy+rr*math.sin(a)
   d.ellipse((x-2,y-2,x+2,y+2),fill=(*gold,190))
  for j in range(5):
   a=t*.3+j*math.tau/5; x=gx+math.cos(a)*r*.75; y=gy+math.sin(a)*r*.75
   d.ellipse((x-8,y-8,x+8,y+8),fill=(*gold,255))
 elif t<76:
  ch=chapters[ci]; accent=ch[4]; progress=(t-(16+ci*12))/12
  # chapter-specific graphic motif
  if ci==0:
   for i in range(193):
    a=i*math.tau/193+t*.08; rr=204; x=850+math.cos(a)*rr; y=356+math.sin(a)*rr*.68; bright=255 if i in (0,38,77,116,154) else 135
    d.ellipse((x-3,y-3,x+3,y+3),fill=(*accent,bright))
   d.ellipse((650,156,1050,556),outline=(*accent,100),width=2)
  elif ci==1:
   for floor in range(5):
    y=490-floor*76; off=math.sin(t+floor)*12
    d.polygon([(640+off,y),(1025+off,y),(1080+off,y+38),(695+off,y+38)],fill=(*accent,45),outline=(*accent,190))
    for shop in range(7):
     x=674+shop*48+off
     d.rectangle((x,y-26,x+30,y),fill=(*gold,170 if (shop+floor)%3 else 255))
  elif ci==2:
   nodes=[(835,170),(735,270),(930,270),(660,380),(800,380),(965,380),(610,495),(745,495),(890,495),(1020,495)]
   edges=[(0,1),(0,2),(1,3),(1,4),(2,5),(3,6),(4,7),(4,8),(5,9)]
   for a,b in edges:d.line((*nodes[a],*nodes[b]),fill=(*accent,165),width=3)
   for x,y in nodes:d.ellipse((x-11,y-11,x+11,y+11),fill=(*accent,230))
  elif ci==3:
   for row in range(4):
    for j in range(13):
     a=math.pi*(j/12); x=840+math.cos(a)*(115+row*45); y=390+math.sin(a)*(70+row*26)
     d.rounded_rectangle((x-12,y-8,x+12,y+11),radius=4,fill=(*accent,170 if (j+row+int(t))%4 else 255))
   d.arc((645,176,1035,566),180,360,fill=(*gold,200),width=3)
  else:
   nodes=[(850,355)]
   for i in range(36):
    a=i*2.4+t*.12; rr=55+(i%6)*31; nodes.append((850+math.cos(a)*rr,355+math.sin(a)*rr*.72))
   for i in range(1,len(nodes)):
    x,y=nodes[i]; d.line((850,355,x,y),fill=(*accent,100),width=2); d.ellipse((x-5,y-5,x+5,y+5),fill=(*accent,220))
  d.text((76,115),ch[3],font=ft(17,True),fill=(*gold,240))
  d.text((76,185),ch[0],font=ft(43,True),fill=(245,247,252,255))
  d.text((76,260),ch[1],font=ft(27),fill=(218,226,240,240))
  d.text((76,385),ch[2],font=ft(76,True),fill=(*gold,250)); d.text((80,475),['MEMBER STATES','A CITY IN MOTION','A NEXT STEP','PERMANENT SEATS','ORGANISATIONS'][ci],font=ft(15,True),fill=(183,197,216,240))
 else:
  # finale colored orbit converging to sphere
  for i,ch in enumerate(chapters):
   a=t*.4+i*math.tau/5; x=850+math.cos(a)*(60+max(0,84-t)*5); y=350+math.sin(a)*(40+max(0,84-t)*3)
   d.ellipse((x-12,y-12,x+12,y+12),fill=(*ch[4],240))
  d.ellipse((700,200,1000,500),outline=(*gold,230),width=3)
  d.text((76,230),'ON BEYOND',font=ft(66,True),fill=(245,247,252,255)); d.text((76,310),'THE FIVE',font=ft(80,True),fill=(*gold,255)); d.text((80,440),'Now you see beyond the five.',font=ft(24),fill=(220,228,240,245)); d.text((80,510),'EXPLORE THE STORY   ↗',font=ft(16,True),fill=(*gold,255))
 # progress rail, frame grain, persistent signature
 d.rectangle((0,H-4,int(W*t/D),H),fill=(*gold,220)); d.text((76,H-54),'ON BEYOND THE FIVE',font=ft(13,True),fill=(220,228,240,170))
 return im
for frame in range(FPS*D):
 draw(frame/FPS).save(f'{OUT}/{frame:05d}.jpg',quality=90)
 if frame%240==0: print('frames',frame,flush=True)
# encode 1080p master; original animations are procedural vector-like graphics
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i',f'{OUT}/%05d.jpg','-vf','scale=1920:1080:flags=lanczos,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','21','-movflags','+faststart','/tmp/b5film/final.mp4'],check=True)
