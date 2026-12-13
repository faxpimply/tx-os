chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(msg==="voll"){
    chrome.windows.get(sender.tab.windowId,w=>chrome.windows.update(w.id,{state:w.state==="fullscreen"?"normal":"fullscreen"}));
    return;
  }
  if(msg==="taste_f"){
    const ziel={tabId:sender.tab.id}, taste={key:"f",code:"KeyF",windowsVirtualKeyCode:70};
    (async()=>{
      await chrome.debugger.attach(ziel,"1.3");
      try{
        await chrome.debugger.sendCommand(ziel,"Input.dispatchKeyEvent",{type:"keyDown",text:"f",...taste});
        await chrome.debugger.sendCommand(ziel,"Input.dispatchKeyEvent",{type:"keyUp",...taste});
      }finally{await chrome.debugger.detach(ziel)}
    })().catch(e=>console.error(e));
    return;
  }
  if(typeof msg==="object"){
    fetch("http://localhost:8080/tipp?an="+(msg.tippt?1:0),{method:"POST"}).catch(()=>{});
    return;
  }
  fetch("http://localhost:8080/poll").then(r=>r.json()).then(reply).catch(()=>reply([]));
  return true;
});
