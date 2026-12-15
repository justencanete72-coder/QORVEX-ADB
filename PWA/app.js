const $=id=>document.getElementById(id);
const KEY='qorvex-adb-log-v1';
function log(message){const items=JSON.parse(localStorage.getItem(KEY)||'[]');items.unshift({message,time:new Date().toLocaleTimeString()});localStorage.setItem(KEY,JSON.stringify(items.slice(0,20)));renderLog()}
function renderLog(){const items=JSON.parse(localStorage.getItem(KEY)||'[]');$('logList').innerHTML=items.length?items.map(x=>`<div class="log-entry"><b>${escapeHtml(x.time)}</b> — ${escapeHtml(x.message)}</div>`).join(''):'<p class="muted">No operations yet.</p>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function refresh(){
 const ua=navigator.userAgent||'Unknown browser';
 $('device').textContent=navigator.userAgentData?.model||(/Android/i.test(ua)?'Android device':'This device');
 $('platform').textContent=(navigator.userAgentData?.platform||navigator.platform||'Platform unavailable')+' · '+(navigator.language||'');
 if(navigator.getBattery){try{const b=await navigator.getBattery();$('battery').textContent=Math.round(b.level*100)+'%';$('charging').textContent=b.charging?'Charging':'Not charging';}catch{$('battery').textContent='Unavailable'}}
 else {$('battery').textContent='Unavailable';$('charging').textContent='Browser does not expose battery data'}
 const m=performance.memory;if(m){$('memory').textContent=Math.round(m.usedJSHeapSize/1048576)+' MB';}else{$('memory').textContent='Unavailable'}
 const c=navigator.connection;if(c){$('network').textContent=c.effectiveType||'Connected';$('networkType').textContent=(c.downlink?c.downlink+' Mbps · ':'')+(c.saveData?'Data saver on':'Network API available')}else{$('network').textContent=navigator.onLine?'Online':'Offline';$('networkType').textContent='Detailed network data unavailable'}
 log('Device dashboard refreshed');
}
$('refresh').addEventListener('click',refresh);
$('profile').value=localStorage.getItem('qorvex-profile')||'balanced';
$('profile').addEventListener('change',e=>{localStorage.setItem('qorvex-profile',e.target.value);log('Saved local profile: '+e.target.value)});
$('clearLog').addEventListener('click',()=>{localStorage.removeItem(KEY);renderLog()});
let installPrompt;$('install').hidden=true;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});
$('install').addEventListener('click',async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('install').hidden=true}});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
refresh();renderLog();
