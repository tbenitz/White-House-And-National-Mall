"""Pass the path of the arrival JSON produced by test/verify.cjs with INVENTORY set."""
import collections,csv,gzip,json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
out=root/'inventory'
out.mkdir(exist_ok=True)
db=json.load(gzip.open(root/'assets/district.gz'))
stops=json.load(open(sys.argv[1]))
sections={'White House':'PRESIDENT','U.S. Capitol':'CAPITOL','Lincoln Memorial':'LINCOLN','Museums & gardens':'MUSEUMS','Memorials':'MEMORIALS'}
with open(out/'destinations.csv','w')as f:
 w=csv.writer(f);w.writerow(['Stop ID','Display name','Section','Viewer east m','Viewer south m','Bearing','Pitch','Documentation','Interpretation'])
 for s in stops:
  key=s['id']
  file='CAROUSEL' if key=='carousel' else 'ACCURACY' if key in ('wwii','rainbow') else sections.get(s['group'],'ACCURACY')
  w.writerow([key,s['title'],s['group'],round(s['x'],1),round(s['z'],1),s['yaw'],s['pitch'],file+'.md',s['note']])
with open(out/'district.csv','w')as f:
 w=csv.writer(f);w.writerow(['OSM numeric ID','Name if mapped','West m','North m','East m','South m','Height m','Height evidence','Model'])
 kinds=collections.Counter()
 for i,name,h,src,outer,holes in db['buildings']:
  custom=i in (26765041,26765042,1029355,66418612,905917535,66418924)
  if not custom:kinds[src]+=1
  xs,zs=zip(*outer)
  if name.startswith(('=','-','+','@')): name="'"+name
  w.writerow([i,name,min(xs),min(zs),max(xs),max(zs),h,dict(m='height tag',floors='storey count',estimate='area heuristic')[src],'omitted from background layer' if custom else 'mapped massing'])
print(len(stops),kinds,len(db['buildings']))
