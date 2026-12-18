"""Build private inputs for the reviewed EPIC3 research publication. No network or database access."""
import collections, csv, hashlib, io, json, re, sys
from pathlib import Path
from decimal import Decimal
import openpyxl
D, register, converted, out = map(Path, sys.argv[1:])
files=[f for f in json.loads((D/'ff_research_files.json').read_text()) if str(f['market_id']).startswith('epic3-')]
reg={r['File SHA-256']:r['Content screen'] for r in csv.DictReader(register.open(encoding='utf-8-sig'))}
def src(f):
    base=(D/'storage/files/research-files').resolve()
    path=(base/f['object_key']).resolve()
    if not path.is_relative_to(base) or hashlib.sha256(path.read_bytes()).hexdigest()!=f['sha256']:
        raise ValueError(f['id'])
    return path
def ID(prefix):
    [item]=[f for f in files if f['id'].startswith(prefix)]
    return item
def dec(v):
    return Decimal(str(v).strip().lstrip('p$').replace(',',''))
def exact(v):
    if v!=int(v): raise ValueError(str(v))
    return int(v)
def cell(x,unit,loc,raw):
    return dict(value=x,unit=unit,locator=loc,raw=str(raw))
def norm(s):return ' '.join(str(s or '').split())
def digest(s):return hashlib.sha256(s.encode()).hexdigest()
assert len(files)==980 and all(src(f) and f['state']=='ready' for f in files)
import zipfile,xml.etree.ElementTree as ET
def xrows(f):
 z=zipfile.ZipFile(src(f))
 assert sum(k.file_size for k in z.infolist())<32000000
 ss=[''.join(n.itertext()) for n in ET.fromstring(z.read('xl/sharedStrings.xml'))] if 'xl/sharedStrings.xml' in z.namelist() else []
 for i,tab in enumerate(ET.fromstring(z.read('xl/workbook.xml')).findall('.//{*}sheet'),1):
  for row in ET.fromstring(z.read('xl/worksheets/sheet%d.xml'%i)).findall('.//{*}row'):
   r={}
   for c in row.findall('{*}c'):
    v=c.findtext('{*}v')
    if c.get('t')=='inlineStr':v=''.join(c.itertext())
    if v is not None:r[re.sub('[0-9]','',c.get('r'))]=ss[int(v)] if c.get('t')=='s' else v
   if r: yield tab.get('name'),int(row.get('r')),r

markets={'epic3-'+m:lab for m,lab in [
 ('austin','Austin, TX'),('hill-tampa','Tampa, FL'),('chicagoland','Chicago, IL'),
 ('hill-fresno-ca','Fresno, CA'),('hill-houston','Houston, TX')]}
tvs=[];holds=[];newclasses={}
for short,kind,expected in [('23be789','Nexstar',33),('6684e85','WTSP',21),('0468b75','WLS',35),('c5c854b','KFSN',29),('56a804a','KTRK',30)]:
    f=ID(short); h=f['sha256']; mid=f['market_id']
    a=openpyxl.load_workbook(io.BytesIO(((converted/(f['id']+'.xlsx')) if kind=='Nexstar' else src(f)).read_bytes()),data_only=True,read_only=True)
    sh=a.worksheets[0]; lines=list(sh.iter_rows(max_col=14,values_only=True))
    header=' '.join(norm(v) for line in lines[:9] for v in line)
    restricted='planning avail do not use' in header.lower()
    assert restricted==(kind in ('KFSN','KTRK'))
    if kind=='WLS':assert "2/1-4/11 Rate" in header and "4/12-5/30 Rate" in header
    if kind=='Nexstar':assert 'AUSTIN' in header and '5/30/2027' in header
    n=0
    for no,r in enumerate(lines,1):
        if ':30' not in r:continue
        def loc(c):return sh.title+'!'+c+str(no)
        if kind=='Nexstar':
            if not r[1] or r[9]!=':30':continue
            st,program,day,price,au,cp=r[1],r[3],r[6],r[8],r[10],r[11]
            assert st in ('KXAN','KBVO','KNVA') and r[7]=='CS-Mar/2026'
            pc,ac,cc='I','K','L';book=r[7];label='D'
        elif kind=='WTSP':
            st,program,day,price,au,cp=r[1],r[3],r[4],r[10],r[11],r[12]
            assert st=='WTSP' and 'Mar 2026' in r[8] and '05/30/27' in r[7]
            pc,ac,cc='K','L','M';book=r[8];label='D'
        else:
            st,program,day,price,au,cp=kind,r[2],norm(r[0])+' '+norm(r[1]),r[4],r[7],r[8]
            assert '05/30/27' in r[3] and 'Nielsen' in header
            pc,ac,cc='E','H','I';book='Nielsen (book not specified)';label='C'
        n+=1
        count=exact(dec(au)*1000); assert count>0 and dec(price)>0
        def usd(v,c):return cell(float(dec(v)),'USD',loc(c),v)
        rate=usd(price,pc);rpt=usd(cp,cc) if cp is not None else None
        calc=cell(float(dec(price)*1000/count),'USD',loc(pc)+' / '+loc(ac),'Calculated from price and audience')
        calc['derived']=True
        c=[None]*29;c[8]='A35-64';c[9]=':30'
        c[12:27]=['TV availability',st,norm(program),norm(day),rate,cell(count,'impressions',loc(ac),au),None,None,rpt,None,book,'2027-02-01 – 2027-05-30','A35-64','',calc]
        body=dict(id=digest(h+'|'+loc(label)),market=markets[mid],client='EPIC3',sourceMarketId=mid,sourceKeys=[h],locator=loc(label),cells=c,avail=True)
        if restricted:
            holds.append([h,st,loc(label),c[14],c[15],rate,usd(r[5],'F'),c[17],norm(lines[8][4]),norm(lines[8][5])])
            continue
        if kind=='WLS':
            assert dec(r[5])>0
            body['pricePeriods']=[dict(start='2027-02-01',through='2027-04-11',rate=rate,cpm=rpt),dict(start='2027-04-12',through='2027-05-30',rate=usd(r[5],'F'),cpm=usd(r[9],'J'))]
            c[16]='$%g / $%g'%(dec(price),dec(r[5]));c[20]=None;c[26]=None
            c[23]='Feb 1-Apr 11 / Apr 12-May 30, 2027'
            c[25]='Nov 23 revision. Use the applicable rate period. Verify ratings book and clearance.'
        tvs.append(body)
    assert n==expected,(kind,n)
    newclasses[h]='hold' if restricted else 'tv'
