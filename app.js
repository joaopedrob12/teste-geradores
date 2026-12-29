// Faz o papel do banco e dos downloads quando a página roda como app: tudo fica no IndexedDB do aparelho.
{
// geradores que já vêm preenchidos na primeira abertura
const SEM={"geradores/pa4773": {"fp": "0,8", "v": "380", "hz": "60", "poMin": "3", "tanque": "650", "painel": "DSE 8610 MKII, disjuntor ABB XT7 motorizado", "nome": "Gerador 2 (PA4773)", "serie": "PA4773", "kva": "700", "modelo": "RVW700PRC", "motor": "Volvo TWD1645GE", "alt": "WEG GTA312AI49", "usina": "Usina 2100 kVA (3 x 700 kVA)"},
"geradores/pa4775": {"fp": "0,8", "v": "380", "hz": "60", "poMin": "3", "tanque": "650", "painel": "DSE 8610 MKII, disjuntor ABB XT7 motorizado", "nome": "Gerador 1 (PA4775)", "serie": "PA4775", "kva": "700", "modelo": "RVW700PRC", "motor": "Volvo TWD1645GE", "alt": "WEG GTA312AI47", "usina": "Usina 2100 kVA (3 x 700 kVA)"},
"geradores/pa4776": {"fp": "0,8", "v": "380", "hz": "60", "poMin": "3", "tanque": "650", "painel": "DSE 8610 MKII, disjuntor ABB XT7 motorizado", "nome": "Gerador 3 (PA4776)", "serie": "PA4776", "kva": "700", "modelo": "RVW700PRC", "motor": "Volvo TWD1645GE", "alt": "WEG GTA312AI47", "usina": "Usina 2100 kVA (3 x 700 kVA)"},
"geradores/pa4781": {"fp": "0,8", "v": "380", "hz": "60", "poMin": "3", "tanque": "650", "painel": "DSE 8610 MKII, disjuntor ABB XT7 motorizado", "nome": "Gerador 4 (PA4781)", "serie": "PA4781", "kva": "750", "modelo": "RVW750PRC", "motor": "Volvo TWD1645GE", "alt": "WEG AG10315M120ZI B15T", "usina": "Usina 2250 kVA (3 x 750 kVA)", "fora": "1"}};
// numeração 1 a 4 dada depois: troca os nomes antigos no que já estava salvo
const NUM={PA4775:1,PA4773:2,PA4776:3,PA4781:4};
function renomeia(p,v){const n=JSON.parse(JSON.stringify(v).replace(/Gerador 7[05]0 kVA \((PA47\d\d)\)/g,(m,s)=>NUM[s]?`Gerador ${NUM[s]} (${s})`:m));
 if(p.startsWith('testes/')&&Array.isArray(n.gs)){n.gs.sort((a,b)=>String(a.nome).localeCompare(b.nome,'pt-BR',{numeric:true}));
  if(/^Geradores PA47/.test(n.gnome))n.gnome='Geradores '+n.gs.map(g=>g.nome.replace(/^Gerador /,'')).join(', ').replace(/, ([^,]*)$/,' e $1')}
 return n}
const abre=new Promise((ok,no)=>{const r=indexedDB.open('registro-geradores',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}).then(d=>{try{if(localStorage.getItem('semente'))return d}catch{}
 return new Promise(ok=>{const t=d.transaction('docs','readwrite'),s=t.objectStore('docs');for(const[p,v]of Object.entries(SEM)){const q=s.get(p);q.onsuccess=()=>{if(!q.result)s.put(v,p)}}
 t.oncomplete=()=>{try{localStorage.setItem('semente','1')}catch{}ok(d)};t.onerror=t.onabort=()=>ok(d)})}).then(d=>{try{if(localStorage.getItem('numeros'))return d}catch{}
 return new Promise(ok=>{const t=d.transaction('docs','readwrite'),q=t.objectStore('docs').openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return;if(/^(geradores|testes)\//.test(c.key)){const n=renomeia(c.key,c.value);if(JSON.stringify(n)!==JSON.stringify(c.value))c.update(n)}c.continue()};
 t.oncomplete=()=>{try{localStorage.setItem('numeros','1')}catch{}ok(d)};t.onerror=t.onabort=()=>ok(d)})}).then(d=>{try{if(localStorage.getItem('uso4'))return d}catch{}
 // Gerador 4 fora de uso desde 29/12/2026: marca uma vez, sem mexer em quem já escolheu
 return new Promise(ok=>{const t=d.transaction('docs','readwrite'),s=t.objectStore('docs'),q=s.get('geradores/pa4781');q.onsuccess=()=>{if(q.result&&q.result.fora===undefined)s.put({...q.result,fora:'1'},'geradores/pa4781')};
 t.oncomplete=()=>{try{localStorage.setItem('uso4','1')}catch{}ok(d)};t.onerror=t.onabort=()=>ok(d)})});
abre.catch(()=>{});
const tx=async(modo,f)=>{const d=await abre;return new Promise((ok,no)=>{const t=d.transaction('docs',modo),q=f(t.objectStore('docs'));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no({code:t.error?.name==='QuotaExceededError'?'quota_exceeded':'unavailable'})})};
const subs=new Set,avisa=()=>subs.forEach(f=>f());
const bc='BroadcastChannel'in window?new BroadcastChannel('registro-geradores'):null;if(bc)bc.onmessage=avisa;
const mudou=()=>{avisa();bc?.postMessage(1)};
const meta={fromCache:false,hasPendingWrites:false};
const todos=async pre=>{const d=await abre;return new Promise((ok,no)=>{const l=[],q=d.transaction('docs').objectStore('docs').openCursor(IDBKeyRange.bound(pre,pre+'\uffff'));q.onsuccess=()=>{const c=q.result;if(c){l.push([c.key,c.value]);c.continue()}else ok(l)};q.onerror=()=>no({code:'unavailable'})})};
const ouve=(le,next,err)=>{let vivo=true;const f=()=>le().then(s=>vivo&&next(s),e=>vivo&&err?.(e));subs.add(f);f();return()=>{vivo=false;subs.delete(f)}};
const col=(c,ord,lim)=>({orderBy:(k,d)=>col(c,[k,d],lim),limit:n=>col(c,ord,n),onSnapshot:(n,e)=>ouve(async()=>{let l=(await todos(c+'/')).map(([k,v])=>({id:k.slice(c.length+1),exists:true,data:()=>v,metadata:meta}));if(ord)l.sort((a,b)=>{const x=String(a.data()[ord[0]]??''),y=String(b.data()[ord[0]]??'');return(x<y?-1:x>y?1:0)*(ord[1]==='desc'?-1:1)});if(lim)l=l.slice(0,lim);return{docs:l,metadata:meta}},n,e)});
const db={collection:c=>col(c),doc:p=>({set:async v=>{await tx('readwrite',s=>s.put(v,p));mudou()},delete:async()=>{await tx('readwrite',s=>s.delete(p));mudou()},onSnapshot:(n,e)=>ouve(async()=>{const v=await tx('readonly',s=>s.get(p));return{exists:!!v,data:()=>v,metadata:meta}},n,e)})};
const TIPO={pdf:'application/pdf',csv:'text/csv',json:'application/json'};
async function save({filename,data}){const type=TIPO[filename.split('.').pop()]||'application/octet-stream',f=new File([data],filename,{type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return{status:'saved'}}catch(e){if(e.name==='AbortError')throw{code:'declined'}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return{status:'saved'}}
window.claude={use:async n=>n==='db'?abre.then(()=>db,()=>null):n==='downloads'?{save}:null};
// ---- cópia de segurança e instalação
const $=i=>document.getElementById(i);
const inst=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let pede=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();pede=e;mostra()});addEventListener('appinstalled',()=>{$('inst').hidden=true});
function mostra(){if(inst)return;const b=$('inst');
 if(ios){b.hidden=false;$('inst-t').textContent='Instale antes de registrar: toque em Compartilhar no Safari e depois em Adicionar à Tela de Início. No iPhone, o que for salvo aqui no navegador não aparece no app instalado.';$('inst-b').hidden=true}
 else if(pede){b.hidden=false;$('inst-t').textContent='Instale para abrir pelo ícone e usar sem internet.';$('inst-b').hidden=false}}
const diz=t=>{$('bk-m').textContent=t};
const boa=p=>/^(geradores|testes)\/[\w-]{1,80}$|^config\/criterios$/.test(p);
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const okDoc=(p,v)=>obj(v)&&(!p.startsWith('testes/')||(typeof v.data==='string'&&Array.isArray(v.L)&&v.L.every(obj)&&obj(v.ck)&&obj(v.no)))&&(!p.startsWith('geradores/')||typeof v.nome==='string');
async function importa(txt){let j;try{j=JSON.parse(txt)}catch{}if(j?.formato!=='registro-geradores'||!obj(j.docs))throw 0;
 let l=Object.entries(j.docs);if(l.some(([p,v])=>!boa(p)||!okDoc(p,v)))throw 0;l=l.map(([p,v])=>[p,renomeia(p,v)]);const tem=Object.fromEntries(await todos('')),q=v=>v?.editado||v?.salvo||'';
 const novos=l.filter(([p,v])=>!tem[p]||(p.startsWith('testes/')?q(v)>q(tem[p]):true));await tx('readwrite',s=>{for(const[p,v]of novos)s.put(p.startsWith('geradores/')&&v.fora===undefined&&tem[p]?.fora!==undefined?{...v,fora:tem[p].fora}:v,p)});mudou();
 const c=k=>l.filter(([p])=>p.startsWith(k)).length;return`Cópia lida: ${c('testes/')} testes e ${c('geradores/')} geradores.`}
addEventListener('DOMContentLoaded',()=>{mostra();
 const rota=()=>{$('v-backup').hidden=location.hash!=='#geradores'};rota();addEventListener('hashchange',rota);
 $('inst-b').onclick=async()=>{if(!pede)return;pede.prompt();await pede.userChoice;pede=null;$('inst').hidden=true};
 $('bk-s').onclick=async()=>{try{const docs=Object.fromEntries(await todos(''));const d=new Date,p=n=>String(n).padStart(2,'0');await save({filename:`copia-geradores-${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}.json`,data:JSON.stringify({formato:'registro-geradores',versao:1,docs})});diz('Cópia gerada. Guarde fora deste celular.')}catch(e){if(e?.code!=='declined')diz('Não foi possível gerar a cópia.')}};
 $('bk-f').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{diz(await importa(await f.text()))}catch{diz('Este arquivo não é uma cópia válida do registro. Nada foi alterado.')}};
 navigator.storage?.persist?.().catch(()=>{});
 if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{})});
}
