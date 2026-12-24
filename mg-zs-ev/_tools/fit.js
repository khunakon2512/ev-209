(function(){var DH=768,D=document.documentElement,saved=[],on=false,busy=false;
function walk(rs,cb){for(var j=0;j<rs.length;j++){var r=rs[j];if(r.cssRules){if(r.media)cb(r);walk(r.cssRules,cb)}}}
function rules(cb){for(var i=0;i<document.styleSheets.length;i++){var rs;try{rs=document.styleSheets[i].cssRules}catch(e){continue}walk(rs,cb)}}
function test(t,w,h){if(!/width|height|orientation/.test(t))return null;var ok=true,m,re=/(min|max)-(width|height)\s*:\s*(\d+)px/g;
while(m=re.exec(t)){var v=m[2]=='width'?w:h,n=+m[3];if(m[1]=='min'?v<n:v>n)ok=false}
if(/orientation\s*:\s*portrait/.test(t))ok=false;return ok}
function fit(){if(busy)return;var iw=innerWidth,ih=innerHeight,b=document.body,want=iw>=640&&iw/ih>=1.2;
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
/* explanation box on the picture. It never repeats what is on screen: it opens only when a tap (or the mouse) changed an information card that is out of sight.
   In the wide layout the side panel rolls to that card instead. The button beside "?" turns the box off (kept in this browser). */
(function(){
var D=document,tip,hideT,timer,snap=null,busy=false,sig=null,tb,toastT,to;
var PEEK='#svS .zn,#svChg .pin,#svIO .io,#svIO .pinc,#svCy .cp,#svPh .phl,#svGnd .zn,#p-flow #svFl .st,#svHow .st,#svGw .zn,#svOt .zn,#svPin .pinc';
var OWN='#svMap,.v3wrap,#mapTip,#v3tip',HK='mgzs-hover';
try{window.MGHOVER=localStorage.getItem(HK)!=='0'}catch(_){window.MGHOVER=true}
function k(){var b=D.body;return b.offsetWidth?b.getBoundingClientRect().width/b.offsetWidth:1}
function mk(){tip=D.createElement('div');tip.id='mgTip';tip.setAttribute('role','status');tip.style.cssText='position:fixed;z-index:60;pointer-events:none;display:none;max-width:310px;min-width:150px;font-size:12px;line-height:1.45;padding:8px 10px;border-radius:10px;background:var(--card,#fff);color:var(--ink,#111);border:1.5px solid var(--accent,#0b7285);box-shadow:0 8px 22px rgba(0,0,0,.28);max-height:62%;overflow:hidden';D.body.appendChild(tip)}
function hide(){clearTimeout(hideT);if(tip)tip.style.display='none'}
function place(x,y){var z=k(),W=innerWidth/z,H=innerHeight/z;tip.style.display='block';var w=tip.offsetWidth,h=tip.offsetHeight,l=x/z+16,t=y/z+16;if(l+w>W-6)l=x/z-w-14;if(l<6)l=6;if(t+h>H-30)t=y/z-h-12;if(t<6)t=6;tip.style.left=l+'px';tip.style.top=t+'px'}
function ctx(t){if(!t||!t.closest||t.closest(OWN))return null;var P=t.closest('section.panel');return P&&t.closest('.stage')&&!t.closest('button,input,select,a')?P:null}
/* cards of the side panel, compared by their words only: running figures are not a change */
function words(c){return c.textContent.replace(/[\d\s.,:%°+\-−–]+/g,'')}
function take(P){var S=P.querySelector('.side'),o=[];if(S)S.querySelectorAll('.card').forEach(function(c){if(!c.querySelector('input,select'))o.push([c,words(c)])});return o}
function changed(s){var best=null,n=0;s.forEach(function(q){var w=words(q[0]);if(w!==q[1]&&q[0].offsetParent&&w.length>n){best=q[0];n=w.length}});return best}
window.MGSEEN=function(c){var r=c.getBoundingClientRect(),S=c.closest('.side'),s=S&&S.scrollHeight>S.clientHeight+2?S.getBoundingClientRect():null,f=D.querySelector('.credit'),B=f?f.getBoundingClientRect().top:innerHeight;if(B<innerHeight*.5)B=innerHeight;
  var t=Math.max(r.top,s?s.top:0,0),b=Math.min(r.bottom,s?s.bottom:B,B);return b-t>=Math.min(90*k(),r.height*.6)};
function clip(c){var cl=c.cloneNode(true);cl.querySelectorAll('.ccx,button,.ref,script,svg').forEach(function(x){x.remove()});cl.querySelectorAll('a').forEach(function(x){var sp=D.createElement('span');sp.textContent=x.textContent;x.parentNode.replaceChild(sp,x)});
  if(cl.textContent.length>420)cl.querySelectorAll('p.note,ol,ul').forEach(function(x,i){if(i>0)x.remove()});
  cl.querySelectorAll('h2,h3').forEach(function(x){x.style.cssText='font-size:13px;margin:0 0 3px'});cl.querySelectorAll('p').forEach(function(x){x.style.margin='3px 0'});cl.querySelectorAll('table').forEach(function(x){x.style.fontSize='11.5px'});return cl.innerHTML}
/* wide layout: roll the side panel to the card; true when it could */
window.MGROLL=function(c){var S=c.closest('.side');if(!S||!D.documentElement.classList.contains('fit16')||S.scrollHeight<=S.clientHeight+2)return false;S.scrollTo({top:S.scrollTop+(c.getBoundingClientRect().top-S.getBoundingClientRect().top)/k()-8,behavior:'smooth'});return true};
function tell(c,x,y,mode){if(!c||window.MGSEEN(c)||mode!=='hover'&&window.MGROLL(c))return hide();
  if(!window.MGHOVER)return hide();if(!tip)mk();clearTimeout(hideT);tip.innerHTML=clip(c);place(x,y);if(mode==='touch')hideT=setTimeout(hide,7000)}
D.addEventListener('pointerdown',function(e){hide();var P=ctx(e.target);snap=P?take(P):null},true);
D.addEventListener('click',function(e){if(busy||!e.isTrusted)return;clearTimeout(timer);var P=ctx(e.target),pk=P&&e.target.closest(PEEK),s=snap,x=e.clientX,y=e.clientY,m=e.pointerType==='mouse'||!e.pointerType?'mouse':'touch';snap=null;
  if(pk&&sig===id(pk)){e.stopPropagation();e.preventDefault();return}   /* the mouse resting on it had already opened it */
  if(P&&s)setTimeout(function(){tell(changed(s),x,y,m)},70)},true);
function id(p){return p.getAttribute('class')+JSON.stringify(p.dataset)}
/* mouse: resting on a hot spot opens its card, as a click would */
D.addEventListener('pointermove',function(e){if(!window.MGHOVER||e.pointerType!=='mouse'||e.buttons)return;var P=ctx(e.target),pk=P&&e.target.closest(PEEK);clearTimeout(timer);
  if(!pk){sig=null;if(tip&&tip.style.display!=='none')hide();return}
  if(sig===id(pk))return;timer=setTimeout(function(){sig=id(pk);var s=take(P);busy=true;pk.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:e.clientX,clientY:e.clientY}));busy=false;tell(changed(s),e.clientX,e.clientY,'hover')},160)},true);
D.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
addEventListener('scroll',function(e){if(tip&&tip.style.display!=='none')hide()},true);
/* the button beside "?" */
function face(){var on=window.MGHOVER;tb.setAttribute('aria-pressed',on);tb.title='กล่องคำอธิบายบนภาพ: '+(on?'เปิดอยู่ กดเพื่อปิด':'ปิดอยู่ กดเพื่อเปิด');tb.setAttribute('aria-label',tb.title);
  tb.innerHTML='<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5h14v9H9.5L6 16.8v-3.3H3z"/>'+(on?'<path d="M6.3 7.6h7.4M6.3 10.4h4.8"/>':'<path d="M2 18.5 18.5 1.8"/>')+'</svg>'}
function say(t){if(!to){to=D.createElement('div');to.id='mgSay';to.setAttribute('role','status');D.body.appendChild(to)}to.textContent=t;to.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){to.hidden=true},2600)}
function btn(){if(D.getElementById('mgHov'))return;tb=D.createElement('button');tb.id='mgHov';tb.type='button';face();D.body.appendChild(tb);
  tb.addEventListener('click',function(e){e.stopPropagation();window.MGHOVER=!window.MGHOVER;try{localStorage.setItem(HK,window.MGHOVER?'1':'0')}catch(_){}face();hide();['mapTip','v3tip'].forEach(function(i){var t=D.getElementById(i);if(t)t.style.display='none'});
    say(window.MGHOVER?'เปิดกล่องคำอธิบายบนภาพแล้ว':'ปิดกล่องคำอธิบายบนภาพแล้ว คำอธิบายยังอยู่ในแผง'+(D.documentElement.classList.contains('fitP')?'ด้านล่างภาพ':'ด้านข้าง'))})}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',btn);else btn();
})();
(function(){document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.tabs button'),t=b&&b.parentNode;if(t&&t.scrollWidth>t.clientWidth)t.scrollTo({left:b.offsetLeft-(t.clientWidth-b.offsetWidth)/2,behavior:'smooth'})})})();
