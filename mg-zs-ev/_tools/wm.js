/* faint watermark over the whole page for the public copy; packed only into the version opened with the public code */
(function(){var D=document,T1='ผศ.คุณากร อนุวัตพาณิชย์',T2='ครุศาสตร์เครื่องกล มทร.ธัญบุรี';
function tile(c,o){var s='<svg xmlns="http://www.w3.org/2000/svg" width="420" height="250"><g transform="rotate(-22 210 125)" fill="'+c+'" fill-opacity="'+o+'" font-family="Noto Sans Thai,Thonburi,Leelawadee UI,Tahoma,sans-serif" text-anchor="middle"><text x="210" y="120" font-size="23" font-weight="700">'+T1+'</text><text x="210" y="146" font-size="16">'+T2+'</text></g></svg>';return 'url("data:image/svg+xml,'+encodeURIComponent(s)+'")'}
function put(){if(D.getElementById('mgWm'))return;var dark=matchMedia('(prefers-color-scheme:dark)').matches,w=D.createElement('div');w.id='mgWm';w.setAttribute('aria-hidden','true');
w.style.cssText='position:fixed;inset:0;z-index:55;pointer-events:none;background-repeat:repeat;background-position:center;background-image:'+tile(dark?'#fff':'#16324a',dark?.085:.09);D.body.appendChild(w)}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',put);else put();
new MutationObserver(function(){put()}).observe(D.documentElement,{childList:true,subtree:true})})();
