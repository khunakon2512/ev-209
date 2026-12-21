(function(){var DH=768,D=document.documentElement,saved=[],on=false,busy=false;
function walk(rs,cb){for(var j=0;j<rs.length;j++){var r=rs[j];if(r.cssRules){if(r.media)cb(r);walk(r.cssRules,cb)}}}
function rules(cb){for(var i=0;i<document.styleSheets.length;i++){var rs;try{rs=document.styleSheets[i].cssRules}catch(e){continue}walk(rs,cb)}}
function test(t,w,h){if(!/width|height|orientation/.test(t))return null;var ok=true,m,re=/(min|max)-(width|height)\s*:\s*(\d+)px/g;
while(m=re.exec(t)){var v=m[2]=='width'?w:h,n=+m[3];if(m[1]=='min'?v<n:v>n)ok=false}
if(/orientation\s*:\s*portrait/.test(t))ok=false;return ok}
function fit(){if(busy)return;var vv=window.visualViewport;if(vv&&vv.scale>1.02)return;/* pinch zoom: leave the layout alone until the reader zooms back out */var iw=innerWidth,ih=innerHeight,b=document.body,want=iw>=640&&iw/ih>=1.2;
if(!want){if(on){saved.forEach(function(s){s[0].media.mediaText=s[1]});saved=[];b.style.cssText=b.dataset.css0||'';D.classList.remove('fit16','fitS');on=false}D.classList.add('fitP');cur();return}
DH=ih<560?450:768;D.classList.remove('fitP');D.classList.toggle('fitS',ih<560);
var dw=Math.max(DH<700?940:1280,Math.min(1720,Math.round(DH*iw/ih))),z=Math.min(iw/dw,ih/DH),dh=ih/z;dw=iw/z;
if(!on){b.dataset.css0=b.style.cssText;rules(function(r){var t=r.media.mediaText;if(test(t,1,1)!==null)saved.push([r,t])})}
saved.forEach(function(s){s[0].media.mediaText=test(s[1],dw,dh)?'all':'not all'});
b.style.zoom=z;b.style.width=dw+'px';b.style.height=dh+'px';b.style.minHeight='0';D.classList.add('fit16');on=true;
busy=true;dispatchEvent(new Event('resize'));busy=false;cur()}
function cur(){var c=document.querySelector('.sitenav a.cur'),n=document.querySelector('.sitenav');if(c&&n&&n.scrollWidth>n.clientWidth)n.scrollLeft=c.offsetLeft-n.clientWidth/2;var t=document.querySelector('.tabs [aria-selected=true]'),tb=document.querySelector('.tabs');if(t&&tb&&tb.scrollWidth>tb.clientWidth)tb.scrollLeft=t.offsetLeft-tb.clientWidth/2}
addEventListener('resize',fit);if(document.readyState!='loading')fit();else addEventListener('DOMContentLoaded',fit);addEventListener('load',fit)})();
(function(){function defs(){if(document.getElementById('mgBlk'))return;var s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.position='absolute';
s.innerHTML='<defs><linearGradient id="mgBlk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--card) 97%,var(--accent))"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--card) 80%,var(--accent))"/></linearGradient><linearGradient id="mgHl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--hl) 70%,var(--card))"/><stop offset="1" style="stop-color:var(--hl)"/></linearGradient></defs>';document.body.appendChild(s)}
if(document.body)defs();else addEventListener('DOMContentLoaded',defs)})();
/* status tooltip: click or tap any diagram part to see its name, the tab's live readings, and (for selectable parts) its details */
(function(){
var D=document,tip,timer,lastEl=null,pinned=false,hideT;
var PEEK='#svS .zn,#svChg .pin,#svIO .io,#svIO .pinc,#svCy .cp,#svPh .phl,#svGnd .zn,#p-flow #svFl .st,#svHow .st,#svGw .zn,#svOt .zn,#svPin .pinc';
var OWN='#svMap,.v3wrap,#mapTip,#v3tip';
function k(){var b=D.body;return b.offsetWidth?b.getBoundingClientRect().width/b.offsetWidth:1}
function mk(){tip=D.createElement('div');tip.id='mgTip';tip.setAttribute('role','status');tip.style.cssText='position:fixed;z-index:60;pointer-events:none;display:none;max-width:310px;min-width:150px;font-size:12px;line-height:1.45;padding:8px 10px;border-radius:10px;background:var(--card,#fff);color:var(--ink,#111);border:1.5px solid var(--accent,#0b7285);box-shadow:0 8px 22px rgba(0,0,0,.28);max-height:60vh;overflow:hidden';D.body.appendChild(tip)}
function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function clean(s){return String(s||'').replace(/\s+/g,' ').trim()}
function label(t,svg){
  var el=t,A=svg.getBoundingClientRect(),area=A.width*A.height;
  while(el&&el!==svg){
    if(el.tagName==='g'||el.tagName==='a'){var tx=el.querySelectorAll('text');if(tx.length&&tx.length<=6){var r=el.getBoundingClientRect();if(r.width*r.height<area*0.35){var s=[];for(var i=0;i<tx.length&&s.length<2;i++){var v=clean(tx[i].textContent);if(v&&!/^[\d.,\s%°+\-–]+$/.test(v))s.push(v)}if(s.length)return s.join(' · ')}}}
    el=el.parentNode}
  if(t.tagName==='rect'||t.tagName==='circle'||t.tagName==='ellipse'||t.tagName==='path'||t.tagName==='polygon'){var r=t.getBoundingClientRect();if(r.width*r.height<area*0.35&&r.width>6){var best=[],all=svg.querySelectorAll('text');for(var j=0;j<all.length&&best.length<2;j++){var q=all[j].getBoundingClientRect(),cx=q.left+q.width/2,cy=q.top+q.height/2;if(cx>r.left&&cx<r.right&&cy>r.top&&cy<r.bottom){var v=clean(all[j].textContent);if(v)best.push(v)}}if(best.length)return best.join(' · ')}}
  if(t.tagName==='text'||t.tagName==='tspan'){var v=clean((t.closest('text')||t).textContent);if(v.length>1&&v.length<70)return v}
  return ''}
function rows(P){
  var out=[],seen={};function add(a,b){a=clean(a).replace(/[:：]$/,'');b=clean(b);if(!b||b.length>90||seen[a+b])return;seen[a+b]=1;out.push([a.slice(0,46),b])}
  var S=P.querySelector('.side')||P;
  var pr=[];S.querySelectorAll('button[aria-pressed="true"]').forEach(function(b){var v=clean(b.textContent);if(v&&v.length<40&&pr.length<3)pr.push(v)});
  if(pr.length)add('เลือกอยู่',pr.join(', '));
  S.querySelectorAll('.ro > div').forEach(function(d){var b=d.querySelector('b');if(!b)return;var v=clean(b.textContent),l=clean(d.textContent).replace(v,'');add(l,v)});
  S.querySelectorAll('b[id],span[id],td[id],strong[id],output').forEach(function(b){if(b.closest('.ro')||b.closest('button')||b.querySelector('button,input,select'))return;var v=clean(b.textContent);if(!v)return;var p=b.parentNode,l=clean(p.textContent).replace(v,'');if(l.length>60){var pv=b.previousSibling;l=pv?clean(pv.textContent):''}if(l.length>44)return;add(l,v)});
  S.querySelectorAll('input[type=range]').forEach(function(i){var lb=i.closest('label')||i.parentNode;var l=clean(lb.textContent);if(l.length<60)add(l||'ค่าที่ตั้ง',i.value)});
  if(out.length<3)S.querySelectorAll('table.sp tr').forEach(function(tr){var c=tr.children;if(c.length>=2&&out.length<7)add(c[0].textContent,c[1].textContent)});
  var vd=S.querySelector('.verdict');if(vd)add('ผล',clean(vd.textContent).slice(0,88));
  return out.slice(0,8)}
function body(title,P,extra,hint){
  var h=title?'<b style="font-size:13px">'+esc(title)+'</b>':'';
  if(extra)h+='<div style="margin-top:4px">'+extra+'</div>';
  else{var r=rows(P);if(r.length){h+='<div style="margin-top:4px;color:var(--mute,#666);font-size:11px">สถานะตอนนี้</div><table style="border-collapse:collapse;width:100%">'+r.map(function(x){return'<tr><td style="padding:1px 8px 1px 0;color:var(--mute,#666);vertical-align:top">'+esc(x[0])+'</td><td style="padding:1px 0;font-weight:700;text-align:right">'+esc(x[1])+'</td></tr>'}).join('')+'</table>'}}
  if(hint)h+='<div style="margin-top:4px;color:var(--accent,#0b7285);font-size:11px">'+hint+'</div>';
  return h}
function place(x,y){var z=k(),W=innerWidth/z,H=innerHeight/z;tip.style.display='block';var w=tip.offsetWidth,h=tip.offsetHeight,l=x/z+16,t=y/z+16;if(l+w>W-6)l=x/z-w-14;if(l<6)l=6;if(t+h>H-30)t=y/z-h-12;if(t<6)t=6;tip.style.left=l+'px';tip.style.top=t+'px'}
function hide(){if(tip)tip.style.display='none';lastEl=null;pinned=false}
function ctx(t){if(!t||!t.closest)return null;if(t.closest(OWN))return null;var P=t.closest('section.panel');if(!P)return null;var st=t.closest('.stage');if(!st)return null;var svg=t.closest('svg');if(svg&&svg.closest('button'))return null;return{P:P,st:st,svg:svg,cv:t.tagName==='CANVAS'?t:null}}
function cardOf(P,fn){ // run fn, return html of the side card that changed
  var S=P.querySelector('.side');if(!S)return fn(),'';var cards=[].slice.call(S.querySelectorAll('.card')),before=cards.map(function(c){return c.innerHTML});fn();
  var best=null,bl=0;cards.forEach(function(c,i){if(c.innerHTML!==before[i]&&!c.querySelector('input,select')){var n=c.textContent.length;if(n>bl&&c.offsetParent){best=c;bl=n}}});
  if(!best)return'';var cl=best.cloneNode(true);cl.querySelectorAll('.ccx').forEach(function(x){x.remove()});cl.querySelectorAll('button,a,.ref,script,svg').forEach(function(x){if(x.tagName==='A'){var sp=D.createElement('span');sp.textContent=x.textContent;x.parentNode.replaceChild(sp,x)}else if(x.tagName!=='svg'&&!x.classList.contains('ref'))x.remove();else if(x.classList&&x.classList.contains('ref'))x.remove()});
  var t=clean(cl.textContent);if(t.length>420){cl.querySelectorAll('p.note,ol,ul').forEach(function(x,i){if(i>0)x.remove()})}
  cl.querySelectorAll('h2,h3').forEach(function(x){x.style.cssText='font-size:13px;margin:0 0 3px'});cl.querySelectorAll('p').forEach(function(x){x.style.margin='3px 0'});cl.querySelectorAll('table').forEach(function(x){x.style.fontSize='11.5px'});
  return cl.innerHTML}
function show(e,c,click){
  if(!tip)mk();var t=e.target,title=c.svg?label(t,c.svg):'',inter=c.svg&&getComputedStyle(t).cursor==='pointer'&&getComputedStyle(c.svg).cursor!=='pointer';
  var pk=c.svg&&t.closest&&t.closest(PEEK),extra='';
  if(click){tip.innerHTML=body(title,c.P,'','');} 
  if(pk&&!click){var sig=pk.getAttribute('class')+JSON.stringify(pk.dataset);if(show.sig!==sig){show.sig=sig;show.busy=true;extra=cardOf(c.P,function(){pk.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:e.clientX,clientY:e.clientY}))});show.busy=false;show.html=extra}else extra=show.html||''}
  if(!title&&!extra&&!c.cv&&!click&&(!c.svg||t===c.svg))return hide();
  var h=body(title,c.P,extra,inter&&!pk&&!click?'คลิกเพื่อดูรายละเอียด':'');if(!h)return hide();
  tip.innerHTML=h;place(e.clientX,e.clientY)}
