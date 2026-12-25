/* added while packing: shows the signed-in account and a sign-out button inside the "?" panel */
(function(){var D=document,A=window.__mgAcct;if(!A)return;
function row(p){if(p.hidden||p.querySelector('.ac'))return;var w=D.createElement('div'),s=D.createElement('span'),b=D.createElement('button');w.className='mgr ac';s.textContent='เข้าใช้ในฐานะ: '+A.name;b.type='button';b.textContent='ออกจากบัญชี';
b.addEventListener('click',function(){[localStorage,sessionStorage].forEach(function(s){try{['mgzs-login','mgzs-who','mgzs-pin','mgzs-ex','mgzs-exst','mgzs-lg'].forEach(function(k){s.removeItem(k)})}catch(_){}});location.reload()});w.appendChild(s);w.appendChild(b);p.appendChild(w)}
function go(){var p=D.getElementById('mgQp');if(!p)return setTimeout(go,200);new MutationObserver(function(){row(p)}).observe(p,{childList:true,attributes:true,attributeFilter:['hidden']});row(p)}go()})();
