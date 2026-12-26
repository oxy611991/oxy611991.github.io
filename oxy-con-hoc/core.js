/* Oxy Hub · lõi dùng chung · © 2026 OXY_YOUR BREATH · @oxy_yourbreath
   Bản quyền thuộc OXY_YOUR BREATH. Vui lòng không sao chép giao diện và mã nguồn. */
(function(){
'use strict';
const ED=window.OXY_EDITION||'full', VER=window.OXY_VER||'1.0.0', SHARE=ED==='share';
const O=window.OXY={ED,VER,SHARE,M:{}};
/* ---------- tiện ích ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,(b||1)-1,c||1)};
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date());
const dow=s=>parse(s).getDay();                       // 0 = Chủ nhật
const WD=['CN','T2','T3','T4','T5','T6','T7'];
const WDL=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'];
const fmt=s=>{if(!s)return '';const d=parse(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear()};
const fmtS=s=>{if(!s)return '';const d=parse(s);return pad(d.getDate())+'/'+pad(d.getMonth()+1)};
const dayLabel=s=>{const t=today();const p=s===t?'Hôm nay, ':s===addD(t,1)?'Ngày mai, ':s===addD(t,-1)?'Hôm qua, ':'';return p+WDL[dow(s)]+' '+fmt(s)};
const weekStart=s=>{const w=dow(s);return addD(s,w===0?-6:1-w)};   // tuần bắt đầu thứ hai
const diffD=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const sum=(a,f=x=>x)=>a.reduce((s,x)=>s+(+f(x)||0),0);
const hm=m=>{m=Math.round(+m||0);if(m<60)return m+' phút';const h=Math.floor(m/60),r=m%60;return h+' giờ'+(r?' '+r+' phút':'')};
const dl=(name,text,type='application/json')=>{const b=new Blob([text],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
const dlBlob=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
let tT;function toast(m,ms=2600){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(tT);tT=setTimeout(()=>t.hidden=true,ms)}
const I={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
 today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
 mine:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
 kid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
 study:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
 report:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
 set:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
 left:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
 right:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 speak:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>'
};
Object.assign(O,{$,$$,esc,pad,iso,parse,addD,today,dow,WD,WDL,fmt,fmtS,dayLabel,weekStart,diffD,uid,sum,hm,dl,dlBlob,toast,I});

/* ---------- danh mục cố định ---------- */
const COLORS=['#1F5FAD','#E07A1F','#9C3FB8','#C2185B','#00897B','#6D4C41','#3949AB','#3DAA35'];
const SUBJ=[ // môn của con: tên, màu
 ['Tiếng Anh','#1F5FAD'],['Toán','#E07A1F'],['Tiếng Việt','#C2185B'],['Khoa học','#00897B'],
 ['Nếp sinh hoạt','#6D4C41'],['Năng khiếu','#9C3FB8'],['Thể thao','#3949AB'],['Thói quen','#3DAA35']];
const SKILLS=['Nghe','Nói','Đọc','Viết','Từ vựng','Ngữ pháp','Đọc truyện'];
const AREAS=['Công việc chính','Thuế','Hộ kinh doanh','Nội dung và kênh','Tự học','Sự nghiệp','Gia đình','Khác'];
const HABITS=[ // 4 thói quen mặc định cho mỗi con
 ['📚 Đọc sách 15 đến 30 phút','Tiếng Việt',20],['✏️ Chép 1 thành ngữ, tục ngữ','Tiếng Việt',5],
 ['🔢 2 bài toán trình bày đủ bước','Toán',15],['🌏 Viết tiếng Anh mỗi ngày','Tiếng Anh',10,'Viết']];
const CHANNELS=['Oxy','Yejinhand','Breathe & Learn','DA3 ngôn tình','Shopee Affiliate'];
O.K={COLORS,SUBJ,SKILLS,AREAS,HABITS,CHANNELS};
/* các môn tự học mặc định */
O.DEFC=[
 {id:'IELTS',name:'IELTS 7.0',parts:['Listening','Reading','Writing','Speaking','Vocabulary','Grammar','Pronunciation'],exam:'',target:'7.0',wk:600,mock:'band'},
 {id:'ACCA',name:'ACCA 2027',parts:['EPSM','E2','E4','DTI','E5'],exam:'2027-09-07',target:'50',wk:480,mock:'pct'},
 {id:'SAP',name:'SAP FI và Power BI',parts:['SAP FI (C_TS4FI)','Power BI','Excel','SQL'],exam:'',target:'',wk:300,mock:'pct'},
 {id:'QBX',tab:'QuickBooks/Xero',name:'QuickBooks và Xero',parts:['QuickBooks Online','Xero','Portfolio'],exam:'',target:'',wk:180,mock:'pct',
  certs:[{id:'qbo',name:'QuickBooks Online Certification Level 1 (QuickBooks ProAdvisor)',at:''},{id:'xero',name:'Xero Advisor certification',at:''}],
  plan:[[31,'QuickBooks Online','QuickBooks Online ProAdvisor Level 1, session 1: navigation, company setup and chart of accounts'],[32,'QuickBooks Online','QuickBooks Online ProAdvisor Level 1, session 2: customers, sales and invoicing'],[33,'QuickBooks Online','QuickBooks Online ProAdvisor Level 1, session 3: vendors, expenses and bills'],[34,'QuickBooks Online','QuickBooks Online ProAdvisor Level 1, session 4: banking, bank feeds and bank reconciliation'],[35,'QuickBooks Online','QuickBooks Online ProAdvisor Level 1, session 5: reports, month-end close and the Level 1 certification exam'],
   [36,'Xero','Xero Advisor, session 1: navigation, organisation setup and chart of accounts'],[37,'Xero','Xero Advisor, session 2: invoices, bills and contacts'],[38,'Xero','Xero Advisor, session 3: bank reconciliation'],[39,'Xero','Xero Advisor, session 4: Profit and Loss, Balance Sheet and the certification assessment'],[40,'Portfolio','Portfolio: one case study of a month-end close in QuickBooks or Xero']].map(([n,part,t])=>({n,part,t,d:'',dur:60,done:''}))}];
O.courses=()=>{if(!S.goals.courses){S.goals.courses=JSON.parse(JSON.stringify(O.DEFC));S.goals.qbx=1}
 /* 1.3.1: thêm thẻ QuickBooks và Xero cho dữ liệu cũ, một lần, giữ nguyên 3 thẻ đã có */
 if(!S.goals.qbx){if(!S.goals.courses.some(c=>c.id==='QBX'))S.goals.courses.push(JSON.parse(JSON.stringify(O.DEFC.find(c=>c.id==='QBX'))));S.goals.qbx=1;save('goals')}
 return S.goals.courses};
O.subjColor=s=>(SUBJ.find(x=>x[0]===s)||[0,'#5B6B5B'])[1];

/* ---------- kho dữ liệu chung (IndexedDB, dạng chữ) ---------- */
const DBN=SHARE?'oxyhub_share':'oxyhub', KEYS=['meta','people','items','done','logs','vocab','reads','notes','videos','money','ideas','mocks','goals','settings','arch','legacy','areas','reward','aff'];
let S={}, db=null, useLS=false;
const dirty=new Set();
function blank(){
 const kid={id:'c1',name:'Con',role:'child',color:COLORS[1],grade:3,level:1};
 const ppl=SHARE?[kid]:[{id:'me',name:'Mình',role:'me',color:COLORS[0]},kid];
 return {meta:{v:2,created:new Date().toISOString(),ed:ED},people:ppl,items:habitItems('c1'),done:{},logs:[],vocab:[],reads:{},notes:{},videos:[],money:[],ideas:[],mocks:[],
  goals:{kidEn:{Nghe:150,'Nói':60,'Đọc':90,'Viết':60,'Từ vựng':60,'Ngữ pháp':40,'Đọc truyện':90},study:{IELTS:600,ACCA:480,SAP:300}},
  settings:{mods:{cong:!SHARE,mine:!SHARE,kid:true,study:!SHARE},theme:'auto',big:false,filter:'all',lastBak:today(),sync:{url:''}},arch:{},legacy:{},areas:AREAS.slice(),reward:{},aff:[]};
}
function habitItems(who){return HABITS.map(([t,s,m,sk])=>({id:uid(),who,kind:'habit',title:t,area:s,sub:sk||'',date:today(),time:'',dur:m,rep:{t:'daily'},note:''}))}
O.habitItems=habitItems;
function idbOpen(){return new Promise((res,rej)=>{if(!('indexedDB' in window))return rej('no idb');const r=indexedDB.open(DBN,2);
 r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('rec'))d.createObjectStore('rec')}; // bản 1.1.0 thêm kho ghi âm, giữ nguyên dữ liệu cũ
 r.onblocked=()=>toast('Bạn đóng các thẻ Oxy khác đang mở rồi tải lại trang nhé',6000);
 r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{try{d.close()}catch(e){}};res(d)};r.onerror=()=>rej(r.error)})}
