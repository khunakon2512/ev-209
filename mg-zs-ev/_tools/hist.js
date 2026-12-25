/* back / forward buttons, bottom left on every page: for teaching with the browser in F11 full screen, where its own buttons are hidden. Changing the tab counts as a step too. */
(function(){var D=document,H=history,N=window.navigation,B,F,last=0;if(D.getElementById('mgHist'))return;
var st=D.createElement('style');st.textContent='#mgHist{position:fixed;left:10px;bottom:2px;z-index:60;display:flex;gap:5px}#mgHist button{position:relative;width:38px;height:30px;padding:0;display:grid;place-items:center;border-radius:9px;border:1.5px solid var(--accent,#0b7285);background:var(--card,#fff);color:var(--accent,#0b7285);cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}#mgHist button::after{content:"";position:absolute;inset:-8px -2px -2px}#mgHist button:hover:not(:disabled){background:var(--accent,#0b7285);color:var(--card,#fff)}#mgHist button:disabled{opacity:.4;cursor:default;box-shadow:none}#mgHist svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}@media(max-width:600px){#mgHist{display:none}}@media(max-height:480px){#mgHist{left:6px}#mgHist button{width:34px;height:26px}}@media(min-width:601px){html.fitP .credit{padding-left:100px!important}}@media print{#mgHist{display:none}}';
function mk(t,d,f){var b=D.createElement('button');b.type='button';b.title=t;b.setAttribute('aria-label',t);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';b.onclick=f;return b}
// the browser says whether there is a page to go to; where it does not (old browser, file opened from disk) both buttons stay on
function lab(){var k=false;try{k=!!N&&N.entries().length>0}catch(_){}B.disabled=k&&!N.canGoBack;F.disabled=k&&!N.canGoForward}
function tab(){var t=D.querySelector('.tabs [data-tab][aria-selected=true]');return t?t.dataset.tab:''}
function mine(){return H.state&&typeof H.state==='object'?H.state.mgt:undefined}
// other scripts that rewrite the address must not wipe the remembered tab
var rs=H.replaceState.bind(H);H.replaceState=function(s,t,u){return rs(s==null&&mine()!==undefined?H.state:s,t,u)};
function put(push){var k=tab();if(!k||mine()===k)return;try{if(push&&mine()!==undefined)H.pushState({mgt:k},'');else rs({mgt:k},'')}catch(_){}lab()}
function show(k){var t=k&&k!==tab()&&D.querySelector('.tabs [data-tab="'+k+'"]');if(t)t.click()}
function init(){D.head.appendChild(st);var w=D.createElement('div');w.id='mgHist';w.setAttribute('role','group');w.setAttribute('aria-label','ย้อนกลับและไปข้างหน้า');
 B=mk('ย้อนกลับหน้าที่แล้ว (Alt + ←)','M20 12H4M11 5l-7 7 7 7',function(){H.back()});F=mk('ไปข้างหน้า (Alt + →)','M4 12h16M13 5l7 7-7 7',function(){H.forward()});w.appendChild(B);w.appendChild(F);D.body.appendChild(w);lab();
 if(N&&N.addEventListener)N.addEventListener('currententrychange',lab);addEventListener('pageshow',lab);
 var T=D.querySelector('.tabs');if(!T)return;
 ['pointerdown','keydown','click'].forEach(function(e){addEventListener(e,function(x){if(x.isTrusted)last=Date.now()},true)});
 var k=mine();if(k)show(k);put(false);                                   // came back from another lesson: open the tab that was open
 new MutationObserver(function(){put(Date.now()-last<1500)}).observe(T,{subtree:true,attributes:true,attributeFilter:['aria-selected']});
 addEventListener('popstate',function(){var k=mine();setTimeout(function(){k?show(k):put(false);lab()},0)})}
if(D.readyState==='complete')init();else addEventListener('load',init)})();
