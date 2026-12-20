#!/usr/bin/env python3
"""Encrypt the MG ZS EV lesson pages for a public static host.
usage: pack.py <plain_dir> <out_dir> <access code>        (encrypt every NN-name page)
       pack.py --unpack <out_dir> <plain_dir> <access code> (recover the original files)
AES-256-GCM, key = PBKDF2-HMAC-SHA256(code, salt, 250000). Text files go into page.enc (deflated JSON);
files larger than 1 MB are stored next to it as <name>.enc. The shell index.html holds no lesson content."""
import sys,os,json,zlib,hashlib,secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
ITER=250000
SALT=bytes.fromhex('6d677a732d65762d3230393a726d7574')   # fixed per site so one derived key opens every page
def key(code): return hashlib.pbkdf2_hmac('sha256',code.encode(),SALT,ITER,32)
def enc(k,b): iv=secrets.token_bytes(12); return iv+AESGCM(k).encrypt(iv,zlib.compress(b,9),None)
def dec(k,b): return zlib.decompress(AESGCM(k).decrypt(b[:12],b[12:],None))
SHELL=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shell.html'),encoding='utf8').read()
def pack(src,out,code):
    k=key(code)
    for n in sorted(os.listdir(src)):
        d=os.path.join(src,n)
        if not (os.path.isdir(d) and n[:2].isdigit()): continue
        files={};blobs=[]
        for root,_,fs in os.walk(d):
            for f in fs:
                p=os.path.join(root,f); rel=os.path.relpath(p,d).replace(os.sep,'/'); b=open(p,'rb').read()
                if len(b)>1_000_000: blobs.append(rel); big=b; open(os.path.join(out,n,rel+'.enc'),'wb').write(enc(k,b)) if os.makedirs(os.path.join(out,n,os.path.dirname(rel)),exist_ok=True) is None else None
                else: files[rel]=b.decode('utf8')
        os.makedirs(os.path.join(out,n),exist_ok=True)
        import re
        m=re.search(r'<title>(.*?)</title>',files['index.html']); title=m.group(1) if m else 'MG ZS EV'
        open(os.path.join(out,n,'page.enc'),'wb').write(enc(k,json.dumps({'files':files,'blobs':blobs},ensure_ascii=False).encode()))
        open(os.path.join(out,n,'index.html'),'w',encoding='utf8').write(SHELL.replace('{{TITLE}}',title).replace('{{SALT}}',SALT.hex()).replace('{{ITER}}',str(ITER)))
        # remove plaintext leftovers in the output folder
        keep={'index.html','page.enc'}|{b+'.enc' for b in blobs}
        for root,_,fs in os.walk(os.path.join(out,n)):
            for f in fs:
                rel=os.path.relpath(os.path.join(root,f),os.path.join(out,n)).replace(os.sep,'/')
                if rel not in keep: os.remove(os.path.join(root,f))
        for root,ds,fs in os.walk(os.path.join(out,n),topdown=False):
            if root!=os.path.join(out,n) and not os.listdir(root): os.rmdir(root)
        print(n,len(files),'files',blobs,os.path.getsize(os.path.join(out,n,'page.enc')),'bytes')
def unpack(out,dst,code):
    k=key(code)
    for n in sorted(os.listdir(out)):
        p=os.path.join(out,n,'page.enc')
        if not os.path.exists(p): continue
        j=json.loads(dec(k,open(p,'rb').read()))
        for rel,t in j['files'].items():
            q=os.path.join(dst,n,rel); os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'w',encoding='utf8').write(t)
        for rel in j['blobs']:
            q=os.path.join(dst,n,rel); os.makedirs(os.path.dirname(q),exist_ok=True); open(q,'wb').write(dec(k,open(os.path.join(out,n,rel+'.enc'),'rb').read()))
        print('unpacked',n)
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='--unpack': unpack(a[1],a[2],a[3])
    else: pack(a[0],a[1],a[2])
