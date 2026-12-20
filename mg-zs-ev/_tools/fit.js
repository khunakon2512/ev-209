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
