"""Offline scenery compiler. Run from project root after osm.py. Terrain tiles z14 in tileset/. OSM subset under ODbL."""
from osm import *
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
from shapely.ops import triangulate
from pathlib import Path
import re
W,H=8192,4608
out=Path('assets')
def point(x,y):return round((x+2048)*1.6),round((y+1536)*1.6)
def line(p):return [point(x,y) for x,y in p.coords]
def ring(p,eps=0.7):return [[round(x,1),round(y,1)]for x,y in p.simplify(eps).coords]
ground=Image.new('L',(W,H),45); ink=ImageDraw.Draw(ground)
def poly(p,c):
 ink.polygon(line(p.exterior),c)
 for a in p.interiors:ink.polygon(line(a),45)
def at(p):
 return (p.centroid.x,p.centroid.y)
def zone(x,z):
 return (-350<x<125 and -1019<z<-680)or(-208<x<-10 and -1200<z<-1018)or(-289<x<-210 and -1080<z<-1018)
landmarks={398769543,66418809,766761337,1551348210,398810868,3374667,7393969,851946473,248442939,1029372,42341486,66418605,16159112,66418590,66418944,66418787,445808462}
data=dict(buildings=[],trees=[],props=[],lakes=[],streets=[])
def road(pts,c,w):ink.line(pts,c,max(1,round(1.6*w)),joint='curve')
def strip(x1,x2,z1,z2,color):
 ink.polygon([point(x,z-.0168*x)for x,z in [(x1,z1),(x1,z2),(x2,z2),(x2,z1)]],color)
# Channels encoded as discrete surface indices so season, sound and walking use the same map.
for i,t,g in raw:
 for p in paths(g):
  if type(p)!=Polygon:continue
  if t.get('landuse') in ['residential','commercial','retail','industrial'] or t.get('amenity')=='parking':poly(p,166)
for i,t,g in raw:
 for p in paths(g):
  if type(p)!=Polygon:continue
  if t.get('leisure') in ['park','garden','recreation_ground','pitch'] or t.get('landuse') in ['grass','meadow','forest']:poly(p,45)
  if t.get('natural')=='water' and p.area>80 and not zone(*at(p)) and i!=574712094:
   poly(p,7)
   q=p.simplify(.45);data['lakes'].append([i,ring(q.exterior,.12),[ring(a)for a in q.interiors]])
  if t.get('highway') in ['pedestrian','footway']:poly(p,190)
strip(300,1725,-38,38,124)
for a,b in [(307,449),(466,611),(645,799),(817,969),(1000,1123),(1181,1330),(1342,1516),(1562,1717)]:strip(a,b,-26,26,45)
streets=[]
for i,t,g in raw:
 for p in paths(g):
  if type(p)==Point:
   x,z=p.coords[0]
   if zone(x,z) or abs(x-2284)<100 and abs(z+36)<129 or abs(x+1292)<72 and abs(z-24)<45:continue
   if t.get('natural')=='tree':
    if abs(x+111)<229 and -1180<z<-332:continue
    if 302<x<1728 and abs(z+.0168*x)<81:continue
    data['trees'].append([round(x,1),round(z,1),int('prunus' in str(t).lower() or 'cherry' in str(t).lower())])
   else:
    k=t.get('amenity')or t.get('highway')or t.get('emergency')
    if k in ['bench','traffic_signals','street_lamp','bicycle_parking','waste_basket','drinking_water','fire_hydrant','shelter']:data['props'].append([k,round(x,1),round(z,1)])
  if type(p)==LineString and len(p.coords)>1:
   h=t['highway'];x,z=at(p)
   if h in ['steps','footway','path','pedestrian','cycleway','bridleway','corridor']:
    if zone(x,z) or (300<x<1720 and abs(z+.0168*x)<35) or h=='corridor':continue
    gravel=t.get('surface') in ['gravel','fine_gravel','compacted','dirt','ground'] or (300<x<1720 and abs(z+.0168*x)<80)
    road(line(p),124 if gravel else 187,5 if h=='pedestrian' else 3 if gravel else 2)
   else:
    if zone(x,z) and h=='service':continue
    try:w=float(t['width'])
    except:w={'motorway':12,'primary':11,'secondary':10,'tertiary':9,'residential':8,'service':4,'trunk':11}.get(h,6)
    if t.get('oneway')=='yes':w*=.77
    streets.append((p,w,t.get('name',''),h))
  if type(p)==Polygon and 'building' in t and t['building'] not in ['no','construction','roof'] and t.get('location')!='underground' and p.area>12:
   x,z=at(p)
   if zone(x,z) or i in landmarks or (2170<x<2390 and -168<z<90) or (abs(x+110)<35 and abs(z-899)<35) or (abs(x+454)<56 and abs(z-9)<90) or (abs(x+1292)<69 and abs(z-24)<51):continue
   try:h=float(re.findall('[.0-9]+',t['height'])[0]);src='m'
   except:
    try:h=float(t['building:levels'])*3.7;src='floors'
    except:h=24 if p.area>3000 else 16 if p.area>600 else 9 if p.area>65 else 3.6;src='estimate'
   if h<1 or h>100:continue
   q=p.simplify(.9)
   data['buildings'].append([i,t.get('name',''),round(h,1),src,ring(q.exterior,.2),[ring(a)for a in q.interiors if Polygon(a).area>18]])
   poly(p,177)
