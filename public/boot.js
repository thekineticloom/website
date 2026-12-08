// Runs before the page draws. Kept as a file (not inline) so the site's script security policy can block injected scripts.
// 1) Match the device's light/dark setting straight away (no flash of the wrong theme).
try{if(matchMedia('(prefers-color-scheme: light)').matches)document.documentElement.dataset.theme='day'}catch(e){}
// 2) Safety net: if a fresh deploy left this tab with an out-of-date page and nothing showed, reload once.
setTimeout(function(){try{var r=document.getElementById('root');if(r&&(!r.firstElementChild||r.firstElementChild.id==='seo-snapshot')&&!sessionStorage.getItem('tkl-reload')){sessionStorage.setItem('tkl-reload','1');location.reload()}}catch(e){}},5000)
