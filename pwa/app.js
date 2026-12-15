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

function nativeCall(name,...args){
  if(!window.QorvexNative||typeof window.QorvexNative[name]!=="function") return null;
  try{return JSON.parse(window.QorvexNative[name](...args));}catch(e){return {success:false,message:e.message||"Native bridge error"};}
}
function setBridgeState(text,ready=false){$('bridgeState').textContent=text;$('connection').textContent=ready?'NATIVE BRIDGE READY':'BRIDGE OFFLINE';$('bridgeDot').style.background=ready?'#d8d8d8':'#777';$('bridgeTag').textContent=ready?'SHIZUKU READY':'NOT CONNECTED';$('bridgeTag').className=ready?'tag neutral':'tag warn';}
function checkNative(){
 const status=nativeCall('getStatus');
 if(!status){setBridgeState('Open in Companion APK');$('controlStatus').textContent='Native controls are unavailable in a normal browser tab.';return;}
 if(status.permissionGranted){setBridgeState('Shizuku permission granted',true);const d=nativeCall('getDeviceInfo');if(d){$('device').textContent=d.manufacturer+' '+d.model;$('platform').textContent='Android '+d.androidRelease+' · API '+d.sdk;}readScales();}
 else if(status.shizukuRunning){setBridgeState('Permission required');$('controlStatus').textContent='Tap Grant Shizuku and approve the permission prompt.';}
 else{setBridgeState('Shizuku not running');$('controlStatus').textContent='Start Shizuku, then check the connection again.';}
}
function readScales(){const r=nativeCall('getAnimationScales');if(!r){$('controlStatus').textContent='Open this page inside the QORVEX Companion APK.';return;}if(!r.success){$('controlStatus').textContent=r.message;return;}const v=r.values;$('windowScale').textContent=v.window_animation_scale;$('transitionScale').textContent=v.transition_animation_scale;$('animatorScale').textContent=v.animator_duration_scale;$('controlStatus').textContent='Current Android animation scale values loaded.';}
function applyScale(value){if(!window.QorvexNative){$('controlStatus').textContent='Native companion required.';return;}const label=value==='0.5'?'0.5x':'1.0x';if(!confirm('Apply '+label+' to all three Android animation scales? You can restore 1.0x at any time.'))return;const r=nativeCall('setAnimationScales',value);$('controlStatus').textContent=r?.message||'No response from native companion.';if(r?.success){log('Applied Android animation scales: '+label);readScales();}}
$('nativeRefresh').addEventListener('click',checkNative);$('grantPermission').addEventListener('click',()=>{const r=nativeCall('requestPermission');$('controlStatus').textContent=r?.message||'Open this inside the QORVEX Companion APK.';});$('readScales').addEventListener('click',readScales);$('applyHalf').addEventListener('click',()=>applyScale('0.5'));$('restoreScale').addEventListener('click',()=>applyScale('1.0'));
window.onNativeStatus=checkNative;
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkNative()});
refresh();renderLog();checkNative();
