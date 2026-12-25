#!/usr/bin/env python3
"""Make the private page on which the teacher links his existing access code to the MG4 lessons.
usage: setup4.py <ev-209 clone> <keys file> <out.html>
The page works offline: it checks the typed code against the public mg-zs-ev/keys.json (built in), wraps the MG4 content key with it and shows one line to paste into the chat.
The line is the same kind of data that keys.json publishes; the code itself never leaves the browser. The page holds the MG4 content key, so it is for the teacher only."""
import sys,json,os
R,K,O=sys.argv[1:4]
zs=json.load(open(os.path.join(R,'mg-zs-ev','keys.json'),encoding='utf8'))['accounts']; v=json.load(open(K,encoding='utf8'))['views']
data=json.dumps({'zs':[{'id':a['id'],'name':a['name'],'k':a['k']} for a in zs],'v':v},ensure_ascii=False)
H='''<!DOCTYPE html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ตั้งรหัสบทเรียน MG4</title>
<style>:root{color-scheme:light dark;--bg:#eef4f5;--card:#fff;--ink:#12333a;--mute:#5c7278;--line:#cfdcde;--ac:#0b7285;--on:#fff}@media(prefers-color-scheme:dark){:root{--bg:#0f1a1f;--card:#17252b;--ink:#e6f0f2;--mute:#9bb0b6;--line:#2c4048;--ac:#3bc9db;--on:#0c1419}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:var(--bg);color:var(--ink);font:16px/1.6 "Noto Sans Thai",system-ui,sans-serif;display:flex;flex-direction:column}main{flex:1;width:100%;max-width:620px;margin:0 auto;padding:28px 18px}h1{font-size:24px;margin:0 0 6px}p{margin:0 0 14px}.m{color:var(--mute);font-size:14.5px}
.c{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;margin:0 0 14px}label{display:block;font-weight:600;margin:0 0 6px}input,textarea{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--line);border-radius:9px;background:var(--bg);color:var(--ink)}textarea{font:13px/1.5 ui-monospace,monospace;height:108px;resize:none}
button{font:inherit;font-weight:600;padding:10px 18px;border-radius:9px;border:1px solid var(--ac);background:var(--ac);color:var(--on);cursor:pointer;margin-top:12px}button.t{background:none;color:var(--ac);padding:6px 12px;margin:8px 0 0}button:disabled{opacity:.6}.e{color:#c92a2a;margin:10px 0 0;font-weight:600}@media(prefers-color-scheme:dark){.e{color:#ff8787}}.cr{font-size:12.5px;color:var(--mute);text-align:center;padding:8px 10px;border-top:1px solid var(--line)}@media(max-width:600px){.cr{font-size:10.5px;line-height:1.35}}</style></head>
<body><main><h1>ตั้งรหัสบทเรียน MG4</h1><p class="m">ใช้รหัสผ่านอาจารย์ผู้ดูแลระบบอันเดิมของบทเรียน MG ZS EV รหัสไม่ถูกส่งออกจากเครื่องนี้</p>
<form class="c" id="f"><label for="p">1. ใส่รหัสผ่านอาจารย์ผู้ดูแลระบบ</label><input id="p" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="t" type="button" id="s" aria-pressed="false">แสดงรหัส</button><br><button id="g">สร้างข้อความตั้งรหัส</button><p class="e" id="e" role="alert"></p></form>
<div class="c" id="r" hidden><label for="o">2. คัดลอกข้อความนี้ไปวางในแชต</label><textarea id="o" readonly></textarea><button id="cp" type="button">คัดลอก</button> <span id="ok" class="m" role="status"></span><p class="m" style="margin-top:10px">ข้อความนี้ไม่มีรหัสผ่านอยู่ข้างใน เป็นข้อมูลชนิดเดียวกับที่อยู่บนเว็บอยู่แล้ว</p></div>
<p class="m">ไฟล์นี้มีกุญแจของเนื้อหา MG4 เก็บไว้ใช้เอง อย่าส่งต่อ</p></main>
<div class="cr">© 2569 ผศ.คุณากร อนุวัตพาณิชย์ หลักสูตรครุศาสตร์เครื่องกล มทร.ธัญบุรี · สื่อเพื่อการศึกษา สงวนสิทธิ์ ห้ามจำหน่ายหรือเผยแพร่โดยไม่ได้รับอนุญาต</div>
<script>
(function(){var D=__DATA__,SALT='6d677a732d65762d3230393a726d7574',IT=250000,$=function(i){return document.getElementById(i)},S=window.crypto&&crypto.subtle;
function hex(h){return new Uint8Array(h.match(/../g).map(function(x){return parseInt(x,16)}))}function un(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}function b64(a){var s='';a.forEach(function(c){s+=String.fromCharCode(c)});return btoa(s)}
function zl(b){var n=b.length,a=1,c=0,o=new Uint8Array(n+11);o.set([0x78,1,1,n&255,n>>8,~n&255,(~n>>8)&255]);o.set(b,7);b.forEach(function(x){a=(a+x)%65521;c=(c+a)%65521});o.set([c>>8,c&255,a>>8,a&255],n+7);return o}   // zlib, one stored block
if(!S){$('e').textContent='เปิดหน้านี้ในที่นี้ไม่ได้ ให้ดาวน์โหลดไฟล์แล้วเปิดด้วย Chrome หรือ Edge';$('g').disabled=true;return}
$('s').onclick=function(){var h=$('p').type==='password';$('p').type=h?'text':'password';$('s').textContent=h?'ซ่อนรหัส':'แสดงรหัส';$('s').setAttribute('aria-pressed',h)};
$('f').onsubmit=async function(ev){ev.preventDefault();$('e').textContent='';$('r').hidden=true;var c=$('p').value.trim();if(!c){$('e').textContent='ใส่รหัสผ่านก่อน';return}$('g').disabled=true;$('g').textContent='กำลังตรวจรหัส…';
try{var k=await S.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveBits']),raw=await S.deriveBits({name:'PBKDF2',salt:hex(SALT),iterations:IT,hash:'SHA-256'},k,256),K=await S.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']),hit=null;
for(var a of D.zs){var b=un(a.k);try{await S.decrypt({name:'AES-GCM',iv:b.slice(0,12)},K,b.slice(12));hit=a;break}catch(_){}}
if(!hit)$('e').textContent='รหัสนี้ไม่ตรงกับบัญชีใดของบทเรียน MG ZS EV ลองพิมพ์ใหม่';
else if(hit.id!=='host')$('e').textContent='นี่เป็นรหัสของ “'+hit.name+'” ตอนนี้ใช้รหัสของอาจารย์ผู้ดูแลระบบก่อน';
else{var iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await S.encrypt({name:'AES-GCM',iv:iv},K,zl(new TextEncoder().encode(JSON.stringify({view:'clean',key:D.v.clean}))))),o=new Uint8Array(12+x.length);o.set(iv);o.set(x,12);$('o').value='MG4KEY:host:'+b64(o);$('r').hidden=false;$('p').value='';$('ok').textContent=''}}
catch(_){$('e').textContent='ตรวจรหัสไม่สำเร็จ ลองเปิดไฟล์ด้วย Chrome หรือ Edge'}$('g').disabled=false;$('g').textContent='สร้างข้อความตั้งรหัส'};
$('cp').onclick=function(){$('o').select();var d=function(){$('ok').textContent='คัดลอกแล้ว'};(navigator.clipboard?navigator.clipboard.writeText($('o').value):Promise.reject()).then(d,function(){try{document.execCommand('copy')?d():$('ok').textContent='กดค้างที่ข้อความแล้วเลือกคัดลอก'}catch(_){$('ok').textContent='กดค้างที่ข้อความแล้วเลือกคัดลอก'}})};
})();
</script></body></html>'''
D=O; open(D,'w',encoding='utf8').write(H.replace('__DATA__',data.replace('</','<\\/')))