/* kho ghi âm giọng đọc của con: mỗi truyện giữ lần đầu và lần mới nhất */
const recTx=(mode,fn)=>new Promise((res,rej)=>{if(!db)return rej(new Error('no db'));const tx=db.transaction('rec',mode);const st=tx.objectStore('rec');let out;const q=fn(st);if(q)q.onsuccess=()=>out=q.result;tx.oncomplete=()=>res(out);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)});
O.rec={
 ok:()=>!!db&&!useLS,
 put:(k,v)=>recTx('readwrite',st=>st.put(v,k)),
 get:k=>recTx('readonly',st=>st.get(k)),
 del:k=>recTx('readwrite',st=>st.delete(k)),
 keys:()=>recTx('readonly',st=>st.getAllKeys()),
 all:()=>new Promise((res,rej)=>{if(!db)return res([]);const out=[];const tx=db.transaction('rec','readonly');const c=tx.objectStore('rec').openCursor();c.onsuccess=()=>{const cu=c.result;if(cu){out.push([cu.key,cu.value]);cu.continue()}};tx.oncomplete=()=>res(out);tx.onerror=()=>rej(tx.error)})
};
function idbGetAll(){return new Promise((res,rej)=>{const out={};const tx=db.transaction('kv','readonly');const st=tx.objectStore('kv');const c=st.openCursor();c.onsuccess=()=>{const cu=c.result;if(cu){out[cu.key]=cu.value;cu.continue()}else res(out)};c.onerror=()=>rej(c.error)})}
function idbPut(pairs){return new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');const st=tx.objectStore('kv');for(const[k,v]of pairs)st.put(v,k);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}
async function load(){
 let raw={};
 try{db=await idbOpen();raw=await idbGetAll()}catch(e){useLS=true;for(const k of KEYS){const v=localStorage.getItem(DBN+'.'+k);if(v!=null)raw[k]=v}}
 const b=blank(),fresh=!raw.meta;
 for(const k of KEYS){try{S[k]=raw[k]!=null?JSON.parse(raw[k]):b[k]}catch(e){S[k]=b[k]}}
 const dm=Object.assign({},b.settings.mods);S.settings=Object.assign(b.settings,S.settings||{});S.settings.mods=Object.assign(dm,S.settings.mods||{}); // giữ phần mới (như Cổng) khi nâng cấp từ bản cũ
 S.goals=Object.assign(b.goals,S.goals||{});
 if(!Array.isArray(S.areas)||!S.areas.length)S.areas=AREAS.slice();
 if(!Array.isArray(S.aff))S.aff=[];
 migrate(fresh);
 if(fresh){for(const k of KEYS)dirty.add(k);await flush()}
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
}
/* nâng cấp dữ liệu từ bản 1.0.0: giữ hết truyện đã đọc, đổi số sao cũ thành sao để đổi quà */
function migrate(fresh){
 if(!S.reward||typeof S.reward!=='object'||Array.isArray(S.reward))S.reward={};
 if(fresh||(S.meta&&S.meta.v>=2))return;
 for(const[c,rd]of Object.entries(S.reads||{})){
  const w=S.reward[c]=S.reward[c]||{earned:0,spent:0,own:[],placed:[],badges:[],days:[],log:[]};
  let n=0;for(const x of Object.values(rd)){if(x&&x.stars){x.qz=x.qz||{best:x.best||0,tot:0,last:x.last||''};n+=x.stars*2}}
  if(n&&!w.migrated){w.earned+=n;w.migrated=true;w.log.push({d:today(),n,why:'Sao từ các truyện đã đọc ở bản cũ'})}
 }
 S.meta=Object.assign({},S.meta,{v:2,up:'1.1.0'});
 dirty.add('reward');dirty.add('reads');dirty.add('meta');setTimeout(flush,50);
}
let sT;
function save(...keys){for(const k of keys)dirty.add(k);if(keys.some(k=>k!=='settings'))markPending();clearTimeout(sT);sT=setTimeout(flush,250)}
async function flush(){
 if(!dirty.size)return;const ks=[...dirty];dirty.clear();
 const pairs=ks.map(k=>[k,JSON.stringify(S[k])]);
 try{if(useLS)throw 0;await idbPut(pairs)}catch(e){try{for(const[k,v]of pairs)localStorage.setItem(DBN+'.'+k,v)}catch(x){toast('Máy hết chỗ lưu. Bạn xuất file sao lưu rồi thu gọn dữ liệu năm cũ nhé.',5000)}}
}
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
O.S=()=>S;O.save=save;O.flush=flush;O.blank=blank;O.KEYS=KEYS;
O.replaceAll=async obj=>{const b=blank();for(const k of KEYS)S[k]=obj[k]!=null?obj[k]:b[k];migrate(false);const dm=Object.assign({},b.settings.mods);S.settings=Object.assign(b.settings,S.settings);S.settings.mods=Object.assign(dm,S.settings.mods);for(const k of KEYS)dirty.add(k);await flush()};

/* ---------- người ---------- */
O.people=()=>S.people;
O.kids=()=>S.people.filter(p=>p.role==='child');
O.person=id=>S.people.find(p=>p.id===id)||{id,name:'?',color:'#888'};
O.me=()=>S.people.find(p=>p.role==='me');

/* ---------- lịch lặp lại và việc theo ngày ---------- */
function occurs(it,d){
 if(it.status==='done'&&!it.rep)return false;
 const r=it.rep||{t:'none'};
 if(r.t==='none'||!r.t)return it.date===d;
 if(it.date&&d<it.date)return false;
 if(r.until&&d>r.until)return false;
 if(r.skip&&r.skip.includes(d))return false;
 if(r.t==='daily')return true;
 if(r.t==='weekly')return (r.dw||[]).includes(dow(d));
 if(r.t==='monthly')return parse(d).getDate()===+(r.md||parse(it.date).getDate());
 return false;
}
const dk=(id,d)=>id+'|'+d;
O.occurs=occurs;
O.on=(d,who)=>S.items.filter(it=>it.date||it.rep?occurs(it,d):false).filter(it=>!who||who==='all'||it.who===who).sort((a,b)=>(a.time||'99')<(b.time||'99')?-1:(a.time||'99')>(b.time||'99')?1:0);
O.isDone=(it,d)=>!!S.done[dk(it.id,d)];
O.doneRec=(it,d)=>S.done[dk(it.id,d)];
O.setDone=(it,d,v,min)=>{const k=dk(it.id,d);if(v){S.done[k]={at:Date.now(),min:min!=null?+min:(S.done[k]&&S.done[k].min!=null?S.done[k].min:(+it.dur||0))}}else delete S.done[k];save('done')};
O.setMin=(it,d,min)=>{const k=dk(it.id,d);if(!S.done[k])S.done[k]={at:Date.now(),min:+min||0};else S.done[k].min=+min||0;save('done')};
O.item=id=>S.items.find(x=>x.id===id);
O.upsertItem=it=>{const i=S.items.findIndex(x=>x.id===it.id);if(i<0)S.items.push(it);else S.items[i]=it;save('items')};
O.delItem=id=>{S.items=S.items.filter(x=>x.id!==id);for(const k of Object.keys(S.done))if(k.startsWith(id+'|'))delete S.done[k];save('items','done')};
O.skipOne=(it,d)=>{it.rep=it.rep||{};it.rep.skip=(it.rep.skip||[]).concat(d);delete S.done[dk(it.id,d)];save('items','done')};
/* thống kê dùng chung cho Hôm nay, Tổng kết, Con học, Tôi học */
O.stats=(from,to,f={})=>{ // f: who, area, kind, sub
 const res={planned:0,done:0,min:0,byArea:{},bySub:{},byDay:{},missed:{}};
 const lim=to>today()?today():to;
 const its=S.items.filter(it=>(!f.who||it.who===f.who)&&(!f.area||it.area===f.area)&&(!f.kind||it.kind===f.kind)&&(!f.course||it.course===f.course));
 for(let d=from;d<=to;d=addD(d,1)){
  for(const it of its){if(!(it.date||it.rep)||!occurs(it,d))continue;
   const rec=S.done[dk(it.id,d)];
   if(d<=lim){res.planned++;if(rec)res.done++;else if(d<lim)res.missed[it.id]=(res.missed[it.id]||0)+1}
   if(rec){const m=+rec.min||0;res.min+=m;res.byArea[it.area]=(res.byArea[it.area]||0)+m;if(it.sub)res.bySub[it.sub]=(res.bySub[it.sub]||0)+m;res.byDay[d]=(res.byDay[d]||0)+m}}
 }
 for(const l of S.logs){if(l.d<from||l.d>to)continue;if(f.who&&l.who!==f.who)continue;if(f.area&&l.area!==f.area)continue;if(f.course&&l.course!==f.course)continue;
  const m=+l.min||0;res.min+=m;res.byArea[l.area]=(res.byArea[l.area]||0)+m;if(l.sub)res.bySub[l.sub]=(res.bySub[l.sub]||0)+m;res.byDay[l.d]=(res.byDay[l.d]||0)+m}
 return res;
};
O.addLog=l=>{l.id=l.id||uid();S.logs.push(l);save('logs');return l};
O.streak=(it,upto=today())=>{let n=0,d=upto;if(!S.done[dk(it.id,d)])d=addD(d,-1);for(let i=0;i<800;i++){if(!occurs(it,d))break;if(S.done[dk(it.id,d)]){n++;d=addD(d,-1)}else break}return n};

/* ---------- tự đẩy dữ liệu lên Google Drive của chính mình (bản 1.2.0) ----------
   Chỉ chạy khi đã điền link Apps Script và bật Tự đẩy lên. Có chặn ghi đè: nếu máy khác vừa đẩy bản mới thì dừng và báo. */
const PK=DBN+'.pending';
function markPending(){if(SHARE)return;try{localStorage.setItem(PK,String(Date.now()))}catch(e){}schedulePush(15000)}
const syncCfg=()=>{const y=S.settings&&S.settings.sync;return y&&y.auto&&!y.conflict&&/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(y.url||'')&&y.key?y:null};
O.syncObj=()=>{const data={};for(const k of KEYS)data[k]=S[k];return{app:'oxyhub',ver:1,ed:ED,saved:new Date().toISOString(),data}};
O.syncDid=()=>{const y=S.settings.sync=S.settings.sync||{url:''};if(!y.did){y.did=uid();save('settings')}return y.did};
let pT=null,pushing=false;
function schedulePush(ms){if(SHARE||!syncCfg())return;clearTimeout(pT);pT=setTimeout(()=>O.autoPush(),ms)}
O.autoPush=async(force)=>{
 const y=syncCfg();if(!y||pushing)return {skip:true};
 let pend=null;try{pend=localStorage.getItem(PK)}catch(e){}
 if(!pend&&!force)return {skip:true};
 if(!navigator.onLine){schedulePush(60000);return {skip:true}}
 pushing=true;
 try{await flush();
  const r=await fetch(y.url,{method:'POST',body:JSON.stringify({key:y.key,device:y.device||'',did:O.syncDid(),base:y.rev||'',auto:true,data:O.syncObj()})});
  const j=await r.json();
  if(j.ok){y.rev=j.rev||j.at||'';y.at=new Date().toLocaleString('vi-VN');y.atMs=Date.now();y.err='';try{if(localStorage.getItem(PK)===pend)localStorage.removeItem(PK)}catch(e){}save('settings');O.updSync();return j}
  if(j.err==='conflict'){y.conflict={dev:j.dev||'máy khác',at:j.at||''};save('settings');O.updSync();toast('Máy "'+(j.dev||'khác')+'" vừa đẩy bản mới lên Drive. Mở Cài đặt, Đồng bộ, bấm Kéo về rồi app mới tự đẩy tiếp.',7000);return j}
  y.err=j.err||'lỗi';save('settings');O.updSync();return j;
 }catch(e){y.err='mất mạng';save('settings');schedulePush(120000);return {ok:false,err:'net'}}
 finally{pushing=false}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pT){clearTimeout(pT);pT=null;O.autoPush()}});
