const home="http://localhost:8080/", istTX=location.host==="localhost:8080";
let wahl=null;
// Manche Seiten (z. B. ZDF) haben winzige oder leere Links: dann zählt die Kachel drumherum
function flaeche(e){
  let r=e.getBoundingClientRect(), p=e;
  for(let i=0;i<4&&(r.width<40||r.height<30)&&p.parentElement;i++){p=p.parentElement;r=p.getBoundingClientRect()}
  return r;
}
// Eigener Rahmen über der Seite, weil outline oft abgeschnitten wird
const rahmen=document.createElement("div");
rahmen.style.cssText="position:fixed;pointer-events:none;z-index:2147483646;border:5px solid #fff;border-radius:12px;box-shadow:0 0 0 3px #000a;box-sizing:border-box;display:none";
function folge(){
  if(!wahl||!wahl.isConnected) return void(rahmen.style.display="none");
  const r=flaeche(wahl);
  Object.assign(rahmen.style,{display:"block",left:r.left-6+"px",top:r.top-6+"px",width:r.width+12+"px",height:r.height+12+"px"});
}
setInterval(folge,150);
function markiere(e){
  wahl=e;
  if(!rahmen.isConnected) document.documentElement.append(rahmen);
  e.scrollIntoView({block:"center",inline:"center",behavior:"smooth"});
  folge();
}
const suchURL=location.hostname.endsWith("zdf.de")?"https://www.zdf.de/suche?q=":location.hostname.endsWith("ardmediathek.de")?"https://www.ardmediathek.de/suche/":null;
const istSuche=e=>/such|search/i.test([e.textContent,e.getAttribute("aria-label"),e.getAttribute("href"),e.getAttribute("title"),e.getAttribute("placeholder")].join(" ").slice(0,200));
if(suchURL){
  const k=document.createElement("button");k.id="tx-suche";k.textContent="Suche (TX)";
  k.style.cssText="position:fixed;right:16px;bottom:16px;z-index:2147483645;padding:12px 18px;border:0;border-radius:99px;background:#261f4a;color:#fff;font:700 15px system-ui;cursor:pointer";
  k.onclick=()=>{eingabe=null;if(!tipp) tastatur()};
  document.documentElement.append(k);
}
const tasten=[[..."1234567890"],[..."qwertzuiop"],[..."asdfghjklö"],[..."yxcvbnmäüß"],["Leer","Löschen","Suchen"]];
let tipp=null;
const istYT=location.hostname.endsWith("youtube.com");
let eingabe=null;
function suche(q){
  const host=location.hostname;
  const url=istTX||istYT?"https://www.youtube.com/results?search_query=":suchURL||(host.endsWith("netflix.com")?"https://www.netflix.com/search?q=":null);
  if(tipp) zu();
  if(url) return void(location.href=url+encodeURIComponent(q));
  const feld=eingabe?.isConnected?eingabe:[...document.querySelectorAll("input[type=search],input[type=text],input:not([type])")].find(e=>e.offsetWidth>20);
  if(!feld) return;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(feld,q);
  feld.focus(); feld.dispatchEvent(new Event("input",{bubbles:true}));
  feld.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,bubbles:true}));
  feld.form?.requestSubmit();
}
function zeichne(){
  tipp.feld.textContent=tipp.text||"Suche …";
  tipp.knoepfe.forEach((reihe,y)=>reihe.forEach((k,x)=>{
    const an=y===tipp.y&&x===tipp.x;
    k.style.background=an?"#fff":"#3a3166"; k.style.color=an?"#000":"#fff";
  }));
}
const melde=an=>chrome.runtime.sendMessage({tippt:an});
if(document.visibilityState==="visible") melde(false);
function zu(){melde(false);tipp.box.remove();tipp=null}
function druecke(t){
  if(t==="Suchen"){const q=tipp.text.trim();if(q) suche(q);return}
  if(t==="Löschen") tipp.text=tipp.text.slice(0,-1);
  else tipp.text+=t==="Leer"?" ":t;
  zeichne();
}
// Auch wenn die Seite selbst ein Suchfeld öffnet, soll das Handy die Tastatur zeigen
const istFeld=e=>e?.matches?.("input[type=search],input[type=text],input:not([type])");
addEventListener("focusin",e=>{if(istFeld(e.target)){eingabe=e.target;melde(true)}});
addEventListener("focusout",e=>{if(istFeld(e.target)&&!tipp)melde(false)});
function setze(feld,wert){
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(feld,wert);
  feld.dispatchEvent(new Event("input",{bubbles:true}));
}
function tastatur(){
  melde(true);
  const neu=(tag,css,text)=>{const e=document.createElement(tag);e.style.cssText=css;if(text) e.textContent=text;return e};
  const box=neu("div","position:fixed;left:50%;bottom:4vh;transform:translateX(-50%);z-index:2147483647;background:#14102bf5;padding:20px;border-radius:20px;font:700 22px system-ui;color:#fff;width:640px;max-width:94vw;box-sizing:border-box");
  const feld=neu("div","padding:12px 16px;margin-bottom:14px;border-radius:12px;background:#261f4a;white-space:pre;overflow:hidden");
  box.append(feld);
  const knoepfe=tasten.map((reihe,y)=>{
    const zeile=neu("div","display:flex;gap:6px;margin-top:6px");box.append(zeile);
    return reihe.map((t,x)=>{
      const k=neu("button","flex:1;height:48px;border:0;border-radius:10px;font:inherit;cursor:pointer",t);
      k.onclick=()=>{tipp.y=y;tipp.x=x;druecke(t)};
      zeile.append(k);return k;
    });
  });
  document.documentElement.append(box);
  tipp={box,feld,knoepfe,text:"",x:0,y:1};
  zeichne();
}
function tippen(c){
  if(c==="back") return zu();
  if(c==="ok") return druecke(tasten[tipp.y][tipp.x]);
  if(c==="up") tipp.y=Math.max(0,tipp.y-1);
  if(c==="down") tipp.y=Math.min(tasten.length-1,tipp.y+1);
  tipp.x=Math.min(tipp.x,tasten[tipp.y].length-1);
  const n=tasten[tipp.y].length;
  if(c==="left") tipp.x=(tipp.x+n-1)%n;
  if(c==="right") tipp.x=(tipp.x+1)%n;
  zeichne();
}
const wahlKnopf=a=>a.textContent.startsWith("← TX")||a.textContent.startsWith("↩")?a:null;
function youtubeMenue(c){
  const sichtbar=e=>{const r=flaeche(e);return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden"};
  const alle=q=>[...document.querySelectorAll(q)].filter(sichtbar);
  const popup=alle("ytd-popup-container ytd-compact-link-renderer, ytd-popup-container ytd-account-item-renderer");
  const liste=!istYT?alle("a[href],button,[role=button],[role=tab],input[type=search],input[type=text],input:not([type])").filter(a=>a!==wahlKnopf(a)&&flaeche(a).width>30&&flaeche(a).height>20):popup.length?popup:[
    ...alle('a[href^="/watch"],a[href^="/shorts/"]').filter(a=>a.offsetWidth>100&&a.offsetHeight>60),
    ...alle("ytd-guide-entry-renderer a, ytd-mini-guide-entry-renderer a, #avatar-btn, input[name=search_query]")
  ];
  if(!liste.length) return;
  if(!liste.includes(wahl)) return markiere(liste.find(a=>a.getBoundingClientRect().top>=0)||liste[0]);
  if(c==="ok"&&suchURL&&istSuche(wahl)){eingabe=null;return tastatur()}
  if(c==="ok"&&wahl.tagName==="INPUT") {eingabe=wahl;return tastatur()}
  if(c==="ok") return (wahl.querySelector("a,tp-yt-paper-item,paper-icon-item")||wahl).click();
  const mitte=e=>{const r=flaeche(e);return [r.x+r.width/2,r.y+r.height/2]};
  const [x,y]=mitte(wahl), [dx,dy]={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[c];
  let ziel=null, best=Infinity;
  for(const a of liste){
    const [ax,ay]=mitte(a), vor=(ax-x)*dx+(ay-y)*dy, quer=Math.abs((ax-x)*dy)+Math.abs((ay-y)*dx);
    if(vor>20&&vor+quer*3<best){best=vor+quer*3;ziel=a}
  }
  if(ziel) markiere(ziel);
}
function ausfuehren(c){
  if(c.startsWith("text:")){if(tipp){tipp.text=c.slice(5);zeichne()}else if(istFeld(document.activeElement))setze(document.activeElement,c.slice(5));return}
  if(c.startsWith("such:")) return suche(c.slice(5));
  if(c==="gross") return void(istTX||chrome.runtime.sendMessage("taste_f"));
  if(istTX) return window.postMessage({tx:c},location.origin);
  if(tipp&&c!=="home") return tippen(c);
  if(location.hostname.endsWith("youtube.com")){
    const imVideo=location.pathname==="/watch"||location.pathname.startsWith("/shorts/");
    const avatar=document.querySelector("#avatar-btn"), menue=document.querySelector("ytd-popup-container ytd-multi-page-menu-renderer");
    if(c==="back"&&menue&&menue.getBoundingClientRect().height>0) return void avatar?.click();
    if(c==="back") return history.back();
    if(!imVideo&&["up","down","left","right","ok"].includes(c)) return youtubeMenue(c);
  }
  if(c==="home") return void(location.href=home);
  if(!istYT){
    if(c==="back") return history.back();
    const film=[...document.querySelectorAll("video")].some(v=>!v.muted&&!v.loop&&v.clientWidth>innerWidth*0.6);
    if(!film&&["up","down","left","right","ok"].includes(c)) return youtubeMenue(c);
  }
  const v=[...document.querySelectorAll("video")].sort((a,b)=>b.clientWidth-a.clientWidth)[0];
  if(!v) return;
  if(c==="play"||c==="ok") v.paused?v.play():v.pause();
  if(c==="up") v.volume=Math.min(1,v.volume+0.1);
  if(c==="down") v.volume=Math.max(0,v.volume-0.1);
  // Netflix bricht beim direkten Spulen ab
  if((c==="left"||c==="right")&&!location.host.includes("netflix")) v.currentTime+=c==="left"?-10:10;
}
if(istTX) addEventListener("message",e=>{if(e.source===window&&e.data?.txVoll)chrome.runtime.sendMessage("voll")});
if(istTX||location.hostname!=="localhost"){
  if(!istTX){
    const b=document.createElement("button");b.textContent="← TX OS";
    b.style.cssText="position:fixed;left:16px;bottom:16px;z-index:2147483647;padding:10px 16px;border:0;border-radius:99px;background:#261f4a;color:#fff;font:700 14px system-ui;cursor:pointer;opacity:.75";
    b.onclick=()=>location.href=home;document.documentElement.append(b);
    const z=b.cloneNode();z.textContent="↩ Zurück";z.style.left="120px";
    z.onclick=()=>history.back();document.documentElement.append(z);
  }
  setInterval(()=>{
    if(document.visibilityState!=="visible")return;
    chrome.runtime.sendMessage("poll",l=>(l||[]).forEach(ausfuehren));
  },500);
}
