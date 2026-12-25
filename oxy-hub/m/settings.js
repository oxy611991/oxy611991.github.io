/* Oxy Hub · Cài đặt, sao lưu, nhập dữ liệu, đồng bộ · © 2026 OXY_YOUR BREATH */
(function(O){
const {$,$$,esc,today,addD,fmt,uid,I,sum,parse,dl}=O;
const T=[['people','Người trong nhà'],['mods','Các phần'],['data','Sao lưu và lưu trữ'],['import','Nhập dữ liệu'],['sync','Đồng bộ'],['about','Giới thiệu']];
O.M.settings={render(main,r){
 const tab=r.sub||'people';
 const tabs=T.filter(x=>!(O.SHARE&&x[0]==='import'));
 main.innerHTML=`<div class="tabs">${tabs.map(([k,t])=>`<button class="${tab===k?'on':''}" data-t="${k}">${t}</button>`).join('')}</div><div id="xb"></div>`;
 $$('[data-t]',main).forEach(b=>b.onclick=()=>O.go('settings',b.dataset.t));
 const el=$('#xb',main);
 ({people:vPeople,mods:vMods,data:vData,import:vImport,sync:vSync,about:vAbout}[tab]||vPeople)(el,r);
}};
/* ---- người ---- */
function vPeople(el){
 const S=O.S();
 el.innerHTML=`<p class="small mut" style="margin-bottom:10px">Mỗi người một màu trong Lịch và Hôm nay. Nhà có nhiều con thì thêm từng con, mỗi con một hồ sơ riêng.</p>
 <div class="list">${S.people.map(p=>`<div class="it" style="--c:${p.color}"><span class="dot" style="background:${p.color};width:18px;height:18px"></span><div class="bd" data-ep="${p.id}"><div class="ti">${esc(p.name)}</div><div class="mt"><span>${p.role==='child'?'Con'+(p.grade?', lớp '+p.grade:''):'Bố mẹ'}</span></div></div></div>`).join('')}</div>
 <div class="row" style="margin-top:12px"><button class="btn p" data-add="child">${I.plus} Thêm con</button>${O.SHARE?'':'<button class="btn" data-add="me">Thêm bố hoặc mẹ</button>'}</div>`;
 $$('[data-add]',el).forEach(b=>b.onclick=()=>edit(null,b.dataset.add));
 $$('[data-ep]',el).forEach(b=>b.onclick=()=>edit(S.people.find(p=>p.id===b.dataset.ep)));
 function edit(p,role){
  const isNew=!p;p=p||{id:(role==='child'?'c':'p')+uid().slice(-5),name:'',role:role==='child'?'child':'parent',color:O.K.COLORS[S.people.length%O.K.COLORS.length],grade:3,level:1};
  O.sheet(isNew?'Thêm người':'Sửa '+p.name,`<form class="fg" id="pf"><label class="f"><span>Tên gọi trong app</span><input type="text" name="n" value="${esc(p.name)}" required placeholder="${p.role==='child'?'Ví dụ: Bin':'Ví dụ: Mẹ'}"></label>
  ${p.role==='child'?`<label class="f"><span>Lớp</span><input type="number" name="g" min="0" max="12" value="${esc(p.grade||'')}"></label>`:''}
  <div class="f"><span class="small mut" style="font-weight:600">Màu</span><div class="row">${O.K.COLORS.map(c=>`<label style="cursor:pointer"><input type="radio" name="c" value="${c}" ${c===p.color?'checked':''} style="position:absolute;opacity:0"><span class="dot" style="background:${c};width:34px;height:34px;outline:${c===p.color?'3px solid var(--ink)':'none'};outline-offset:2px"></span></label>`).join('')}</div></div>
  <div class="row"><button class="btn p">Lưu</button>${!isNew&&S.people.length>1&&p.role!=='me'?'<button class="btn d" type="button" data-del>Xóa người này</button>':''}</div>
  ${!isNew&&p.role==='child'?'<p class="tiny mut">Xóa hồ sơ thì xóa luôn lịch, việc, từ vựng và kết quả đọc của con trên máy này. Bạn nên sao lưu trước.</p>':''}</form>`,(b,close)=>{
   const f=$('#pf',b);$$('[name=c]',b).forEach(x=>x.onchange=()=>$$('[name=c]',b).forEach(y=>y.nextElementSibling.style.outline=y.checked?'3px solid var(--ink)':'none'));
   f.onsubmit=e=>{e.preventDefault();p.name=f.n.value.trim()||p.name||'Con';p.color=(f.c.value)||p.color;if(f.g)p.grade=+f.g.value||'';
    if(isNew){S.people.push(p);if(p.role==='child')S.items.push(...O.habitItems(p.id))}O.save('people','items');close();O.rerender()};
   const d=$('[data-del]',b);if(d)d.onclick=()=>{if(!O.sure(d))return;S.people=S.people.filter(x=>x.id!==p.id);const ids=new Set(S.items.filter(i=>i.who===p.id).map(i=>i.id));S.items=S.items.filter(i=>i.who!==p.id);for(const k of Object.keys(S.done))if(ids.has(k.split('|')[0]))delete S.done[k];S.logs=S.logs.filter(l=>l.who!==p.id);S.vocab=S.vocab.filter(v=>v.who!==p.id);delete S.reads[p.id];O.save('people','items','done','logs','vocab','reads');close();O.rerender()};
  });
 }
}
/* ---- bật tắt từng phần ---- */
function vMods(el){
 const S=O.S(),m=S.settings.mods;
 const L=O.SHARE?[['kid','Con học','Lịch học, việc hằng ngày, 4 thói quen, tiếng Anh, sổ từ vựng, đọc truyện']]:[['mine','Việc của tôi','Lĩnh vực, hạn từ file danh mục, nội dung các kênh, ý tưởng, thu chi'],['kid','Con học','Lịch học, việc hằng ngày, 4 thói quen, tiếng Anh, sổ từ vựng, đọc truyện'],['study','Tôi học','IELTS, ACCA, SAP: giờ học, mục tiêu tuần, thi thử, nhật ký']];
 el.innerHTML=`<p class="small mut" style="margin-bottom:10px">Hôm nay, Lịch, Tổng kết và Cài đặt luôn bật. Tắt phần nào thì phần đó ẩn khỏi menu, dữ liệu vẫn giữ nguyên.</p>
 <div class="list">${L.map(([k,t,d])=>`<label class="it" style="cursor:pointer"><input type="checkbox" data-m="${k}" ${m[k]?'checked':''} style="width:24px;height:24px"><div class="bd"><div class="ti">${t}</div><div class="mt"><span>${d}</span></div></div></label>`).join('')}</div>
 <h3 class="h2">Hiển thị</h3><div class="list"><label class="it" style="cursor:pointer"><input type="checkbox" id="big" ${S.settings.big?'checked':''} style="width:24px;height:24px"><div class="bd"><div class="ti">Chữ to hơn</div><div class="mt"><span>Dễ cho bạn nhỏ lớp 3 tự đọc và tự tick</span></div></div></label></div>`;
 $$('[data-m]',el).forEach(c=>c.onchange=()=>{m[c.dataset.m]=c.checked;O.save('settings');location.reload()});
 $('#big',el).onchange=e=>{S.settings.big=e.target.checked;O.save('settings');O.applyTheme()};
}
/* ---- sao lưu, khôi phục, lưu trữ năm ---- */
function backupObj(){const S=O.S(),data={};for(const k of O.KEYS)data[k]=S[k];return{app:'oxyhub',ver:1,ed:O.ED,saved:new Date().toISOString(),data}}
O.backupNow=(name)=>{const S=O.S();dl(name||('Oxy-Hub-sao-luu-'+today()+'.json'),JSON.stringify(backupObj()));S.settings.lastBak=today();O.save('settings')};
async function restore(obj){
 if(!obj||obj.app!=='oxyhub'||!obj.data)throw new Error('Đây không phải file sao lưu của Oxy Hub');
 O.backupNow('Oxy-Hub-ban-truoc-khi-nhap-'+today()+'.json');
 const keep=O.S().settings;await O.replaceAll(obj.data);const S=O.S();S.settings.lastBak=keep.lastBak;S.settings.sync=keep.sync;O.save('settings');
}
O.restore=restore;
function yearsWithData(){const S=O.S(),ys=new Set();for(const k of Object.keys(S.done))ys.add(k.slice(-10,-6));for(const l of S.logs)if(l.d)ys.add(l.d.slice(0,4));for(const x of S.money)if(x.d)ys.add(x.d.slice(0,4));return[...ys].filter(y=>/^\d{4}$/.test(y)).sort()}
function archiveYear(y,compact){
 const S=O.S(),a=y+'-01-01',b=y+'-12-31';
 const part={app:'oxyhub-luu-tru',year:y,saved:new Date().toISOString(),done:{},logs:S.logs.filter(l=>l.d>=a&&l.d<=b),money:S.money.filter(x=>x.d>=a&&x.d<=b),items:S.items.filter(it=>(!it.rep||it.rep.t==='none')&&it.date&&it.date>=a&&it.date<=b),notes:{}};
 for(const[k,v]of Object.entries(S.done))if(k.slice(-10,-6)===y)part.done[k]=v;
 for(const[k,v]of Object.entries(S.notes))if(k.slice(-10,-6)===y)part.notes[k]=v;
 dl('Oxy-Hub-luu-tru-nam-'+y+'.json',JSON.stringify(part));
 if(!compact)return;
 const sumy={people:{},money:{}};
 for(const p of S.people){const st=O.stats(a,b,{who:p.id});const months={};for(let m=1;m<=12;m++){const mm=String(m).padStart(2,'0');const x=O.stats(y+'-'+mm+'-01',addD(y+'-'+(m===12?'12-31':String(m+1).padStart(2,'0')+'-01'),m===12?0:-1),{who:p.id});months[mm]={planned:x.planned,done:x.done,min:x.min}}sumy.people[p.id]={name:p.name,planned:st.planned,done:st.done,min:st.min,byArea:st.byArea,bySub:st.bySub,months}}
 for(const x of part.money){const mm=x.d.slice(5,7);const o=sumy.money[mm]=sumy.money[mm]||{in:0,out:0};o[x.t]+=+x.a||0}
 S.arch[y]=sumy;
 for(const k of Object.keys(part.done))delete S.done[k];for(const k of Object.keys(part.notes))delete S.notes[k];
 const ids=new Set(part.items.map(i=>i.id));S.items=S.items.filter(i=>!ids.has(i.id));
 S.logs=S.logs.filter(l=>!(l.d>=a&&l.d<=b));S.money=S.money.filter(x=>!(x.d>=a&&x.d<=b));
 O.save('arch','done','notes','items','logs','money');
}
function vData(el){
 const S=O.S(),cy=String(new Date().getFullYear()),ys=yearsWithData().filter(y=>y<cy);
 el.innerHTML=`<div class="card flat stack"><h3>Một file sao lưu cho tất cả</h3><p class="small">File gồm việc của bạn, việc học của con, tự học, nội dung kênh, thu chi. Dùng file này để chuyển giữa điện thoại và máy tính: xuất ở máy này, nhập ở máy kia.</p>
 <p class="small mut">${S.settings.lastBak?'Lần sao lưu gần nhất: '+fmt(S.settings.lastBak):'Chưa sao lưu lần nào.'}</p>
 <div class="row"><button class="btn p" data-bak>Xuất file sao lưu</button><label class="btn">Nhập file sao lưu<input type="file" accept=".json,application/json" hidden id="rf"></label></div>
 <p class="tiny mut">Khi nhập, app tự tải bản hiện tại về trước rồi mới thay, nên không mất gì.</p></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Lưu trữ năm cũ cho app nhẹ</h3><p class="small">Cuối năm, app đề nghị xuất dữ liệu năm cũ ra một file riêng, rồi thu gọn: chỉ giữ số tổng theo tháng để Tổng kết năm vẫn xem được.</p>
 ${ys.length?ys.map(y=>`<div class="row"><b>Năm ${y}</b>${S.arch[y]?'<span class="badge g">đã thu gọn</span>':''}<span class="sp1"></span><button class="btn sm" data-ex="${y}">Chỉ xuất file</button><button class="btn sm p" data-ar="${y}">Xuất rồi thu gọn</button></div>`).join(''):'<p class="small mut">Chưa có dữ liệu năm cũ.</p>'}</div>
 <div class="card flat stack" style="margin-top:12px"><h3>Dung lượng</h3><p class="small" id="usage">Đang tính...</p></div>`;
 $('[data-bak]',el).onclick=()=>{O.backupNow();O.toast('Đã tạo file sao lưu, xem trong thư mục Tải xuống');O.rerender()};
 $('#rf',el).onchange=async e=>{const f=e.target.files[0];if(!f)return;try{await restore(JSON.parse(await f.text()));O.toast('Đã nhập xong. App mở lại...');setTimeout(()=>location.reload(),900)}catch(x){O.toast(x.message||'File không đọc được',4000)}};
 $$('[data-ex]',el).forEach(b=>b.onclick=()=>archiveYear(b.dataset.ex,false));
 $$('[data-ar]',el).forEach(b=>b.onclick=()=>{if(!O.sure(b,'Bấm lần nữa: xuất file rồi thu gọn'))return;archiveYear(b.dataset.ar,true);O.toast('Đã xuất file và thu gọn năm '+b.dataset.ar,4000);O.rerender()});
 const json=JSON.stringify(backupObj());
 const kb=Math.round(new Blob([json]).size/1024);
 const u=$('#usage',el);u.textContent='Dữ liệu của bạn đang chiếm khoảng '+kb+' KB.';
 if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(x=>{u.textContent+=' Trình duyệt còn trống khoảng '+Math.round((x.quota-x.usage)/1048576)+' MB cho app.'}).catch(()=>{});
}
/* ---- nhập file danh mục, app cũ ---- */
function vImport(el){
 const S=O.S();
 el.innerHTML=`<div class="card flat stack"><h3>File danh mục việc và idea (.xlsx)</h3><p class="small">Chọn file danh mục mới nhất. App đọc trang Việc theo lĩnh vực, Idea trong Notion và Đã làm, chờ đăng ngay trên máy, không gửi file đi đâu. Nhập lại nhiều lần không bị trùng: việc nào đã có thì cập nhật theo mã V, I, B.</p>
 ${S.settings.catalogAt?`<p class="small mut">Lần nhập gần nhất: ${fmt(S.settings.catalogAt)}, file ${esc(S.settings.catalogFile||'')}</p>`:''}
 <label class="btn p">Chọn file danh mục<input type="file" accept=".xlsx" hidden id="cx"></label><p class="small" id="cxr"></p></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Dữ liệu app ACCA, IELTS, SAP cũ</h3><p class="small">Ở app cũ, bấm Sao lưu ra file (SAP: Export data). Rồi chọn file .json đó ở đây. Giờ học, điểm thi thử chuyển sang Tôi học; bản gốc vẫn giữ nguyên trong app cũ.</p>
 <label class="btn p">Chọn file sao lưu app cũ<input type="file" accept=".json" hidden id="ox" multiple></label><p class="small" id="oxr"></p>
 ${Object.keys(S.legacy).length?`<p class="tiny mut">Đã nhập: ${Object.entries(S.legacy).map(([k,v])=>k+' ngày '+fmt(v.at)).join(', ')}</p>`:''}</div>`;
 $('#cx',el).onchange=async e=>{const f=e.target.files[0];if(!f)return;const o=$('#cxr',el);o.textContent='Đang đọc file...';
  try{await O.load('imp');const r=await O.importCatalog(f);o.innerHTML=`Xong: ${r.tasks} việc (${r.newT} việc mới), ${r.ideas} ý tưởng, ${r.videos} nội dung chờ đăng. <a href="#/mine">Xem Việc của tôi</a>`}catch(x){o.textContent=x.message||'Không đọc được file'}};
 $('#ox',el).onchange=async e=>{const o=$('#oxr',el);o.textContent='';
  try{await O.load('imp');try{await O.load('study');O.courses()}catch(_){}
   for(const f of e.target.files){const r=O.importOld(JSON.parse(await f.text()));o.innerHTML+=`${r.app}: thêm ${r.n} buổi học, ${r.m} điểm thi thử. <a href="#/study/${r.app}">Xem</a><br>`}}catch(x){o.innerHTML+=esc(x.message||'Không đọc được file')}};
}
/* ---- đồng bộ qua Google Sheet và Apps Script của chính bạn ---- */
const GS=`/* Oxy Hub · đồng bộ qua Google Drive của chính bạn · © 2026 OXY_YOUR BREATH
   Cách dùng: mở Google Sheet mới > Tiện ích mở rộng > Apps Script > dán toàn bộ đoạn này > đổi MA_BI_MAT > Lưu
   > Triển khai > Tùy chọn triển khai mới > Ứng dụng web > Thực thi với tư cách: Tôi; Ai có quyền truy cập: Bất kỳ ai
   > Triển khai > chép đường link /exec vào Oxy Hub. */
const MA_BI_MAT = 'doi-ma-nay-thanh-ma-cua-ban';
const TEN_FILE = 'oxy-hub-dong-bo.json';
function tep_() { const it = DriveApp.getFilesByName(TEN_FILE); return it.hasNext() ? it.next() : DriveApp.createFile(TEN_FILE, 'null', 'application/json'); }
function ra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function ghi_(viec, may, kb) { const sh = SpreadsheetApp.getActive().getSheets()[0]; if (sh.getLastRow() === 0) sh.appendRow(['Thời gian', 'Việc', 'Máy', 'KB']); sh.appendRow([new Date(), viec, may, kb]); }
function doPost(e) {
  const b = JSON.parse(e.postData.contents);
  if (b.key !== MA_BI_MAT) return ra_({ ok: false, err: 'sai mã' });
  const s = JSON.stringify(b.data); tep_().setContent(s);
  ghi_('Đẩy lên', b.device || '', Math.round(s.length / 1024));
  try { dongBo_(b.data); } catch (x) { ghi_('Lỗi đồng bộ: ' + x.message, '', 0); }
  return ra_({ ok: true, at: new Date().toISOString() });
}
function doGet(e) {
  if ((e.parameter || {}).key !== MA_BI_MAT) return ra_({ ok: false, err: 'sai mã' });
  const s = tep_().getBlob().getDataAsString();
  ghi_('Kéo về', e.parameter.device || '', Math.round(s.length / 1024));
  return ra_({ ok: true, data: JSON.parse(s || 'null') });
}
/* ===== Đồng bộ thêm sang Google Calendar và Notion (bản 25/12/2026) =====
   Lịch: mỗi lần Oxy Hub đẩy lên, việc có ngày được tạo trên lịch riêng tên "Oxy Hub" trong Google Calendar của bạn
   (việc lặp hằng ngày, hằng tuần thành sự kiện lặp). Sửa hoặc xóa việc trong Oxy Hub thì lịch sửa, xóa theo.
   Notion (tùy chọn): tạo integration tại notion.so/my-integrations, chép Internal Integration Secret dán vào NOTION_TOKEN,
   mở database Notion của bạn > ... > Connections > thêm integration đó, chép mã 32 ký tự trong link database dán vào NOTION_DB.
   Chạy hàm caiDat 1 lần để app tự đồng bộ 15 phút một lần. Hướng đồng bộ: Oxy Hub sang Lịch và Notion. */
const DONG_BO_LICH = true;
const LICH_TEN = 'Oxy Hub';
const NOTION_TOKEN = '';
const NOTION_DB = '';
const TOI_DA_MOI_LAN = 80;
function caiDat() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'dongBoTuFile') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('dongBoTuFile').timeBased().everyMinutes(15).create();
  dongBoTuFile();
}
function dongBoTuFile() { const s = tep_().getBlob().getDataAsString(); if (s && s !== 'null') dongBo_(JSON.parse(s)); }
function bang_(ten) { const ss = SpreadsheetApp.getActive(); return ss.getSheetByName(ten) || ss.insertSheet(ten); }
function docMap_(ten) { const v = bang_(ten).getDataRange().getValues(), m = {}; v.forEach(function (r) { if (r[0]) m[r[0]] = { id: String(r[1]), h: String(r[2]), k: String(r[3] || '') }; }); return m; }
function ghiMap_(ten, m) { const sh = bang_(ten); sh.clearContents(); const rows = Object.keys(m).map(function (k) { return [k, m[k].id, m[k].h, m[k].k || '']; }); if (rows.length) sh.getRange(1, 1, rows.length, 4).setValues(rows); }
function bam_(o) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(o))); }
function ngay_(s, gio) { const a = s.split('-').map(Number); const g = (gio || '00:00').split(':').map(Number); return new Date(a[0], a[1] - 1, a[2], g[0] || 0, g[1] || 0); }
function nguoi_(d, it) { const p = (d.people || []).find(function (x) { return x.id === it.who; }); return p ? p.name : ''; }
function dongBo_(goi) {
  const d = (goi && goi.data) || {};
  const items = (d.items || []).filter(function (it) { return it && it.id && it.date && it.title && /^\\d{4}-\\d{2}-\\d{2}$/.test(it.date) && !it.arch; });
  if (DONG_BO_LICH) { try { dongBoLich_(d, items); } catch (e) { ghi_('Lỗi lịch: ' + e.message, '', 0); } }
  if (NOTION_TOKEN && NOTION_DB) { try { dongBoNotion_(d, items); } catch (e) { ghi_('Lỗi Notion: ' + e.message, '', 0); } }
}
function xoaSuKien_(cal, x) { try { if (x.k === 'r') { const s = cal.getEventSeriesById(x.id); if (s) s.deleteEventSeries(); } else { const e = cal.getEventById(x.id); if (e) e.deleteEvent(); } } catch (e) { } }
function dongBoLich_(d, items) {
  const cs = CalendarApp.getCalendarsByName(LICH_TEN);
  const cal = cs.length ? cs[0] : CalendarApp.createCalendar(LICH_TEN, { color: CalendarApp.Color.GREEN });
  const m = docMap_('_LICH'), con = {}, W = [CalendarApp.Weekday.SUNDAY, CalendarApp.Weekday.MONDAY, CalendarApp.Weekday.TUESDAY, CalendarApp.Weekday.WEDNESDAY, CalendarApp.Weekday.THURSDAY, CalendarApp.Weekday.FRIDAY, CalendarApp.Weekday.SATURDAY];
  let lam = 0;
  items.forEach(function (it) {
    con[it.id] = 1;
    const h = bam_([it.title, it.date, it.time, it.dur, it.rep, (it.rep || {}).until, it.who, it.area, it.note]);
    if (m[it.id] && m[it.id].h === h) return;
    if (lam >= TOI_DA_MOI_LAN) return;
    lam++;
    if (m[it.id]) xoaSuKien_(cal, m[it.id]);
    const ten = (nguoi_(d, it) ? nguoi_(d, it) + ': ' : '') + it.title;
    const opt = { description: [it.area, it.sub, it.note, 'Từ Oxy Hub'].filter(String).join(' · ') };
    const rep = it.rep || { t: 'none' };
    let r = null;
    if (rep.t === 'daily') r = CalendarApp.newRecurrence().addDailyRule();
    if (rep.t === 'weekly' && rep.dw && rep.dw.length) r = CalendarApp.newRecurrence().addWeeklyRule().onlyOnWeekdays(rep.dw.map(function (i) { return W[i]; }));
    if (rep.t === 'monthly') r = CalendarApp.newRecurrence().addMonthlyRule().onlyOnMonthDay(Number(rep.md) || ngay_(it.date).getDate());
    if (r && rep.until && /^\\d{4}-\\d{2}-\\d{2}$/.test(rep.until)) r = r.until(ngay_(rep.until, '23:59'));
    const bd = ngay_(it.date, it.time), kt = new Date(bd.getTime() + (Number(it.dur) || 30) * 60000);
    let ev, k = r ? 'r' : 's';
    if (it.time) ev = r ? cal.createEventSeries(ten, bd, kt, r, opt) : cal.createEvent(ten, bd, kt, opt);
    else ev = r ? cal.createAllDayEventSeries(ten, bd, r, opt) : cal.createAllDayEvent(ten, bd, opt);
    m[it.id] = { id: ev.getId(), h: h, k: k };
  });
  Object.keys(m).forEach(function (id) { if (!con[id]) { xoaSuKien_(cal, m[id]); delete m[id]; } });
  ghiMap_('_LICH', m);
  ghi_('Đồng bộ lịch: ' + lam + ' việc thay đổi', '', 0);
}
function notion_(duong, cach, than) {
  const r = UrlFetchApp.fetch('https://api.notion.com/v1/' + duong, { method: cach, muteHttpExceptions: true, contentType: 'application/json', headers: { Authorization: 'Bearer ' + NOTION_TOKEN, 'Notion-Version': '2022-06-28' }, payload: than ? JSON.stringify(than) : undefined });
  const j = JSON.parse(r.getContentText() || '{}');
  if (r.getResponseCode() >= 300) throw new Error(j.message || ('Notion ' + r.getResponseCode()));
  return j;
}
function dongBoNotion_(d, items) {
  const db = notion_('databases/' + NOTION_DB, 'get'), P = db.properties || {};
  const tim = function (kieu, ten) { return Object.keys(P).find(function (k) { return P[k].type === kieu && (!ten || ten.test(k)); }); };
  const kTen = tim('title'), kNgay = tim('date'), kNguoi = tim('rich_text', /người|who|ai/i) || tim('select', /người|who|ai/i), kLinhVuc = tim('rich_text', /lĩnh|area|môn|nhóm/i) || tim('select', /lĩnh|area|môn|nhóm/i);
  const m = docMap_('_NOTION'), con = {};
  let lam = 0;
  const giaTri = function (k, s) { return P[k].type === 'select' ? { select: s ? { name: String(s).slice(0, 90) } : null } : { rich_text: [{ text: { content: String(s || '').slice(0, 1900) } }] }; };
  items.forEach(function (it) {
    con[it.id] = 1;
    const h = bam_([it.title, it.date, it.time, it.dur, it.who, it.area, it.rep]);
    if (m[it.id] && m[it.id].h === h) return;
    if (lam >= TOI_DA_MOI_LAN) return;
    lam++;
    const pr = {}; pr[kTen] = { title: [{ text: { content: it.title.slice(0, 1900) } }] };
    if (kNgay) pr[kNgay] = { date: { start: it.time ? it.date + 'T' + it.time + ':00+07:00' : it.date } };
    if (kNguoi) pr[kNguoi] = giaTri(kNguoi, nguoi_(d, it));
    if (kLinhVuc) pr[kLinhVuc] = giaTri(kLinhVuc, it.area);
    if (m[it.id]) notion_('pages/' + m[it.id].id, 'patch', { properties: pr, archived: false });
    else m[it.id] = { id: notion_('pages', 'post', { parent: { database_id: NOTION_DB }, properties: pr }).id, h: '' };
    m[it.id].h = h;
  });
  Object.keys(m).forEach(function (id) { if (!con[id]) { try { notion_('pages/' + m[id].id, 'patch', { archived: true }); } catch (e) { } delete m[id]; } });
  ghiMap_('_NOTION', m);
  ghi_('Đồng bộ Notion: ' + lam + ' việc thay đổi', '', 0);
}
`;
function vSync(el){
 const S=O.S(),sy=S.settings.sync=S.settings.sync||{url:''};
 el.innerHTML=`<div class="card flat stack"><h3>Cách 1: file sao lưu (đơn giản nhất)</h3><p class="small">Điện thoại: Cài đặt, Sao lưu, Xuất file. Gửi file sang máy tính qua Zalo của chính bạn hay Google Drive. Máy tính: Nhập file sao lưu. Làm ngược lại khi cần.</p><a class="btn" href="#/settings/data">Mở Sao lưu</a></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Cách 2: Google Sheet và Apps Script của bạn (tùy chọn)</h3>
 <p class="small">Dữ liệu đi thẳng vào Google Drive của bạn, không qua máy chủ nào khác. Bạn tự tạo một lần theo 4 bước:</p>
 <ol class="small" style="margin:0;padding-left:20px"><li>Tạo Google Sheet mới, mở Tiện ích mở rộng, chọn Apps Script.</li><li>Dán đoạn mã bên dưới, đổi dòng MA_BI_MAT thành một mã riêng của bạn, bấm Lưu.</li><li>Bấm Triển khai, Tùy chọn triển khai mới, loại Ứng dụng web, Thực thi với tư cách Tôi, Ai có quyền truy cập Bất kỳ ai. Google sẽ hỏi cấp quyền: đây là quyền cho đoạn mã của chính bạn.</li><li>Chép đường link kết thúc bằng /exec và mã riêng vào hai ô dưới đây.</li></ol>
 <div class="row"><button class="btn sm" data-cp>Chép đoạn mã</button><button class="btn sm" data-gs>Tải file .gs</button></div>
 <label class="f"><span>Đường link ứng dụng web (/exec)</span><input type="url" id="su" value="${esc(sy.url||'')}" placeholder="https://script.google.com/macros/s/.../exec"></label>
 <label class="f"><span>Mã riêng (giống dòng MA_BI_MAT)</span><input type="text" id="sk" value="${esc(sy.key||'')}" autocomplete="off"></label>
 <label class="row small"><input type="checkbox" id="sa" ${sy.auto===false?'':'checked'}> Tự đẩy lên 10 phút một lần khi có thay đổi (Drive tự chuyển việc sang Google Calendar, Notion)</label>
 <label class="f"><span>Tên máy này</span><input type="text" id="sd" value="${esc(sy.device||'')}" placeholder="Điện thoại, Máy tính"></label>
 <div class="row"><button class="btn p" data-push>Đẩy dữ liệu máy này lên</button><button class="btn" data-pull>Kéo dữ liệu về máy này</button></div>
 <p class="small" id="sr">${sy.at?'Lần đồng bộ gần nhất: '+esc(sy.at):''}</p>
 <p class="tiny mut">Kéo về thì dữ liệu trên máy này được thay bằng bản trên Drive. App tự tải bản hiện tại về trước khi thay.</p></div>`;
 const keep=()=>{sy.url=$('#su',el).value.trim();sy.key=$('#sk',el).value.trim();sy.device=$('#sd',el).value.trim();O.save('settings')};
 ['#su','#sk','#sd'].forEach(s=>$(s,el).onchange=keep);$('#sa',el).onchange=()=>{sy.auto=$('#sa',el).checked;O.save('settings')};
 $('[data-cp]',el).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(GS).then(()=>O.toast('Đã chép đoạn mã'),()=>O.toast('Máy chưa cho chép, bạn bấm Tải file .gs nhé'))};
 $('[data-gs]',el).onclick=()=>dl('Oxy-Hub-dong-bo.gs',GS,'text/plain');
 const sr=$('#sr',el);
 const ok=()=>{keep();if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(sy.url)){sr.textContent='Đường link phải có dạng https://script.google.com/macros/s/.../exec';return false}if(!sy.key){sr.textContent='Bạn ghi mã riêng nhé';return false}return true};
 $('[data-push]',el).onclick=async()=>{if(!ok())return;sr.textContent='Đang đẩy lên...';
  try{const r=await fetch(sy.url,{method:'POST',body:JSON.stringify({key:sy.key,device:sy.device,data:backupObj()})});const j=await r.json();if(!j.ok)throw new Error(j.err||'lỗi');sy.at=new Date().toLocaleString('vi-VN');O.save('settings');sr.textContent='Đã đẩy lên lúc '+sy.at}catch(x){sr.textContent='Chưa đẩy được: '+(x.message||'mất mạng')+'. Bạn kiểm tra link, mã riêng và mạng nhé.'}};
 $('[data-pull]',el).onclick=async e=>{if(!ok())return;if(!O.sure(e.target,'Bấm lần nữa để thay dữ liệu máy này'))return;sr.textContent='Đang kéo về...';
  try{const r=await fetch(sy.url+'?key='+encodeURIComponent(sy.key)+'&device='+encodeURIComponent(sy.device||''));const j=await r.json();if(!j.ok)throw new Error(j.err||'lỗi');if(!j.data)throw new Error('trên Drive chưa có dữ liệu');await restore(j.data);sr.textContent='Đã kéo về. App mở lại...';setTimeout(()=>location.reload(),900)}catch(x){sr.textContent='Chưa kéo được: '+(x.message||'mất mạng')}};
}
/* ---- giới thiệu, dữ liệu mẫu ---- */
function vAbout(el){
 el.innerHTML=`<div class="card flat stack"><div class="row"><img src="img/logo.png" alt="Oxy" style="height:44px"><div><b>${O.SHARE?'Oxy: Con học mỗi ngày':'Oxy Hub'} ${O.VER}</b><div class="small mut">© 2026 OXY_YOUR BREATH · @oxy_yourbreath</div></div></div>
 <p class="small">${O.SHARE?'App miễn phí cho bố mẹ theo dõi lịch học, việc hằng ngày và tiếng Anh của con.':'Một app cho việc của mình, việc học của con và việc tự học.'} Mọi dữ liệu chỉ nằm trong trình duyệt của máy này và trong file sao lưu bạn tự xuất. App không có tài khoản, không thu thập dữ liệu.</p>
 <p class="small">Cài ra màn hình chính: iPhone mở bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính. Android hoặc máy tính mở bằng Chrome, Edge, bấm Cài đặt ứng dụng. Mở một lần khi có mạng, sau đó dùng được cả khi mất mạng.</p>${O.SHARE?'<a class="btn sm" href="huong-dan/" target="_blank" rel="noopener">Xem hướng dẫn có hình</a>':''}</div>
 <div class="card flat stack" style="margin-top:12px"><h3>Thử với dữ liệu mẫu</h3><p class="small">Muốn xem app chạy thế nào trước khi nhập thật, bạn bấm nút dưới. App tự tải bản hiện tại về trước, rồi nạp dữ liệu mẫu với tên giả.</p><div class="row"><button class="btn" data-demo>Nạp dữ liệu mẫu</button><button class="btn d" data-reset>Xóa sạch, bắt đầu lại</button></div></div>`;
 $('[data-demo]',el).onclick=async e=>{if(!O.sure(e.target))return;O.backupNow('Oxy-Hub-ban-truoc-du-lieu-mau-'+today()+'.json');await O.replaceAll(demo());location.hash='#/today';location.reload()};
 $('[data-reset]',el).onclick=async e=>{if(!O.sure(e.target,'Bấm lần nữa: app tự sao lưu rồi xóa sạch'))return;O.backupNow('Oxy-Hub-ban-truoc-khi-xoa-'+today()+'.json');await O.replaceAll(O.blank());location.hash='#/today';location.reload()};
}
/* dữ liệu giả để xem thử và chụp hướng dẫn: không có dữ liệu thật của ai */
function demo(){
 const b=O.blank(),t=today(),dw=parse(t).getDay(),U=O.uid;
 const kid=b.people.find(p=>p.role==='child');kid.name='Bin';kid.level=3;kid.raz='Mức M';kid.talent='Thích Toán tiếng Anh, học vẽ chiều thứ bảy';
 if(!O.SHARE){b.people[0].name='Mẹ'}
 const it=(o)=>Object.assign({id:U(),kind:'task',sub:'',note:'',dur:30,rep:{t:'none'},date:t},o);
 const items=[
  it({who:kid.id,title:'Toán tiếng Anh ở trung tâm',area:'Toán',time:'17:30',dur:90,rep:{t:'weekly',dw:[2,4]},date:addD(t,-30)}),
  it({who:kid.id,title:'Nghe podcast trên đường đi học',area:'Tiếng Anh',sub:'Nghe',time:'07:00',dur:20,rep:{t:'weekly',dw:[1,2,3,4,5]},date:addD(t,-30)}),
  it({who:kid.id,title:'Đọc truyện tiếng Anh trước khi ngủ',area:'Tiếng Anh',sub:'Đọc truyện',time:'20:30',dur:15,rep:{t:'daily'},date:addD(t,-30)}),
  it({who:kid.id,title:'Bơi',area:'Thể thao',time:'16:00',dur:60,rep:{t:'weekly',dw:[6]},date:addD(t,-30)}),
  it({who:kid.id,title:'Học vẽ',area:'Năng khiếu',time:'14:00',dur:90,rep:{t:'weekly',dw:[6]},date:addD(t,-30)}),
  it({who:kid.id,title:'Dọn bàn học, soạn cặp',area:'Nếp sinh hoạt',time:'21:00',dur:10,rep:{t:'daily'},date:addD(t,-30)})];
 if(!O.SHARE)items.push(
  it({who:'me',title:'Học IELTS Listening',area:'Tự học',course:'IELTS',sub:'Listening',time:'05:30',dur:45,rep:{t:'weekly',dw:[1,3,5]},date:addD(t,-30)}),
  it({who:'me',title:'Viết caption cho video tuần này',area:'Nội dung và kênh',time:'21:30',dur:30,rep:{t:'weekly',dw:[dw]},date:addD(t,-30)}),
  it({who:'me',title:'Họp đầu tuần',area:'Công việc chính',time:'09:00',dur:60,rep:{t:'weekly',dw:[1]},date:addD(t,-30)}),
  it({who:'me',title:'Đi chợ cuối tuần',area:'Gia đình',time:'08:00',dur:60,rep:{t:'weekly',dw:[0]},date:addD(t,-30)}),
  {id:U(),who:'me',kind:'task',src:'tay',title:'Nộp tờ khai thuế quý',area:'Thuế',due:addD(t,5),status:'todo',pri:'Cao',note:''},
  {id:U(),who:'me',kind:'task',src:'tay',title:'Soạn bài Nhật ký tự học tuần này',area:'Nội dung và kênh',due:addD(t,2),status:'doing',pri:'Thường',note:''},
  {id:U(),who:'me',kind:'task',src:'tay',title:'Cập nhật CV',area:'Sự nghiệp',due:addD(t,-1),status:'todo',pri:'Thường',note:''});
 for(const h of b.items)h.date=addD(t,-30);
 b.items=b.items.concat(items);
 const done={},logs=[];
 for(let i=1;i<=20;i++){const d=addD(t,-i);for(const x of b.items){if(!(x.date||x.rep)||!O.occurs(x,d))continue;if(Math.random()<.78)done[x.id+'|'+d]={at:0,min:x.dur||0}}
  if(i%2)logs.push({id:U(),d,who:kid.id,area:'Tiếng Anh',sub:['Nói','Viết','Từ vựng','Ngữ pháp'][i%4],min:10+i%3*5,note:''});
  if(!O.SHARE&&i%3===0){const k=(i/3)%3;logs.push({id:U(),d,who:'me',area:'Tự học',course:['IELTS','ACCA','SAP'][k],sub:['Reading','E2','Power BI'][k],min:40,note:''})}}
 b.done=done;b.logs=logs;
 b.vocab=[['triangle','hình tam giác','A triangle has three sides.'],['perimeter','chu vi','The perimeter of the garden is 20 meters.'],['fraction','phân số','One half is a fraction.'],['brave','dũng cảm',''],['evaporation','sự bay hơi',''],['equal','bằng nhau','Cut the cake into equal parts.']].map(([w,m,ex],i)=>({id:U(),who:kid.id,w,m,ex,box:1+i%3,next:i%2?t:addD(t,2),miss:i===3?2:0,add:addD(t,-i)}));
 b.reads={[kid.id]:{l1a:{n:2,stars:3,best:3,last:addD(t,-6)},l2a:{n:1,stars:3,best:3,last:addD(t,-4)},l3a:{n:1,stars:2,best:2,last:addD(t,-1)}}};
 b.notes={[kid.id+'|'+addD(t,-1)]:'Con tự đọc hết truyện The Lost Sock, cười to ở trang cuối.'};
 if(!O.SHARE){
  b.videos=[{id:U(),ch:'Oxy',title:'Vì sao mình không ép con học thêm',idea:'Chuyện thật buổi chiều đón con',shoot:addD(t,-5),voice:true,cap:true,plan:addD(t,-2),post:addD(t,-2),tt:true,fb:true,yt:false,v24:'1200',v7:'3400',v30:'',note:''},
   {id:U(),ch:'Breathe & Learn',title:'Morning routine for busy moms',idea:'',shoot:addD(t,-1),voice:false,cap:false,plan:addD(t,3),post:'',tt:false,fb:false,yt:false,v24:'',v7:'',v30:'',note:''}];
  b.ideas=[{id:U(),t:'Một ngày tự học của mẹ đi làm',ch:'Oxy',fmt:'Short 9x16'},{id:U(),t:'5 câu hỏi giúp con tự kể chuyện ở lớp',ch:'Oxy',fmt:'Bài ảnh 4x5'}];
  b.money=[{id:U(),t:'in',a:15000000,c:'Lương',d:t.slice(0,8)+'05',n:''},{id:U(),t:'out',a:3500000,c:'Ăn uống',d:t,n:''},{id:U(),t:'out',a:1800000,c:'Học của con',d:t,n:'Học phí tháng'}];
  b.mocks=[{id:U(),course:'IELTS',d:addD(t,-7),part:'Listening',score:6.5,note:'Cambridge 18'},{id:U(),course:'IELTS',d:addD(t,-7),part:'Reading',score:7,note:''},{id:U(),course:'IELTS',d:addD(t,-6),part:'Writing',score:6,note:''},{id:U(),course:'IELTS',d:addD(t,-6),part:'Speaking',score:6.5,note:''}];
 }
 b.settings.lastBak=t;b.meta.demo=true;
 return b;
}
O.demoData=demo;
})(window.OXY);
