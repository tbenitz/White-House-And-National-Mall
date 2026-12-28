"""Run from project root with dc.osm.pbf (Geofabrik District of Columbia extract), pip install osmium shapely."""
import osmium, json, gzip, pickle, math, os
from shapely.geometry import box, Polygon, LineString, Point
from shapely.ops import unary_union
from shapely.validation import make_valid
from shapely import affinity, wkb
area=box(-2150,-1520,3060,1450)
def xy(lon,lat):return ((lon+77.035279)*86753,(38.889484-lat)*111015)
G=osmium.geom.WKBFactory()
raw=[]
class Scan(osmium.SimpleHandler):
 def node(self,o):
  if o.tags.get('natural')=='tree' or o.tags.get('amenity') in ('bench','fountain','drinking_water','bicycle_parking','waste_basket','shelter') or 'historic' in o.tags or 'tourism' in o.tags or o.tags.get('highway') in ('traffic_signals','street_lamp','crossing') or o.tags.get('emergency')=='fire_hydrant':
   p=Point(xy(o.location.lon,o.location.lat))
   if area.contains(p):raw.append((o.id,dict(o.tags),p))
 def way(self,o):
  if o.tags.get('highway') and not o.tags.get('area')=='yes' and o.tags.get('tunnel','no')=='no' and o.tags.get('location')!='underground':
   if len(o.nodes)<2:return
   p=LineString([xy(n.lon,n.lat) for n in o.nodes])
   if area.intersects(p):raw.append((o.id,dict(o.tags),p.intersection(area)))
 def area(self,o):
  if not any(k in o.tags for k in ('building','natural','leisure','landuse','water','amenity','historic','man_made','tourism','highway')):return
  try:
   p=wkb.loads(G.create_multipolygon(o),hex=True)
   if not box(-77.061,38.875,-77,38.904).intersects(p):return
   p=affinity.affine_transform(p,[86753,0,0,-111015,77.035279*86753,38.889484*111015])
   if area.intersects(p):raw.append((o.orig_id(),dict(o.tags),make_valid(p).intersection(area)))
  except Exception: pass
if not os.path.exists('dc.pkl'):
 Scan().apply_file('dc.osm.pbf',locations=True)
 pickle.dump(raw,open('dc.pkl','wb'))
else:raw=pickle.load(open('dc.pkl','rb'))
def paths(p):
 if hasattr(p,'geoms'):
  for a in p.geoms:yield from paths(a)
 elif not p.is_empty:yield p
if __name__=='__main__':
 for id,t,p in raw:
  if p.geom_type!='LineString' and ('name' in t or ('building' in t and p.area>2000) or (t.get('natural')=='water' and p.area>2000) or p.centroid.distance(Point(950,0))<700 and abs(p.centroid.y)<50 and p.area>2000):
   print(id,t.get('name','?'),t.get('building',t.get('natural',t.get('landuse',''))),t.get('height',''),[round(a,1) for a in p.bounds])
