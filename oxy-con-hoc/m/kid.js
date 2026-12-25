/* Oxy Hub · Con học · © 2026 OXY_YOUR BREATH */
(function(O){
const {$,$$,esc,addD,today,parse,fmt,fmtS,weekStart,I,uid,sum,hm,WD,dayLabel}=O;
const K=O.K;
const BOX=[0,1,2,4,7,15,30];
function say(t,rate=.85){try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=rate;const v=speechSynthesis.getVoices().find(v=>/^en(-|_)US/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){O.toast('Máy này chưa có giọng đọc tiếng Anh')}}
O.say=say;
function goalsFor(c){const S=O.S();S.goals.kidByChild=S.goals.kidByChild||{};return S.goals.kidByChild[c]||(S.goals.kidByChild[c]=Object.assign({},S.goals.kidEn))}
O.kidGoals=goalsFor;
O.M.kid={render(main,r){
 const S=O.S();const kids=O.kids();
 if(!kids.length){main.innerHTML=`<div class="empty">Chưa có hồ sơ con nào. <a href="#/settings/people">Thêm con trong Cài đặt</a></div>`;return}
 const c=(kids.find(k=>k.id===r.q.c)||kids[0]).id,kid=O.person(c),tab=r.sub||'today';
 const T=[['today','Hôm nay'],['habit','4 thói quen'],['en','Tiếng Anh'],['vocab','Sổ từ vựng'],['read','Đọc truyện'],['plan','Lịch học']];
 main.innerHTML=`<div class="row" style="margin-bottom:8px">${kids.length>1?`<div class="chips">${O.personChips(c,false,kids)}</div>`:`<h1 class="h1" style="margin:0"><span class="dot" style="background:${kid.color}"></span> ${esc(kid.name)}</h1>`}<span class="sp1"></span><a class="btn sm" href="#/report?who=${c}">Tổng kết của con</a></div>
 <div class="tabs">${T.map(([k,t])=>`<button class="${tab===k?'on':''}" data-t="${k}">${t}</button>`).join('')}</div><div id="kb"></div>`;
 $$('[data-who]',main).forEach(b=>b.onclick=()=>O.go('kid',tab,{c:b.dataset.who}));
 $$('[data-t]',main).forEach(b=>b.onclick=()=>O.go('kid',b.dataset.t,{c}));
 const kb=$('#kb',main);
 ({today:vToday,habit:vHabit,en:vEn,vocab:vVocab,read:vRead,plan:vPlan}[tab]||vToday)(kb,c,r);
}};

/* ---- Hôm nay của con: chữ to để con tự tick ---- */
function vToday(el,c,r){
 const S=O.S(),d=r.q.d||today(),kid=O.person(c);
 const list=O.on(d,c),done=list.filter(it=>O.isDone(it,d)).length;
 const by={};for(const it of list)(by[it.area||'Khác']=by[it.area||'Khác']||[]).push(it);
 const st=O.stats(addD(d,-14),addD(d,-1),{who:c});
 const miss=Object.entries(st.missed).filter(([,n])=>n>=2).map(([id,n])=>[O.item(id),n]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const nk=c+'|'+d;
 el.innerHTML=`<div class="dnav"><button class="ib" data-dd="-1" aria-label="Ngày trước">${I.left}</button><div class="d">${dayLabel(d)}<small>${done}/${list.length} việc xong</small></div><button class="ib" data-dd="1" aria-label="Ngày sau">${I.right}</button></div>
 <div class="card flat" style="margin-bottom:12px">${O.bar(done,list.length,'big')}<p class="small mut" style="margin-top:8px">${list.length&&done===list.length?'Con làm xong hết rồi, giỏi quá! 🎉':'Con tick vào ô vuông khi làm xong từng việc nhé.'}</p></div>
 <div class="kid">${Object.keys(by).length?Object.entries(by).map(([a,its])=>`<div class="grp"><span class="dot" style="background:${O.subjColor(a)}"></span> ${esc(a)}</div><div class="list">${its.map(it=>O.row(it,d,{noWho:true})).join('')}</div>`).join(''):`<div class="empty">Hôm nay chưa có việc nào. Bố mẹ bấm + để thêm nhé.</div>`}</div>
 ${miss.length?`<div class="grp">Việc hay bị bỏ sót (14 ngày qua)</div><div class="card flat small">${miss.map(([it,n])=>`<div class="row" style="margin:4px 0"><span class="dot" style="background:${O.subjColor(it.area)}"></span><span class="sp1">${esc(it.title)}</span><span class="badge a">bỏ ${n} lần</span></div>`).join('')}</div>`:''}
 <div class="grp">Ghi chú của bố mẹ</div><textarea id="pn" rows="3" placeholder="Hôm nay con thế nào? Có gì cần nhắc cô giáo?">${esc(S.notes[nk]||'')}</textarea>
 <div class="row" style="margin-top:12px"><button class="btn p" data-add>${I.plus} Thêm việc cho ${esc(kid.name)}</button><button class="btn" data-big>${S.settings.big?'Chữ vừa':'Chữ to hơn'}</button></div>`;
 $$('[data-dd]',el).forEach(b=>b.onclick=()=>O.go('kid','today',{c,d:addD(d,+b.dataset.dd)}));
 $('#pn',el).oninput=e=>{if(e.target.value.trim())S.notes[nk]=e.target.value;else delete S.notes[nk];O.save('notes')};
 $('[data-add]',el).onclick=()=>O.editItem(null,{who:c,date:d});
 $('[data-big]',el).onclick=()=>{S.settings.big=!S.settings.big;O.save('settings');O.applyTheme();O.rerender()};
 O.bindRows(el.closest('main'));
}

/* ---- 4 thói quen và chuỗi ngày ---- */
function vHabit(el,c){
 const S=O.S(),d=today();
 const hs=S.items.filter(it=>it.who===c&&it.kind==='habit');
 const last=[...Array(14)].map((_,i)=>addD(d,i-13));
 el.innerHTML=`<p class="small mut" style="margin-bottom:10px">Theo mình, con học được vì có thói quen chứ không phải vì có lịch. Mỗi ngày tick một chút, chuỗi ngày dài dần là con tự thấy vui.</p>
 <div class="kid list">${hs.map(it=>`${O.row(it,d,{noWho:true,noTime:true})}`).join('')}</div>
 <div class="grid" style="margin-top:14px">${hs.map(it=>{const s=O.streak(it);return `<div class="card flat"><div class="row"><b class="sp1">${esc(it.title)}</b><span class="badge ${s?'g':''}">🔥 ${s} ngày liên tục</span></div>
 <div class="row" style="gap:3px;margin-top:8px">${last.map(x=>`<span title="${fmt(x)}" style="width:18px;height:18px;border-radius:5px;background:${O.isDone(it,x)?O.subjColor(it.area):'var(--sf2)'};border:1px solid var(--line)"></span>`).join('')}</div><p class="tiny mut" style="margin-top:4px">14 ngày gần nhất</p></div>`}).join('')||'<div class="empty">Chưa có thói quen nào.</div>'}</div>
 <div class="row" style="margin-top:12px"><button class="btn" data-addh>${I.plus} Thêm thói quen</button>${hs.length?'':'<button class="btn p" data-def>Thêm 4 thói quen gợi ý</button>'}</div>`;
 const def=$('[data-def]',el);if(def)def.onclick=()=>{S.items.push(...O.habitItems(c));O.save('items');O.rerender()};
 $('[data-addh]',el).onclick=()=>O.editItem({who:c,kind:'habit',title:'',area:'Thói quen',dur:10,rep:{t:'daily'},date:today()});
 O.bindRows(el.closest('main'));
}

/* ---- Tiếng Anh theo kỹ năng ---- */
function vEn(el,c,r){
 const S=O.S(),kid=O.person(c),ws=r.q.w||weekStart(today()),we=addD(ws,6);
 const st=O.stats(ws,we,{who:c,area:'Tiếng Anh'}),g=goalsFor(c);
 const tot=sum(K.SKILLS,k=>st.bySub[k]),gt=sum(K.SKILLS,k=>g[k]);
 const logs=S.logs.filter(l=>l.who===c&&l.area==='Tiếng Anh'&&l.d>=ws&&l.d<=we).sort((a,b)=>a.d<b.d?1:-1);
 el.innerHTML=`<div class="dnav"><button class="ib" data-w="-7" aria-label="Tuần trước">${I.left}</button><div class="d">Tuần ${fmtS(ws)} đến ${fmtS(we)}<small>${hm(tot)} trên mục tiêu ${hm(gt)}</small></div><button class="ib" data-w="7" aria-label="Tuần sau">${I.right}</button></div>
 <div class="card flat" style="margin-bottom:12px">${O.bar(tot,gt,'big')}${tot<gt&&we>=today()?`<p class="small" style="margin-top:8px">Còn ${hm(gt-tot)} nữa là đạt mục tiêu tuần.</p>`:tot>=gt?'<p class="small" style="margin-top:8px">Đạt mục tiêu tuần rồi! 🎉</p>':''}</div>
 <div class="card">${K.SKILLS.map(k=>`<div class="hb"><span>${k}</span>${O.bar(st.bySub[k]||0,g[k]||0)}<span class="small mut">${st.bySub[k]||0}/${g[k]||0}′</span></div>`).join('')}</div>
 <h3 class="h2">Ghi nhanh số phút</h3>
 <div class="card flat"><div class="fg two"><label class="f"><span>Kỹ năng</span><select id="sk">${K.SKILLS.map(k=>`<option>${k}</option>`).join('')}</select></label><label class="f"><span>Số phút</span><input type="number" id="mn" min="0" step="1" inputmode="numeric" value="15"></label></div>
 <label class="f" style="margin-top:10px"><span>Con học gì (không bắt buộc)</span><input type="text" id="nt" placeholder="Ví dụ: podcast Brains On, tập 12"></label>
 <div class="chips" style="margin-top:10px">${[10,15,20,30,45].map(m=>`<button class="chip" data-m="${m}">${m} phút</button>`).join('')}</div>
 <button class="btn p" style="margin-top:10px" data-log>Lưu</button></div>
 <h3 class="h2">Mức đọc hiện tại</h3>
 <div class="card flat fg two"><label class="f"><span>Mức Raz-Kids con đang học (bố mẹ tự ghi)</span><input type="text" id="raz" value="${esc(kid.raz||'')}" placeholder="Ví dụ: Mức N"></label><label class="f"><span>Mức đọc trong Oxy Hub</span><select id="lv">${[1,2,3,4,5,6,7,8].map(n=>`<option value="${n}" ${+kid.level===n?'selected':''}>Mức ${n}</option>`).join('')}</select></label></div>
 ${logs.length?`<h3 class="h2">Đã ghi trong tuần</h3><div class="card flat"><table class="t"><tbody>${logs.map(l=>`<tr><td>${fmtS(l.d)}</td><td>${esc(l.sub)}</td><td>${l.min} phút</td><td class="small mut">${esc(l.note||'')}</td><td><button class="btn sm" data-dl="${l.id}" aria-label="Xóa">${I.x}</button></td></tr>`).join('')}</tbody></table></div>`:''}
 <details style="margin-top:14px"><summary class="small" style="cursor:pointer;font-weight:600">Đổi mục tiêu phút mỗi tuần</summary><div class="grid g3" style="margin-top:10px">${K.SKILLS.map(k=>`<label class="f"><span>${k}</span><input type="number" min="0" step="1" inputmode="numeric" data-g="${k}" value="${g[k]||0}"></label>`).join('')}</div></details>`;
 $$('[data-w]',el).forEach(b=>b.onclick=()=>O.go('kid','en',{c,w:addD(ws,+b.dataset.w)}));
 $$('[data-m]',el).forEach(b=>b.onclick=()=>$('#mn',el).value=b.dataset.m);
 $('[data-log]',el).onclick=()=>{const m=+$('#mn',el).value;if(!m){O.toast('Bạn ghi số phút nhé');return}const dd=we<today()?we:(ws>today()?ws:today());O.addLog({d:dd,who:c,area:'Tiếng Anh',sub:$('#sk',el).value,min:m,note:$('#nt',el).value.trim()});O.toast('Đã ghi '+m+' phút '+$('#sk',el).value);O.rerender()};
 $('#raz',el).onchange=e=>{kid.raz=e.target.value.trim();O.save('people')};
 $('#lv',el).onchange=e=>{kid.level=+e.target.value;O.save('people')};
 $$('[data-dl]',el).forEach(b=>b.onclick=()=>{S.logs=S.logs.filter(l=>l.id!==b.dataset.dl);O.save('logs');O.rerender()});
 $$('[data-g]',el).forEach(i=>i.onchange=()=>{g[i.dataset.g]=+i.value||0;O.save('goals');O.rerender()});
}

/* ---- Sổ từ vựng ---- */
function vVocab(el,c,r){
 const S=O.S(),mode=r.q.m||'list',hide=r.q.h==='1',qq=(r.q.s||'').toLowerCase();
 const mine=S.vocab.filter(v=>v.who===c);
 const due=mine.filter(v=>(v.next||'')<=today()),hard=mine.filter(v=>(v.miss||0)>=2);
 if(mode==='test')return vTest(el,c,r.q.f==='hard'?hard:due);
 const shown=mine.filter(v=>!qq||(v.w+' '+v.m).toLowerCase().includes(qq)).sort((a,b)=>(b.add||'')<(a.add||'')?-1:1);
 el.innerHTML=`<div class="grid g3" style="margin-bottom:12px"><div class="kpi"><b>${mine.length}</b><span>từ trong sổ</span></div><button class="kpi" data-test="due"><b>${due.length}</b><span>từ đến hạn ôn</span></button><button class="kpi" data-test="hard"><b>${hard.length}</b><span>từ hay quên</span></button></div>
 <div class="card flat"><form id="vf" class="fg"><div class="fg two"><label class="f"><span>Từ tiếng Anh</span><input type="text" name="w" required autocomplete="off" placeholder="triangle"></label><label class="f"><span>Nghĩa</span><input type="text" name="m" required autocomplete="off" placeholder="hình tam giác"></label></div>
 <label class="f"><span>Câu ví dụ (không bắt buộc)</span><input type="text" name="ex" autocomplete="off" placeholder="A triangle has three sides."></label><button class="btn p" type="submit">${I.plus} Thêm vào sổ</button></form></div>
 <div class="row" style="margin:14px 0 8px"><input type="search" id="vs" placeholder="Tìm từ" value="${esc(r.q.s||'')}" style="flex:1"><button class="btn" data-hide>${hide?'Hiện nghĩa':'Che nghĩa'}</button>${due.length?`<button class="btn p" data-test="due">Ôn ${due.length} từ</button>`:''}</div>
 ${shown.length?`<div class="list">${shown.map(v=>`<div class="it" style="--c:${(v.miss||0)>=2?'var(--amb)':'var(--blu)'}"><button class="ck" data-say="${esc(v.w)}" aria-label="Nghe từ ${esc(v.w)}" style="border-color:var(--blu)">${I.speak.replace('stroke="currentColor"','stroke="var(--blu)"')}</button><div class="bd" data-rev="${v.id}"><div class="ti" style="font-size:18px">${esc(v.w)}</div><div class="mt"><span ${hide?'style="filter:blur(6px)"':''}>${v.m?esc(v.m):'<i>chưa có nghĩa, chạm để ghi</i>'}</span>${v.ex?`<span>${esc(v.ex)}</span>`:''}</div></div><span class="badge">hộp ${v.box||1}</span><button class="btn sm" data-dv="${v.id}" aria-label="Xóa từ">${I.x}</button></div>`).join('')}</div>`:'<div class="empty">Sổ từ vựng còn trống. Mỗi ngày thêm 3 đến 5 từ con gặp trong bài đọc là đủ.</div>'}
 <p class="tiny mut" style="margin-top:10px">Cách ôn: nhớ thì từ lên hộp cao hơn và lâu ngày mới hỏi lại (1, 2, 4, 7, 15, 30 ngày); quên thì về hộp 1 và hỏi lại ngày mai.</p>`;
 $('#vf',el).onsubmit=e=>{e.preventDefault();const f=e.target;const w=f.w.value.trim(),m=f.m.value.trim();if(!w||!m)return;
  if(mine.some(v=>v.w.toLowerCase()===w.toLowerCase())){O.toast('Từ này có trong sổ rồi');return}
  S.vocab.push({id:uid(),who:c,w,m,ex:f.ex.value.trim(),box:1,next:today(),miss:0,add:today()});O.save('vocab');O.toast('Đã thêm "'+w+'"');O.rerender();setTimeout(()=>{const x=document.querySelector('#vf [name=w]');if(x)x.focus()},50)};
 let st;$('#vs',el).oninput=e=>{clearTimeout(st);st=setTimeout(()=>O.go('kid','vocab',{c,s:e.target.value,h:hide?'1':''}),350)};
 $('[data-hide]',el).onclick=()=>O.go('kid','vocab',{c,s:r.q.s||'',h:hide?'':'1'});
 $$('[data-test]',el).forEach(b=>b.onclick=()=>O.go('kid','vocab',{c,m:'test',f:b.dataset.test}));
 $$('[data-say]',el).forEach(b=>b.onclick=()=>say(b.dataset.say));
 $$('[data-rev]',el).forEach(b=>b.onclick=()=>{const v=S.vocab.find(x=>x.id===b.dataset.rev);if(!v)return;
  O.sheet('Sửa từ',`<form class="fg" id="ve"><label class="f"><span>Từ tiếng Anh</span><input type="text" name="w" value="${esc(v.w)}"></label><label class="f"><span>Nghĩa</span><input type="text" name="m" value="${esc(v.m)}" placeholder="Bố mẹ ghi nghĩa ở đây"></label><label class="f"><span>Câu ví dụ</span><input type="text" name="ex" value="${esc(v.ex||'')}"></label><div class="row"><button class="btn p" type="submit">Lưu</button><button class="btn" type="button" data-one>Ôn từ này</button></div></form>`,(bb,close)=>{
   const f=$('#ve',bb);f.onsubmit=e=>{e.preventDefault();v.w=f.w.value.trim()||v.w;v.m=f.m.value.trim();v.ex=f.ex.value.trim();O.save('vocab');close();O.rerender()};
   $('[data-one]',bb).onclick=()=>{close();O.go('kid','vocab',{c,m:'test',f:'one:'+v.id})}})});
 $$('[data-dv]',el).forEach(b=>b.onclick=()=>{if(!O.sure(b,'Xóa?'))return;S.vocab=S.vocab.filter(v=>v.id!==b.dataset.dv);O.save('vocab');O.rerender()});
}
function vTest(el,c,list){
 const S=O.S(),r=O.route();
 if((r.q.f||'').startsWith('one:'))list=S.vocab.filter(v=>v.id===r.q.f.slice(4));
 list=list.slice().sort(()=>Math.random()-.5);
 let i=0,ok=0,shown=false;const t0=Date.now();
 const draw=()=>{
  if(i>=list.length){const mins=Math.max(1,Math.round((Date.now()-t0)/60000));if(list.length)O.addLog({d:today(),who:c,area:'Tiếng Anh',sub:'Từ vựng',min:mins,note:'Ôn '+list.length+' từ'});
   el.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:48px">🌟</div><h3 style="font-size:22px">Con nhớ ${ok}/${list.length} từ</h3><p class="mut" style="margin-top:6px">Đã ghi ${mins} phút Từ vựng cho hôm nay.</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn p" data-back>Về sổ từ vựng</button></div></div>`;
   $('[data-back]',el).onclick=()=>O.go('kid','vocab',{c});return}
  const v=list[i];
  el.innerHTML=`<p class="small mut" style="margin-bottom:8px">Từ ${i+1}/${list.length}. Con đọc từ, tự nói nghĩa rồi chạm vào thẻ để xem.</p>
  <div class="flash" id="fc"><div><div class="w">${esc(v.w)}</div><div class="m" ${shown?'':'hidden'}>${esc(v.m)}${v.ex?`<div class="small" style="margin-top:8px">${esc(v.ex)}</div>`:''}</div>${shown?'':'<p class="small mut" style="margin-top:12px">Chạm để xem nghĩa</p>'}</div></div>
  <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-say>${I.speak} Nghe</button>${shown?'<button class="btn d" data-no>Con quên</button><button class="btn p" data-yes>Con nhớ</button>':''}<button class="btn" data-back>Thoát</button></div>`;
  $('#fc',el).onclick=()=>{shown=true;draw()};
  $('[data-say]',el).onclick=()=>say(v.w);
  $('[data-back]',el).onclick=()=>O.go('kid','vocab',{c});
  const y=$('[data-yes]',el),n=$('[data-no]',el);
  if(y)y.onclick=()=>{v.box=Math.min(6,(v.box||1)+1);v.next=addD(today(),BOX[v.box]);ok++;O.save('vocab');i++;shown=false;draw()};
  if(n)n.onclick=()=>{v.box=1;v.miss=(v.miss||0)+1;v.next=addD(today(),1);O.save('vocab');i++;shown=false;draw()};
 };
 if(!list.length){el.innerHTML='<div class="empty">Không có từ nào cần ôn lúc này. Con giỏi lắm!</div><div class="row" style="margin-top:10px"><button class="btn" data-back>Về sổ từ vựng</button></div>';$('[data-back]',el).onclick=()=>O.go('kid','vocab',{c});return}
 draw();
}

/* ---- Đọc truyện ---- */
function vRead(el,c,r){el.innerHTML='<p class="mut">Đang mở kệ truyện...</p>';O.load('read').then(m=>m.shelf(el,c,r)).catch(()=>{el.innerHTML='<div class="empty">Chưa mở được kệ truyện. Bạn tải lại trang nhé.</div>'})}

/* ---- Lịch học: lịch lặp lại, học thêm, năng khiếu ---- */
function vPlan(el,c){
 const S=O.S(),kid=O.person(c);
 const reps=S.items.filter(it=>it.who===c&&it.kind!=='habit'&&it.rep&&it.rep.t!=='none').sort((a,b)=>(a.time||'')<(b.time||'')?-1:1);
 const desc=it=>it.rep.t==='daily'?'Hằng ngày':it.rep.t==='monthly'?'Ngày '+(it.rep.md||'')+' hằng tháng':(it.rep.dw||[]).slice().sort((a,b)=>(a||7)-(b||7)).map(i=>WD[i]).join(', ');
 el.innerHTML=`<div class="row" style="margin-bottom:10px"><button class="btn p" data-plan>${I.plus} Đặt lịch học</button><a class="btn" href="#/cal?who=${c}&v=week">Xem lịch tuần</a><a class="btn" href="#/cal?who=${c}&v=month">Xem lịch tháng</a></div>
 ${reps.length?`<div class="list">${reps.map(it=>`<div class="it" style="--c:${O.subjColor(it.area)}"><span class="tm">${esc(it.time||'')}</span><div class="bd" data-ed="${it.id}"><div class="ti">${esc(it.title)}</div><div class="mt"><span>${esc(it.area)}</span><span>${desc(it)}</span>${it.dur?`<span>${it.dur} phút</span>`:''}${it.rep.until?`<span>đến ${fmt(it.rep.until)}</span>`:''}</div></div></div>`).join('')}</div>`:'<div class="empty">Chưa có lịch học lặp lại. Bấm Đặt lịch học để thêm lịch học thêm, lớp năng khiếu, thể thao.</div>'}
 <h3 class="h2">Năng khiếu và ghi chú của con</h3>
 <div class="card flat"><textarea id="tal" rows="3" placeholder="Ví dụ: thích Toán tiếng Anh, học vẽ thứ bảy">${esc(kid.talent||'')}</textarea><p class="tiny mut" style="margin-top:6px">Chỉ lưu trên máy này.</p></div>`;
 $('[data-plan]',el).onclick=()=>O.editItem({who:c,area:'Toán',title:'',time:'17:30',dur:60,rep:{t:'weekly',dw:[parse(today()).getDay()]},date:today()});
 $$('[data-ed]',el).forEach(b=>b.onclick=()=>O.editItem(O.item(b.dataset.ed)));
 $('#tal',el).oninput=e=>{kid.talent=e.target.value;O.save('people')};
}
})(window.OXY);
