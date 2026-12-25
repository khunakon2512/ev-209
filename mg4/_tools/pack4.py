#!/usr/bin/env python3
"""Encrypt the MG4 lessons for the public site, the same way as mg-zs-ev/_tools/pack.py (AES-256-GCM, content key wrapped per account).
usage: pack4.py <mg4 source dir> <ev-209 clone> <keys file>
keys file (never committed, never in the project docs) = {"views": {"clean": base64 key, "wm": base64 key}, "accounts": [{"id","name","k"}]}
"k" is made in the teacher's own browser by the setup page (setup4.py): his access code never reaches this machine or the chat.
Only the views of OPEN are written. While the lessons are under review that is "clean" (อาจารย์ผู้ดูแลระบบ)."""
import sys,os,re,json,base64,secrets,zlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
SRC,REPO,KEYS=[os.path.abspath(x) for x in sys.argv[1:4]]; OUT=os.path.join(REPO,'mg4'); T=os.path.join(REPO,'mg-zs-ev','_tools')
SALT,ITER='6d677a732d65762d3230393a726d7574',250000; OPEN=['clean']
rd=lambda p:open(p,encoding='utf8').read()
b64=lambda b:base64.b64encode(b).decode()
def enc(k,b): iv=secrets.token_bytes(12); return iv+AESGCM(k).encrypt(iv,zlib.compress(b,9),None)
if not os.path.exists(KEYS):
    fd=os.open(KEYS,os.O_WRONLY|os.O_CREAT,0o600); os.write(fd,json.dumps({'views':{v:b64(secrets.token_bytes(32)) for v in ('clean','wm')},'accounts':[]}).encode()); os.close(fd)
cfg=json.load(open(KEYS,encoding='utf8'))
def page(ch):      # one self-contained page: fonts and scripts inlined, links between the lessons unchanged
    d=os.path.join(SRC,ch); s=rd(os.path.join(d,'index.html')); L=os.path.join(SRC,'_lib')
    css=re.sub(r'url\(([^)]+)\)',lambda m:'url(data:font/woff2;base64,'+b64(open(os.path.join(L,m.group(1).strip('\'"').lstrip('./')),'rb').read())+')',rd(os.path.join(L,'fonts.css')))
    s=s.replace('<link rel="stylesheet" href="../_lib/fonts.css">','<style>'+css+'</style>')
    s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>/* '+os.path.basename(m.group(1))+' */\n'+rd(os.path.normpath(os.path.join(d,m.group(1)))).replace('</script','<\\/script')+'\n</script>',s)
    assert not re.findall(r'<script src=',s) and s.count('<div class="credit">')==1,ch
    return s
def shell():
    s=rd(os.path.join(T,'shell.html'))
    def r(a,b):
        nonlocal s
        assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
    r('<h1>MG ZS EV</h1>','<h1>MG4</h1>')
    if OPEN==['clean']: r("  var SALT='{{SALT}}'","  C=C.filter(function(x){return x.own});   // under review: only the teacher in charge\n  var SALT='{{SALT}}'")
    r("keys.json').then(function(b){var L=JSON.parse(new TextDecoder().decode(b)).accounts.filter(","keys.json').then(function(b){var A=JSON.parse(new TextDecoder().decode(b)).accounts;if(!A.length)throw new Error('wait');var L=A.filter(")
    r("k.own&&!$('keep').checked?'tab':'keep',k.own?'host':'student',k.n)}).catch(function(err){busy(false);say(","k.own&&!$('keep').checked?'tab':'keep',k.own?'host':'student',k.n)}).catch(function(err){busy(false);say(err&&err.message==='wait'?'บทเรียน MG4 ยังไม่เปิดใช้งาน':")
    # the browser remembers one sign-in for both cars; a sign-in that does not open MG4 yet must stay valid for MG ZS EV
    r("show(1);if(err&&err.message==='code'){drop();say('รหัสที่จำไว้ใช้ไม่ได้แล้ว กรุณาเข้าสู่ระบบใหม่')}else say(","show(1);if(err&&(err.message==='code'||err.message==='wait'))say(err.message==='wait'?'บทเรียน MG4 ยังไม่เปิดใช้งาน':'บทเรียน MG4 อยู่ระหว่างตรวจ เปิดได้เฉพาะอาจารย์ผู้ดูแลระบบ');else say(")
    return s
SH=shell(); acct=rd(os.path.join(T,'acct.js')); wm=rd(os.path.join(T,'wm.js'))
os.makedirs(OUT,exist_ok=True); json.dump({'accounts':[a for a in cfg['accounts'] if a.get('view','clean') in OPEN]},open(os.path.join(OUT,'keys.json'),'w',encoding='utf8'),ensure_ascii=False)
open(os.path.join(OUT,'index.html'),'w',encoding='utf8').write('<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>บทเรียน MG4</title><script>location.replace("00-overview/"+location.search)</script></head><body><p><a href="00-overview/">เปิดบทเรียน MG4</a></p></body></html>')
for n in sorted(x for x in os.listdir(SRC) if x[:2].isdigit()):
    html=page(n); title=re.search(r'<title>(.*?)</title>',html).group(1); d=os.path.join(OUT,n); os.makedirs(d,exist_ok=True)
    for f in os.listdir(d): os.remove(os.path.join(d,f))
    for v in OPEN:
        h=html.replace('<div class="credit">','<script>'+acct+'</script>\n'+('<script>'+wm+'</script>\n' if v=='wm' else '')+'<div class="credit">')
        open(os.path.join(d,f'page.{v}.enc'),'wb').write(enc(base64.b64decode(cfg['views'][v]),json.dumps({'files':{'index.html':h},'blobs':[]},ensure_ascii=False).encode()))
    open(os.path.join(d,'index.html'),'w',encoding='utf8').write(SH.replace('{{TITLE}}',title).replace('{{SUB}}','บทที่ '+n[:2]+' '+re.sub(r'\s*[:·]?\s*MG4\s*(ทั้งคัน:)?\s*','',title,count=1).strip(' :')).replace('{{ROOT}}','../').replace('{{SALT}}',SALT).replace('{{ITER}}',str(ITER)))
    print(n,title,[ (f,os.path.getsize(os.path.join(d,f))) for f in sorted(os.listdir(d))])
