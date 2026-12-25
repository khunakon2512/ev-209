#!/usr/bin/env python3
"""Encrypt the MG ZS EV lesson pages for a public static host, with named accounts.
usage: pack.py <plain_dir> <out_dir> <accounts.json>            encrypt every NN-name page
       pack.py --unpack <out_dir> <plain_dir> <access code>     recover the original files
accounts.json (never committed) = {accounts:[{id,name,code,view}], views:{view: base64 content key}}
view "wm" = pages with watermark, "clean" = without. Only the views that some account uses are written.
Pages: AES-256-GCM with the content key of the view. keys.json: for each account the content key wrapped with
PBKDF2-HMAC-SHA256(code, salt, 250000), so a code opens only its own view and adding an account does not change the pages.
Text files go into page.<view>.enc (deflated JSON); files over 1 MB sit next to it as <name>.<view>.enc."""
import sys,os,json,zlib,hashlib,secrets,base64,re
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
ITER=250000
SALT=bytes.fromhex('6d677a732d65762d3230393a726d7574')
# lessons renumbered in Dec 2026: old address -> new address; old links keep working. Tabs of the old lesson 08 that now live in lesson 09 are listed by #tab.
MOVED={'08-chassis':'08-brake','09-body':'10-body','10-safety':'11-safety','11-hvac':'12-hvac','12-electrical':'13-electrical','13-dtc':'14-dtc','14-symptom':'15-symptom','15-service':'16-service','16-lab':'17-lab','17-ev-deep':'18-ev-deep'}
MOVED_TAB={'08-chassis':{'eps':'09-steering','susp':'09-steering','sys=eps':'09-steering'}}
def moved(out):
    import shutil
    for a,b in MOVED.items():
        d=os.path.join(out,a); shutil.rmtree(d,ignore_errors=True); os.makedirs(d)
        open(os.path.join(d,'index.html'),'w',encoding='utf8').write(f'''<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ย้ายไปหน้าใหม่</title>
<script>var t={json.dumps(MOVED_TAB.get(a,{}))}[location.hash.slice(1)]||'{b}';location.replace('../'+t+'/'+location.search+location.hash)</script>
<style>body{{font:16px/1.6 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#eef4f5;color:#12333a}}a{{color:#0b7285;font-weight:700}}</style></head>
<body><p>หน้านี้ย้ายไปบทที่ {b[:2]} แล้ว <a href="../{b}/">เปิดหน้าใหม่</a></p></body></html>''')
HERE=os.path.dirname(os.path.abspath(__file__))
b64=lambda b:base64.b64encode(b).decode()
def key(code): return hashlib.pbkdf2_hmac('sha256',code.encode(),SALT,ITER,32)
def enc(k,b): iv=secrets.token_bytes(12); return iv+AESGCM(k).encrypt(iv,zlib.compress(b,9),None)
def dec(k,b): return zlib.decompress(AESGCM(k).decrypt(b[:12],b[12:],None))
def pack(src,out,cfgfile):
    cfg=json.load(open(cfgfile,encoding='utf8')); used=sorted({a['view'] for a in cfg['accounts']}); assert set(used)<={'wm','clean'}
    codes=[a['code'] for a in cfg['accounts']]; assert len(set(codes))==len(codes),'two accounts share one code'
    for v in used:
        if v not in cfg['views']: cfg['views'][v]=b64(secrets.token_bytes(32)); json.dump(cfg,open(cfgfile,'w',encoding='utf8'),ensure_ascii=False,indent=1)
    K={v:base64.b64decode(cfg['views'][v]) for v in used}
    keys=[{'id':a['id'],'name':a['name'],'k':b64(enc(key(a['code']),json.dumps({'view':a['view'],'key':cfg['views'][a['view']]}).encode()))} for a in cfg['accounts']]
    json.dump({'accounts':keys},open(os.path.join(out,'keys.json'),'w',encoding='utf8'),ensure_ascii=False)
    shell=open(os.path.join(HERE,'shell.html'),encoding='utf8').read(); extra={k:open(os.path.join(HERE,k+'.js'),encoding='utf8').read() for k in ('acct','wm','exam','hist')}
    # exercises: address of the teacher's web app (public by nature); empty file = not connected yet
    u=os.path.join(HERE,'exam-url.txt'); url=open(u,encoding='utf8').read().strip() if os.path.exists(u) else ''; extra['exam']=extra['exam'].replace('{{EXAM_URL}}',url)
    # the list of lessons (hub.html) is the front page of the site: same sign-in screen, files next to keys.json
    hub=open(os.path.join(HERE,'hub.html'),encoding='utf8').read(); assert hub.count('<div class="credit">')==1
    face=lambda title,sub,root:shell.replace('{{TITLE}}',title).replace('{{SUB}}',sub).replace('{{ROOT}}',root).replace('{{SALT}}',SALT.hex()).replace('{{ITER}}',str(ITER)).replace('{{LOG}}','1' if url else '')   # the sign-in page says that names and lessons are recorded only once the Sheet is connected
    for v in ('wm','clean'):
        p=os.path.join(out,f'page.{v}.enc')
        if v in used: open(p,'wb').write(enc(K[v],json.dumps({'files':{'index.html':hub.replace('<div class="credit">','<script>'+extra['exam']+'</script>\n<script>'+extra['hist']+'</script>\n'+('<script>'+extra['wm']+'</script>\n' if v=='wm' else '')+'<div class="credit">')},'blobs':[]},ensure_ascii=False).encode()))
        elif os.path.exists(p): os.remove(p)
    open(os.path.join(out,'index.html'),'w',encoding='utf8').write(face('บทเรียน MG ZS EV','สื่อการสอนระบบยานยนต์ไฟฟ้า 19 บท',''))
    for n in sorted(os.listdir(src)):
        d=os.path.join(src,n)
        if not (os.path.isdir(d) and n[:2].isdigit()): continue
        files={};blobs={}
        for root,_,fs in os.walk(d):
            for f in fs:
                p=os.path.join(root,f); rel=os.path.relpath(p,d).replace(os.sep,'/'); b=open(p,'rb').read()
                if len(b)>1_000_000: blobs[rel]=b
                else: files[rel]=b.decode('utf8')
        os.makedirs(os.path.join(out,n),exist_ok=True); keep={'index.html'}
        assert files['index.html'].count('<div class="credit">')==1,n
        for v in used:
            add='<script>'+extra['acct']+'</script>\n<script>'+extra['exam']+'</script>\n'+('<script>'+extra['wm']+'</script>\n' if v=='wm' else '')
            fv=dict(files); fv['index.html']=files['index.html'].replace('<div class="credit">',add+'<div class="credit">')
            open(os.path.join(out,n,f'page.{v}.enc'),'wb').write(enc(K[v],json.dumps({'files':fv,'blobs':list(blobs)},ensure_ascii=False).encode())); keep.add(f'page.{v}.enc')
            for rel,b in blobs.items():
                q=os.path.join(out,n,f'{rel}.{v}.enc'); os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'wb').write(enc(K[v],b)); keep.add(f'{rel}.{v}.enc')
        m=re.search(r'<title>(.*?)</title>',files['index.html']); title=m.group(1) if m else 'MG ZS EV'
        open(os.path.join(out,n,'index.html'),'w',encoding='utf8').write(face(title,'บทที่ '+n[:2]+' '+title.replace(' ของ MG ZS EV','').replace('MG ZS EV: ',''),'../'))
        for root,_,fs in os.walk(os.path.join(out,n)):      # nothing readable or outdated may stay behind
            for f in fs:
                if os.path.relpath(os.path.join(root,f),os.path.join(out,n)).replace(os.sep,'/') not in keep: os.remove(os.path.join(root,f))
        for root,ds,fs in os.walk(os.path.join(out,n),topdown=False):
            if root!=os.path.join(out,n) and not os.listdir(root): os.rmdir(root)
        print(n,len(files),'files',list(blobs),used,os.path.getsize(os.path.join(out,n,f'page.{used[0]}.enc')),'bytes')
    moved(out)
def unpack(out,dst,code):
    raw=key(code); hit=None
    for a in json.load(open(os.path.join(out,'keys.json'),encoding='utf8'))['accounts']:
        try: hit=json.loads(dec(raw,base64.b64decode(a['k'])))
        except Exception: pass
    if not hit: sys.exit('wrong code')
    k=base64.b64decode(hit['key']); v=hit['view']
    for n in sorted(os.listdir(out)):
        p=os.path.join(out,n,f'page.{v}.enc')
        if not os.path.exists(p): continue
        j=json.loads(dec(k,open(p,'rb').read()))
        for rel,t in j['files'].items():
            if rel=='index.html': t=re.sub(r'<script>/\* (?:added while packing|faint watermark).*?</script>\n','',t,flags=re.S)
            q=os.path.join(dst,n,rel); os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'w',encoding='utf8').write(t)
        for rel in j['blobs']:
            q=os.path.join(dst,n,rel); os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'wb').write(dec(k,open(os.path.join(out,n,f'{rel}.{v}.enc'),'rb').read()))
        print('unpacked',n)
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='--unpack': unpack(a[1],a[2],a[3])
    else: pack(a[0],a[1],a[2])
