"""Produce crossed foliage cards from a branching crown and overlapping sprays."""
import random as r,math
from PIL import Image,ImageDraw
def bake(n):
 r.seed(906+n)
 im=Image.new('RGBA',(960,960));p=ImageDraw.Draw(im)
 leaves=[]
 def limb(x,y,a,l,w,tier):
  length=l*r.uniform(.8,1.22)
  x1=x+math.sin(a)*length;y1=y-math.cos(a)*length
  if x1<68 or x1>892 or y1<70:return
  shade=r.randint(58,99)
  p.line((x,y,x1,y1),fill=(shade+11,shade,shade-8),width=max(1,round(w)))
  p.line((x-w*.22,y,x1-w*.22,y1),fill=(shade+30,shade+17,shade+9),width=max(1,round(w*.22)))
  if tier>0:
   for i in [-1,1]:limb(x1,y1,a*.76+i*r.uniform(.22,.76),l*.754,w*.64,tier-1)
  if tier<3:leaves.append((x1,y1,tier))
 for i in range(8):
  y=948-i*35;p.line((480,y+36,480,y),fill=(82,74,69),width=31-i)
  if i>=3:limb(480,y,(-1)**i*r.uniform(.35,1.09),145,13,6)
 for i in range(6):limb(480,678,r.uniform(-.95,.95),170,17,6)
 if n!=2:
  r.shuffle(leaves)
  for x,y,t in leaves:
   s=r.uniform(23,58);value=r.randrange(65,178)+(600-y)*.078
   for j in range(48):
    a=r.random()*math.tau;d=math.sqrt(r.random())*s
    u=x+d*math.sin(a);v=y+d*math.cos(a)*.76
    m=r.uniform(3,10)
    k=round(value+(y-v)*.8+r.uniform(-27,24))
    p.ellipse((u-m,v-m*.61,u+m,v+m*.61),fill=(k,k,k-2))
   for j in range(31):
    a=r.random()*math.tau;d=r.random()*s*1.32
    u=x+d*math.sin(a);v=y+d*math.cos(a)*.8
    k=round(value+(y-v)*.88+r.uniform(-14,49))
    p.ellipse((u-3,v-2,u+4,v+3),fill=(k,k,k))
 im.resize((512,512),Image.Resampling.LANCZOS).save('assets/elm%d.webp'%n,quality=83)
for n in range(3):bake(n)
