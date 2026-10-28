import hashlib,json,zipfile,pathlib
base=pathlib.Path('evidence/gb4-downloads')
for label,count in [('0',0),('1',1),('9',9),('mixed',2)]:
 p=base/(label+'.zip')
 with zipfile.ZipFile(p) as z:
  assert z.testzip() is None
  names=z.namelist();assert len(names)==count+2 and len({s.casefold() for s in names})==len(names)
  assert all(not n.startswith('/') and not any(x in n for x in ('..','\\')) for n in names)
  m=json.loads(z.read('manifest.json'));assert len(m['files'])==count+1
  for row in m['files']:
   blob=z.read(row['path']);assert len(blob)==row['size'] and hashlib.sha256(blob).hexdigest()==row['sha256'];assert z.getinfo(row['path']).compress_type==zipfile.ZIP_STORED
   if row['format']=='txt':assert blob.startswith(b'\xef\xbb\xbf')
   if label=='mixed' and row['format'] in ('png','jpeg'):assert blob==(base/('source.png' if row['format']=='png' else 'source.jpg')).read_bytes()
 print('PASS independent zipfile',label,'entries',len(names),'sha256',hashlib.sha256(p.read_bytes()).hexdigest())

with zipfile.ZipFile(base/'v2.zip') as z:
 assert z.testzip() is None
 m=json.loads(z.read('manifest.json'));assert m['version']=='v2'
 text=next(x for x in m['files'] if x['format']=='txt');assert 'v2' in z.read(text['path']).decode('utf-8-sig')
print('PASS independent version isolation v2')

with zipfile.ZipFile(base/'v2.zip') as a,zipfile.ZipFile(base/'other-work.zip') as b:
 assert b.testzip() is None
 assert json.loads(a.read('manifest.json'))['workId'] != json.loads(b.read('manifest.json'))['workId']
print('PASS independent distinct work isolation')
