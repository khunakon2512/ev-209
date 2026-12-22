/* added while packing: shows the signed-in account and a sign-out button inside the "?" panel */
(function(){var D=document,A=window.__mgAcct;if(!A)return;
function row(p){if(p.hidden||p.querySelector('.ac'))return;var w=D.createElement('div'),s=D.createElement('span'),b=D.createElement('button');w.className='sw ac';s.textContent='บัญชี: '+A.name;b.type='button';b.textContent='ออกจากบัญชี';
b.addEventListener('click',function(){try{localStorage.removeItem('mgzs-key')}catch(_){}location.reload()});w.appendChild(s);w.appendChild(b);p.appendChild(w)}
function go(){var p=D.getElementById('mgQp');if(!p)return setTimeout(go,200);new MutationObserver(function(){row(p)}).observe(p,{childList:true,attributes:true,attributeFilter:['hidden']});row(p)}go()})();
