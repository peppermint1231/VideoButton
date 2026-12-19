// ==UserScript==
// @name         영상 버튼 · Just Player Pro
// @namespace    local.videobutton
// @version      1.2.0
// @description  웹페이지의 영상마다 Just Player Pro 열기 버튼을 표시합니다.
// @match        https://*/*
// @match        http://*/*
// @run-at       document-end
// @grant        none
// ==/UserScript==
(function(){
'use strict';
if(!/^https?:$/.test(location.protocol)||!document.documentElement)return;
const key=Symbol.for('local.videoButton.all.1');
if(window[key])return;
window[key]=true;
const buttons=new Map();
function direct(v,plain=false){
 if(v.mediaKeys||v.srcObject)return '';
 const s=v.currentSrc||v.src;
 if(!s)return '';
 try{
  const u=new URL(s);
  if(!/^https?:$/.test(u.protocol)||u.username||u.password)return '';
  u.hash='';
  const scheme=u.protocol.slice(0,-1);
  const ext=u.pathname.split('.').pop().toLowerCase();
  const mime=new Map([['mp4','video/mp4'],['webm','video/webm'],['m4v','video/mp4'],['m3u8','application/vnd.apple.mpegurl'],['mpd','application/dash+xml']]).get(ext)||'video/*';
  return 'intent://'+u.href.slice(u.protocol.length+2)+'#Intent;scheme='+scheme+';action=android.intent.action.VIEW;'+(plain?'':'type='+mime+';')+'package=app.justplayerpro.android;end';
 }catch{return '';}
}
function make(v){
 const box=document.createElement('div');
 box.style.cssText='all:initial!important;position:fixed!important;z-index:2147483647!important;display:block!important;';
 const root=box.attachShadow({mode:'closed'});
 const a=document.createElement('a');
 a.style.cssText='display:block;background:#74f6d5;color:#062636;font:bold 14px/42px sans-serif;box-shadow:0 2px 12px #0007;border-radius:24px;padding:0 12px;text-decoration:none;white-space:nowrap;touch-action:manipulation;cursor:pointer';
 a.textContent='▶ Just';
 a.rel='noreferrer noopener';
 const alt=a.cloneNode(false);
 alt.textContent='B';
 alt.title='형식 없이 열기';
 alt.style.background='#ffe599';
 a.textContent='▶ Just';
 const entry={box,url:''};
 root.append(a,alt);
 box.style.setProperty('display','flex','important');
 for(const link of [a,alt]){
 link.href='#';
 link.addEventListener('click',e=>{
  e.stopPropagation();
  const url=direct(v);
  if(!e.isTrusted||!url||!v.isConnected||url!==entry.url){e.preventDefault();schedule();return;}
  e.preventDefault();
  const target=direct(v,link===alt);
  if(!target)return;
  location.href=target;
  if(!v.paused)v.pause();
 });
 }
 return entry;
}
let pending=false, timer=0;
function schedule(){
 if(pending||document.hidden)return;
 pending=true;
 requestAnimationFrame(()=>{pending=false;refresh();});
}
function refresh(){
 const full=document.fullscreenElement;
 const parent=full||document.body;
 const videos=document.querySelectorAll('video');
 const active=new Set();
 if(parent)for(const v of videos){
  if(full&&!full.contains(v))continue;
  const r=v.getBoundingClientRect();
  const right=Math.min(innerWidth,r.right),top=Math.max(0,r.top);
  if(right-Math.max(0,r.left)<138||Math.min(innerHeight,r.bottom)-top<66)continue;
  const css=getComputedStyle(v);
  if(css.visibility!=='visible'||css.opacity==='0')continue;
  const url=direct(v);
  if(!url)continue;
  active.add(v);
  let entry=buttons.get(v);
  if(!entry){entry=make(v);buttons.set(v,entry);}
  entry.url=url;
  const box=entry.box;
  if(box.parentNode!==parent)parent.appendChild(box);
  box.style.setProperty('right',Math.round(innerWidth-right+9)+'px','important');
  box.style.setProperty('top',Math.round(top+9)+'px','important');
 }
 for(const [v,entry] of buttons)if(!active.has(v)){entry.box.remove();buttons.delete(v);}
 if(videos.length&&!timer)timer=setInterval(schedule,1500);
 if(!videos.length&&timer){clearInterval(timer);timer=0;}
}
new MutationObserver(records=>{
 for(const change of records){
  for(const group of [change.addedNodes,change.removedNodes])for(const n of group){
   if(n.nodeType===1&&(n.localName==='video'||n.querySelector('video'))){schedule();return;}
  }
 }
}).observe(document.documentElement,{subtree:true,childList:true});
for(const name of ['loadedmetadata','playing','emptied','fullscreenchange','scroll','resize','visibilitychange','pageshow'])window.addEventListener(name,schedule,{capture:true,passive:true});
schedule();
})();
