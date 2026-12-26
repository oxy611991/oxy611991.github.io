/* Oxy Hub · Cài đặt, sao lưu, nhập dữ liệu, đồng bộ · © 2026 OXY_YOUR BREATH */
(function(O){
const {$,$$,esc,today,addD,fmt,uid,I,sum,parse,dl}=O;
const T=[['people','Người trong nhà'],['cong','Cổng'],['mods','Các phần'],['data','Sao lưu và lưu trữ'],['import','Nhập dữ liệu'],['sync','Đồng bộ'],['about','Giới thiệu']];
O.M.settings={render(main,r){
 const tab=r.sub||'people';
 const tabs=T.filter(x=>!(O.SHARE&&(x[0]==='import'||x[0]==='cong')));
 main.innerHTML=`<div class="tabs">${tabs.map(([k,t])=>`<button class="${tab===k?'on':''}" data-t="${k}">${t}</button>`).join('')}</div><div id="xb"></div>`;
 $$('[data-t]',main).forEach(b=>b.onclick=()=>O.go('settings',b.dataset.t));
 const el=$('#xb',main);
 ({people:vPeople,cong:vCong,mods:vMods,data:vData,import:vImport,sync:vSync,about:vAbout}[tab]||vPeople)(el,r);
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
   const d=$('[data-del]',b);if(d)d.onclick=()=>{if(!O.sure(d))return;S.people=S.people.filter(x=>x.id!==p.id);const ids=new Set(S.items.filter(i=>i.who===p.id).map(i=>i.id));S.items=S.items.filter(i=>i.who!==p.id);for(const k of Object.keys(S.done))if(ids.has(k.split('|')[0]))delete S.done[k];S.logs=S.logs.filter(l=>l.who!==p.id);S.vocab=S.vocab.filter(v=>v.who!==p.id);delete S.reads[p.id];if(S.reward)delete S.reward[p.id];O.save('people','items','done','logs','vocab','reads','reward');if(O.rec&&O.rec.ok())O.rec.keys().then(ks=>ks.filter(k=>String(k).startsWith(p.id+'|')).forEach(k=>O.rec.del(k))).catch(()=>{});close();O.rerender()};
  });
 }
}
/* ---- bật tắt từng phần ---- */
function vMods(el){
 const S=O.S(),m=S.settings.mods;
 const L=O.SHARE?[['kid','Con học','Lịch học, việc hằng ngày, 4 thói quen, tiếng Anh, sổ từ vựng, đọc truyện']]:[['cong','Cổng','Trang tổng: các hệ thống, việc cần mình ngay, affiliate, link Notion'],['mine','Việc của tôi','Lĩnh vực, hạn từ file danh mục, nội dung các kênh, ý tưởng, thu chi'],['kid','Con học','Lịch học, việc hằng ngày, 4 thói quen, tiếng Anh, sổ từ vựng, đọc truyện'],['study','Tôi học','IELTS, ACCA, SAP: giờ học, mục tiêu tuần, thi thử, nhật ký']];
 el.innerHTML=`<p class="small mut" style="margin-bottom:10px">Hôm nay, Lịch, Tổng kết và Cài đặt luôn bật. Tắt Cổng thì app mở thẳng vào Hôm nay. Tắt phần nào thì phần đó ẩn khỏi menu, dữ liệu vẫn giữ nguyên.</p>
 <div class="list">${L.map(([k,t,d])=>`<label class="it" style="cursor:pointer"><input type="checkbox" data-m="${k}" ${m[k]?'checked':''} style="width:24px;height:24px"><div class="bd"><div class="ti">${t}</div><div class="mt"><span>${d}</span></div></div></label>`).join('')}</div>
 <h3 class="h2">Hiển thị</h3><div class="list"><label class="it" style="cursor:pointer"><input type="checkbox" id="big" ${S.settings.big?'checked':''} style="width:24px;height:24px"><div class="bd"><div class="ti">Chữ to hơn</div><div class="mt"><span>Dễ cho bạn nhỏ lớp 3 tự đọc và tự tick</span></div></div></label></div>`;
 $$('[data-m]',el).forEach(c=>c.onchange=()=>{m[c.dataset.m]=c.checked;O.save('settings');location.reload()});
 $('#big',el).onchange=e=>{S.settings.big=e.target.checked;O.save('settings');O.applyTheme()};
}
/* ---- sao lưu, khôi phục, lưu trữ năm ---- */
function backupObj(){const S=O.S(),data={};for(const k of O.KEYS)data[k]=S[k];return{app:'oxyhub',ver:1,ed:O.ED,saved:new Date().toISOString(),data}}
O.backupNow=(name)=>{const S=O.S();dl(name||('Oxy-Hub-sao-luu-'+today()+'.json'),JSON.stringify(backupObj()));S.settings.lastBak=today();O.save('settings')};
/* bản ghi giọng đọc của con: đổi sang chữ để đi chung một file sao lưu */
const ab2b64=ab=>{const u=new Uint8Array(ab);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const b642ab=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
async function recAll(){try{return O.rec&&O.rec.ok()?await O.rec.all():[]}catch(e){return[]}}
O.backupFull=async(withRec,name)=>{const S=O.S(),obj=backupObj();
 if(withRec){const all=await recAll();if(all.length)obj.rec=all.map(([k,v])=>[k,Object.assign({},v,{data:ab2b64(v.data)})])}
 dl(name||('Oxy-Hub-sao-luu-'+today()+'.json'),JSON.stringify(obj));S.settings.lastBak=today();O.save('settings');return obj.rec?obj.rec.length:0};
async function restore(obj){
 if(!obj||obj.app!=='oxyhub'||!obj.data)throw new Error('Đây không phải file sao lưu của Oxy Hub');
 O.backupNow('Oxy-Hub-ban-truoc-khi-nhap-'+today()+'.json');
 const keep=O.S().settings;await O.replaceAll(obj.data);const S=O.S();S.settings.lastBak=keep.lastBak;S.settings.sync=keep.sync;O.save('settings');
 if(Array.isArray(obj.rec)&&O.rec&&O.rec.ok()){for(const[k,v]of obj.rec){try{await O.rec.put(k,Object.assign({},v,{data:b642ab(v.data)}))}catch(e){}}} // file không có ghi âm thì giữ nguyên ghi âm đang có
 await O.flush();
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
 <label class="row small" id="wrw" hidden><input type="checkbox" id="wr" checked style="width:22px;height:22px"> <span id="wrt">Kèm giọng đọc con đã ghi âm</span></label>
 <div class="row"><button class="btn p" data-bak>Xuất file sao lưu</button><label class="btn">Nhập file sao lưu<input type="file" accept=".json,application/json" hidden id="rf"></label></div>
 <p class="tiny mut">Khi nhập, app tự tải bản hiện tại về trước rồi mới thay, nên không mất gì.</p></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Lưu trữ năm cũ cho app nhẹ</h3><p class="small">Cuối năm, app đề nghị xuất dữ liệu năm cũ ra một file riêng, rồi thu gọn: chỉ giữ số tổng theo tháng để Tổng kết năm vẫn xem được.</p>
 ${ys.length?ys.map(y=>`<div class="row"><b>Năm ${y}</b>${S.arch[y]?'<span class="badge g">đã thu gọn</span>':''}<span class="sp1"></span><button class="btn sm" data-ex="${y}">Chỉ xuất file</button><button class="btn sm p" data-ar="${y}">Xuất rồi thu gọn</button></div>`).join(''):'<p class="small mut">Chưa có dữ liệu năm cũ.</p>'}</div>
 <div class="card flat stack" style="margin-top:12px"><h3>Dung lượng</h3><p class="small" id="usage">Đang tính...</p></div>`;
 $('[data-bak]',el).onclick=async e=>{e.target.disabled=true;const n=await O.backupFull($('#wr',el).checked);O.toast('Đã tạo file sao lưu'+(n?' kèm '+n+' bản ghi âm':'')+', xem trong thư mục Tải xuống');O.rerender()};
 recAll().then(all=>{if(!all.length||!el.isConnected)return;const mb=all.reduce((s,[,v])=>s+(v.data&&v.data.byteLength||0),0)*1.37/1048576;$('#wrw',el).hidden=false;$('#wrt',el).textContent='Kèm '+all.length+' bản ghi giọng đọc của con (thêm khoảng '+mb.toFixed(1)+' MB)'});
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
 <div class="card flat stack" style="margin-top:12px"><h3>File lộ trình học (sheet Lịch học)</h3><p class="small">Chọn file Lộ trình SAP và Power BI.xlsx. App đọc sheet Lịch học, lấy các buổi QuickBooks, Xero và portfolio, gắn vào thẻ QuickBooks và Xero ở Tôi học. Buổi có ngày thì hiện thêm trong Lịch và Hôm nay.</p>
 <label class="btn p">Chọn file lộ trình<input type="file" accept=".xlsx" hidden id="lx"></label><p class="small" id="lxr"></p></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Dữ liệu app ACCA, IELTS, SAP cũ</h3><p class="small">Ở app cũ, bấm Sao lưu ra file (SAP: Export data). Rồi chọn file .json đó ở đây. Giờ học, điểm thi thử chuyển sang Tôi học; bản gốc vẫn giữ nguyên trong app cũ.</p>
 <label class="btn p">Chọn file sao lưu app cũ<input type="file" accept=".json" hidden id="ox" multiple></label><p class="small" id="oxr"></p>
 ${Object.keys(S.legacy).length?`<p class="tiny mut">Đã nhập: ${Object.entries(S.legacy).map(([k,v])=>k+' ngày '+fmt(v.at)).join(', ')}</p>`:''}</div>`;
 $('#cx',el).onchange=async e=>{const f=e.target.files[0];if(!f)return;const o=$('#cxr',el);o.textContent='Đang đọc file...';
  try{await O.load('imp');const r=await O.importCatalog(f);o.innerHTML=`Xong: ${r.tasks} việc (${r.newT} việc mới), ${r.ideas} ý tưởng, ${r.videos} nội dung chờ đăng. <a href="#/mine">Xem Việc của tôi</a>`}catch(x){o.textContent=x.message||'Không đọc được file'}};
 $('#lx',el).onchange=async e=>{const f=e.target.files[0];if(!f)return;const o=$('#lxr',el);o.textContent='Đang đọc file...';
  try{await O.load('imp');const r=await O.importStudyPlan(f);o.innerHTML=`Xong: ${r.n} buổi (STT ${r.first} đến ${r.last}), ${r.cal} buổi có ngày đã vào Lịch. <a href="#/study/QBX">Xem thẻ QuickBooks và Xero</a>`}catch(x){o.textContent=x.message||'Không đọc được file'}};
 $('#ox',el).onchange=async e=>{const o=$('#oxr',el);o.textContent='';
  try{await O.load('imp');try{await O.load('study');O.courses()}catch(_){}
   for(const f of e.target.files){const r=O.importOld(JSON.parse(await f.text()));o.innerHTML+=`${r.app}: thêm ${r.n} buổi học, ${r.m} điểm thi thử. <a href="#/study/${r.app}">Xem</a><br>`}}catch(x){o.innerHTML+=esc(x.message||'Không đọc được file')}};
}
/* ---- đồng bộ qua Google Sheet và Apps Script của chính bạn ---- */
const GS=`/* OXY CỔNG 1.2.0 · Đồng bộ Oxy Hub và báo cáo tự động mỗi ngày · © 2026 OXY_YOUR BREATH (@oxy_yourbreath)
   Miễn phí hoàn toàn: chạy trên tài khoản Google của chính bạn, gửi về email và bot Telegram của chính bạn.
   Cách dùng ngắn: Google Sheet mới > Tiện ích mở rộng > Apps Script > dán toàn bộ đoạn này > Lưu
   > chọn hàm caiDatLanDau > Chạy > cấp quyền. Chi tiết trong Hướng dẫn cài đặt Trang tổng.
   Không cần sửa dòng nào trong mã: mọi lựa chọn nằm ở trang Cấu hình của Google Sheet. */
const PHIEN_BAN = '1.2.0';
const TZ = 'Asia/Ho_Chi_Minh';
const TEN_FILE = 'oxy-hub-dong-bo.json';
const MA_BI_MAT = ''; // để trống: mã riêng tự tạo ở trang Cấu hình. Bản cũ đã đổi mã ở đây thì vẫn dùng được.
const HAM_LICH = ['guiBaoCaoSang', 'guiBaoCaoToi'];
const MAT = { 'Telegram: mã bot (token)': 'TG_TOKEN', 'Notion: mã tích hợp (secret)': 'NOTION_TOKEN', 'YouTube: khóa API (tùy chọn)': 'YT_KEY' };
const CFG = [
  ['Tên gọi trong báo cáo', 'Chị', 'Ví dụ: Chị, Hellen. Báo cáo mở đầu bằng "Chào ..."'],
  ['Giờ gửi buổi sáng (0 đến 23)', '7', 'Bot gửi báo cáo mỗi sáng vào giờ này, giờ Việt Nam'],
  ['Giờ gửi buổi tối (trống = không gửi)', '', 'Ví dụ 21: nhắc việc chưa xong hôm nay và việc ngày mai'],
  ['Gửi email (Có hoặc Không)', 'Có', 'Email đi từ chính tài khoản Google này, miễn phí'],
  ['Email nhận (trống = email tài khoản này)', '', 'Chỉ ghi email của chính bạn'],
  ['Telegram: mã bot (token)', '', 'Lấy từ @BotFather. Dán vào đây, chạy lại Cài đặt: mã được cất vào chỗ kín và ô này đổi thành Đã cất'],
  ['Telegram: mã chat', '', 'Tự điền khi bạn nhắn /start cho bot rồi chạy menu Oxy Cổng > Lấy mã chat Telegram'],
  ['Notion: mã tích hợp (secret)', '', 'Tùy chọn. Tạo tích hợp nội bộ miễn phí ở notion.so/profile/integrations, dán mã vào đây'],
  ['Notion: link bảng Tasks', '', 'Tùy chọn. Dán link bảng Tasks, nhớ mời tích hợp vào trang chứa bảng'],
  ['YouTube: khóa API (tùy chọn)', '', 'Tùy chọn. Có khóa thì số người đăng ký và lượt xem YouTube ở trang Kênh tự cập nhật'],
  ['Thứ hai gửi thêm tổng kết tuần (Có hoặc Không)', 'Có', ''],
  ['Hiện thu chi tháng (Có hoặc Không)', 'Có', 'Số thu chi lấy từ Oxy Hub, Việc của tôi, Thu chi'],
  ['Hiện việc của con (Có hoặc Không)', 'Có', ''],
  ['Link mở Oxy Hub', 'https://oxy611991.github.io/oxy-hub/', 'Nút Mở Oxy Hub trong báo cáo'],
  ['Mã riêng cho Oxy Hub', '', 'Tự tạo. Chép mã này vào Oxy Hub > Cài đặt > Đồng bộ, ô Mã riêng'],
  ['Link ứng dụng web (/exec)', '', 'Tự điền sau khi bạn Triển khai. Chép link này vào Oxy Hub > Cài đặt > Đồng bộ'],
  ['Lần gửi gần nhất', '', 'Tự điền'],
  ['Dữ liệu Oxy Hub mới nhất lúc', '', 'Tự điền mỗi khi Oxy Hub đẩy dữ liệu lên']
];

/* ================= tiện ích ================= */
function ss_() { return SpreadsheetApp.getActive(); }
function sh_(name, head) {
  const s = ss_(); let sh = s.getSheetByName(name);
  if (!sh) { sh = s.insertSheet(name); if (head) { sh.appendRow(head); sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#3DAA35').setFontColor('#FFFFFF'); sh.setFrozenRows(1); } }
  return sh;
}
function ra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function pad_(n) { return (n < 10 ? '0' : '') + n; }
function ngay_(d) { return Utilities.formatDate(d || new Date(), TZ, 'yyyy-MM-dd'); }
function parse_(s) { const p = String(s).split('-').map(Number); return new Date(Date.UTC(p[0], (p[1] || 1) - 1, p[2] || 1, 12)); }
function addD_(s, n) { const d = parse_(s); d.setUTCDate(d.getUTCDate() + n); return d.getUTCFullYear() + '-' + pad_(d.getUTCMonth() + 1) + '-' + pad_(d.getUTCDate()); }
function dow_(s) { return parse_(s).getUTCDay(); }
function fmt_(s) { if (!s) return ''; const p = s.split('-'); return p[2] + '/' + p[1]; }
const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
function hm_(m) { m = Math.round(+m || 0); if (m < 60) return m + ' phút'; const h = Math.floor(m / 60), r = m % 60; return h + ' giờ' + (r ? ' ' + r + ' phút' : ''); }
function vnd_(n) { n = Math.round(+n || 0); return (n < 0 ? '-' : '') + String(Math.abs(n)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.') + ' đ'; }
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function co_(v) { return /^(có|co|yes|y|1|true|bật|bat)$/i.test(String(v).trim()); }
function ghi_(viec, may, kb) {
  try {
    const sh = sh_('Nhật ký', ['Thời gian', 'Việc', 'Máy hoặc ghi chú', 'KB']);
    sh.appendRow([Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm:ss'), viec, may || '', kb == null ? '' : kb]);
    const n = sh.getLastRow(); if (n > 600) sh.deleteRows(2, n - 500); // giữ khoảng 500 dòng gần nhất
  } catch (e) { }
}

/* ================= cấu hình ================= */
function cfgSheet_() {
  const sh = sh_('Cấu hình', ['Mục', 'Giá trị', 'Giải thích']);
  const have = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues().map(function (r) { return String(r[0]); });
  CFG.forEach(function (c) { if (have.indexOf(c[0]) < 0) sh.appendRow([c[0], c[1], c[2]]); });
  sh.setColumnWidth(1, 330); sh.setColumnWidth(2, 330); sh.setColumnWidth(3, 520);
  return sh;
}
function docCfg_() {
  const sh = cfgSheet_(); const v = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 2).getValues();
  const o = {}; v.forEach(function (r) { o[String(r[0])] = r[1]; });
  const P = PropertiesService.getScriptProperties();
  Object.keys(MAT).forEach(function (k) { o[k] = P.getProperty(MAT[k]) || ''; });
  return o;
}
function datCfg_(label, val) {
  const sh = cfgSheet_(); const v = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]) === label) { sh.getRange(i + 1, 2).setValue(val); return; }
  sh.appendRow([label, val, '']);
}
/* chuyển các mã bí mật từ ô bảng tính vào chỗ kín của Apps Script, ô chỉ còn chữ Đã cất */
function catMat_() {
  const sh = cfgSheet_(); const v = sh.getRange(1, 1, sh.getLastRow(), 2).getValues(); const P = PropertiesService.getScriptProperties();
  for (let i = 0; i < v.length; i++) {
    const k = MAT[String(v[i][0])]; const val = String(v[i][1]).trim();
    if (k && val && val.indexOf('Đã cất') !== 0) { P.setProperty(k, val); sh.getRange(i + 1, 2).setValue('Đã cất (ẩn). Muốn đổi thì dán mã mới vào ô này'); }
  }
}
function maRieng_() {
  const P = PropertiesService.getScriptProperties(); let m = P.getProperty('MA');
  if (!m) { m = 'oxy-' + Utilities.getUuid().replace(/-/g, '').slice(0, 16); P.setProperty('MA', m); }
  return m;
}
function dungMa_(k) { return !!k && ((MA_BI_MAT && MA_BI_MAT !== 'doi-ma-nay-thanh-ma-cua-ban' && k === MA_BI_MAT) || k === maRieng_()); }

/* ================= đồng bộ với Oxy Hub ================= */
function tep_() { const it = DriveApp.getFilesByName(TEN_FILE); return it.hasNext() ? it.next() : DriveApp.createFile(TEN_FILE, 'null', 'application/json'); }
function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (x) { return ra_({ ok: false, err: 'dữ liệu hỏng' }); }
  if (!dungMa_(b.key)) return ra_({ ok: false, err: 'sai mã' });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const P = PropertiesService.getScriptProperties();
    const rev = P.getProperty('REV') || '', did = P.getProperty('DID') || '', dev = P.getProperty('DEV') || '';
    // chặn ghi đè: máy khác vừa đẩy bản mới mà máy này chưa kéo về
    if (b.auto && rev && did && b.did && did !== b.did && b.base !== rev) return ra_({ ok: false, err: 'conflict', dev: dev || 'máy khác', at: rev });
    const s = JSON.stringify(b.data); tep_().setContent(s);
    const now = new Date().toISOString();
    P.setProperties({ REV: now, DID: b.did || '', DEV: b.device || '' });
    ghi_(b.auto ? 'Tự đẩy lên' : 'Đẩy lên', b.device || '', Math.round(s.length / 1024));
    try { datCfg_('Dữ liệu Oxy Hub mới nhất lúc', Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm') + (b.device ? ' (' + b.device + ')' : '')); } catch (x) { }
    return ra_({ ok: true, at: now, rev: now });
  } finally { lock.releaseLock(); }
}
function doGet(e) {
  const q = (e && e.parameter) || {};
  if (!dungMa_(q.key)) return ra_({ ok: false, err: 'sai mã' });
  const s = tep_().getBlob().getDataAsString();
  ghi_('Kéo về', q.device || '', Math.round(s.length / 1024));
  return ra_({ ok: true, data: JSON.parse(s || 'null'), rev: PropertiesService.getScriptProperties().getProperty('REV') || '' });
}
function docOxy_() {
  const it = DriveApp.getFilesByName(TEN_FILE); if (!it.hasNext()) return null;
  const o = JSON.parse(it.next().getBlob().getDataAsString() || 'null');
  return o && o.data ? o : null;
}

/* ================= tính báo cáo từ dữ liệu Oxy Hub (giống cách app tính) ================= */
function occurs_(it, d) {
  if (it.status === 'done' && !it.rep) return false;
  const r = it.rep || { t: 'none' };
  if (r.t === 'none' || !r.t) return it.date === d;
  if (it.date && d < it.date) return false;
  if (r.until && d > r.until) return false;
  if (r.skip && r.skip.indexOf(d) >= 0) return false;
  if (r.t === 'daily') return true;
  if (r.t === 'weekly') return (r.dw || []).indexOf(dow_(d)) >= 0;
  if (r.t === 'monthly') return +parse_(d).getUTCDate() === +(r.md || parse_(it.date).getUTCDate());
  return false;
}
function onDay_(D, d, who) {
  return (D.items || []).filter(function (it) { return (it.date || it.rep) && occurs_(it, d) && (!who || it.who === who); })
    .sort(function (a, b) { return (a.time || '99') < (b.time || '99') ? -1 : 1; });
}
function isDone_(D, it, d) { return !!(D.done || {})[it.id + '|' + d]; }
function phut_(D, from, to, f) {
  let m = 0; const its = (D.items || []).filter(function (it) { return (!f.who || it.who === f.who) && (!f.area || it.area === f.area) && (!f.course || it.course === f.course); });
  for (let d = from; d <= to; d = addD_(d, 1)) its.forEach(function (it) { if ((it.date || it.rep) && occurs_(it, d)) { const r = (D.done || {})[it.id + '|' + d]; if (r) m += +r.min || 0; } });
  (D.logs || []).forEach(function (l) { if (l.d >= from && l.d <= to && (!f.who || l.who === f.who) && (!f.area || l.area === f.area) && (!f.course || l.course === f.course)) m += +l.min || 0; });
  return m;
}
function tyLe_(D, from, to, who) {
  let n = 0, k = 0;
  for (let d = from; d <= to; d = addD_(d, 1)) onDay_(D, d, who).forEach(function (it) { n++; if (isDone_(D, it, d)) k++; });
  return { n: n, k: k, p: n ? Math.round(k / n * 100) : 0 };
}
const MO = ['done', 'merged', 'hold'];
function tinhBaoCao(oxy, notion, kenh, cfg, d, mode) {
  const D = (oxy && oxy.data) || {};
  const ppl = D.people || [];
  const me = ppl.filter(function (p) { return p.role === 'me'; })[0] || { id: 'me' };
  const kids = ppl.filter(function (p) { return p.role === 'child'; });
  const R = { d: d, mode: mode, thu: THU[dow_(d)], ten: String(cfg['Tên gọi trong báo cáo'] || 'Chị'), loi: [], sec: [] };
  const mai = addD_(d, 1), qua = addD_(d, -1), tuan7 = addD_(d, 7);
  const tasks = (D.items || []).filter(function (it) { return it.kind === 'task' && !it.date && !it.rep && (!it.who || it.who === me.id); });
  const mo = tasks.filter(function (t) { return MO.indexOf(t.status) < 0; });
  // hôm nay của mình
  const homNay = onDay_(D, mode === 'toi' ? d : d, me.id);
  const nToday = notion.filter(function (t) { return t.due === d; });
  const quaHan = mo.filter(function (t) { return t.due && t.due < d; }).map(function (t) { return { t: t.title, due: t.due, area: t.area, src: 'Oxy Hub' }; })
    .concat(notion.filter(function (t) { return t.due && t.due < d; }).map(function (t) { return { t: t.title, due: t.due, area: t.area || 'Notion', src: 'Notion', url: t.url }; }))
    .sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  const choDuyet = tasks.filter(function (t) { return t.status === 'wait'; }).map(function (t) { return { t: t.title, area: t.area, src: 'Oxy Hub' }; })
    .concat(notion.filter(function (t) { return t.approve && t.due && t.due <= addD_(d, 3); }).map(function (t) { return { t: t.title, step: t.step, src: 'Notion', due: t.due, url: t.url }; }));
  const sapToi = mo.filter(function (t) { return t.due && t.due >= d && t.due <= tuan7; }).map(function (t) { return { t: t.title, due: t.due, area: t.area, src: 'Oxy Hub' }; })
    .concat(notion.filter(function (t) { return t.due && t.due > d && t.due <= tuan7 && !t.approve; }).map(function (t) { return { t: t.title, due: t.due, area: t.area || 'Notion', src: 'Notion', url: t.url }; }))
    .sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  const viecHom = homNay.map(function (it) { return { t: it.title, time: it.time || '', area: it.area || '', xong: isDone_(D, it, d) }; })
    .concat(nToday.map(function (t) { return { t: t.title, time: '', area: 'Notion', xong: false, url: t.url }; }));
  const chua = viecHom.filter(function (x) { return !x.xong; });
  R.tom = { viec: viecHom.length, xong: viecHom.length - chua.length, quaHan: quaHan.length, choDuyet: choDuyet.length };
  if (mode === 'toi') {
    R.sec.push({ id: 'chua', h: 'Hôm nay còn chưa xong', items: chua.map(function (x) { return { a: x.time, t: x.t, b: x.area }; }), empty: 'Xong hết việc hôm nay rồi' });
    const mai1 = onDay_(D, mai, me.id).map(function (it) { return { a: it.time || 'Cả ngày', t: it.title, b: it.area }; })
      .concat(mo.filter(function (t) { return t.due === mai; }).map(function (t) { return { a: 'Hạn', t: t.title, b: t.area }; }))
      .concat(notion.filter(function (t) { return t.due === mai; }).map(function (t) { return { a: 'Hạn', t: t.title, b: 'Notion', url: t.url }; }));
    R.sec.push({ id: 'mai', h: 'Ngày mai, ' + THU[dow_(mai)] + ' ' + fmt_(mai), items: mai1, empty: 'Ngày mai chưa có việc nào' });
  } else {
    R.sec.push({ id: 'hom', h: 'Việc hôm nay', items: viecHom.map(function (x) { return { a: x.time || 'Cả ngày', t: x.t, b: x.area, ok: x.xong, url: x.url }; }), empty: 'Hôm nay chưa có việc nào trong lịch' });
  }
  R.sec.push({ id: 'qua', h: 'Quá hạn', red: true, items: quaHan.map(function (x) { return { a: fmt_(x.due), t: x.t, b: x.src === 'Notion' ? (x.step ? x.step + ' · Notion' : 'Notion') : x.area, url: x.url }; }), empty: '' });
  R.sec.push({ id: 'duyet', h: 'Chờ ' + R.ten.toLowerCase() + ' duyệt', amb: true, items: choDuyet.map(function (x) { return { a: x.due ? fmt_(x.due) : '', t: x.t, b: x.src === 'Notion' ? (x.step ? x.step + ' · Notion' : 'Notion') : x.area, url: x.url }; }), empty: '' });
  if (mode !== 'toi') R.sec.push({ id: 'sap', h: 'Hạn trong 7 ngày tới', items: sapToi.map(function (x) { return { a: fmt_(x.due), t: x.t, b: x.src === 'Notion' ? (x.step ? x.step + ' · Notion' : 'Notion') : x.area, url: x.url }; }), empty: '' });
  // con
  if (co_(cfg['Hiện việc của con (Có hoặc Không)'] == null ? 'Có' : cfg['Hiện việc của con (Có hoặc Không)']) && kids.length) {
    const it = []; kids.forEach(function (k) {
      const l = onDay_(D, d, k.id), y = tyLe_(D, qua, qua, k.id);
      it.push({ a: k.name, t: l.length + ' việc hôm nay' + (l.length ? ': ' + l.slice(0, 4).map(function (x) { return (x.time ? x.time + ' ' : '') + x.title; }).join('; ') + (l.length > 4 ? '; ...' : '') : ''), b: 'Hôm qua xong ' + y.k + '/' + y.n });
    });
    R.sec.push({ id: 'con', h: 'Con học', items: it, empty: '' });
  }
  // tự học tuần này
  const ws = addD_(d, dow_(d) === 0 ? -6 : 1 - dow_(d));
  const courses = (D.goals && D.goals.courses) || [{ id: 'IELTS', name: 'IELTS', wk: 600 }, { id: 'ACCA', name: 'ACCA', wk: 480 }, { id: 'SAP', name: 'SAP', wk: 300 }];
  const hoc = courses.map(function (c) { const m = phut_(D, ws, d, { who: me.id, area: 'Tự học', course: c.id }); return { a: c.name || c.id, t: hm_(m) + ' / mục tiêu ' + hm_(c.wk || 0), b: (c.wk ? Math.round(m / c.wk * 100) : 0) + '%' }; });
  if (hoc.length) R.sec.push({ id: 'hoc', h: 'Tự học tuần này (từ ' + fmt_(ws) + ')', items: hoc, empty: '' });
  // kênh và nội dung
  const v = D.videos || [];
  const ct = [];
  v.filter(function (x) { return !x.post && x.plan && x.plan < d; }).forEach(function (x) { ct.push({ a: 'Trễ lịch', t: x.title, b: x.ch + ' · hẹn ' + fmt_(x.plan) }); });
  v.filter(function (x) { return !x.post && x.plan === d; }).forEach(function (x) { ct.push({ a: 'Đăng hôm nay', t: x.title, b: x.ch + (x.voice ? '' : ' · chưa thoại') + (x.cap ? '' : ' · chưa caption') }); });
  v.filter(function (x) { return x.post === qua; }).forEach(function (x) { ct.push({ a: 'Đã đăng hôm qua', t: x.title, b: x.ch }); });
  (kenh || []).forEach(function (k) { if (k.fl !== '' || k.vw !== '') ct.push({ a: k.ten, t: (k.fl !== '' ? k.fl + ' người theo dõi' : '') + (k.vw !== '' ? (k.fl !== '' ? ', ' : '') + k.vw + ' lượt xem' : ''), b: k.nen + (k.tang ? ' · ' + k.tang : '') }); });
  const choDang = v.filter(function (x) { return !x.post; }).length;
  R.sec.push({ id: 'kenh', h: 'Kênh và nội dung', items: ct, empty: choDang ? choDang + ' video chưa đăng, chưa có video nào đến lịch hôm nay' : 'Chưa có video nào trong Oxy Hub, Nội dung kênh', note: choDang ? choDang + ' video chưa đăng · ' + (D.ideas || []).length + ' ý tưởng' : '' });
  // affiliate
  const ym = d.slice(0, 7), aff = (D.aff || []).filter(function (a) { return a.st !== 'huy'; });
  const thang = aff.filter(function (a) { return String(a.d).slice(0, 7) === ym; });
  const homQua = aff.filter(function (a) { return a.d === qua; });
  const sumC = function (l) { return l.reduce(function (s, a) { return s + (+a.c || 0); }, 0); };
  const sumN = function (l) { return l.reduce(function (s, a) { return s + (a.n == null ? 1 : +a.n || 0); }, 0); };
  if ((D.aff || []).length) R.sec.push({ id: 'aff', h: 'Affiliate', items: [
    { a: 'Hôm qua', t: sumN(homQua) + ' đơn · hoa hồng ' + vnd_(sumC(homQua)), b: '' },
    { a: 'Tháng ' + (+ym.slice(5)), t: sumN(thang) + ' đơn · hoa hồng ' + vnd_(sumC(thang)), b: 'Đã duyệt ' + vnd_(sumC(thang.filter(function (a) { return a.st === 'ok'; }))) }], empty: '' });
  // thu chi
  if (co_(cfg['Hiện thu chi tháng (Có hoặc Không)'] == null ? 'Có' : cfg['Hiện thu chi tháng (Có hoặc Không)']) && (D.money || []).length) {
    const mon = (D.money || []).filter(function (m) { return String(m.d).slice(0, 7) === ym; });
    const inc = mon.filter(function (m) { return m.t === 'in'; }).reduce(function (s, m) { return s + (+m.a || 0); }, 0), out = mon.filter(function (m) { return m.t === 'out'; }).reduce(function (s, m) { return s + (+m.a || 0); }, 0);
    R.sec.push({ id: 'tien', h: 'Thu chi tháng ' + (+ym.slice(5)), items: [{ a: 'Còn lại', t: vnd_(inc - out), b: 'Thu ' + vnd_(inc) + ' · Chi ' + vnd_(out) }], empty: '' });
  }
  // tổng kết tuần trước, gửi vào sáng thứ hai
  if (mode !== 'toi' && dow_(d) === 1 && co_(cfg['Thứ hai gửi thêm tổng kết tuần (Có hoặc Không)'] == null ? 'Có' : cfg['Thứ hai gửi thêm tổng kết tuần (Có hoặc Không)'])) {
    const a = addD_(d, -7), b = addD_(d, -1), t = [];
    const m1 = tyLe_(D, a, b, me.id); t.push({ a: 'Việc của ' + R.ten.toLowerCase(), t: m1.k + '/' + m1.n + ' việc xong', b: m1.p + '%' });
    kids.forEach(function (k) { const x = tyLe_(D, a, b, k.id); t.push({ a: k.name, t: x.k + '/' + x.n + ' việc xong', b: x.p + '%' }); });
    t.push({ a: 'Tự học', t: hm_(phut_(D, a, b, { who: me.id, area: 'Tự học' })), b: '' });
    t.push({ a: 'Video', t: v.filter(function (x) { return x.post >= a && x.post <= b; }).length + ' video đã đăng', b: '' });
    const at = aff.filter(function (x) { return x.d >= a && x.d <= b; }); if ((D.aff || []).length) t.push({ a: 'Affiliate', t: sumN(at) + ' đơn · ' + vnd_(sumC(at)), b: '' });
    R.sec.push({ id: 'tuan', h: 'Tổng kết tuần trước (' + fmt_(a) + ' đến ' + fmt_(b) + ')', items: t, empty: '' });
  }
  // dữ liệu cũ
  if (!oxy) R.loi.push('Chưa thấy dữ liệu Oxy Hub trên Drive. Mở Oxy Hub, Cài đặt, Đồng bộ, bấm Đẩy dữ liệu máy này lên.');
  else if (oxy.saved) { const h = (Date.now() - new Date(oxy.saved).getTime()) / 36e5; R.saved = oxy.saved; if (h > 48) R.loi.push('Dữ liệu Oxy Hub đã ' + Math.floor(h / 24) + ' ngày chưa đẩy lên. Mở Oxy Hub một lần để app tự đẩy.'); }
  return R;
}

/* ================= Notion (tùy chọn, miễn phí) ================= */
function notionId_(s) { const m = String(s || '').replace(/-/g, '').match(/[0-9a-f]{32}/i); return m ? m[0] : ''; }
function docNotion_(cfg, d) {
  const tk = cfg['Notion: mã tích hợp (secret)'], id = notionId_(cfg['Notion: link bảng Tasks']);
  if (!tk || !id) return { rows: [], off: true };
  const body = { page_size: 100, filter: { property: 'Next Due', date: { on_or_before: addD_(d, 7) } } };
  const r = UrlFetchApp.fetch('https://api.notion.com/v1/databases/' + id + '/query', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + tk, 'Notion-Version': '2022-06-28' }, payload: JSON.stringify(body) });
  const j = JSON.parse(r.getContentText() || '{}');
  if (r.getResponseCode() !== 200) throw new Error((j && j.message) || ('Notion trả lỗi ' + r.getResponseCode()));
  return { rows: notionRows_(j.results || []) };
}
function notionRows_(res) {
  const out = [];
  res.forEach(function (pg) {
    const P = pg.properties || {}; let title = '', due = '', st = '', ap = false, step = '';
    Object.keys(P).forEach(function (k) {
      const p = P[k];
      if (p.type === 'title') title = (p.title || []).map(function (x) { return x.plain_text; }).join('');
      if (p.type === 'status' && p.status) st = p.status.name;
      if (p.type === 'date' && p.date && (k === 'Next Due' || (!due && /due|hạn/i.test(k)))) due = String(p.date.start || '').slice(0, 10);
      if (p.type === 'select' && p.select && /approve|duyệt/i.test(p.select.name)) ap = true;
      if (k === 'Final Step' && p.type === 'rich_text') step = (p.rich_text || []).map(function (x) { return x.plain_text; }).join('');
    });
    if (/^(done|xong|hoàn thành)$/i.test(st) || !title) return;
    out.push({ title: title, due: due, st: st, approve: ap, step: step.slice(0, 80), url: pg.url || '' });
  });
  return out;
}

/* ================= trang Kênh: số liệu từng kênh ================= */
function kenhSheet_() {
  const sh = ss_().getSheetByName('Kênh');
  if (sh) return sh;
  const s = sh_('Kênh', ['Kênh', 'Nền tảng', 'YouTube: @tên kênh hoặc mã kênh', 'Người theo dõi', 'Tổng lượt xem', 'Số video', 'Cập nhật', 'Ghi chú']);
  [['Oxy Your Breath', 'YouTube', '@oxy_yourbreath'], ['Oxy Your Breath', 'TikTok', ''], ['Breathe & Learn', 'YouTube', ''], ['Yejinhand', 'Facebook', ''], ['Shopee Affiliate', 'Facebook Reels', '']]
    .forEach(function (r) { s.appendRow([r[0], r[1], r[2], '', '', '', '', r[1] === 'YouTube' ? 'Có khóa API thì tự cập nhật' : 'Gõ số tay khi cần']); });
  s.setColumnWidths(1, 8, 170);
  return s;
}
function capNhatKenh() {
  const cfg = docCfg_(); const key = cfg['YouTube: khóa API (tùy chọn)']; const sh = kenhSheet_();
  const n = sh.getLastRow(); if (n < 2) return 0; const v = sh.getRange(2, 1, n - 1, 8).getValues(); let k = 0;
  if (key) v.forEach(function (r, i) {
    const h = String(r[2] || '').trim(); if (String(r[1]).toLowerCase() !== 'youtube' || !h) return;
    const q = /^UC[\\w-]{20,}$/.test(h) ? 'id=' + encodeURIComponent(h) : 'forHandle=' + encodeURIComponent(h.charAt(0) === '@' ? h : '@' + h);
    try {
      const res = UrlFetchApp.fetch('https://www.googleapis.com/youtube/v3/channels?part=statistics&' + q + '&key=' + encodeURIComponent(key), { muteHttpExceptions: true });
      const j = JSON.parse(res.getContentText() || '{}'); const it = (j.items || [])[0];
      if (it && it.statistics) { const st = it.statistics; sh.getRange(i + 2, 4, 1, 4).setValues([[+st.subscriberCount || 0, +st.viewCount || 0, +st.videoCount || 0, Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm')]]); k++; }
    } catch (e) { }
  });
  luuLichSuKenh_();
  return k;
}
function luuLichSuKenh_() {
  const sh = kenhSheet_(), hs = sh_('Lịch sử kênh', ['Ngày', 'Kênh', 'Nền tảng', 'Người theo dõi', 'Tổng lượt xem']);
  const d = ngay_(); const n = sh.getLastRow(); if (n < 2) return;
  const last = hs.getLastRow() > 1 ? hs.getRange(2, 1, hs.getLastRow() - 1, 3).getDisplayValues() : [];
  sh.getRange(2, 1, n - 1, 5).getValues().forEach(function (r) {
    if (r[3] === '' && r[4] === '') return;
    if (last.some(function (x) { return x[0] === d && x[1] === String(r[0]) && x[2] === String(r[1]); })) return;
    hs.appendRow([d, r[0], r[1], r[3], r[4]]);
  });
}
function docKenh_() {
  const sh = kenhSheet_(); const n = sh.getLastRow(); if (n < 2) return [];
  const hs = ss_().getSheetByName('Lịch sử kênh'); const his = hs && hs.getLastRow() > 1 ? hs.getRange(2, 1, hs.getLastRow() - 1, 5).getDisplayValues() : [];
  const homqua = addD_(ngay_(), -1);
  return sh.getRange(2, 1, n - 1, 5).getValues().filter(function (r) { return r[0] && (r[3] !== '' || r[4] !== ''); }).map(function (r) {
    const h = his.filter(function (x) { return x[0] <= homqua && x[1] === String(r[0]) && x[2] === String(r[1]); }).pop();
    let tang = ''; if (h && h[3] !== '' && r[3] !== '') { const dlt = (+r[3]) - (+String(h[3]).replace(/\\D/g, '')); tang = (dlt >= 0 ? '+' : '') + dlt + ' người theo dõi so với ' + fmt_(h[0]); }
    return { ten: String(r[0]), nen: String(r[1]), fl: r[3] === '' ? '' : Number(r[3]).toLocaleString('vi-VN'), vw: r[4] === '' ? '' : Number(r[4]).toLocaleString('vi-VN'), tang: tang };
  });
}

/* ================= trình bày: email và Telegram ================= */
function tomTat_(R) {
  const t = R.tom;
  if (R.mode === 'toi') return 'Chào ' + R.ten.toLowerCase() + ', hôm nay xong ' + t.xong + '/' + t.viec + ' việc' + (t.quaHan ? ', còn ' + t.quaHan + ' việc quá hạn' : '') + (t.choDuyet ? ', ' + t.choDuyet + ' việc chờ duyệt' : '') + '.';
  return 'Chào ' + R.ten.toLowerCase() + ', chúc ' + R.ten.toLowerCase() + ' một ngày làm việc hiệu quả. Hôm nay có ' + t.viec + ' việc' + (t.quaHan ? ', ' + t.quaHan + ' việc quá hạn' : '') + (t.choDuyet ? ', ' + t.choDuyet + ' việc chờ ' + R.ten.toLowerCase() + ' duyệt' : '') + '.';
}
function tieuDe_(R) { return (R.mode === 'toi' ? 'Oxy Cổng tối ' : 'Oxy Cổng sáng ') + R.thu + ' ' + fmt_(R.d) + '/' + R.d.slice(0, 4) + ': ' + R.tom.viec + ' việc' + (R.tom.quaHan ? ', ' + R.tom.quaHan + ' quá hạn' : '') + (R.tom.choDuyet ? ', ' + R.tom.choDuyet + ' chờ duyệt' : ''); }
const MAXI = 8;
function htmlEmail_(R, link) {
  const G = '#3DAA35';
  let h = '<div style="background:#F6F8F6;padding:18px 10px;font-family:Arial,Helvetica,sans-serif;color:#142014">' +
    '<div style="max-width:620px;margin:0 auto;background:#fff;border:1px solid #E1E7E1;border-radius:14px;overflow:hidden">' +
    '<div style="background:' + G + ';color:#fff;padding:16px 20px"><div style="font-size:13px;opacity:.9">OXY CỔNG · BÁO CÁO ' + (R.mode === 'toi' ? 'BUỔI TỐI' : 'BUỔI SÁNG') + '</div>' +
    '<div style="font-size:20px;font-weight:bold;margin-top:2px">' + esc_(R.thu + ' ' + fmt_(R.d) + '/' + R.d.slice(0, 4)) + '</div></div>' +
    '<div style="padding:16px 20px"><p style="margin:0 0 12px;font-size:15px">' + esc_(tomTat_(R)) + '</p>';
  h += '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:6px"><tr>' +
    [[R.tom.xong + '/' + R.tom.viec, 'việc hôm nay xong', '#E7F5E5', '#277A22'], [R.tom.quaHan, 'quá hạn', R.tom.quaHan ? '#FDECEC' : '#F1F4F1', R.tom.quaHan ? '#C62828' : '#5B6B5B'], [R.tom.choDuyet, 'chờ duyệt', R.tom.choDuyet ? '#FFF3D6' : '#F1F4F1', R.tom.choDuyet ? '#7A4D00' : '#5B6B5B']]
      .map(function (k) { return '<td style="padding:4px"><div style="background:' + k[2] + ';border-radius:10px;padding:10px;text-align:center"><div style="font-size:22px;font-weight:bold;color:' + k[3] + '">' + k[0] + '</div><div style="font-size:12px;color:#5B6B5B">' + k[1] + '</div></div></td>'; }).join('') + '</tr></table>';
  R.loi.forEach(function (l) { h += '<div style="background:#FFF3D6;color:#7A4D00;border-radius:8px;padding:8px 10px;margin:8px 0;font-size:13px">' + esc_(l) + '</div>'; });
  R.sec.forEach(function (s) {
    if (!s.items.length && !s.empty) return;
    const c = s.red ? '#C62828' : s.amb ? '#7A4D00' : '#277A22';
    h += '<h3 style="font-size:15px;margin:16px 0 6px;color:' + c + ';border-bottom:1px solid #E1E7E1;padding-bottom:4px">' + esc_(s.h) + (s.items.length > 1 ? ' (' + s.items.length + ')' : '') + '</h3>';
    if (!s.items.length) { h += '<div style="font-size:13px;color:#5B6B5B">' + esc_(s.empty) + '</div>'; return; }
    h += '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:14px">';
    s.items.slice(0, MAXI).forEach(function (x) {
      const t = x.url ? '<a href="' + esc_(x.url) + '" style="color:#142014">' + esc_(x.t) + '</a>' : esc_(x.t);
      h += '<tr><td style="padding:4px 8px 4px 0;color:#5B6B5B;white-space:nowrap;vertical-align:top;width:1%">' + esc_(x.a) + '</td><td style="padding:4px 0;vertical-align:top' + (x.ok ? ';text-decoration:line-through;color:#8A988A' : '') + '">' + (x.ok ? '✓ ' : '') + t + (x.b ? '<div style="font-size:12px;color:#5B6B5B">' + esc_(x.b) + '</div>' : '') + '</td></tr>';
    });
    if (s.items.length > MAXI) h += '<tr><td></td><td style="font-size:12px;color:#5B6B5B;padding:4px 0">và ' + (s.items.length - MAXI) + ' mục khác trong Oxy Hub</td></tr>';
    h += '</table>'; if (s.note) h += '<div style="font-size:12px;color:#5B6B5B;margin-top:4px">' + esc_(s.note) + '</div>';
  });
  h += '<div style="margin:18px 0 4px"><a href="' + esc_(link) + '" style="display:inline-block;background:' + G + ';color:#fff;text-decoration:none;padding:10px 18px;border-radius:999px;font-weight:bold">Mở Oxy Hub</a></div></div>' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #E1E7E1"><tr><td style="padding:10px 20px;font-size:11px;color:#8A988A">© 2026 OXY_YOUR BREATH · @oxy_yourbreath · Oxy Cổng ' + PHIEN_BAN + '<br>Báo cáo tự gửi từ Google Apps Script của chính bạn. Đổi giờ, tắt mục trong trang Cấu hình của Google Sheet.</td>' +
    '<td style="padding:8px 16px;text-align:right;width:90px"><img src="cid:oxylogo" alt="Oxy" width="70" style="display:block;margin-left:auto"></td></tr></table></div></div>';
  return h;
}
function textTele_(R, link) {
  const L = ['<b>Oxy Cổng · ' + esc_(R.thu + ' ' + fmt_(R.d)) + (R.mode === 'toi' ? ' · tối' : '') + '</b>', esc_(tomTat_(R))];
  R.loi.forEach(function (l) { L.push('⚠️ ' + esc_(l)); });
  R.sec.forEach(function (s) {
    if (!s.items.length && !s.empty) return;
    L.push(''); L.push((s.red ? '🔴 ' : s.amb ? '🟡 ' : '🟢 ') + '<b>' + esc_(s.h) + '</b>' + (s.items.length > 1 ? ' (' + s.items.length + ')' : ''));
    if (!s.items.length) { L.push(esc_(s.empty)); return; }
    s.items.slice(0, MAXI).forEach(function (x) { L.push((x.ok ? '✓ ' : '• ') + (x.a ? esc_(x.a) + ' · ' : '') + esc_(x.t) + (x.b ? ' <i>(' + esc_(x.b) + ')</i>' : '')); });
    if (s.items.length > MAXI) L.push('và ' + (s.items.length - MAXI) + ' mục khác');
    if (s.note) L.push('<i>' + esc_(s.note) + '</i>');
  });
  L.push(''); L.push('<a href="' + esc_(link) + '">Mở Oxy Hub</a>');
  let t = L.join('\\n'); if (t.length > 3900) t = t.slice(0, 3850) + '\\n...\\n<a href="' + esc_(link) + '">Xem đủ trong Oxy Hub</a>';
  return t;
}
function guiTele_(cfg, text) {
  const tk = cfg['Telegram: mã bot (token)'], chat = String(cfg['Telegram: mã chat'] || '').trim();
  if (!tk || !chat) return 'chưa cài';
  const r = UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/sendMessage', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat, text: text, parse_mode: 'HTML', disable_web_page_preview: true }) });
  const j = JSON.parse(r.getContentText() || '{}'); if (!j.ok) throw new Error('Telegram: ' + (j.description || r.getResponseCode()));
  return 'đã gửi';
}
function logo_() {
  try { const r = UrlFetchApp.fetch('https://oxy611991.github.io/oxy-hub/img/logo.png', { muteHttpExceptions: true }); if (r.getResponseCode() === 200) return r.getBlob().setName('oxy-logo.png'); } catch (e) { }
  return null;
}

/* ================= gửi báo cáo ================= */
function guiBaoCaoSang() { return baoCao_('sang'); }
function guiBaoCaoToi() { return baoCao_('toi'); }
function guiThuNgay() { const r = baoCao_(+Utilities.formatDate(new Date(), TZ, 'H') >= 17 ? 'toi' : 'sang'); bao_('Đã gửi thử: ' + r); return r; }
function baoCao_(mode) {
  try { catMat_(); } catch (e) { }
  const cfg = docCfg_(); const d = ngay_(); const ketQua = [];
  let oxy = null, notion = [], kenh = []; const loi = [];
  try { oxy = docOxy_(); } catch (e) { loi.push('Chưa đọc được dữ liệu Oxy Hub: ' + e.message); }
  try { const n = docNotion_(cfg, d); notion = n.rows; } catch (e) { loi.push('Chưa đọc được Notion: ' + e.message + '. Kiểm tra mã tích hợp và đã mời tích hợp vào trang chứa bảng Tasks.'); }
  if (mode !== 'toi') { try { if (cfg['YouTube: khóa API (tùy chọn)']) capNhatKenh(); else luuLichSuKenh_(); kenh = docKenh_(); } catch (e) { loi.push('Chưa cập nhật được trang Kênh: ' + e.message); } }
  const R = tinhBaoCao(oxy, notion, kenh, cfg, d, mode); R.loi = R.loi.concat(loi);
  const link = String(cfg['Link mở Oxy Hub'] || 'https://oxy611991.github.io/oxy-hub/');
  if (co_(cfg['Gửi email (Có hoặc Không)'] == null ? 'Có' : cfg['Gửi email (Có hoặc Không)'])) {
    try {
      const to = String(cfg['Email nhận (trống = email tài khoản này)'] || '').trim() || Session.getEffectiveUser().getEmail();
      const opt = { to: to, subject: tieuDe_(R), htmlBody: htmlEmail_(R, link), name: 'Oxy Cổng' };
      const lg = logo_(); if (lg) opt.inlineImages = { oxylogo: lg }; else opt.htmlBody = opt.htmlBody.replace(/<img src="cid:oxylogo"[^>]*>/, '<b style="color:#3DAA35">Oxy</b>');
      MailApp.sendEmail(opt); ketQua.push('email đã gửi');
    } catch (e) { ketQua.push('email lỗi: ' + e.message); }
  }
  try { const t = guiTele_(cfg, textTele_(R, link)); ketQua.push('Telegram ' + t); } catch (e) { ketQua.push(e.message); }
  const kq = ketQua.join(', ') || 'chưa bật cách gửi nào';
  ghi_('Báo cáo ' + (mode === 'toi' ? 'tối' : 'sáng'), kq + (R.loi.length ? ' · ' + R.loi.join(' | ') : ''));
  try { datCfg_('Lần gửi gần nhất', Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm') + ': ' + kq); } catch (e) { }
  return kq;
}

/* ================= cài đặt một lần ================= */
function bao_(m) { try { SpreadsheetApp.getUi().alert(m); } catch (e) { Logger.log(m); } }
function onOpen() {
  try {
    SpreadsheetApp.getUi().createMenu('Oxy Cổng')
      .addItem('1. Cài đặt lần đầu (chạy lại sau khi đổi Cấu hình)', 'caiDatLanDau')
      .addItem('2. Gửi thử báo cáo ngay', 'guiThuNgay')
      .addItem('3. Lấy mã chat Telegram', 'layMaChatTelegram')
      .addItem('4. Cập nhật số liệu kênh', 'capNhatKenhMenu')
      .addSeparator().addItem('Tắt báo cáo tự động', 'tatBaoCao').addToUi();
  } catch (e) { }
}
function caiDatLanDau() {
  cfgSheet_(); kenhSheet_(); sh_('Nhật ký', ['Thời gian', 'Việc', 'Máy hoặc ghi chú', 'KB']);
  const s = ss_(); const s1 = s.getSheets()[0];
  if (s1.getName() !== 'Cấu hình' && s1.getLastRow() === 0 && s.getSheets().length > 1) s.deleteSheet(s1); // bỏ trang trống mặc định
  catMat_();
  datCfg_('Mã riêng cho Oxy Hub', maRieng_());
  try { const u = ScriptApp.getService().getUrl(); if (u) datCfg_('Link ứng dụng web (/exec)', u); } catch (e) { }
  const cfg = docCfg_();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (HAM_LICH.indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  const g = Math.min(23, Math.max(0, parseInt(cfg['Giờ gửi buổi sáng (0 đến 23)'], 10) || 7));
  ScriptApp.newTrigger('guiBaoCaoSang').timeBased().atHour(g).everyDays(1).inTimezone(TZ).create();
  const gt = String(cfg['Giờ gửi buổi tối (trống = không gửi)']).trim(); let toi = '';
  if (gt !== '' && !isNaN(parseInt(gt, 10))) { const h = Math.min(23, Math.max(0, parseInt(gt, 10))); ScriptApp.newTrigger('guiBaoCaoToi').timeBased().atHour(h).everyDays(1).inTimezone(TZ).create(); toi = ', buổi tối lúc ' + h + ' giờ'; }
  ghi_('Cài đặt', 'Sáng ' + g + ' giờ' + toi);
  const kq = baoCao_('sang');
  bao_('Xong. Báo cáo tự gửi mỗi sáng lúc ' + g + ' giờ' + toi + ' (giờ Việt Nam; Google có thể gửi trễ trong vòng 1 tiếng).\\nVừa gửi thử: ' + kq + '.\\nBước tiếp theo: Triển khai thành Ứng dụng web nếu chưa làm, rồi chép Mã riêng và Link /exec ở trang Cấu hình vào Oxy Hub.');
  return kq;
}
function tatBaoCao() {
  let n = 0; ScriptApp.getProjectTriggers().forEach(function (t) { if (HAM_LICH.indexOf(t.getHandlerFunction()) >= 0) { ScriptApp.deleteTrigger(t); n++; } });
  ghi_('Tắt báo cáo tự động', n + ' lịch'); bao_('Đã tắt báo cáo tự động. Muốn bật lại thì chạy Cài đặt lần đầu.'); return n;
}
function capNhatKenhMenu() { const n = capNhatKenh(); bao_(n ? 'Đã cập nhật ' + n + ' kênh YouTube.' : 'Chưa cập nhật tự động được kênh nào. Kiểm tra khóa API YouTube và cột @tên kênh, hoặc gõ số tay ở trang Kênh.'); }
function layMaChatTelegram() {
  catMat_(); const cfg = docCfg_(); const tk = cfg['Telegram: mã bot (token)'];
  if (!tk) { bao_('Chưa có mã bot. Dán mã bot từ @BotFather vào trang Cấu hình rồi chạy lại.'); return ''; }
  const r = UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/getUpdates', { muteHttpExceptions: true });
  const j = JSON.parse(r.getContentText() || '{}');
  if (!j.ok) { bao_('Mã bot chưa đúng: ' + (j.description || r.getResponseCode())); return ''; }
  const m = (j.result || []).map(function (u) { return u.message || u.edited_message || u.my_chat_member; }).filter(function (x) { return x && x.chat && x.chat.type === 'private'; }).pop();
  if (!m) { bao_('Chưa thấy tin nhắn nào. Mở Telegram, tìm bot của bạn, bấm Start hoặc nhắn /start, rồi chạy lại mục này.'); return ''; }
  datCfg_('Telegram: mã chat', String(m.chat.id));
  try { guiTele_(docCfg_(), '<b>Oxy Cổng</b>\\nĐã nối xong. Từ giờ báo cáo hằng ngày gửi vào đây.'); } catch (e) { }
  ghi_('Nối Telegram', 'chat ' + m.chat.id); bao_('Đã nối Telegram. Bot vừa gửi một tin chào vào Telegram của bạn.');
  return String(m.chat.id);
}
`;
function vSync(el){
 const S=O.S(),sy=S.settings.sync=S.settings.sync||{url:''};O.syncDid();
 const ED=!O.SHARE;
 el.innerHTML=`<div class="card flat stack"><h3>Cách 1: file sao lưu (đơn giản nhất)</h3><p class="small">Điện thoại: Cài đặt, Sao lưu, Xuất file. Gửi file sang máy tính qua Zalo của chính bạn hay Google Drive. Máy tính: Nhập file sao lưu. Làm ngược lại khi cần.</p><a class="btn" href="#/settings/data">Mở Sao lưu</a></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Cách 2: Google Sheet và Apps Script của bạn${ED?', kèm báo cáo tự động mỗi sáng':''}</h3>
 <p class="small">Dữ liệu đi thẳng vào Google Drive của bạn, không qua máy chủ nào khác, miễn phí. ${ED?'Cùng đoạn mã này gửi báo cáo việc hôm nay, việc quá hạn, việc chờ duyệt, con học, tự học, kênh, affiliate về email và Telegram của bạn mỗi sáng.':''} Bạn tự tạo một lần:</p>
 <ol class="small" style="margin:0;padding-left:20px"><li>Tạo Google Sheet mới, mở Tiện ích mở rộng, chọn Apps Script. Xóa hết chữ có sẵn, dán đoạn mã bên dưới, bấm Lưu.</li><li>Chọn hàm caiDatLanDau ở thanh trên, bấm Chạy, cấp quyền cho đoạn mã của chính bạn.</li><li>Bấm Triển khai, Tùy chọn triển khai mới, loại Ứng dụng web, Thực thi với tư cách Tôi, Ai có quyền truy cập Bất kỳ ai, bấm Triển khai.</li><li>Ở trang Cấu hình của Google Sheet có Mã riêng; chép Mã riêng và link /exec vào hai ô dưới đây.</li></ol>
 <div class="row"><button class="btn sm" data-cp>Chép đoạn mã</button><button class="btn sm" data-gs>Tải file .gs</button></div>
 <label class="f"><span>Đường link ứng dụng web (/exec)</span><input type="url" id="su" value="${esc(sy.url||'')}" placeholder="https://script.google.com/macros/s/.../exec"></label>
 <label class="f"><span>Mã riêng (ở trang Cấu hình của Google Sheet)</span><input type="text" id="sk" value="${esc(sy.key||'')}" autocomplete="off"></label>
 <label class="f"><span>Tên máy này</span><input type="text" id="sd" value="${esc(sy.device||'')}" placeholder="Điện thoại, Máy tính"></label>
 ${ED?`<label class="it" style="cursor:pointer;min-height:48px"><input type="checkbox" id="sa" ${sy.auto?'checked':''} style="width:22px;height:22px"><div class="bd"><div class="ti">Tự đẩy lên mỗi khi có thay đổi</div><div class="mt"><span>Để báo cáo buổi sáng luôn có số mới. Nên bật ở máy dùng chính. Nếu máy khác vừa đẩy bản mới, app dừng và nhắc bạn kéo về trước, không ghi đè.</span></div></div></label>`:''}
 ${sy.conflict?`<div class="banner">Máy "${esc(sy.conflict.dev)}" vừa đẩy bản mới lên Drive nên app tạm dừng tự đẩy. Bấm Kéo dữ liệu về máy này để lấy bản mới nhất, rồi app tự đẩy tiếp. Muốn giữ dữ liệu máy này thì bấm Đẩy dữ liệu máy này lên.</div>`:''}
 <div class="row"><button class="btn p" data-push>Đẩy dữ liệu máy này lên</button><button class="btn" data-pull>Kéo dữ liệu về máy này</button></div>
 <p class="small" id="sr">${sy.at?'Lần đồng bộ gần nhất: '+esc(sy.at):''}${sy.err?' · Lần tự đẩy gần nhất chưa được: '+esc(sy.err):''}</p>
 <p class="tiny mut">Kéo về thì dữ liệu trên máy này được thay bằng bản trên Drive. App tự tải bản hiện tại về trước khi thay.</p></div>`;
 const keep=()=>{sy.url=$('#su',el).value.trim();sy.key=$('#sk',el).value.trim();sy.device=$('#sd',el).value.trim();O.save('settings')};
 ['#su','#sk','#sd'].forEach(s=>$(s,el).onchange=keep);
 const sa=$('#sa',el);if(sa)sa.onchange=()=>{keep();sy.auto=sa.checked;O.save('settings');O.toast(sa.checked?'Đã bật tự đẩy lên':'Đã tắt tự đẩy lên')};
 $('[data-cp]',el).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(GS).then(()=>O.toast('Đã chép đoạn mã'),()=>O.toast('Máy chưa cho chép, bạn bấm Tải file .gs nhé'))};
 $('[data-gs]',el).onclick=()=>dl('Oxy-Cong-bao-cao.gs',GS,'text/plain');
 const sr=$('#sr',el);
 const ok=()=>{keep();if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(sy.url)){sr.textContent='Đường link phải có dạng https://script.google.com/macros/s/.../exec';return false}if(!sy.key){sr.textContent='Bạn ghi mã riêng nhé';return false}return true};
 $('[data-push]',el).onclick=async()=>{if(!ok())return;sr.textContent='Đang đẩy lên...';
  try{const r=await fetch(sy.url,{method:'POST',body:JSON.stringify({key:sy.key,device:sy.device,did:O.syncDid(),data:backupObj()})});const j=await r.json();if(!j.ok)throw new Error(j.err||'lỗi');sy.rev=j.rev||j.at||'';sy.conflict=null;sy.err='';sy.at=new Date().toLocaleString('vi-VN');sy.atMs=Date.now();O.updSync&&O.updSync();try{localStorage.removeItem((O.SHARE?'oxyhub_share':'oxyhub')+'.pending')}catch(x){}O.save('settings');sr.textContent='Đã đẩy lên lúc '+sy.at}catch(x){sr.textContent='Chưa đẩy được: '+(x.message||'mất mạng')+'. Bạn kiểm tra link, mã riêng và mạng nhé.'}};
 $('[data-pull]',el).onclick=async e=>{if(!ok())return;if(!O.sure(e.target,'Bấm lần nữa để thay dữ liệu máy này'))return;sr.textContent='Đang kéo về...';
  try{const r=await fetch(sy.url+'?key='+encodeURIComponent(sy.key)+'&device='+encodeURIComponent(sy.device||''));const j=await r.json();if(!j.ok)throw new Error(j.err||'lỗi');if(!j.data)throw new Error('trên Drive chưa có dữ liệu');sy.rev=j.rev||'';sy.conflict=null;sy.err='';sy.at=new Date().toLocaleString('vi-VN');sy.atMs=Date.now();O.save('settings');await O.flush();await restore(j.data);try{localStorage.removeItem((O.SHARE?'oxyhub_share':'oxyhub')+'.pending')}catch(x){}sr.textContent='Đã kéo về. App mở lại...';setTimeout(()=>location.reload(),900)}catch(x){sr.textContent='Chưa kéo được: '+(x.message||'mất mạng')}};
}
/* ---- Cổng: ô nào hiện, link Notion, link riêng (chỉ lưu trên máy này) ---- */
function vCong(el){
 const S=O.S(),c=S.settings.cong=S.settings.cong||{};c.hide=c.hide||[];c.links=c.links||[];
 const okU=u=>/^https:\/\/[^\s"'<>]+$/i.test(u);
 el.innerHTML=`<p class="small mut" style="margin-bottom:10px">Các link ở đây chỉ lưu trong máy này và file sao lưu, không nằm trong mã trang web.</p>
 <div class="card flat stack"><h3>Lời chào</h3><label class="f"><span>Tên gọi trong lời chào (ví dụ: chị Hellen)</span><input type="text" id="cl" maxlength="30" value="${esc(c.call||'')}" placeholder="${esc(O.callName?O.callName():'')}"></label><p class="tiny mut">Để trống thì dùng tên ở Người trong nhà.</p></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Các ô trên Cổng</h3><div class="list">${(O.congTiles||[]).map(([k,t])=>`<label class="it" style="cursor:pointer;min-height:48px"><input type="checkbox" data-tl="${k}" ${c.hide.includes(k)?'':'checked'} style="width:22px;height:22px"><div class="bd"><div class="ti">${t}</div></div></label>`).join('')}</div></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Link Notion Work System</h3><label class="f"><span>Dán link trang Notion</span><input type="url" id="nl" value="${esc(c.notion||'')}" placeholder="https://www.notion.so/..."></label><p class="small" id="nr"></p></div>
 <div class="card flat stack" style="margin-top:12px"><h3>Link riêng của mình</h3><p class="small mut">Ví dụ Google Sheet báo cáo, trang Shopee Affiliate, YouTube Studio. Mỗi link thành một ô trên Cổng.</p>
 ${c.links.length?`<div class="list">${c.links.map(l=>`<div class="it"><div class="bd"><div class="ti">${esc(l.t)}</div><div class="mt"><span>${esc(l.u)}</span></div></div><button class="btn sm d" data-ld="${l.id}">Xóa</button></div>`).join('')}</div>`:''}
 <form class="fg" id="lf"><div class="fg two"><label class="f"><span>Tên ô</span><input type="text" name="t" required placeholder="Shopee Affiliate"></label><label class="f"><span>Link (https://...)</span><input type="url" name="u" required placeholder="https://affiliate.shopee.vn"></label></div>
 <label class="f"><span>Ghi chú ngắn (tùy chọn)</span><input type="text" name="n"></label><div class="row"><button class="btn p" type="submit">${I.plus} Thêm ô</button></div><p class="small" id="lr"></p></form></div>`;
 $('#cl',el).onchange=e=>{c.call=e.target.value.trim();O.save('settings');O.toast('Đã lưu lời chào')};
 $$('[data-tl]',el).forEach(x=>x.onchange=()=>{const k=x.dataset.tl;c.hide=c.hide.filter(h=>h!==k);if(!x.checked)c.hide.push(k);O.save('settings')});
 $('#nl',el).onchange=e=>{const u=e.target.value.trim();if(u&&!okU(u)){$('#nr',el).textContent='Link phải bắt đầu bằng https://';return}c.notion=u;O.save('settings');$('#nr',el).textContent=u?'Đã lưu':'Đã xóa link'};
 $('#lf',el).onsubmit=e=>{e.preventDefault();const f=e.target,t=f.t.value.trim(),u=f.u.value.trim();if(!t||!okU(u)){$('#lr',el).textContent='Bạn ghi tên và link bắt đầu bằng https:// nhé';return}
  c.links.push({id:uid(),t:t.slice(0,40),u,n:f.n.value.trim().slice(0,60)});O.save('settings');O.toast('Đã thêm ô');O.rerender()};
 $$('[data-ld]',el).forEach(b=>b.onclick=()=>{if(!O.sure(b,'Xóa?'))return;c.links=c.links.filter(l=>l.id!==b.dataset.ld);O.save('settings');O.rerender()});
}
/* ---- giới thiệu, dữ liệu mẫu ---- */
function vAbout(el){
 el.innerHTML=`<div class="card flat stack"><div class="row"><img src="img/logo.png" alt="Oxy" style="height:44px"><div><b>${O.SHARE?'Oxy: Con học mỗi ngày':'Oxy Hub'} ${O.VER}</b><div class="small mut">© 2026 OXY_YOUR BREATH · @oxy_yourbreath</div></div></div>
 <p class="small">${O.SHARE?'App miễn phí cho bố mẹ theo dõi lịch học, việc hằng ngày và tiếng Anh của con.':'Một app cho việc của mình, việc học của con và việc tự học.'} Mọi dữ liệu chỉ nằm trong trình duyệt của máy này và trong file sao lưu bạn tự xuất. App không có tài khoản, không thu thập dữ liệu.</p>
 <p class="small">Cài ra màn hình chính: iPhone mở bằng Safari, bấm nút Chia sẻ, chọn Thêm vào MH chính. Android hoặc máy tính mở bằng Chrome, Edge, bấm Cài đặt ứng dụng. Mở một lần khi có mạng, sau đó dùng được cả khi mất mạng.</p>${O.SHARE?'<a class="btn sm" href="huong-dan/" target="_blank" rel="noopener">Xem hướng dẫn có hình</a>':''}</div>
 <div class="card flat stack" style="margin-top:12px"><h3>Thử với dữ liệu mẫu</h3><p class="small">Muốn xem app chạy thế nào trước khi nhập thật, bạn bấm nút dưới. App tự tải bản hiện tại về trước, rồi nạp dữ liệu mẫu với tên giả.</p><div class="row"><button class="btn" data-demo>Nạp dữ liệu mẫu</button><button class="btn d" data-reset>Xóa sạch, bắt đầu lại</button></div></div>`;
 $('[data-demo]',el).onclick=async e=>{if(!O.sure(e.target))return;O.backupNow('Oxy-Hub-ban-truoc-du-lieu-mau-'+today()+'.json');await O.replaceAll(demo());location.hash='#/today';location.reload()};
 $('[data-reset]',el).onclick=async e=>{if(!O.sure(e.target,'Bấm lần nữa: app tự sao lưu rồi xóa sạch'))return;O.backupNow('Oxy-Hub-ban-truoc-khi-xoa-'+today()+'.json');await O.replaceAll(O.blank());if(O.rec&&O.rec.ok()){try{for(const k of await O.rec.keys())await O.rec.del(k)}catch(x){}}location.hash='#/today';location.reload()};
}
/* dữ liệu giả để xem thử và chụp hướng dẫn: không có dữ liệu thật của ai */
function demo(){
 const b=O.blank(),t=today(),dw=parse(t).getDay(),U=O.uid;
 const kid=b.people.find(p=>p.role==='child');kid.name='Bin';kid.level=3;kid.raz='Mức M';kid.talent='Thích Toán tiếng Anh, tự vẽ tranh ở nhà';
 if(!O.SHARE){b.people[0].name='Mẹ'}
 const it=(o)=>Object.assign({id:U(),kind:'task',sub:'',note:'',dur:30,rep:{t:'none'},date:t},o);
 const items=[
  it({who:kid.id,title:'Tự làm 1 trang Toán tiếng Anh ở nhà',area:'Toán',time:'17:30',dur:30,rep:{t:'weekly',dw:[2,4]},date:addD(t,-30)}),
  it({who:kid.id,title:'Nghe podcast trên đường đi học',area:'Tiếng Anh',sub:'Nghe',time:'07:00',dur:20,rep:{t:'weekly',dw:[1,2,3,4,5]},date:addD(t,-30)}),
  it({who:kid.id,title:'Đọc truyện tiếng Anh trước khi ngủ',area:'Tiếng Anh',sub:'Đọc truyện',time:'20:30',dur:15,rep:{t:'daily'},date:addD(t,-30)}),
  it({who:kid.id,title:'Chơi ngoài trời cùng bố mẹ',area:'Thể thao',time:'16:00',dur:60,rep:{t:'weekly',dw:[6]},date:addD(t,-30)}),
  it({who:kid.id,title:'Tự vẽ tranh ở nhà',area:'Năng khiếu',time:'14:00',dur:45,rep:{t:'weekly',dw:[6]},date:addD(t,-30)}),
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
 b.reward={[kid.id]:{earned:38,spent:23,own:['plant','bear','cat','books'],placed:['plant','bear',null,'cat','books'],badges:['first','st3','lv3'],days:[addD(t,-2),addD(t,-1)],log:[{d:addD(t,-1),n:3,why:'Đọc to truyện The Lost Sock'},{d:addD(t,-1),n:-15,why:'Đổi Mèo con'}],sk:{d:[14,16],m:[3,4],s:[2,3],i:[2,4],v:[3,3]},bg:'la'}};
 for(const id of['l1a','l2a'])Object.assign(b.reads[kid.id][id],{lis:1,rec:1,qz:{best:3,tot:3,last:addD(t,-4)}});b.reads[kid.id].l3a.lis=1;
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