for p,w,n,h in streets:road(line(p),186,w+4)
for p,w,n,h in streets:
 road(line(p),245,w)
 if w>6 and h!='service':
  data['streets'].append([n,ring(p,1.3)])
  for a,b in zip(p.coords,list(p.coords)[1:]):
   l=math.dist(a,b)
   for j in range(0,int(l-2),11):
    road([point(*pnt)for pnt in [tuple(x+(y-x)*t/l for x,y in zip(a,b))for t in (j,j+3)]],201,.25)
ground.save(out/'surfaces.png',optimize=True)
# Elevation under the public architecture is graded to a stable level.
dem=np.block([[np.array(Image.open('tileset/%s-%s.png'%(i,j))).astype(float).dot([256,1,1/256])-32768 for i in range(4685,4689)]for j in range(6267,6270)])
Z,X=np.mgrid[-1536:1345:8,-2048:3073:8]
A=map_coordinates(gaussian_filter(dem,1.5),[278.66+Z/7.437,265.45+X/7.437],order=1,mode='nearest')
def flatten(x,z,w,d,y,fade):
 global A
 l=np.clip(np.hypot(np.maximum(abs(X-x)-w,0),np.maximum(abs(Z-z)-d,0))/fade,0,1)
 A=y+(A-y)*l*l*(3-2*l)
flatten(-858,12,550,110,3.2,68)
flatten(-110,-793,250,445,14.8,104)
flatten(2284,-36,104,152,24,155)
flatten(3,1,57,57,12.4,116)
flatten(-110,899,52,56,3.2,55)
flatten(-713,209,20,20,3,25)
flatten(930,38,19,16,4,15)
flatten(1884,-35,60,120,4.2,48)
flatten(-652,-166,164,72,3.2,43)
flatten(1070,-194,42,44,5.1,40)
# Grade all shorelines and lower riverbeds
mask=np.asarray(ground.resize((641,361),Image.Resampling.NEAREST))
from scipy.ndimage import distance_transform_edt
for lake in [7]:
 wet=(mask==lake)&((Z>180)|(X<-1490)|(Z>710))&(X<1260)
 dist=distance_transform_edt(~wet)
 A=np.where(wet,-.25,np.minimum(A,0.9+dist*1.5))
A=np.clip(A,-1,53)
data['height']=np.rint(A*20).astype(int).flatten().tolist()
print({k:len(v)for k,v in data.items()})
with gzip.open(out/'district.gz','wt',compresslevel=9)as f:json.dump(data,f,separators=(',',':'))