/* โหมดชี้แล้วขึ้น เปิด/ปิดได้ด้วยปุ่มมุมขวาล่าง (จำค่าไว้ในเครื่อง) ปิดแล้วต้องคลิกหรือแตะ */
var HK='mgzs-hover';try{window.MGHOVER=localStorage.getItem(HK)!=='0'}catch(_){window.MGHOVER=true}
function hbtn(){if((matchMedia('(hover:none)').matches&&navigator.maxTouchPoints>0)||D.getElementById('mgHov'))return;var b=D.createElement('button');b.id='mgHov';b.type='button';b.style.cssText='position:fixed;right:8px;bottom:2px;z-index:12;font-size:11px;line-height:1.2;padding:2px 9px;border-radius:999px;cursor:pointer';
function lab(){b.textContent='ชี้แล้วขึ้น: '+(window.MGHOVER?'เปิด':'ปิด');b.setAttribute('aria-pressed',window.MGHOVER);b.title=window.MGHOVER?'ชี้เมาส์ที่ชิ้นส่วนแล้วคำอธิบายขึ้นเอง กดเพื่อปิด':'ต้องคลิกที่ชิ้นส่วนก่อนจึงมีคำอธิบาย กดเพื่อเปิด'}
b.addEventListener('click',function(e){e.stopPropagation();window.MGHOVER=!window.MGHOVER;try{localStorage.setItem(HK,window.MGHOVER?'1':'0')}catch(_){}lab();hide();['mapTip','v3tip'].forEach(function(i){var t=D.getElementById(i);if(t)t.style.display='none'})});lab();D.body.appendChild(b)}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',hbtn);else hbtn();
D.addEventListener('pointermove',function(e){
  if(!window.MGHOVER||e.pointerType!=='mouse'||pinned)return;if(show.ct&&Date.now()-show.ct<5000&&Math.abs(e.clientX-show.cx)+Math.abs(e.clientY-show.cy)<16)return;var c=ctx(e.target);clearTimeout(timer);
  if(!c){if(tip&&tip.style.display!=='none')hide();show.sig=null;return}
  if(tip&&tip.style.display!=='none'&&lastEl===e.target){place(e.clientX,e.clientY);return}
  timer=setTimeout(function(){lastEl=e.target;show(e,c,false)},c.cv?420:130)},true);