print('TV source rows',collections.Counter(r['cells'][13]for r in tvs),'restricted',len(holds))
geo={'salt-lake-ogden':'SALT LAKE CITY-OGDEN-PROVO','kansas-city':'KANSAS CITY','hill-memphis':'MEMPHIS',
'madison':'MADISON','milwaukee-racine-kenosha':'MILWAUKEE-RACINE','hill-knoxville':'KNOXVILLE','hill-lexington-ky':'LEXINGTON-FAYETTE',
'hill-nashville':'NASHVILLE','oklahoma-city':'OKLAHOMA CITY','omaha':'OMAHA-COUNCIL BLUFFS','hill-tampa':'TAMPA-ST. PETERSBURG-CLEARWATER',
'rochester-buffalo':'ROCHESTER, NY','seattle':'SEATTLE-TACOMA','hill-san-antonio':'SAN ANTONIO'}
indexed={h for typ,n in [('radio',1),('tv',3)] for p in D.glob(f'ff_{typ}_rows_{n}_*.json') for r in json.loads(p.read_text()) for h in r['body']['sourceKeys']}
radio=[]
for f in files:
    sha=f['sha256'];m=f['market_id']
    if sha in indexed or reg.get(sha)!='Radio audience measurement':continue
    area=geo[m[6:]];hr='hour' in f['name'].lower(); parts=[];groups={}
    bysheet=collections.defaultdict(dict)
    for tab,no,r in xrows(f):bysheet[tab][no]=r
    for tab,sheet in bysheet.items():
        units={};demo='';slot='';book=''
        for no,r in sheet.items():
            if hr:
                if r.get('F')=='AQH (000)':units={'F':'AQH (000)'}
                if 'B' in r:book=norm(r['B']);demo='';slot=''
                if 'C' in r:demo=norm(r['C'])
                if 'D' in r:slot=norm(r['D']).rstrip(' *')
                st=r.get('E','')
                candidates=[('F',book)]
            else:
                if no==7:slot=norm(r.get('B'))
                if no==8:demo=norm(r.get('B'))
                if no==9:books=r
                if no==10:units=r
                if no<=10:continue
                st=r.get('B','');candidates=list(books.items())
            st=norm(st).replace(' ','')
            if demo!='Adults 35-64' or not re.fullmatch(r'M-F \d+[anp]-\d+[anp]',slot) or not re.fullmatch(r'[A-Z0-9]{2,8}-(FM|AM)',st):continue
            for col,title in candidates:
                v=r.get(col,'')
                if units.get(col)!='AQH (000)' or not re.fullmatch(r'\d+(\.\d+)?',v):continue
                match=re.fullmatch(re.escape(area)+r' ([A-Za-z]+26(?:-[A-Za-z]+26)?) (MSA|DMA) (ARB(?: PPM)?|Nielsen Audio CDM)',norm(title))
                if not match:continue
                # Keep windows, books and measurement units separate, including three-month books.
                key=(tab,st,slot)
                periods=groups.setdefault(key,[])
                p=norm(title)
                assert p not in [x[0]for x in periods], (f['name'],key,p)
                periods.append([p,exact(dec(v)*1000),col+str(no)])
    for (tab,st,slot),vals in groups.items():parts.append([tab,st,slot,vals])
    if not parts:
        print('REVIEW header mismatch or unsupported',f['name']);newclasses[sha]='review';continue
    newclasses[sha]='radio'
    radio.append([sha,hr,parts])
print('Radio workbooks',len(radio),'observations',sum(len(z[3])for h,b,g in radio for z in g),'series',sum(len(g)for h,b,g in radio))
catalog={}
for f in files:
    h=f['sha256'];c=reg.get(h,'Unclassified');i=f['id'][:7]
    c={'2641dec':'Earlier Austin revision. Compare before reuse.','ad6619f':'Verification artifact'}.get(i,c)
    if c=='Unclassified':
        if re.search('trend|sweep',f['name'],re.I):c='Audience trend or ranking'
        elif re.search('coverage|map',f['name'],re.I):c='Coverage reference'
        elif re.search('profile|qualitative|demographic',f['name'],re.I):c='Audience profile'
    catalog[h]=[newclasses.get(h,'existing' if h in indexed else 'reference'),c]
assert len(catalog)==866
out.mkdir(parents=True,exist_ok=True)
for name,data in [('tv',tvs),('held',holds),('radio',radio),('registry',catalog)]:
    raw=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (out/(name+'.json')).write_text(raw)
    print(name,len(raw.encode()))
