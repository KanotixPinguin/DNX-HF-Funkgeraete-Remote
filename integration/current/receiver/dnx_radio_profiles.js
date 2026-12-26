/* DNX-RADIO-PROFILES-1. Console visibility only; never tune, gain-write or select a profile. */
(function(){
 'use strict';if(window.DNXRadioProfiles)return;
 const PROFILES=window.DNXRadioProfileFamilies||{};
 let last=null,cbApplied=false,hamApplied=false,loading=false,lastLoad=0,loadError='',stopped=false;
 function profile(){
  const running=String(window.currentprofile||'');
  if(running.includes('|')&&!running.includes('[object'))return running;
  // During startup use the native confirmed selection, never a cosmetic menu's highlighted row.
  return document.getElementById('openwebrx-sdr-profiles-listbox')?.value||'';
 }
 function allowed(){return !!window.DNXReceiverRights&&DNXReceiverRights.can('other_tools');}
 function family(){return allowed()?(PROFILES[profile()]||'none'):'none';}
 function cb(){return window.dnxGeorge2;}
 function ham(){return window.dnxHamFunkgeraete;}
 function cbClose(){const a=cb();if(a?.profileUiReady?.())a.profileUiClose();}
 function hamClose(){const a=ham();if(a?.ready?.()){a.zeige(0,false);a.zeige(1,false);}}
 function loadHam(){
  if(ham()||loading||Date.now()-lastLoad<5000)return;
  lastLoad=Date.now();loading=true;loadError='';
  const s=document.createElement('script');s.id='dnx-ham-radios-loader';
  s.src='static/plugins/receiver/dnx_ham_radios.js?v=ham-first-layout-1';
  s.onload=()=>{loading=false;sync();};s.onerror=()=>{loading=false;loadError='HAM-Oberfläche konnte nicht geladen werden';s.remove();};
  (document.head||document.documentElement).appendChild(s);
 }
 function controls(){
  const row=document.getElementById('dnx-master-tool-row');if(!row)return;
  for(let i=0;i<2;i++){
   const id='dnx-master-hamfunkgeraet'+(i+1);let b=document.getElementById(id);
   if(!b){b=document.createElement('button');b.type='button';b.id=id;b.className='openwebrx-button';b.dataset.dnxHamRadio=String(i+1);
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(family()!=='ham')return;const a=ham();if(!a?.ready?.()){loadHam();return;}const g=a.stand().geraete[i];if(g?.offen)a.zeige(i,false);else a.wechseln(i);paint();});
    row.appendChild(b);
   }
   const state=ham()?.stand?.().geraete[i],on=!!state?.offen;
   const label='HAM Funkgerät '+(i+1)+': '+(on?'An':'Aus');if(b.textContent!==label)b.textContent=label;
   b.title=loadError||(i===0?'HAM Funkgerät 1 · Yaesu-Oberfläche':'HAM Funkgerät 2 · Kenwood-Oberfläche');
   const color=on?'rgb(31, 143, 82)':'rgb(102, 102, 102)';
   if(b.style.backgroundColor!==color||b.style.getPropertyPriority('background')!=='important')b.style.setProperty('background',color,'important');
   if(b.style.color!=='rgb(255, 255, 255)'||b.style.getPropertyPriority('color')!=='important')b.style.setProperty('color','#fff','important');
   if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));
  }
 }
 function paint(){controls();try{window.__dnxFunkSync?.();}catch(e){}}
 function sync(){
  if(stopped)return;
  const id=profile(),f=family(),signature=id+'|'+f;
  document.documentElement.setAttribute('data-dnx-radio-family',f);
  if(signature!==last){last=signature;cbApplied=false;hamApplied=false;cbClose();hamClose();}
  if(!cbApplied&&cb()?.profileUiReady?.()){
   cbClose();if(f==='cb'){cb().nurAktiv('3');cb().geraetAn(3);}cbApplied=true;
  }
  if(f==='ham')loadHam();
  if(!hamApplied&&ham()?.ready?.()){
   hamClose();if(f==='ham')ham().wechseln(0);hamApplied=true;
  }
  paint();
 }
 const style=document.createElement('style');style.id='dnx-radio-family-style';style.textContent=`
 html:not([data-dnx-radio-family="cb"]) #dnx-george2,
 html:not([data-dnx-radio-family="cb"]) #dnx-ae6290,
 html:not([data-dnx-radio-family="cb"]) #dnx-profi95,
 html:not([data-dnx-radio-family="cb"]) #dnx-g2-knopf,
 html:not([data-dnx-radio-family="cb"]) #dnx-george2-task,
 html:not([data-dnx-radio-family="cb"]) #dnx-ae6290-task,
 html:not([data-dnx-radio-family="cb"]) #dnx-profi95-task,
 html:not([data-dnx-radio-family="cb"]) [data-dnx-funk],
 html:not([data-dnx-radio-family="ham"]) #fg-geraet-0,
 html:not([data-dnx-radio-family="ham"]) #fg-geraet-1,
 html:not([data-dnx-radio-family="ham"]) #fg-menu,
 html:not([data-dnx-radio-family="ham"]) #fg-leiste,
 html:not([data-dnx-radio-family="ham"]) [data-dnx-ham-radio],
 #fg-geraet-2,#fg-leist-2,#dnx-fg-standalone-btn{display:none!important}
 [data-dnx-ham-radio]{font-size:11px;min-height:28px;border:1px solid #777;border-radius:14px;cursor:pointer;padding:3px 7px;order:50}
 `;(document.head||document.documentElement).appendChild(style);
 window.DNXRadioProfiles={version:'1',family,profile,sync,state:()=>({profile:profile(),family:family(),cbApplied,hamApplied,loading,loadError})};
 document.addEventListener('change',e=>{if(e.target?.id==='openwebrx-sdr-profiles-listbox')sync();},true);
 window.addEventListener('dnx-ham-radio-ui',paint);
 window.addEventListener('pageshow',sync);
 sync();setInterval(sync,300);
})();
