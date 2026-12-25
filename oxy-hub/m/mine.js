/* Oxy Hub · Việc của tôi · © 2026 OXY_YOUR BREATH */
(function(O){
const {$,$$,esc,addD,today,parse,fmt,fmtS,diffD,I,uid,sum,pad}=O;
const TET='2027-02-06'; // mùng 1 Tết Đinh Mùi 2027 (đã kiểm theo lịch âm)
const STT={todo:['Chưa làm',''],doing:['Đang làm','b'],wait:['Chờ mình kiểm','a'],hold:['Tạm hoãn',''],merged:['Đã gộp','g'],done:['Xong','g']};
const vnd=n=>(Math.round(+n||0)).toLocaleString('vi-VN')+' đ';
const tasks=()=>O.S().items.filter(it=>it.kind==='task'&&!it.date&&!it.rep);
const meId=()=>(O.me()||{}).id||'me';
O.M.mine={render(main,r){
 const tab=r.sub||'home';
 const T=[['home','Tổng quan'],['tasks','Việc theo lĩnh vực'],['soon','Sắp tới'],['content','Nội dung kênh'],['ideas','Ý tưởng'],['money','Thu chi']];
 main.innerHTML=`<div class="tabs">${T.map(([k,t])=>`<button class="${tab===k?'on':''}" data-t="${k}">${t}</button>`).join('')}</div><div id="mb"></div>`;
 $$('[data-t]',main).forEach(b=>b.onclick=()=>O.go('mine',b.dataset.t));
 const el=$('#mb',main);
 ({home:vHome,tasks:vTasks,soon:vSoon,content:vContent,ideas:vIdeas,money:vMoney}[tab]||vHome)(el,r);
}};

function vHome(el){
 const S=O.S(),d=today(),me=meId();
 const tl=O.on(d,me),td=tl.filter(it=>O.isDone(it,d)).length;
 const open=tasks().filter(t=>!['done','merged'].includes(t.status));
 let areas=[...new Set(S.areas.concat(open.map(t=>t.area)).filter(Boolean))];
 const used=areas.filter(a=>open.some(t=>t.area===a)||tl.some(it=>it.area===a));if(used.length)areas=used;
 const ym=d.slice(0,7),mon=S.money.filter(m=>m.d.startsWith(ym));
 const inc=sum(mon.filter(m=>m.t==='in'),m=>m.a),out=sum(mon.filter(m=>m.t==='out'),m=>m.a);
 const v=S.videos,posted=v.filter(x=>x.post).length;
 const tet=diffD(d,TET);
 el.innerHTML=`<div class="grid g3">
 <a class="kpi" href="#/today?who=${me}"><b>${td}/${tl.length}</b><span>Việc hôm nay đã xong</span>${O.bar(td,tl.length)}</a>
 <a class="kpi" href="#/mine/money"><b>${vnd(inc-out)}</b><span>Thu chi tháng ${+ym.slice(5)}: thu ${vnd(inc)}, chi ${vnd(out)}</span></a>
 <a class="kpi" href="#/mine/tasks?q=T%E1%BA%BFt"><b>${tet>0?tet+' ngày':tet===0?'Hôm nay':'Đã qua'}</b><span>Đến mùng 1 Tết Đinh Mùi (06/02/2027)</span></a>
 <a class="kpi" href="#/mine/content"><b>${posted}/${v.length}</b><span>Video đã đăng</span><i>${v.filter(x=>!x.post).length} chưa đăng · ${v.filter(x=>!x.voice).length} chưa có thoại · ${v.filter(x=>!x.cap).length} chưa có caption</i></a>
 </div>
 <h3 class="h2">Theo lĩnh vực</h3>
 <div class="grid g3">${areas.map(a=>{const ot=open.filter(t=>t.area===a);const due=ot.filter(t=>t.due).sort((x,y)=>x.due<y.due?-1:1)[0];const n=tl.filter(it=>it.area===a).length;
  return `<a class="kpi" href="#/mine/tasks?a=${encodeURIComponent(a)}"><b style="font-size:16px">${esc(a)}</b><span>${n} việc hôm nay · ${ot.length} việc đang mở</span>${due?`<i>Hạn gần nhất ${fmtS(due.due)}: ${esc(due.title.slice(0,48))}</i>`:''}</a>`}).join('')}</div>
 ${tasks().length?'':`<div class="banner g" style="margin-top:14px">Chưa có việc nào từ file danh mục. <a class="btn sm" href="#/settings/import">Nhập file danh mục</a></div>`}
 <div class="row" style="margin-top:14px"><button class="btn p" data-nt>${I.plus} Thêm việc có hạn</button><a class="btn" href="#/settings/import">Nhập file danh mục mới nhất</a></div>`;
 $('[data-nt]',el).onclick=()=>editTask();
}
function editTask(t){
 const S=O.S(),isNew=!t;
 t=t||{id:uid(),who:meId(),kind:'task',title:'',area:S.areas[0],due:'',status:'todo',pri:'Thường',note:'',src:'tay'};
 O.sheet(isNew?'Thêm việc có hạn':(t.code?t.code+' · ':'')+'Sửa việc',`<form class="fg" id="tf">
 <label class="f"><span>Việc</span><input type="text" name="title" value="${esc(t.title)}" required></label>
 <div class="fg two"><label class="f"><span>Lĩnh vực</span><select name="area">${[...new Set(S.areas.concat(t.area||[]))].map(a=>`<option ${a===t.area?'selected':''}>${esc(a)}</option>`).join('')}</select></label>
 <label class="f"><span>Hạn</span><input type="date" name="due" value="${esc(t.due||'')}"></label></div>
 <div class="fg two"><label class="f"><span>Trạng thái</span><select name="status">${Object.entries(STT).map(([k,v])=>`<option value="${k}" ${k===t.status?'selected':''}>${v[0]}</option>`).join('')}</select></label>
 <label class="f"><span>Ưu tiên</span><select name="pri">${['Cao','Thường','Thấp'].map(p=>`<option ${p===t.pri?'selected':''}>${p}</option>`).join('')}</select></label></div>
 ${t.sub||t.out||t.ai?`<p class="small mut">${t.sub?esc(t.sub)+'. ':''}${t.out?'Đầu ra: '+esc(t.out)+'. ':''}${t.ai?'Ai làm: '+esc(t.ai)+'.':''}</p>`:''}
 <label class="f"><span>Ghi chú</span><textarea name="note" rows="3">${esc(t.note||'')}</textarea></label>
 <div class="row"><button class="btn p" type="submit">Lưu</button><button class="btn" type="button" data-sch>Lên lịch làm</button>${isNew?'':'<button class="btn d" type="button" data-del>Xóa</button>'}</div></form>`,(b,close)=>{
  const f=$('#tf',b);
  f.onsubmit=e=>{e.preventDefault();t.title=f.title.value.trim();if(!t.title)return;t.area=f.area.value;t.due=f.due.value;t.status=f.status.value;t.pri=f.pri.value;t.note=f.note.value;if(t.status==='done'&&!t.doneAt)t.doneAt=today();O.upsertItem(t);close();O.rerender()};
  $('[data-sch]',b).onclick=()=>{close();O.editItem({who:t.who,kind:'task',title:t.title,area:t.area,date:today(),time:'',dur:60,rep:{t:'none'},note:(t.code?t.code+'. ':'')+(t.note||''),link:t.id})};
  const del=$('[data-del]',b);if(del)del.onclick=()=>{if(!O.sure(del))return;O.delItem(t.id);close();O.rerender()};
 });
}
function vTasks(el,r){
 const S=O.S(),a=r.q.a||'',st=r.q.st||'open',q=(r.q.q||'').toLowerCase();
 if(r.q.id){const t=O.item(r.q.id);if(t)setTimeout(()=>editTask(t),50)}
 const all=tasks();
 const areas=[...new Set(S.areas.concat(all.map(t=>t.area)).filter(Boolean))];
 let list=all.filter(t=>(!a||t.area===a)&&(st==='all'||(st==='open'?!['done','merged','hold'].includes(t.status):t.status===st))&&(!q||(t.title+' '+(t.code||'')+' '+(t.note||'')+' '+(t.sub||'')).toLowerCase().includes(q)));
 list.sort((x,y)=>(x.due||'9999')<(y.due||'9999')?-1:(x.due||'9999')>(y.due||'9999')?1:(x.code||'')<(y.code||'')?-1:1);
 const qs=x=>Object.assign({a,st,q:r.q.q||''},x);
 el.innerHTML=`<div class="chips" style="margin-bottom:8px"><button class="chip ${!a?'on':''}" data-a="">Tất cả lĩnh vực</button>${areas.map(x=>`<button class="chip ${x===a?'on':''}" data-a="${esc(x)}">${esc(x)}</button>`).join('')}</div>
 <div class="row" style="margin-bottom:10px"><input type="search" id="ts" placeholder="Tìm việc, mã V-..." value="${esc(r.q.q||'')}" style="flex:1;min-width:180px"><select id="tst" style="width:auto">${[['open','Đang mở'],['all','Tất cả'],...Object.entries(STT).map(([k,v])=>[k,v[0]])].map(([k,v])=>`<option value="${k}" ${k===st?'selected':''}>${v}</option>`).join('')}</select><button class="btn p" data-nt>${I.plus} Thêm</button></div>
 <p class="small mut" style="margin-bottom:8px">${list.length} việc</p>
 ${list.length?`<div class="list">${list.map(t=>{const late=t.due&&t.due<today()&&!['done','merged'].includes(t.status);const s=STT[t.status]||STT.todo;return `<div class="it ${t.status==='done'?'done':''}" style="--c:${late?'var(--red)':t.pri==='Cao'?'var(--amb)':'var(--blu)'}"><button class="ck" data-dn="${t.id}" aria-label="Đánh dấu xong">${I.check}</button><div class="bd" data-ed="${t.id}"><div class="ti">${t.code?`<span class="mut">${esc(t.code)}</span> `:''}${esc(t.title)}</div><div class="mt"><span>${esc(t.area)}</span>${t.due?`<span class="${late?'badge r':''}">Hạn ${fmt(t.due)}</span>`:''}<span class="badge ${s[1]}">${s[0]}</span>${t.pri==='Cao'?'<span class="badge a">Ưu tiên cao</span>':''}</div></div></div>`}).join('')}</div>`:'<div class="empty">Không có việc nào khớp.</div>'}`;
 $$('[data-a]',el).forEach(b=>b.onclick=()=>O.go('mine','tasks',qs({a:b.dataset.a})));
 $('#tst',el).onchange=e=>O.go('mine','tasks',qs({st:e.target.value}));
 let tm;$('#ts',el).oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>O.go('mine','tasks',qs({q:e.target.value})),400)};
 $('[data-nt]',el).onclick=()=>editTask(null);
 $$('[data-ed]',el).forEach(b=>b.onclick=()=>editTask(O.item(b.dataset.ed)));
 $$('[data-dn]',el).forEach(b=>b.onclick=()=>{const t=O.item(b.dataset.dn);t.status=t.status==='done'?'todo':'done';t.doneAt=t.status==='done'?today():'';O.upsertItem(t);O.rerender()});
}
function vSoon(el){
 const d=today();
 const open=tasks().filter(t=>t.due&&!['done','merged'].includes(t.status)).sort((a,b)=>a.due<b.due?-1:1);
 const g=[['Đã quá hạn',t=>t.due<d],['7 ngày tới',t=>t.due>=d&&t.due<=addD(d,7)],['30 ngày tới',t=>t.due>addD(d,7)&&t.due<=addD(d,30)],['Sau đó',t=>t.due>addD(d,30)]];
 el.innerHTML=g.map(([n,f])=>{const l=open.filter(f);return l.length?`<div class="grp">${n} (${l.length})</div><div class="list">${l.map(t=>`<div class="it" style="--c:${t.due<d?'var(--red)':'var(--amb)'}"><span class="tm">${fmtS(t.due)}</span><div class="bd" data-ed="${t.id}"><div class="ti">${t.code?`<span class="mut">${esc(t.code)}</span> `:''}${esc(t.title)}</div><div class="mt"><span>${esc(t.area)}</span><span>${t.due<d?'quá '+diffD(t.due,d)+' ngày':'còn '+diffD(d,t.due)+' ngày'}</span></div></div></div>`).join('')}</div>`:''}).join('')||'<div class="empty">Chưa có hạn nào. Nhập file danh mục hoặc thêm việc có hạn nhé.</div>';
 $$('[data-ed]',el).forEach(b=>b.onclick=()=>O.go('mine','tasks',{id:b.dataset.ed}));
}
/* ---- bảng nội dung các kênh ---- */
function editVideo(v){
 const S=O.S(),isNew=!v;
 v=v||{id:uid(),ch:O.route().q.ch||O.K.CHANNELS[0],title:'',shoot:'',idea:'',voice:false,cap:false,plan:'',post:'',tt:false,fb:false,yt:false,v24:'',v7:'',v30:'',note:''};
 const chs=[...new Set(O.K.CHANNELS.concat(S.videos.map(x=>x.ch)))];
 O.sheet(isNew?'Thêm video':'Sửa video',`<form class="fg" id="vf">
 <div class="fg two"><label class="f"><span>Kênh</span><select name="ch">${chs.map(c=>`<option ${c===v.ch?'selected':''}>${esc(c)}</option>`).join('')}</select></label><label class="f"><span>Tên video</span><input type="text" name="title" value="${esc(v.title)}" required></label></div>
 <label class="f"><span>Idea</span><input type="text" name="idea" value="${esc(v.idea)}"></label>
 <div class="fg two"><label class="f"><span>Ngày quay</span><input type="date" name="shoot" value="${esc(v.shoot)}"></label><label class="f"><span>Ngày đăng dự kiến</span><input type="date" name="plan" value="${esc(v.plan)}"></label></div>
 <div class="fg two"><label class="f"><span>Ngày đăng thật</span><input type="date" name="post" value="${esc(v.post)}"></label><div class="row" style="padding-top:22px"><label class="row"><input type="checkbox" name="voice" ${v.voice?'checked':''}> Có thoại</label><label class="row"><input type="checkbox" name="cap" ${v.cap?'checked':''}> Có caption</label></div></div>
 <div class="row"><label class="row"><input type="checkbox" name="tt" ${v.tt?'checked':''}> TikTok</label><label class="row"><input type="checkbox" name="fb" ${v.fb?'checked':''}> Facebook</label><label class="row"><input type="checkbox" name="yt" ${v.yt?'checked':''}> YouTube</label></div>
 <div class="grid g3"><label class="f"><span>Lượt xem 24 giờ</span><input type="number" min="0" name="v24" value="${esc(v.v24)}"></label><label class="f"><span>7 ngày</span><input type="number" min="0" name="v7" value="${esc(v.v7)}"></label><label class="f"><span>30 ngày</span><input type="number" min="0" name="v30" value="${esc(v.v30)}"></label></div>
 <label class="f"><span>Ghi chú</span><input type="text" name="note" value="${esc(v.note||'')}"></label>
 <div class="row"><button class="btn p" type="submit">Lưu</button>${isNew?'':'<button class="btn d" type="button" data-del>Xóa</button>'}</div></form>`,(b,close)=>{
  const f=$('#vf',b);
  f.onsubmit=e=>{e.preventDefault();for(const k of['ch','title','idea','shoot','plan','post','v24','v7','v30','note'])v[k]=f[k].value.trim();for(const k of['voice','cap','tt','fb','yt'])v[k]=f[k].checked;
   const i=S.videos.findIndex(x=>x.id===v.id);if(i<0)S.videos.push(v);else S.videos[i]=v;O.save('videos');close();O.rerender()};
  const del=$('[data-del]',b);if(del)del.onclick=()=>{if(!O.sure(del))return;S.videos=S.videos.filter(x=>x.id!==v.id);O.save('videos');close();O.rerender()};
 });
}
O.editVideo=editVideo;
function vContent(el,r){
 const S=O.S(),ch=r.q.ch||'',q=(r.q.q||'').toLowerCase(),fl=r.q.f||'';
 const chs=[...new Set(O.K.CHANNELS.concat(S.videos.map(x=>x.ch)))];
 const F={'':['Tất cả',()=>true],np:['Chưa đăng',v=>!v.post],nv:['Chưa có thoại',v=>!v.voice],nc:['Chưa có caption',v=>!v.cap]};
 const list=S.videos.filter(v=>(!ch||v.ch===ch)&&F[fl][1](v)&&(!q||(v.title+' '+v.idea+' '+(v.note||'')).toLowerCase().includes(q))).sort((a,b)=>(a.plan||a.post||'9')<(b.plan||b.post||'9')?-1:1);
 const qs=x=>Object.assign({ch,q:r.q.q||'',f:fl},x);
 const tick=b=>b?'✓':'·';
 el.innerHTML=`<div class="chips" style="margin-bottom:8px"><button class="chip ${!ch?'on':''}" data-ch="">Tất cả kênh</button>${chs.map(c=>`<button class="chip ${c===ch?'on':''}" data-ch="${esc(c)}">${esc(c)}</button>`).join('')}</div>
 <div class="row" style="margin-bottom:10px"><input type="search" id="cs" placeholder="Tìm video" value="${esc(r.q.q||'')}" style="flex:1;min-width:160px"><select id="cf" style="width:auto">${Object.entries(F).map(([k,v])=>`<option value="${k}" ${k===fl?'selected':''}>${v[0]}</option>`).join('')}</select><button class="btn p" data-nv>${I.plus} Thêm video</button></div>
 ${list.length?`<div class="scroll card flat" style="padding:0"><table class="t"><thead><tr><th>Video</th><th>Kênh</th><th>Quay</th><th>Thoại</th><th>Caption</th><th>Dự kiến</th><th>Đăng</th><th>TT</th><th>FB</th><th>YT</th><th>24h</th><th>7 ngày</th><th>30 ngày</th></tr></thead><tbody>${list.map(v=>`<tr data-ev="${v.id}" style="cursor:pointer"><td><b>${esc(v.title)}</b>${v.idea?`<div class="tiny mut">${esc(v.idea)}</div>`:''}</td><td>${esc(v.ch)}</td><td>${fmtS(v.shoot)}</td><td>${tick(v.voice)}</td><td>${tick(v.cap)}</td><td>${fmtS(v.plan)}</td><td>${v.post?fmtS(v.post):'<span class="badge a">chưa</span>'}</td><td>${tick(v.tt)}</td><td>${tick(v.fb)}</td><td>${tick(v.yt)}</td><td>${esc(v.v24)}</td><td>${esc(v.v7)}</td><td>${esc(v.v30)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Chưa có video nào. Bấm Thêm video, hoặc nhập trang "Đã làm, chờ đăng" từ file danh mục.</div>'}`;
 $$('[data-ch]',el).forEach(b=>b.onclick=()=>O.go('mine','content',qs({ch:b.dataset.ch})));
 $('#cf',el).onchange=e=>O.go('mine','content',qs({f:e.target.value}));
 let tm;$('#cs',el).oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>O.go('mine','content',qs({q:e.target.value})),400)};
 $('[data-nv]',el).onclick=()=>editVideo(null);
 $$('[data-ev]',el).forEach(b=>b.onclick=()=>editVideo(S.videos.find(x=>x.id===b.dataset.ev)));
}
function vIdeas(el,r){
 const S=O.S(),q=(r.q.q||'').toLowerCase(),g=r.q.g||'';
 const groups=[...new Set(S.ideas.map(x=>x.ch).filter(Boolean))];
 const list=S.ideas.filter(x=>(!g||x.ch===g)&&(!q||(x.t+' '+(x.grp||'')+' '+(x.fmt||'')).toLowerCase().includes(q)));
 el.innerHTML=`<div class="row" style="margin-bottom:10px"><input type="search" id="is" placeholder="Tìm ý tưởng" value="${esc(r.q.q||'')}" style="flex:1;min-width:160px"><select id="ig" style="width:auto"><option value="">Mọi kênh</option>${groups.map(x=>`<option ${x===g?'selected':''}>${esc(x)}</option>`).join('')}</select><button class="btn p" data-ni>${I.plus} Ghi ý tưởng</button></div>
 ${list.length?`<div class="list">${list.map(x=>`<div class="it" style="--c:var(--amb)"><div class="bd" data-ei="${x.id}"><div class="ti">${x.code?`<span class="mut">${esc(x.code)}</span> `:''}${esc(x.t)}</div><div class="mt">${x.ch?`<span>${esc(x.ch)}</span>`:''}${x.fmt?`<span>${esc(x.fmt)}</span>`:''}${x.ready?`<span class="badge">${esc(x.ready)}</span>`:''}</div></div><button class="btn sm" data-tv="${x.id}">Thành video</button></div>`).join('')}</div>`:'<div class="empty">Chưa có ý tưởng. Ghi nhanh ở đây, hoặc nhập trang "Idea trong Notion" từ file danh mục.</div>'}`;
 let tm;$('#is',el).oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>O.go('mine','ideas',{q:e.target.value,g}),400)};
 $('#ig',el).onchange=e=>O.go('mine','ideas',{q:r.q.q||'',g:e.target.value});
 const edit=x=>{const isNew=!x;x=x||{id:uid(),t:'',ch:'',fmt:'',note:''};O.sheet(isNew?'Ghi ý tưởng':'Sửa ý tưởng',`<form class="fg" id="if"><label class="f"><span>Ý tưởng</span><textarea name="t" rows="3">${esc(x.t)}</textarea></label><div class="fg two"><label class="f"><span>Kênh</span><input type="text" name="ch" value="${esc(x.ch||'')}" list="chl"><datalist id="chl">${O.K.CHANNELS.map(c=>`<option>${esc(c)}</option>`).join('')}</datalist></label><label class="f"><span>Định dạng</span><input type="text" name="fmt" value="${esc(x.fmt||'')}" placeholder="Short 9x16, bài ảnh 4x5..."></label></div>${x.note?`<p class="small mut">${esc(x.note)}</p>`:''}<div class="row"><button class="btn p">Lưu</button>${isNew?'':'<button class="btn d" type="button" data-del>Xóa</button>'}</div></form>`,(b,close)=>{const f=$('#if',b);f.onsubmit=e=>{e.preventDefault();x.t=f.t.value.trim();if(!x.t)return;x.ch=f.ch.value.trim();x.fmt=f.fmt.value.trim();const i=S.ideas.findIndex(y=>y.id===x.id);if(i<0)S.ideas.unshift(x);else S.ideas[i]=x;O.save('ideas');close();O.rerender()};const del=$('[data-del]',b);if(del)del.onclick=()=>{if(!O.sure(del))return;S.ideas=S.ideas.filter(y=>y.id!==x.id);O.save('ideas');close();O.rerender()}})};
 $('[data-ni]',el).onclick=()=>edit(null);
 $$('[data-ei]',el).forEach(b=>b.onclick=()=>edit(S.ideas.find(x=>x.id===b.dataset.ei)));
 $$('[data-tv]',el).forEach(b=>b.onclick=()=>{const x=S.ideas.find(y=>y.id===b.dataset.tv);const ch=O.K.CHANNELS.find(c=>(x.ch||'').includes(c.split(' ')[0]))||O.K.CHANNELS[0];editVideo({id:uid(),ch,title:x.t.slice(0,80),idea:(x.code?x.code+' ':'')+x.t,shoot:'',voice:false,cap:false,plan:'',post:'',tt:false,fb:false,yt:false,v24:'',v7:'',v30:'',note:''})});
}
/* ---- thu chi tháng (chỉ lưu trên máy) ---- */
function vMoney(el,r){
 const S=O.S(),ym=r.q.m||today().slice(0,7);
 const [y,m]=ym.split('-').map(Number);const shift=k=>{const d=new Date(y,m-1+k,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
 const list=S.money.filter(x=>x.d.startsWith(ym)).sort((a,b)=>a.d<b.d?1:-1);
 const inc=sum(list.filter(x=>x.t==='in'),x=>x.a),out=sum(list.filter(x=>x.t==='out'),x=>x.a);
 const byCat={};for(const x of list.filter(x=>x.t==='out'))byCat[x.c||'Khác']=(byCat[x.c||'Khác']||0)+(+x.a||0);
 const cats=['Ăn uống','Học của con','Nhà cửa','Đi lại','Sức khỏe','Mua sắm','Hiếu hỉ','Khác'];
 el.innerHTML=`<div class="dnav"><button class="ib" data-m="${shift(-1)}" aria-label="Tháng trước">${I.left}</button><div class="d">Tháng ${m}/${y}<small>Còn lại ${vnd(inc-out)}</small></div><button class="ib" data-m="${shift(1)}" aria-label="Tháng sau">${I.right}</button></div>
 <div class="grid g2" style="margin-bottom:12px"><div class="kpi"><b style="color:var(--gtx)">${vnd(inc)}</b><span>Thu</span></div><div class="kpi"><b style="color:var(--red)">${vnd(out)}</b><span>Chi</span></div></div>
 <div class="card flat"><form id="mf" class="fg"><div class="fg two"><label class="f"><span>Loại</span><select name="t"><option value="out">Chi</option><option value="in">Thu</option></select></label><label class="f"><span>Số tiền (đồng)</span><input type="number" name="a" min="0" step="1" inputmode="numeric" required inputmode="numeric"></label></div>
 <div class="fg two"><label class="f"><span>Nhóm</span><input type="text" name="c" list="mcl" placeholder="Ăn uống"><datalist id="mcl">${cats.map(c=>`<option>${c}</option>`).join('')}</datalist></label><label class="f"><span>Ngày</span><input type="date" name="d" value="${ym===today().slice(0,7)?today():ym+'-01'}"></label></div>
 <label class="f"><span>Ghi chú</span><input type="text" name="n"></label><button class="btn p" type="submit">${I.plus} Ghi</button></form></div>
 ${Object.keys(byCat).length?`<h3 class="h2">Chi theo nhóm</h3><div class="card flat">${Object.entries(byCat).sort((a,b)=>b[1]-a[1]).map(([c,a])=>`<div class="hb"><span>${esc(c)}</span>${O.bar(a,out)}<span class="small">${vnd(a)}</span></div>`).join('')}</div>`:''}
 ${list.length?`<h3 class="h2">Các khoản trong tháng</h3><div class="card flat" style="padding:0"><table class="t"><tbody>${list.map(x=>`<tr><td>${fmtS(x.d)}</td><td>${esc(x.c||'')}<div class="tiny mut">${esc(x.n||'')}</div></td><td style="text-align:right;color:${x.t==='in'?'var(--gtx)':'var(--red)'}">${x.t==='in'?'+':'-'}${vnd(x.a)}</td><td><button class="btn sm" data-dm="${x.id}" aria-label="Xóa">${I.x}</button></td></tr>`).join('')}</tbody></table></div>`:''}
 <p class="tiny mut" style="margin-top:10px">Thu chi chỉ nằm trên máy này và trong file sao lưu của bạn, không đi đâu khác.</p>`;
 $$('[data-m]',el).forEach(b=>b.onclick=()=>O.go('mine','money',{m:b.dataset.m}));
 $('#mf',el).onsubmit=e=>{e.preventDefault();const f=e.target;const a=+f.a.value;if(!a)return;S.money.push({id:uid(),t:f.t.value,a,c:f.c.value.trim(),d:f.d.value||today(),n:f.n.value.trim()});O.save('money');O.toast('Đã ghi');O.go('mine','money',{m:(f.d.value||today()).slice(0,7)});O.rerender()};
 $$('[data-dm]',el).forEach(b=>b.onclick=()=>{if(!O.sure(b,'Xóa?'))return;S.money=S.money.filter(x=>x.id!==b.dataset.dm);O.save('money');O.rerender()});
}
})(window.OXY);