window.addEventListener('online',()=>schedulePush(3000));

/* ---------- tải từng phần khi mở ---------- */
const loading={};
O.load=name=>O.M[name]?Promise.resolve(O.M[name]):(loading[name]||(loading[name]=new Promise((res,rej)=>{const s=document.createElement('script');s.src='m/'+name+'.js?v='+VER;s.onload=()=>O.M[name]?res(O.M[name]):rej('module');s.onerror=()=>{delete loading[name];rej('load')};document.head.appendChild(s)})));
O.loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src+'?v='+VER;s.onload=res;s.onerror=rej;document.head.appendChild(s)});

/* ---------- giao diện chung ---------- */
O.sheet=(title,html,onMount)=>{
 const ov=document.createElement('div');ov.className='ov';ov.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sh-h"><h3>${esc(title)}</h3><button class="ib" data-x aria-label="Đóng">${I.x}</button></div><div class="sh-b">${html}</div></div>`;
 const close=()=>{ov.remove();document.removeEventListener('keydown',kd)};
 const kd=e=>{if(e.key==='Escape')close()};
 ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-x]'))close()});
 document.addEventListener('keydown',kd);document.body.appendChild(ov);
 const f=ov.querySelector('input,select,textarea');if(f&&matchMedia('(min-width:700px)').matches)f.focus();
 if(onMount)onMount(ov.querySelector('.sh-b'),close);return close;
};
O.sure=(btn,label='Bấm lần nữa để chắc chắn')=>{if(btn.dataset.sure)return true;btn.dataset.sure=1;const o=btn.textContent;btn.textContent=label;setTimeout(()=>{if(btn.isConnected){delete btn.dataset.sure;btn.textContent=o}},3500);return false};
O.bar=(v,max,cls='')=>{const p=max>0?Math.min(100,Math.round(v/max*100)):0;return `<div class="bar ${cls}" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`};
O.pct=(a,b)=>b>0?Math.round(a/b*100):0;
O.personChips=(sel,withAll=true,list=S.people)=>(withAll?`<button class="chip ${sel==='all'?'on':''}" data-who="all">Tất cả</button>`:'')+list.map(p=>`<button class="chip ${sel===p.id?'on':''}" data-who="${p.id}"><span class="dot" style="background:${p.color}"></span>${esc(p.name)}</button>`).join('');
O.foot=()=>`<div class="foot"><span>© 2026 OXY_YOUR BREATH · @oxy_yourbreath · ${SHARE?'Con học mỗi ngày':'Oxy Hub'} ${VER}</span><span class="sp1"></span><div class="follow noprint"><a href="https://www.youtube.com/@oxy_yourbreath?sub_confirmation=1" target="_blank" rel="noopener">YouTube</a><a href="https://www.tiktok.com/@oxy_yourbreath" target="_blank" rel="noopener">TikTok</a><a href="https://oxy611991.github.io/" target="_blank" rel="noopener">Blog tự học</a></div></div>`;