D.addEventListener('pointerleave',function(){clearTimeout(timer)},true);
D.addEventListener('click',function(e){
  if(show.busy||!e.isTrusted)return;var c=ctx(e.target);clearTimeout(timer);
  if(!c){if(!e.target.closest||!e.target.closest('#mgTip'))hide();return}
  show.ct=Date.now();show.cx=e.clientX;show.cy=e.clientY;
  var pk0=c.svg&&e.target.closest(PEEK);if(pk0&&show.sig===pk0.getAttribute('class')+JSON.stringify(pk0.dataset)&&show.html){e.stopPropagation();e.preventDefault();if(!tip)mk();pinned=e.pointerType==='touch';return}
  var P=c.P,S=P.querySelector('.side'),cards=S?[].slice.call(S.querySelectorAll('.card')):[],before=cards.map(function(x){return x.innerHTML}),x=e.clientX,y=e.clientY,tg=e.target,title=c.svg?label(tg,c.svg):'';
  setTimeout(function(){if(!tip)mk();var html=cardOf(P,function(){}),ch='';cards.forEach(function(cd,i){if(!ch&&cd.innerHTML!==before[i]&&!cd.querySelector('input,select')&&cd.offsetParent){var cl=cd.cloneNode(true);cl.querySelectorAll('button,.ref').forEach(function(z){z.remove()});cl.querySelectorAll('h2,h3').forEach(function(z){z.style.cssText='font-size:13px;margin:0 0 3px'});cl.querySelectorAll('p').forEach(function(z){z.style.margin='3px 0'});ch=cl.innerHTML}});
    var h=body(ch?'':title,P,ch,'');if(!h)return hide();tip.innerHTML=h;place(x,y);pinned=e.pointerType!=='mouse'&&!(e.detail&&matchMedia('(hover:hover)').matches);clearTimeout(hideT);if(pinned)hideT=setTimeout(hide,9000)},70)},true);
D.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
addEventListener('scroll',hide,true);
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.tabs button,.sitenav a');if(b)hide()});
})();
(function(){document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.tabs button'),t=b&&b.parentNode;if(t&&t.scrollWidth>t.clientWidth)t.scrollTo({left:b.offsetLeft-(t.clientWidth-b.offsetWidth)/2,behavior:'smooth'})})})();
