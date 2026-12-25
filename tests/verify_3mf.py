from pathlib import Path
import zipfile
import xml.etree.ElementTree as E
p=Path(__file__).parent/'demo-test.3mf'
with zipfile.ZipFile(p) as z:
    assert z.testzip() is None
    assert set(z.namelist())=={'[Content_Types].xml','_rels/.rels','3D/3dmodel.model'}
    root=E.fromstring(z.read('3D/3dmodel.model'))
    ns={'m':'http://schemas.microsoft.com/3dmanufacturing/core/2015/02'}
    assert root.get('unit')=='millimeter'
    objs=root.findall('.//m:object',ns)
    assert len(objs)==2
    assert {i.get('objectid') for i in root.findall('.//m:item',ns)}=={o.get('id') for o in objs}
    for o in objs:
        v=o.findall('.//m:vertex',ns); t=o.findall('.//m:triangle',ns)
        assert all(0<=int(i.get(a))<len(v) for i in t for a in ['v1','v2','v3'])
        assert len(v)>0 and len(t)>0
        print(o.get('name'),len(v),'vertices',len(t),'triangles')
print('PASS: 3MF ZIP CRC, package parts, units, two build objects and mesh indices.')