/* ---------- sửa việc (dùng chung cho mọi phần) ---------- */
O.editItem=(it,opt={})=>{
 const isNew=!it||!it.id;
 it=Object.assign({id:uid(),who:opt.who||(SHARE?(O.kids()[0]||{}).id:(O.me()||{}).id),kind:'task',title:'',area:'',sub:'',date:opt.date||today(),time:opt.time||'',dur:30,rep:{t:'none'},note:''},it||{});
 const p=O.person(it.who),kid=p.role==='child';
 const r=it.rep||{t:'none'};
 const areaOpts=who=>{const kd=O.person(who).role==='child';const list=kd?SUBJ.map(x=>x[0]):S.areas;return list.map(a=>`<option ${a===it.area?'selected':''}>${esc(a)}</option>`).join('')};
 const html=`<form class="fg" id="ef">
 <label class="f"><span>Việc</span><input type="text" name="title" required value="${esc(it.title)}" placeholder="Ví dụ: Học thêm Toán tiếng Anh"></label>
 <div class="fg two"><label class="f"><span>Ai làm</span><select name="who">${S.people.map(x=>`<option value="${x.id}" ${x.id===it.who?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
 <label class="f"><span id="al">${kid?'Môn':'Lĩnh vực'}</span><select name="area">${areaOpts(it.who)}</select></label></div>
 <div class="fg two" id="crw" ${it.area==='Tự học'?'':'hidden'}><label class="f"><span>Môn tự học</span><select name="course">${O.courses().map(c=>`<option value="${esc(c.id)}" ${c.id===it.course?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label><label class="f"><span>Phần</span><select name="part"></select></label></div>
 <label class="f" id="skw" ${it.area==='Tiếng Anh'?'':'hidden'}><span>Kỹ năng tiếng Anh</span><select name="sub"><option value="">Chưa chọn</option>${SKILLS.map(s=>`<option ${s===it.sub?'selected':''}>${s}</option>`).join('')}</select></label>
 <div class="fg two"><label class="f"><span>Ngày (bắt đầu)</span><input type="date" name="date" value="${esc(it.date||today())}"></label>
 <label class="f"><span>Giờ (bỏ trống nếu cả ngày)</span><input type="time" name="time" value="${esc(it.time||'')}"></label></div>
 <div class="fg two"><label class="f"><span>Số phút dự kiến</span><input type="number" name="dur" min="0" step="1" inputmode="numeric" value="${+it.dur||0}"></label>
 <label class="f"><span>Lặp lại</span><select name="rt"><option value="none">Không lặp</option><option value="daily">Hằng ngày</option><option value="weekly">Theo thứ trong tuần</option><option value="monthly">Hằng tháng</option></select></label></div>
 <div id="dww" hidden><div class="days7">${[1,2,3,4,5,6,0].map(i=>`<label><input type="checkbox" name="dw" value="${i}" ${(r.dw||[]).includes(i)?'checked':''}><span>${WD[i]}</span></label>`).join('')}</div></div>
 <label class="f" id="unw" hidden><span>Lặp đến ngày (bỏ trống nếu không hết hạn)</span><input type="date" name="until" value="${esc(r.until||'')}"></label>
 <label class="f"><span>Ghi chú</span><textarea name="note" rows="2">${esc(it.note||'')}</textarea></label>
 <div class="row"><button class="btn p" type="submit">Lưu</button>${isNew?'':`<button class="btn d" type="button" id="del">Xóa việc này</button>`}${!isNew&&r.t!=='none'&&opt.day?`<button class="btn" type="button" id="skip">Chỉ bỏ ngày ${fmtS(opt.day)}</button>`:''}</div></form>`;
 O.sheet(isNew?'Thêm việc':'Sửa việc',html,(b,close)=>{
  const f=$('#ef',b);f.rt.value=r.t||'none';
  const parts=()=>{const cc=O.courses().find(x=>x.id===f.course.value)||{parts:[]};f.part.innerHTML=cc.parts.map(x=>`<option ${x===it.sub?'selected':''}>${esc(x)}</option>`).join('')};f.course.onchange=parts;parts();
  const sync=()=>{$('#dww',b).hidden=f.rt.value!=='weekly';$('#unw',b).hidden=f.rt.value==='none';$('#skw',b).hidden=f.area.value!=='Tiếng Anh';$('#crw',b).hidden=f.area.value!=='Tự học';
   if(f.rt.value==='weekly'&&!$$('[name=dw]:checked',b).length){const c=$(`[name=dw][value="${dow(f.date.value||today())}"]`,b);if(c)c.checked=true}};
  f.who.onchange=()=>{const kd=O.person(f.who.value).role==='child';$('#al',b).textContent=kd?'Môn':'Lĩnh vực';f.area.innerHTML=areaOpts(f.who.value);sync()};
  f.rt.onchange=sync;f.area.onchange=sync;sync();
  f.onsubmit=e=>{e.preventDefault();const t=f.title.value.trim();if(!t){toast('Bạn ghi tên việc nhé');return}
   it.title=t;it.who=f.who.value;it.area=f.area.value;it.sub=f.area.value==='Tiếng Anh'?f.sub.value:f.area.value==='Tự học'?f.part.value:'';it.course=f.area.value==='Tự học'?f.course.value:'';it.date=f.date.value||today();it.time=f.time.value;it.dur=+f.dur.value||0;it.note=f.note.value;
   const rt=f.rt.value;it.rep=rt==='none'?{t:'none'}:{t:rt,dw:rt==='weekly'?$$('[name=dw]:checked',b).map(x=>+x.value):undefined,md:rt==='monthly'?parse(it.date).getDate():undefined,until:f.until.value||'',skip:(r.skip||[])};
   if(rt==='weekly'&&!it.rep.dw.length){toast('Bạn chọn ít nhất một thứ nhé');return}
   O.upsertItem(it);close();toast(isNew?'Đã thêm việc':'Đã lưu');rerender()};
  const del=$('#del',b);if(del)del.onclick=()=>{if(!O.sure(del))return;O.delItem(it.id);close();toast('Đã xóa');rerender()};
  const sk=$('#skip',b);if(sk)sk.onclick=()=>{O.skipOne(it,opt.day);close();toast('Đã bỏ ngày này, các ngày khác giữ nguyên');rerender()};
 });
};
/* xem nhanh một lần làm việc: tick, phút thật, ghi chú */
O.occSheet=(it,d)=>{
 const rec=O.doneRec(it,d),p=O.person(it.who);
 O.sheet(it.title,`<div class="stack"><p class="mut small"><span class="dot" style="background:${p.color}"></span> ${esc(p.name)} · ${esc(it.area||'')}${it.sub?' · '+esc(it.sub):''} · ${dayLabel(d)}${it.time?' · '+it.time:''}</p>
 ${it.note?`<p>${esc(it.note)}</p>`:''}
 <label class="f"><span>Số phút đã làm</span><input type="number" id="om" min="0" step="1" inputmode="numeric" value="${rec?rec.min:(+it.dur||0)}"></label>
 <div class="row"><button class="btn p" id="ok">${rec?'Lưu số phút':'Đánh dấu đã xong'}</button>${rec?'<button class="btn" id="un">Bỏ đánh dấu xong</button>':''}<button class="btn" id="ed">Sửa việc</button></div></div>`,(b,close)=>{
  $('#ok',b).onclick=()=>{O.setDone(it,d,true,+$('#om',b).value||0);close();rerender()};
  const un=$('#un',b);if(un)un.onclick=()=>{O.setDone(it,d,false);close();rerender()};
  $('#ed',b).onclick=()=>{close();O.editItem(it,{day:d})};
 });
};
/* một dòng việc */
O.row=(it,d,o={})=>{
 const done=O.isDone(it,d),p=O.person(it.who),c=o.color||(p.role==='child'?O.subjColor(it.area):p.color);
 const rec=O.doneRec(it,d);
 return `<div class="it ${done?'done':''}" style="--c:${c}" data-id="${it.id}" data-d="${d}">
 ${o.noTime?'':`<span class="tm">${it.time||''}</span>`}
 <button class="ck" data-ck aria-label="${done?'Bỏ đánh dấu':'Đánh dấu xong'}: ${esc(it.title)}">${I.check}</button>
 <div class="bd" data-open><div class="ti">${esc(it.title)}</div><div class="mt">${o.noWho?'':`<span><span class="dot" style="background:${p.color}"></span> ${esc(p.name)}</span>`}<span>${esc(it.area||'')}${it.sub?' · '+esc(it.sub):''}</span>${it.dur?`<span>${done&&rec?rec.min+'/':''}${it.dur} phút</span>`:''}${it.rep&&it.rep.t!=='none'?'<span>↻</span>':''}</div></div></div>`;
};
O.bindRows=(root,after)=>{if(root._rows)root.removeEventListener('click',root._rows);root._rows=e=>{const r=e.target.closest('.it[data-id]');if(!r)return;const it=O.item(r.dataset.id);if(!it)return;const d=r.dataset.d;
 if(e.target.closest('[data-ck]')){const v=!O.isDone(it,d);O.setDone(it,d,v);if(v&&navigator.vibrate)navigator.vibrate(15);after?after():rerender()}
 else if(e.target.closest('[data-open]'))O.occSheet(it,d)};root.addEventListener('click',root._rows)};
/* mỗi lần vẽ lại một phần, gỡ bộ bắt sự kiện dòng việc cũ */
O.clearRows=root=>{if(root._rows){root.removeEventListener('click',root._rows);root._rows=null}};

/* ---------- khung app ---------- */
const NAV=[['cong','Cổng','home','cong'],['today','Hôm nay','today'],['cal','Lịch','cal'],['mine','Việc của tôi','mine','mine'],['kid','Con học','kid','kid'],['study','Tôi học','study','study'],['report','Tổng kết','report'],['settings','Cài đặt','set']];
function navList(){return NAV.filter(n=>!n[3]||S.settings.mods[n[3]])}
let route={page:'today',sub:'',q:{}};
const HOME=()=>(!SHARE&&S.settings&&S.settings.mods&&S.settings.mods.cong)?'cong':'today';O.HOME=HOME;
function parseHash(){const h=location.hash.replace(/^#\/?/,'');const[path,qs]=h.split('?');const[page,sub]=(path||HOME()).split('/');const q={};new URLSearchParams(qs||'').forEach((v,k)=>q[k]=v);return{page:page||HOME(),sub:sub||'',q}}
O.go=(page,sub='',q={})=>{const qs=new URLSearchParams(q).toString();location.hash='#/'+page+(sub?'/'+sub:'')+(qs?'?'+qs:'')};
O.route=()=>route;
function shell(){
 const list=navList();const mob=list.slice(0,4);
 document.getElementById('app').innerHTML=`<div class="wm" aria-hidden="true"></div><div class="shell">
 <nav class="bnav" aria-label="Các phần"><div class="brand"><img src="img/logo.png" alt="Oxy"><b>${SHARE?'Con học mỗi ngày':'Oxy Hub'}</b></div>
 ${list.map((n,i)=>`<a href="#/${n[0]}" data-p="${n[0]}" class="${i>=4?'hide-m':''}">${I[n[2]]}<span>${n[1]}</span></a>`).join('')}
 <a href="#" class="more" data-more>${I.more}<span>Thêm</span></a></nav>
 <header class="top"><div class="in"><a class="lg" href="#/"><img src="img/logo.png" alt="Oxy"></a><span class="tt" id="ttl"></span><span class="sp"></span>
 ${SHARE?'':'<a class="syn" id="syn" href="#/settings/sync" aria-label="Trạng thái đồng bộ"><i></i><span class="st"></span></a>'}<button class="ib" id="thm" aria-label="Đổi sáng tối">${I.sun}</button><button class="ib" id="addTop" aria-label="Thêm việc">${I.plus}</button></div></header>
 <main id="main" tabindex="-1"></main></div><div class="fixlogo" aria-hidden="true"><img src="img/logo.png" alt=""></div>`;
 $('[data-more]').onclick=e=>{e.preventDefault();const rest=list.slice(4);O.sheet('Các phần khác',`<div class="grid g2">${rest.map(n=>`<a class="kpi" href="#/${n[0]}" data-x>${I[n[2]]}<b style="font-size:17px">${n[1]}</b></a>`).join('')}</div>`)};
 $('#thm').onclick=()=>{const order=['auto','light','dark'];S.settings.theme=order[(order.indexOf(S.settings.theme)+1)%3];applyTheme();save('settings');toast(S.settings.theme==='auto'?'Theo máy':S.settings.theme==='light'?'Giao diện sáng':'Giao diện tối')};
 $('#addTop').onclick=()=>{const r=route;const q={};if(r.page==='kid')q.who=r.q.c||(O.kids()[0]||{}).id;if(r.page==='cal'&&r.q.d)q.date=r.q.d;if(r.page==='today'&&r.q.d)q.date=r.q.d;O.editItem(null,q)};
}
function applyTheme(){const t=S.settings.theme;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.dataset.theme=t;document.documentElement.dataset.big=S.settings.big?'1':'0'}
O.applyTheme=applyTheme;
async function rerender(){
 route=parseHash();
 if(!navList().some(n=>n[0]===route.page))route.page=HOME();
 $$('.bnav a[data-p]').forEach(a=>a.classList.toggle('on',a.dataset.p===route.page));
 const n=NAV.find(x=>x[0]===route.page);$('#ttl').textContent=n?n[1]:'';
 document.title=(n?n[1]+' · ':'')+(SHARE?'Con học mỗi ngày':'Oxy Hub');
 const main=$('#main');O.clearRows(main);
 try{
  if(route.page==='today')renderToday(main);
  else{const m=await O.load(route.page==='settings'?'settings':route.page);m.render(main,route)}
 }catch(e){console.error(e);main.innerHTML=`<div class="empty">Phần này chưa mở được. Bạn kiểm tra mạng lần đầu mở app, hoặc tải lại trang nhé.</div>`}
 main.insertAdjacentHTML('beforeend',O.foot());
 O.updSync();
}
O.rerender=rerender;
/* thanh trạng thái đồng bộ trên cùng (1.3.0) */
O.updSync=()=>{const el=document.getElementById('syn');if(!el)return;const y=S.settings.sync||{};let ms=y.atMs;
 if(!ms&&y.at){const m=String(y.at).match(/(\d{1,2}):(\d{2})(?::\d{2})?\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(m)ms=new Date(+m[5],+m[4]-1,+m[3],+m[1],+m[2]).getTime()}
 let cls='',t='Chưa đồng bộ',lab='Chưa nối Google Sheet';
 if(y.url&&y.conflict){cls='r';t='Cần kéo về';lab='Máy khác vừa đẩy bản mới'}
 else if(y.url&&y.err){cls='r';t='Chưa đẩy được';lab='Lần đẩy gần nhất chưa được: '+y.err}
 else if(y.url&&ms){const d=new Date(ms);const hh=pad(d.getHours())+':'+pad(d.getMinutes());const td=iso(d)===today();cls='g';t=(td?'':fmtS(iso(d))+' ')+hh;lab='Đồng bộ lúc '+t}
 el.className='syn '+cls;el.title=lab;el.setAttribute('aria-label',lab);el.querySelector('.st').innerHTML=(cls==='g'?'<span class="sl">Đồng bộ lúc </span>':'')+esc(t)};
window.addEventListener('hashchange',()=>{rerender();scrollTo(0,0)});

/* ---------- màn Hôm nay chung ---------- */
function renderToday(main){
 const d=route.q.d||today(),who=route.q.who||S.settings.filter||'all';
 const list=O.on(d,who);
 const done=list.filter(it=>O.isDone(it,d)).length;
 const per=S.people.map(p=>{const l=O.on(d,p.id);return{p,n:l.length,k:l.filter(it=>O.isDone(it,d)).length}}).filter(x=>x.n);
 const g={s:[],c:[],t:[],a:[]};
 for(const it of list){const h=it.time?+it.time.slice(0,2):-1;(h<0?g.a:h<12?g.s:h<18?g.c:g.t).push(it)}
 const sec=(k,t)=>g[k].length?`<div class="grp">${t}</div><div class="list">${g[k].map(it=>O.row(it,d,{noWho:who!=='all'})).join('')}</div>`:'';
 // hạn việc của tôi (từ danh mục) trong 7 ngày tới hoặc đã quá
 const dues=SHARE?[]:S.items.filter(it=>it.due&&it.status!=='done'&&it.due<=addD(d,7)&&(who==='all'||it.who===who)).sort((a,b)=>a.due<b.due?-1:1).slice(0,8);
 const banner=bannerHtml();
 main.innerHTML=`${banner}
 <div class="dnav"><button class="ib" data-dd="-1" aria-label="Ngày trước">${I.left}</button><div class="d">${dayLabel(d)}<small>${done}/${list.length} việc xong</small></div><button class="ib" data-dd="1" aria-label="Ngày sau">${I.right}</button></div>
 <div class="card flat" style="margin-bottom:12px">${O.bar(done,list.length,'big')}<div class="row small mut" style="margin-top:8px">${per.map(x=>`<span><span class="dot" style="background:${x.p.color}"></span> ${esc(x.p.name)} ${x.k}/${x.n}</span>`).join(' · ')||'Chưa có việc nào cho ngày này'}${d!==today()?`<span class="sp1"></span><button class="btn sm" data-tod>Về hôm nay</button>`:''}</div></div>
 <div class="chips" style="margin-bottom:6px">${O.personChips(who)}</div>
 ${list.length?sec('s','Buổi sáng')+sec('c','Buổi chiều')+sec('t','Buổi tối')+sec('a','Cả ngày'):`<div class="empty">Ngày này chưa có việc nào. Bấm dấu + ở góc trên để thêm nhé.</div>`}
 ${dues.length?`<div class="grp">Hạn sắp tới của mình</div><div class="list">${dues.map(it=>`<div class="it" style="--c:${it.due<d?'var(--red)':'var(--amb)'}"><span class="tm">${fmtS(it.due)}</span><div class="bd" data-due="${it.id}"><div class="ti">${esc(it.code?it.code+' ':'')}${esc(it.title)}</div><div class="mt"><span>${esc(it.area)}</span>${it.due<d?'<span class="badge r">Đã quá hạn</span>':''}</div></div><button class="btn sm" data-dn="${it.id}">Xong</button></div>`).join('')}</div>`:''}
 <div class="row noprint" style="margin-top:14px"><button class="btn p" data-add>${I.plus} Thêm việc</button>${S.settings.mods.kid&&O.kids().length?`<a class="btn" href="#/kid">Màn của con</a>`:''}</div>`;
 $$('[data-dd]',main).forEach(b=>b.onclick=()=>O.go('today','',{d:addD(d,+b.dataset.dd),who}));
 const td=$('[data-tod]',main);if(td)td.onclick=()=>O.go('today','',{who});
 $$('[data-who]',main).forEach(b=>b.onclick=()=>{S.settings.filter=b.dataset.who;save('settings');O.go('today','',{d,who:b.dataset.who})});
 $('[data-add]',main).onclick=()=>O.editItem(null,{date:d,who:who!=='all'?who:undefined});
 $$('[data-dn]',main).forEach(b=>b.onclick=()=>{const it=O.item(b.dataset.dn);it.status='done';it.doneAt=today();O.upsertItem(it);toast('Đã đánh dấu xong');rerender()});
 $$('[data-due]',main).forEach(b=>b.onclick=()=>O.go('mine','tasks',{id:b.dataset.due}));
 O.bindRows(main);
}
O.bannerHtml=()=>bannerHtml();
function bannerHtml(){
 let h='';const t=today();
 if(!S.settings.lastBak||diffD(S.settings.lastBak,t)>=7)h+=`<div class="banner noprint">Đã ${S.settings.lastBak?diffD(S.settings.lastBak,t)+' ngày':'lâu'} chưa sao lưu. <a href="#/settings/data" class="btn sm">Sao lưu ngay</a></div>`;
 const y=parse(t).getFullYear(),old=y-1;
 const hasOld=Object.keys(S.done).some(k=>k.slice(-10,-6)==String(old))||S.logs.some(l=>l.d&&l.d.startsWith(old+'-'));
 if(hasOld&&!S.arch[old])h+=`<div class="banner g noprint">Năm ${old} đã qua. Bạn xuất lưu trữ năm cũ rồi thu gọn cho app nhẹ nhé. <a href="#/settings/data" class="btn sm">Mở</a></div>`;
 if(swWaiting)h+=`<div class="banner g noprint">Có bản ${SHARE?'mới của app':'Oxy Hub mới'}. <button class="btn sm" id="upd">Cập nhật</button></div>`;
 return h;
}

/* ---------- chống sao chép ---------- */
function guard(){
 const ok=e=>e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]');
 ['contextmenu','copy','cut','dragstart'].forEach(ev=>document.addEventListener(ev,e=>{if(!ok(e))e.preventDefault()}));
 document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==='u'||k==='s'||(e.shiftKey&&(k==='i'||k==='j'||k==='c'))))e.preventDefault()});
 try{console.log('%cOxy Hub © 2026 OXY_YOUR BREATH (@oxy_yourbreath). Vui lòng không sao chép giao diện và mã nguồn.','color:#3DAA35;font-weight:700')}catch(e){}
}

/* ---------- chạy khi mất mạng ---------- */
let swWaiting=null;
function sw(){
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
 navigator.serviceWorker.register('sw.js').then(r=>{
  const mark=w=>{swWaiting=w;if(route.page==='today'||route.page==='cong')rerender()};
  if(r.waiting&&navigator.serviceWorker.controller)mark(r.waiting);
  r.addEventListener('updatefound',()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)mark(w)})});
 }).catch(()=>{});
 const had=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||!had)return;reloaded=true;location.reload()}); // chỉ tải lại khi cập nhật bản mới, không tải lại lần cài đầu
 document.addEventListener('click',e=>{if(e.target.id==='upd'&&swWaiting){flush().then(()=>swWaiting.postMessage('skip'))}});
}

/* ---------- khởi động ---------- */
(async function start(){
 guard();
 await load();
 applyTheme();shell();await rerender();sw();
 try{if(!SHARE&&localStorage.getItem(PK))schedulePush(5000)}catch(e){}
})();
})();
