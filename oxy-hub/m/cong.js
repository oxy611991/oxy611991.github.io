/* Oxy Hub · Cổng: trang tổng của cả hệ thống, affiliate · © 2026 OXY_YOUR BREATH · @oxy_yourbreath
   Bản quyền thuộc OXY_YOUR BREATH. Vui lòng không sao chép giao diện và mã nguồn. */
(function(O){
'use strict';
const {$,$$,esc,today,addD,fmt,fmtS,uid,I,sum,parse,diffD,hm,WDL,dow}=O;
const vnd=n=>{n=Math.round(+n||0);return (n<0?'-':'')+String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' đ'};
const OPEN=t=>!['done','merged','hold'].includes(t.status);
const tasks=()=>O.S().items.filter(it=>it.kind==='task'&&!it.date&&!it.rep);
const cfg=()=>{const S=O.S();const c=S.settings.cong=S.settings.cong||{};c.hide=c.hide||[];c.links=c.links||[];return c};
const IC={
 aff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>',
 tax:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h8M8 14h3M8 18h3M15 14h1M15 18h1"/></svg>',
 job:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2M19 8v6M22 11h-6"/></svg>',
 money:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
 tool:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
 note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h12l4 4v12H4z"/><path d="M8 9l3 6 3-6 2 6"/></svg>',
 bot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/></svg>',
 link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
 video:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="2"/><path d="M17 10l5-3v10l-5-3z"/></svg>'};
const icon=k=>IC[k]||O.I[k]||IC.link;
/* các lĩnh vực thật của chị có thể khác tên mặc định: gom theo từ khóa */
const KW={tax:/thuế|kế toán|ke toan|hộ kinh doanh|hkd|kê khai|quyết toán|mclass|lhn/i,job:/sự nghiệp|ứng tuyển|tìm việc|nhân sự|\bhr\b|phỏng vấn|cv/i};
const areasBy=re=>{const S=O.S();return [...new Set(S.areas.concat(tasks().map(t=>t.area)).filter(a=>a&&re.test(a)))]};
/* ---------- số liệu dùng chung ---------- */
function facts(){
 const S=O.S(),d=today(),me=(O.me()||{}).id;
 const all=O.on(d,'all'),meL=O.on(d,me),kidsL=O.kids().map(k=>({k,l:O.on(d,k.id)}));
 const dn=l=>l.filter(it=>O.isDone(it,d)).length;
 const tk=tasks(),op=tk.filter(OPEN);
 const late=op.filter(t=>t.due&&t.due<d),wait=tk.filter(t=>t.status==='wait'),soon=op.filter(t=>t.due&&t.due>=d&&t.due<=addD(d,3));
 const v=S.videos||[],vLate=v.filter(x=>!x.post&&x.plan&&x.plan<=d);
 const ym=d.slice(0,7),mon=(S.money||[]).filter(m=>String(m.d).startsWith(ym));
 const inc=sum(mon.filter(m=>m.t==='in'),m=>m.a),out=sum(mon.filter(m=>m.t==='out'),m=>m.a);
 const aff=(S.aff||[]).filter(a=>a.st!=='huy'&&String(a.d).startsWith(ym));
 const ws=O.weekStart(d);let stMin=0,stGoal=0,stN=0;
 if(S.settings.mods.study)for(const c of O.courses()){const x=O.stats(ws,d,{who:me,area:'Tự học',course:c.id});stMin+=x.min;stGoal+=+c.wk||0}
 stN=(S.logs||[]).filter(l=>l.who===me&&l.area==='Tự học'&&l.d>=ws&&l.d<=d).length;
 for(let x=ws;x<=d;x=addD(x,1))for(const it of O.on(x,me))if(it.area==='Tự học'&&O.isDone(it,x))stN++;
 const wk=O.stats(ws,d,{});
 return {d,me,all,meL,kidsL,dn,tk,op,late,wait,soon,v,vLate,inc,out,mon,aff,affC:sum(aff,a=>a.c),affN:sum(aff,a=>a.n==null?1:a.n),stMin,stGoal,stN,ym,ws,wk};
}
const hhmm=()=>{const n=new Date();return String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')};
const nextOf=(l,d)=>{const t=hhmm();return l.filter(it=>!O.isDone(it,d)&&(!it.time||it.time>=t)).sort((a,b)=>(a.time||'99')<(b.time||'99')?-1:1)[0]};
const STL={todo:'chưa làm',doing:'đang làm',wait:'chờ mình kiểm',hold:'tạm hoãn'};
const short=(s,n=46)=>{s=String(s||'');if(s.length<=n)return s;const c=s.slice(0,n);const i=c.lastIndexOf(' ');return (i>20?c.slice(0,i):c)};
/* 4 nhóm ô, mỗi ô: tên, số chính (k), một dòng có ích (d), nút một chạm khi trống (act) */
const GROUPS=[['work','Công việc','g1',['work','mine','job','tax']],['earn','Kênh và kiếm tiền','g2',['content','aff']],['fam','Gia đình và học tập','g3',['kid','study','money']],['sys','Hệ thống','g4',['report','tools','notion','bot']]];
function tiles(F){
 const S=O.S(),m=S.settings.mods,c=cfg(),sy=S.settings.sync||{};
 const taxA=areasBy(KW.tax),jobA=areasBy(KW.job);
 const cnt=as=>F.op.filter(t=>as.includes(t.area));
 const hrefA=as=>as.length===1?'#/mine/tasks?a='+encodeURIComponent(as[0]):'#/mine/tasks';
 const tx=cnt(taxA),jb=cnt(jobA);
 const first=l=>l.slice().sort((a,b)=>(a.due||'9999')<(b.due||'9999')?-1:1)[0];
 const tline=t=>t?short(t.title,40)+': '+(t.due?(t.due<F.d?'quá hạn '+fmtS(t.due):'hạn '+fmtS(t.due)):(STL[t.status]||'chưa làm')):'';
 const nx=nextOf(F.all,F.d),kn=F.kidsL.map(x=>nextOf(x.l,F.d)).filter(Boolean)[0];
 const vNext=F.v.filter(x=>!x.post&&x.plan).sort((a,b)=>a.plan<b.plan?-1:1)[0];
 const yAff=(S.aff||[]).filter(a=>a.st!=='huy'&&a.d===addD(F.d,-1));
 const big=F.mon.filter(x=>x.t==='out').reduce((o,x)=>(o[x.c||'Khác']=(o[x.c||'Khác']||0)+(+x.a||0),o),{});const bigK=Object.entries(big).sort((a,b)=>b[1]-a[1])[0];
 const T={
  work:{ic:'today',t:'Việc và lịch',href:'#/today',k:`${F.dn(F.all)}/${F.all.length} việc hôm nay xong`,d:F.all.length?(nx?'Tiếp theo '+(nx.time?nx.time+' ':'')+short(nx.title,36):'Xong hết việc hôm nay'):'Hôm nay chưa có việc trong lịch',bar:[F.dn(F.all),F.all.length],act:F.all.length?null:['Thêm việc','add']},
  mine:m.mine&&{ic:'mine',t:'Việc của tôi',href:'#/mine/tasks',k:`${F.op.length} việc đang mở`,d:F.tk.length?(F.late.length?F.late.length+' việc quá hạn':F.wait.length?F.wait.length+' việc chờ mình kiểm':'Không có việc quá hạn'):'',bad:F.late.length>0,act:F.tk.length?null:['Nhập danh mục','#/settings/import']},
  job:m.mine&&{ic:'job',t:'Sự nghiệp và nhân sự',href:hrefA(jobA),k:`${jb.length} việc đang mở`,d:tline(first(jb)),act:jb.length?null:['Thêm việc','#/mine/tasks']},
  tax:m.mine&&{ic:'tax',t:'Kế toán và thuế',href:hrefA(taxA),k:`${tx.length} việc đang mở`,d:tline(first(tx)),bad:tx.some(t=>t.due&&t.due<F.d),act:tx.length?null:['Thêm việc','#/mine/tasks']},
  content:m.mine&&{ic:'video',t:'Kênh và nội dung',href:'#/mine/content',k:`${F.v.filter(x=>!x.post).length} video chưa đăng`,d:F.v.length?(F.vLate.length?F.vLate.length+' video đến lịch đăng':vNext?'Lịch đăng tiếp '+fmtS(vNext.plan)+': '+short(vNext.title,30):(S.ideas||[]).length+' ý tưởng chờ làm'):'',warn:F.vLate.length>0,act:F.v.length?null:['Thêm video','#/mine/content']},
  aff:m.mine&&{ic:'aff',t:'Affiliate và bán hàng',href:'#/cong/aff',k:`Tháng ${+F.ym.slice(5)}: ${F.affN} đơn · ${vnd(F.affC)}`,d:(S.aff||[]).length?'Hôm qua '+sum(yAff,a=>a.n==null?1:a.n)+' đơn, '+vnd(sum(yAff,a=>a.c)):'',act:(S.aff||[]).length?null:['Nhập file Shopee','#/cong/aff']},
  kid:m.kid&&O.kids().length&&{ic:'kid',t:'Con học',href:'#/kid',k:F.kidsL.map(x=>(O.kids().length>1?x.k.name+' ':'')+`${F.dn(x.l)}/${x.l.length}`).join(' · ')+' việc hôm nay',d:kn?'Tiếp theo '+(kn.time?kn.time+' ':'')+short(kn.title,34):'Xong hết việc hôm nay của con',bar:[sum(F.kidsL,x=>F.dn(x.l)),sum(F.kidsL,x=>x.l.length)]},
  study:m.study&&{ic:'study',t:'Tôi học',href:'#/study',k:`${hm(F.stMin)} / ${hm(F.stGoal)} tuần này`,d:O.courses().map(c=>c.id==='QBX'?'QuickBooks, Xero':c.id).join(', '),bar:[F.stMin,F.stGoal],act:F.stMin?null:['Ghi giờ học','#/study']},
  money:m.mine&&{ic:'money',t:'Thu chi gia đình',href:'#/mine/money',k:vnd(F.inc-F.out)+' còn lại',d:F.mon.length?(bigK?'Chi nhiều nhất: '+bigK[0]+' '+vnd(bigK[1]):'Thu '+vnd(F.inc)):'',act:F.mon.length?null:['Ghi khoản đầu','#/mine/money']},
  report:{ic:'report',t:'Tổng kết',href:'#/report',k:'Tuần này xong '+O.pct(F.wk.done,F.wk.planned)+'%',d:F.wk.planned?F.wk.done+'/'+F.wk.planned+' việc từ thứ hai, '+hm(F.wk.min):'Chưa có việc nào tuần này'},
  tools:{ic:'tool',t:'Công cụ trên máy tính',href:'#/cong?tools=1',k:'3 công cụ',d:'ToolVideo, Dọn File Trùng, App kế toán thuế'},
  notion:{ic:'note',t:'Notion Work System',href:c.notion||'#/settings/cong',ext:!!c.notion,k:c.notion?'Mở Notion':'Chưa có link',d:c.notion?'Bảng việc, quy trình, routine 2027':'',act:c.notion?null:['Dán link','#/settings/cong']},
  bot:{ic:'bot',t:'Báo cáo tự động',href:'#/settings/sync',k:sy.conflict?'Cần kéo về trước':sy.auto&&sy.url?'Đang tự đồng bộ':'Chưa bật',d:sy.auto&&sy.url?'Gửi email, Telegram 7 giờ sáng':'',bad:!!sy.conflict||!!sy.err,act:sy.url?null:['Dán URL đồng bộ','#/settings/sync']}
 };
 const out=GROUPS.map(([id,name,cls,ids])=>({id,name,cls,items:ids.map(k=>T[k]&&Object.assign({id:k},T[k])).filter(t=>t&&!c.hide.includes(t.id))}));
 for(const l of c.links)out[3].items.push({id:'l_'+l.id,ic:'link',t:l.t,href:l.u,ext:true,k:'Mở',d:l.n||l.u.replace(/^https?:\/\//,'').replace(/\/$/,'').slice(0,40)});
 return out.filter(g=>g.items.length);
}
const TILEIDS=[['work','Việc và lịch'],['mine','Việc của tôi'],['job','Sự nghiệp và nhân sự'],['tax','Kế toán và thuế'],['content','Kênh và nội dung'],['aff','Affiliate và bán hàng'],['kid','Con học'],['study','Tôi học'],['money','Thu chi gia đình'],['report','Tổng kết'],['tools','Công cụ trên máy tính'],['notion','Notion Work System'],['bot','Báo cáo tự động']];
O.congTiles=TILEIDS;
function greet(){const h=new Date().getHours();return h<11?'Chào buổi sáng':h<14?'Chào buổi trưa':h<18?'Chào buổi chiều':'Chào buổi tối'}
/* tên trong lời chào: Cài đặt > Cổng > Lời gọi; chưa đặt thì lấy từ Người trong nhà */
O.callName=()=>{const c=cfg();if(c.call)return c.call;const me=O.me()||{};return !me.name||me.name==='Mình'?'chị Hellen':me.name};
const KI={done:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>',
 late:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 wait:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 vid:IC.video};
/* nhóm lưới: không để 1 ô lẻ ở hàng cuối */
function gridAttrs(n){let c=Math.min(4,n);if(n>4)c=[4,3,2].find(x=>n%x!==1)||2;return {c,loneD:false,loneM:n%2===1&&n>1}}
function vHome(main,r){
 const S=O.S(),F=facts(),nm=O.callName(),sy=S.settings.sync||{};
 const need=[].concat(
  F.late.map(t=>({c:'var(--red)',a:fmtS(t.due),t:t.title,b:t.area,tag:'<span class="badge r">Quá hạn</span>',h:'#/mine/tasks?id='+t.id})),
  F.wait.map(t=>({c:'var(--amb)',a:t.due?fmtS(t.due):'',t:t.title,b:t.area,tag:'<span class="badge a">Chờ mình kiểm</span>',h:'#/mine/tasks?id='+t.id})),
  F.soon.filter(t=>t.status!=='wait').map(t=>({c:'var(--blu)',a:fmtS(t.due),t:t.title,b:t.area,tag:t.due===F.d?'<span class="badge b">Hôm nay</span>':'',h:'#/mine/tasks?id='+t.id})),
  F.vLate.map(x=>({c:'var(--pri)',a:fmtS(x.plan),t:x.title,b:x.ch,tag:'<span class="badge g">Đến lịch đăng</span>',h:'#/mine/content'})));
 const G=tiles(F);
 // màn đầu khi chưa có dữ liệu
 const empty=!F.tk.length&&!F.v.length&&!(S.money||[]).length&&!(S.aff||[]).length;
 const st=[['Nhập danh mục','Nhập file Excel danh mục việc và ý tưởng, app tự chia theo lĩnh vực.','#/settings/import',F.tk.length>0],
  ['Dán URL đồng bộ','Dán link /exec và Mã riêng từ Google Sheet Oxy Cổng vào Cài đặt, Đồng bộ.','#/settings/sync',!!sy.url],
  ['Bật báo cáo','Tick Tự đẩy lên, rồi chạy Cài đặt lần đầu trong Google Sheet để nhận báo cáo 7 giờ sáng.','#/settings/sync',!!(sy.auto&&sy.at)]];
 const kp=(ic,val,lbl,cls,href,zero,bar)=>`<a class="kpi kx ${cls}" href="${href}"><span class="kx-ic">${ic}</span><span class="kx-b"><b data-n="${typeof val==='number'?val:''}">${val}</b><span>${lbl}</span>${zero?`<i class="kx-z">Không có gì tồn đọng</i>`:''}${bar||''}</span></a>`;
 const allDone=F.all.length>0&&F.dn(F.all)===F.all.length;
 main.innerHTML=`${O.bannerHtml()}
 <section class="hero"><div class="hx"><div class="hk">${greet()}, ${esc(nm)}</div><h1>Chúc ${esc(nm)} một ngày làm việc hiệu quả</h1><p>${WDL[dow(F.d)]} ${fmt(F.d)} · ${F.all.length} việc hôm nay · ${F.late.length} quá hạn · ${F.wait.length} chờ mình kiểm</p></div></section>
 ${sy.conflict?`<div class="banner noprint">Máy "${esc(sy.conflict.dev)}" vừa đẩy bản mới lên Drive nên app tạm dừng tự đẩy. <a class="btn sm" href="#/settings/sync">Kéo về</a></div>`:''}
 ${empty?`<section class="card onb"><h3>Bắt đầu trong 3 bước</h3><p class="small mut">Cổng chưa có dữ liệu. Làm lần lượt 3 bước này, các số và ô bên dưới sẽ tự đầy lên.</p>
  <ol class="onb-l">${st.map((s,i)=>`<li class="${s[3]?'ok':''}"><span class="onb-n">${s[3]?O.I.check:i+1}</span><div><b>${s[0]}</b><span class="small mut">${s[1]}</span></div><a class="btn sm ${s[3]?'':'p'}" href="${s[2]}">${s[3]?'Xem lại':s[0]}</a></li>`).join('')}</ol></section>`:`
 <div class="kgrid">
  ${kp(KI.done,`${F.dn(F.all)}/${F.all.length}`,'Việc hôm nay đã xong',allDone?'ok':'','#/today',false,O.bar(F.dn(F.all),F.all.length))}
  ${kp(KI.late,F.late.length,'Việc quá hạn',F.late.length?'bad':'','#/mine/tasks',!F.late.length)}
  ${kp(KI.wait,F.wait.length,'Chờ mình kiểm',F.wait.length?'warn':'','#/mine/tasks?st=wait',!F.wait.length)}
  ${kp(KI.vid,F.vLate.length,'Video đến lịch đăng',F.vLate.length?'warn':'','#/mine/content',!F.vLate.length)}
 </div>
 <h3 class="h2">Việc cần mình ngay${need.length?' ('+need.length+')':''}</h3>
 ${need.length?`<div class="list">${need.slice(0,6).map(x=>`<a class="it lk" style="--c:${x.c}" href="${x.h}"><span class="tm">${esc(x.a)}</span><div class="bd"><div class="ti">${esc(x.t)}</div><div class="mt"><span>${esc(x.b||'')}</span>${x.tag}</div></div></a>`).join('')}</div>${need.length>6?`<a class="small" href="#/mine/tasks" style="display:inline-block;margin-top:8px">Xem thêm ${need.length-6} việc trong Việc của tôi</a>`:''}`:`<div class="empty">Không có việc quá hạn, chờ kiểm hay sắp đến hạn.</div>`}`}
 ${G.map(g=>{const a=gridAttrs(g.items.length);return `<section class="grp-s ${g.cls}"><h3 class="gh">${esc(g.name)}</h3><div class="tiles" style="--cols:${a.c}">${g.items.map((t,i)=>{const last=i===g.items.length-1;return `<a class="tile${t.bad?' bad':''}${t.warn?' warn':''}${last&&a.loneD?' lone-d':''}${last&&a.loneM?' lone-m':''}" href="${esc(t.href)}" ${t.ext?'target="_blank" rel="noopener"':''} data-tile="${esc(t.id)}"><span class="ti-ic">${icon(t.ic)}</span><span class="ti-b"><b>${esc(t.t)}${t.ext?' ↗':''}</b><span class="ti-k">${esc(t.k||'')}</span>${t.d?`<span class="ti-d">${esc(t.d)}</span>`:''}${t.bar&&t.bar[1]?O.bar(t.bar[0],t.bar[1]):''}${t.act?`<span class="ti-act" role="button" tabindex="0" data-go="${esc(t.act[1])}">${esc(t.act[0])}</span>`:''}</span></a>`}).join('')}</div></section>`}).join('')}
 <div class="row noprint" style="margin-top:16px"><a class="btn" href="#/settings/cong">Sắp xếp các ô, thêm link</a><a class="btn" href="#/settings/sync">Báo cáo tự động mỗi sáng</a></div>`;
 if(r.q.tools)setTimeout(toolsSheet,30);
 $$('[data-tile="tools"]',main).forEach(a=>a.onclick=e=>{e.preventDefault();toolsSheet()});
 $$('[data-go]',main).forEach(b=>{const go=e=>{e.preventDefault();e.stopPropagation();const g=b.dataset.go;if(g==='add')O.editItem(null,{});else location.hash=g};b.onclick=go;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')go(e)}});
 countUp(main);
}
/* số chạy từ 0 khi mở Cổng; tắt khi máy bật giảm chuyển động */
function countUp(root){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 $$('.kx b',root).forEach(b=>{const txt=b.textContent;const m=txt.match(/^(\d+)(\/(\d+))?$/);if(!m)return;const a=+m[1],tot=m[3];if(!a)return;const t0=performance.now(),D=600;
  const step=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);b.textContent=Math.round(a*e)+(tot!=null?'/'+tot:'');if(p<1&&b.isConnected)requestAnimationFrame(step)};b.textContent='0'+(tot!=null?'/'+tot:'');requestAnimationFrame(step)});
}
function toolsSheet(){
 const L=[['ToolVideo','Làm video dọc, video dài, phụ đề, logo góc dưới phải cho các kênh.','Mở thư mục ToolVideo trên máy, bấm đúp file chạy như mọi khi. Bản mới: thả ToolVideo.zip lên CAP_NHAT.bat.'],
  ['Dọn File Trùng','Tìm file trùng, file rác, dọn ổ đĩa. Luôn giữ nguyên dữ liệu đăng nhập trình duyệt.','Mở thư mục Dọn File Trùng, chạy file khởi động. Xem trước rồi mới chuyển vào thùng rác.'],
  ['App kế toán thuế','Đối chiếu, lập tờ khai theo kỳ. File đầu vào để trong thư mục kỳ, kết quả nằm ở KET_QUA.','Mở app trên máy tính, chọn công ty và kỳ.']];
 O.sheet('Công cụ trên máy tính',`<p class="small mut">Ba công cụ này chạy trên máy tính Windows của mình nên trang web không mở thẳng được. Việc của từng công cụ vẫn ghi ở Việc của tôi để hiện trong Cổng và báo cáo sáng.</p>
 <div class="stack" style="margin-top:10px">${L.map(x=>`<div class="card flat"><b>${x[0]}</b><p class="small" style="margin:4px 0">${x[1]}</p><p class="small mut" style="margin:0">${x[2]}</p></div>`).join('')}</div>`);
}
/* ---------- Affiliate ---------- */
const STA={cho:['Tạm tính','a'],ok:['Đã duyệt','g'],huy:['Đã hủy','r']};
const CHS=['Facebook Reels','TikTok','YouTube Shorts','Instagram','Zalo','Khác'];
function vAff(main,r){
 const S=O.S(),ym=r.q.m||today().slice(0,7);
 const prev=(()=>{const[y,m]=ym.split('-').map(Number);const d=new Date(y,m-2,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')})();
 const next=(()=>{const[y,m]=ym.split('-').map(Number);const d=new Date(y,m,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')})();
 const L=S.aff.filter(a=>String(a.d).startsWith(ym)).sort((a,b)=>a.d<b.d?1:-1);
 const live=L.filter(a=>a.st!=='huy'),N=a=>a.n==null?1:+a.n||0;
 const by={};for(const a of live){const k=a.ch||'Khác';by[k]=by[k]||{n:0,c:0};by[k].n+=N(a);by[k].c+=+a.c||0}
 main.innerHTML=`<div class="row" style="margin-bottom:10px"><a class="btn sm" href="#/cong">${O.I.left} Cổng</a><span class="sp1"></span><button class="ib" data-m="${prev}" aria-label="Tháng trước">${O.I.left}</button><b>Tháng ${+ym.slice(5)}/${ym.slice(0,4)}</b><button class="ib" data-m="${next}" aria-label="Tháng sau">${O.I.right}</button></div>
 <div class="grid g4 kp4">
  <div class="kpi"><b>${sum(live,N)}</b><span>Đơn (không tính đơn hủy)</span></div>
  <div class="kpi"><b>${vnd(sum(live,a=>a.c))}</b><span>Hoa hồng tạm tính và đã duyệt</span></div>
  <div class="kpi"><b>${vnd(sum(L.filter(a=>a.st==='ok'),a=>a.c))}</b><span>Đã duyệt</span></div>
  <div class="kpi"><b>${sum(L.filter(a=>a.st==='huy'),N)}</b><span>Đơn đã hủy</span></div>
 </div>
 ${Object.keys(by).length?`<h3 class="h2">Theo kênh</h3><div class="scroll"><table class="t"><tr><th>Kênh</th><th>Đơn</th><th>Hoa hồng</th></tr>${Object.entries(by).sort((a,b)=>b[1].c-a[1].c).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v.n}</td><td>${vnd(v.c)}</td></tr>`).join('')}</table></div>`:''}
 <div class="row" style="margin:14px 0 8px"><button class="btn p" data-add>${O.I.plus} Ghi số liệu</button><label class="btn">Nhập file CSV từ Shopee<input type="file" id="csv" accept=".csv,text/csv,text/plain" hidden></label></div>
 <p class="small mut" id="cr">Tải báo cáo đơn hàng dạng CSV ở trang Shopee Affiliate rồi chọn file ở đây. App gộp theo mã đơn, nhập lại không bị trùng. File chỉ đọc trên máy này.</p>
 ${L.length?`<div class="list" style="margin-top:8px">${L.map(a=>`<div class="it" style="--c:${a.st==='huy'?'var(--red)':a.st==='ok'?'var(--pri)':'var(--amb)'}" data-e="${a.id}"><span class="tm">${fmtS(a.d)}</span><div class="bd"><div class="ti">${esc(a.oid?'Đơn '+a.oid:(N(a)+' đơn'))} · ${vnd(a.c)}</div><div class="mt"><span>${esc(a.ch||'')}</span><span class="badge ${STA[a.st||'cho'][1]}">${STA[a.st||'cho'][0]}</span>${a.it?`<span>${esc(String(a.it).slice(0,50))}</span>`:''}</div></div></div>`).join('')}</div>`:`<div class="empty">Tháng này chưa có số liệu. Bấm Ghi số liệu, hoặc nhập file CSV từ Shopee.</div>`}`;
 $$('[data-m]',main).forEach(b=>b.onclick=()=>O.go('cong','aff',{m:b.dataset.m}));
 $('[data-add]',main).onclick=()=>editAff();
 $$('[data-e]',main).forEach(x=>x.onclick=()=>editAff(S.aff.find(a=>a.id===x.dataset.e)));
 $('#csv',main).onchange=async e=>{const f=e.target.files[0];if(!f)return;const o=$('#cr',main);try{const t=await f.text();const res=O.affImport(t);o.textContent=`Đã nhập ${res.add} đơn mới, cập nhật ${res.upd} đơn, bỏ qua ${res.skip} dòng không đọc được.`;O.toast('Đã nhập file');setTimeout(()=>O.rerender(),1400)}catch(x){o.textContent=x.message||'File không đọc được'}};
}
function editAff(a){
 const S=O.S(),isNew=!a;
 a=Object.assign({id:uid(),d:today(),ch:CHS[0],n:1,c:0,st:'cho',note:''},a||{});
 O.sheet(isNew?'Ghi số liệu affiliate':'Sửa số liệu',`<form class="fg" id="af">
 <div class="fg two"><label class="f"><span>Ngày</span><input type="date" name="d" value="${esc(a.d)}"></label><label class="f"><span>Kênh</span><input type="text" name="ch" list="chl" value="${esc(a.ch||'')}"><datalist id="chl">${CHS.map(c=>`<option>${c}</option>`).join('')}</datalist></label></div>
 <div class="fg two"><label class="f"><span>Số đơn</span><input type="number" name="n" min="0" step="1" inputmode="numeric" value="${a.n==null?1:+a.n}"></label><label class="f"><span>Hoa hồng (đồng)</span><input type="number" name="c" min="0" step="1" inputmode="numeric" value="${+a.c||0}"></label></div>
 <label class="f"><span>Trạng thái</span><select name="st">${Object.entries(STA).map(([k,v])=>`<option value="${k}" ${k===(a.st||'cho')?'selected':''}>${v[0]}</option>`).join('')}</select></label>
 <label class="f"><span>Ghi chú (sản phẩm, video)</span><input type="text" name="note" value="${esc(a.note||a.it||'')}"></label>
 <div class="row"><button class="btn p" type="submit">Lưu</button>${isNew?'':'<button class="btn d" type="button" id="adel">Xóa</button>'}</div></form>`,(b,close)=>{
  const f=$('#af',b);
  f.onsubmit=e=>{e.preventDefault();a.d=f.d.value||today();a.ch=f.ch.value.trim();a.n=+f.n.value||0;a.c=+f.c.value||0;a.st=f.st.value;a.note=f.note.value.trim();
   const i=S.aff.findIndex(x=>x.id===a.id);if(i<0)S.aff.push(a);else S.aff[i]=a;O.save('aff');close();O.toast('Đã lưu');O.rerender()};
  const d=$('#adel',b);if(d)d.onclick=()=>{if(!O.sure(d))return;S.aff=S.aff.filter(x=>x.id!==a.id);O.save('aff');close();O.rerender()};
 });
}
/* đọc file CSV báo cáo đơn của Shopee Affiliate: tự nhận cột theo tên, gộp theo mã đơn */
function csvRows(t){
 t=t.replace(/^\uFEFF/,'');const first=t.split(/\r?\n/)[0]||'';
 const sep=[',',';','\t'].map(s=>[s,first.split(s).length]).sort((a,b)=>b[1]-a[1])[0][0];
 const rows=[];let row=[],cur='',q=false;
 for(let i=0;i<t.length;i++){const ch=t[i];
  if(q){if(ch==='"'){if(t[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
  else if(ch==='"')q=true;else if(ch===sep){row.push(cur);cur=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(cur);cur='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[]}else cur+=ch}
 row.push(cur);if(row.some(x=>x.trim()!==''))rows.push(row);
 return rows;
}
function num(s){s=String(s||'').replace(/[^\d.,-]/g,'');if(!s)return 0;
 if(s.includes('.')&&s.includes(',')){const dec=s.lastIndexOf('.')>s.lastIndexOf(',')?'.':',';s=s.split(dec==='.'?',':'.').join('');if(dec===',')s=s.replace(',','.')}
 else if(/^-?\d{1,3}([.,]\d{3})+$/.test(s))s=s.replace(/[.,]/g,'');
 else s=s.replace(',','.');
 return Math.round(parseFloat(s)||0)}
function dateOf(s){s=String(s||'').trim();let m=s.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
 m=s.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return ''}
O.affImport=text=>{
 const S=O.S(),rows=csvRows(text);if(rows.length<2)throw new Error('File không có dòng dữ liệu');
 let hi=rows.findIndex(r=>r.some(c=>/hoa hồng|commission/i.test(c)));if(hi<0)throw new Error('Không thấy cột Hoa hồng trong file. Bạn chọn đúng file báo cáo đơn hàng dạng CSV nhé');
 const H=rows[hi].map(h=>h.trim().toLowerCase());
 const col=(...res)=>{for(const re of res){const i=H.findIndex(h=>re.test(h));if(i>=0)return i}return -1};
 const cId=col(/id đơn|mã đơn|order id|order_id|mã đặt hàng|checkout id/);
 const cD=col(/thời gian đặt|ngày đặt|order time|purchase time|thời gian/);
 const cC=col(/hoa hồng ròng|net commission|tổng hoa hồng|hoa hồng(?!.*(tỷ lệ|%|rate))/,/commission(?!.*rate)/);
 const cS=col(/trạng thái|status/);
 const cCh=col(/sub_?id ?1|sub_id|kênh|channel/);
 const cIt=col(/tên item|tên sản phẩm|item name|product name|sản phẩm/);
 if(cC<0)throw new Error('Không nhận ra cột hoa hồng');
 const g={};let skip=0;
 rows.slice(hi+1).forEach((r,i)=>{const d=dateOf(r[cD]);if(!d){skip++;return}
  const id=cId>=0&&r[cId]?String(r[cId]).trim():'dong'+d+'-'+i;
  const st=cS>=0?String(r[cS]||'').toLowerCase():'';
  const x=g[id]=g[id]||{oid:id,d,c:0,st:'cho',ch:cCh>=0&&r[cCh]?String(r[cCh]).trim():'Shopee',it:[]};
  x.c+=num(r[cC]);if(cIt>=0&&r[cIt])x.it.push(String(r[cIt]).trim());
  if(/hủy|huỷ|cancel|không hợp lệ|invalid/.test(st))x.st='huy';else if(x.st!=='huy'&&/hoàn thành|completed|đã duyệt|approved|đã thanh toán|paid/.test(st))x.st='ok'});
 let add=0,upd=0;
 for(const x of Object.values(g)){x.it=x.it.slice(0,3).join('; ');x.n=1;x.src='csv';
  const old=S.aff.find(a=>a.oid===x.oid);if(old){Object.assign(old,x);upd++}else{S.aff.push(Object.assign({id:uid(),note:''},x));add++}}
 O.save('aff');return{add,upd,skip};
};
O.M.cong={render(main,r){(r.sub==='aff'?vAff:vHome)(main,r)}};
})(window.OXY);
