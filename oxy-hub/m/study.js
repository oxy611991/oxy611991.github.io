/* Oxy Hub · Tôi học: IELTS, ACCA, SAP, QuickBooks và Xero · © 2026 OXY_YOUR BREATH
   Study content is written in English, keeping the official exam terms. */
(function(O){
const {$,$$,esc,addD,today,parse,fmt,fmtS,diffD,weekStart,I,uid,sum,hm}=O;
const DEFC=O.DEFC,courses=O.courses;
const band=a=>{const v=sum(a)/a.length;return Math.floor(v*2+0.5)/2}; // IELTS rounding: .25 up to .5, .75 up to next whole band
const FOCUS={IELTS:['Speaking: record a Part 2 long turn (2 minutes), then check fluency and coherence against the public band descriptors.','Listening: one Section 3 or 4 recording, then shadow 5 sentences from the transcript.','Reading: one Academic passage in 20 minutes; log every wrong answer type (True/False/Not Given, matching headings...).','Writing: Task 1 report in 20 minutes; check task achievement and coherence and cohesion.','Writing: Task 2 essay plan plus one full body paragraph; check lexical resource and grammatical range and accuracy.','Mock: full Listening and Reading test under exam timing, then error analysis.','Review: vocabulary notebook, 20 collocations, and one pronunciation drill.'],
 ACCA:['Read one syllabus area and summarise it on one page.','Practice 10 objective test questions, then review every explanation.','Work one constructed response question under timed conditions.','Review your error log and rewrite two answers.','Technical article from the ACCA website on the current syllabus.','Mock exam section under exam timing.','Light day: flashcards for key standards and formulas.'],
 QBX:['QuickBooks Online: complete one ProAdvisor Level 1 training module and its quiz.','QuickBooks Online: set up a sample company, chart of accounts and bank feed in the test drive.','QuickBooks Online: practice bank reconciliation and month-end close in the sample company.','Xero: complete one Xero Advisor certification module.','Xero: practice invoicing, bills and bank reconciliation in the Xero demo company.','Xero: run the Profit and Loss and Balance Sheet reports and compare them with your QuickBooks results.','Portfolio: write one case study of a close you completed in QuickBooks or Xero.'],
 SAP:['SAP FI: one configuration topic in the sandbox (for example, company code or chart of accounts).','Power BI: build one visual from a practice dataset and write the DAX measure.','SAP FI: practice questions for one C_TS4FI topic area.','Power BI: Power Query cleaning step on a new dataset.','Excel: one lookup or pivot exercise for financial reporting.','SQL: three queries with GROUP BY and JOIN.','Review your notes and update the portfolio project.']};
const RES2=[['QBO/XERO','QuickBooks ProAdvisor free training and certification','https://quickbooks.intuit.com/accountants/training-certification/'],['QBO/XERO','Xero certification (free, formerly Xero Advisor)','https://www.xero.com/us/certifications']];
const RES=[['IELTS','IELTS scoring in detail (official criteria)','https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail'],['IELTS','British Council free practice tests','https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-practice-tests'],['IELTS','CNN 10 transcripts','https://transcripts.cnn.com/'],['IELTS','BBC 6 Minute English','https://podcasts.apple.com/podcast/id262026947'],['IELTS','IELTS Liz free videos','https://ieltsliz.com/ielts-liz-youtube-channel-free-videos/'],['ACCA','ACCA student resources','https://www.accaglobal.com/'],['SAP','SAP Learning (free learning journeys)','https://learning.sap.com/'],['SAP','Microsoft Learn: Power BI','https://learn.microsoft.com/training/powerplatform/power-bi']];
O.M.study={render(main,r){
 const S=O.S(),cs=courses(),cid=r.sub||'all';
 main.innerHTML=`<div class="tabs"><button class="${cid==='all'?'on':''}" data-c="all">Tổng quan</button>${cs.map(c=>`<button class="${cid===c.id?'on':''}" data-c="${c.id}">${esc(c.tab||c.id)}</button>`).join('')}<button data-c="add">+ Môn khác</button></div><div id="sb"></div>`;
 $$('[data-c]',main).forEach(b=>b.onclick=()=>{if(b.dataset.c==='add')return addCourse();O.go('study',b.dataset.c==='all'?'':b.dataset.c)});
 const el=$('#sb',main);
 if(cid==='all')return vAll(el);
 const c=cs.find(x=>x.id===cid);if(!c){el.innerHTML='<div class="empty">Không thấy môn này.</div>';return}
 vCourse(el,c,r);
}};
function addCourse(){O.sheet('Thêm môn tự học',`<form class="fg" id="ac"><label class="f"><span>Mã ngắn (ví dụ CPA, Excel)</span><input type="text" name="id" required maxlength="12"></label><label class="f"><span>Tên đầy đủ</span><input type="text" name="name"></label><label class="f"><span>Các phần, cách nhau bằng dấu phẩy</span><input type="text" name="parts" placeholder="Part 1, Part 2"></label><label class="f"><span>Mục tiêu phút mỗi tuần</span><input type="number" name="wk" value="300" min="0" step="1" inputmode="numeric"></label><button class="btn p">Thêm</button></form>`,(b,close)=>{const f=$('#ac',b);f.onsubmit=e=>{e.preventDefault();const id=f.id.value.trim().replace(/[^\w.-]/g,'');if(!id)return;const cs=courses();if(cs.some(c=>c.id===id)){O.toast('Mã này có rồi');return}cs.push({id,name:f.name.value.trim()||id,parts:f.parts.value.split(',').map(x=>x.trim()).filter(Boolean),exam:'',target:'',wk:+f.wk.value||0,mock:'pct'});O.save('goals');close();O.go('study',id)}})}
function weekMin(c,ws){const we=addD(ws,6);return O.stats(ws,we,{who:(O.me()||{}).id,area:'Tự học',course:c.id})}
function vAll(el){
 const cs=courses(),ws=weekStart(today());
 el.innerHTML=`<p class="small mut" style="margin-bottom:10px">Tuần này, từ ${fmtS(ws)} đến ${fmtS(addD(ws,6))}.</p><div class="grid ${cs.length%4===0?'g4':cs.length%3===0?'g3':'g2'}">${cs.map(c=>{const st=courseWeek(c,ws);const left=c.exam?diffD(today(),c.exam):null;
  return `<a class="kpi" href="#/study/${c.id}"><b style="font-size:17px">${esc(c.name)}</b><span>${hm(st)} trên mục tiêu ${hm(c.wk)}</span>${O.bar(st,c.wk)}${left!=null?`<i>${left>=0?'Còn '+left+' ngày đến ngày thi '+fmt(c.exam):'Ngày thi '+fmt(c.exam)+' đã qua'}</i>`:''}</a>`}).join('')}</div>
 <h3 class="h2">Gợi ý hôm nay</h3><div class="card flat stack small">${cs.filter(c=>FOCUS[c.id]).map(c=>`<p><b>${esc(c.tab||c.id)}:</b> ${esc(FOCUS[c.id][parse(today()).getDay()])}</p>`).join('')}</div>
 ${cvHtml(cs)}<h3 class="h2">Tài liệu miễn phí</h3><div class="card flat small stack">${RES.concat(RES2).map(([k,t,u])=>`<p><span class="badge">${k}</span> <a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></p>`).join('')}</div>
 <p class="tiny mut" style="margin-top:10px">App ACCA, IELTS, SAP cũ trên máy vẫn giữ nguyên. Muốn đưa dữ liệu cũ sang đây, mở Cài đặt, mục Nhập dữ liệu.</p>`;
}
function courseWeek(c,ws){return weekMin(c,ws).min}
function vCourse(el,c,r){
 const S=O.S(),me=(O.me()||{}).id,ws=r.q.w||weekStart(today()),we=addD(ws,6);
 const st=weekMin(c,ws);
 const logs=S.logs.filter(l=>l.area==='Tự học'&&l.course===c.id).sort((a,b)=>a.d<b.d?1:-1);
 const mocks=S.mocks.filter(m=>m.course===c.id).sort((a,b)=>a.d<b.d?1:-1);
 const left=c.exam?diffD(today(),c.exam):null;
 const per=c.wk/(c.parts.length||1);
 let mockHtml='';
 if(c.mock==='band'){
  const last={};for(const m of mocks.slice().reverse())last[m.part]=m.score;
  const four=['Listening','Reading','Writing','Speaking'].map(k=>last[k]);
  mockHtml=`<div class="grid g4" style="margin-bottom:10px">${['Listening','Reading','Writing','Speaking'].map((k,i)=>`<div class="kpi"><b>${four[i]!=null?(+four[i]).toFixed(1):'·'}</b><span>${k}</span></div>`).join('')}</div>${four.every(x=>x!=null)?`<p><b>Overall band (estimated): ${band(four.map(Number)).toFixed(1)}</b> <span class="small mut">Target ${esc(c.target||'7.0')}</span></p>`:'<p class="small mut">Log one mock score for each of the four skills to see your estimated overall band.</p>'}`;
 }
 el.innerHTML=`<div class="row" style="margin-bottom:10px"><h2 class="h1" style="margin:0">${esc(c.name)}</h2><span class="sp1"></span>${left!=null?`<span class="badge ${left<=30&&left>=0?'a':''}">${left>=0?'Còn '+left+' ngày thi':'Đã thi '+fmt(c.exam)}</span>`:''}<button class="btn sm" data-cfg>Cài đặt môn</button></div>
 ${FOCUS[c.id]?`<div class="banner g">Today's focus: ${esc(FOCUS[c.id][parse(today()).getDay()])}</div>`:''}
 <div class="dnav"><button class="ib" data-w="-7" aria-label="Tuần trước">${I.left}</button><div class="d">Tuần ${fmtS(ws)} đến ${fmtS(we)}<small>${hm(st.min)} trên mục tiêu ${hm(c.wk)}</small></div><button class="ib" data-w="7" aria-label="Tuần sau">${I.right}</button></div>
 <div class="card flat" style="margin-bottom:12px">${O.bar(st.min,c.wk,'big')}<div style="margin-top:10px">${c.parts.map(p=>`<div class="hb"><span>${esc(p)}</span>${O.bar(st.bySub[p]||0,per)}<span class="small mut">${st.bySub[p]||0}′</span></div>`).join('')}</div></div>
${planHtml(c)}
 <h3 class="h2">Ghi giờ học</h3>
 <div class="card flat"><form id="lf" class="fg"><div class="fg two"><label class="f"><span>Phần</span><select name="p">${c.parts.map(p=>`<option>${esc(p)}</option>`).join('')}</select></label><label class="f"><span>Số phút</span><input type="number" name="m" min="0" step="1" inputmode="numeric" value="45"></label></div>
 <div class="fg two"><label class="f"><span>Ngày</span><input type="date" name="d" value="${today()}"></label><label class="f"><span>Học gì (study log)</span><input type="text" name="n" placeholder="Cambridge 18 Test 2, Listening Section 3"></label></div>
 <button class="btn p" type="submit">Lưu</button></form></div>
 <h3 class="h2">${c.mock==='band'?'Mock tests (band scores)':'Mock tests (%)'}</h3>
 <div class="card flat">${mockHtml}<form id="mk" class="row"><input type="date" name="d" value="${today()}" style="width:auto"><select name="p" style="width:auto">${(c.mock==='band'?['Listening','Reading','Writing','Speaking']:c.parts).map(p=>`<option>${esc(p)}</option>`).join('')}</select><input type="number" name="s" step="${c.mock==='band'?'0.5':'1'}" min="0" max="${c.mock==='band'?9:100}" placeholder="${c.mock==='band'?'Band':'%'}" style="width:110px" required><input type="text" name="n" placeholder="Source" style="flex:1;min-width:120px"><button class="btn">Add</button></form>
 ${mocks.length?`<table class="t" style="margin-top:8px"><tbody>${mocks.slice(0,20).map(m=>`<tr><td>${fmtS(m.d)}</td><td>${esc(m.part)}</td><td><b>${c.mock==='band'?(+m.score).toFixed(1):m.score+'%'}</b>${c.mock!=='band'&&c.target?(+m.score>=+c.target?' <span class="badge g">pass</span>':' <span class="badge a">below pass mark</span>'):''}</td><td class="small mut">${esc(m.note||'')}</td><td><button class="btn sm" data-dm="${m.id}" aria-label="Xóa">${I.x}</button></td></tr>`).join('')}</tbody></table>`:''}</div>
 <h3 class="h2">Nhật ký học</h3>
 ${logs.length?`<div class="card flat" style="padding:0"><table class="t"><tbody>${logs.slice(0,40).map(l=>`<tr><td>${fmtS(l.d)}</td><td>${esc(l.sub)}</td><td>${l.min}′</td><td class="small">${esc(l.note||'')}</td><td><button class="btn sm" data-dl="${l.id}" aria-label="Xóa">${I.x}</button></td></tr>`).join('')}</tbody></table></div>${logs.length>40?`<p class="tiny mut">Hiện 40 dòng gần nhất trên ${logs.length}.</p>`:''}`:'<div class="empty">Chưa có buổi học nào được ghi.</div>'}`;
 $$('[data-w]',el).forEach(b=>b.onclick=()=>O.go('study',c.id,{w:addD(ws,+b.dataset.w)}));
 bindPlan(el,c);
 $('#lf',el).onsubmit=e=>{e.preventDefault();const f=e.target;const m=+f.m.value;if(!m)return;O.addLog({d:f.d.value||today(),who:me,area:'Tự học',course:c.id,sub:f.p.value,min:m,note:f.n.value.trim()});O.toast('Đã ghi '+m+' phút');O.rerender()};
 $('#mk',el).onsubmit=e=>{e.preventDefault();const f=e.target;S.mocks.push({id:uid(),course:c.id,d:f.d.value||today(),part:f.p.value,score:+f.s.value,note:f.n.value.trim()});O.save('mocks');O.rerender()};
 $$('[data-dm]',el).forEach(b=>b.onclick=()=>{S.mocks=S.mocks.filter(m=>m.id!==b.dataset.dm);O.save('mocks');O.rerender()});
 $$('[data-dl]',el).forEach(b=>b.onclick=()=>{if(!O.sure(b,'Xóa?'))return;S.logs=S.logs.filter(l=>l.id!==b.dataset.dl);O.save('logs');O.rerender()});
 $('[data-cfg]',el).onclick=()=>O.sheet('Cài đặt '+c.name,`<form class="fg" id="cf"><label class="f"><span>Tên</span><input type="text" name="name" value="${esc(c.name)}"></label><div class="fg two"><label class="f"><span>Ngày thi</span><input type="date" name="exam" value="${esc(c.exam||'')}"></label><label class="f"><span>${c.mock==='band'?'Band mục tiêu':'Điểm đạt (%)'}</span><input type="text" name="target" value="${esc(c.target||'')}"></label></div><label class="f"><span>Mục tiêu phút mỗi tuần</span><input type="number" name="wk" min="0" step="1" inputmode="numeric" value="${c.wk}"></label><label class="f"><span>Các phần, cách nhau bằng dấu phẩy</span><input type="text" name="parts" value="${esc(c.parts.join(', '))}"></label><div class="row"><button class="btn p">Lưu</button>${DEFC.some(x=>x.id===c.id)?'':'<button class="btn d" type="button" data-del>Xóa môn</button>'}</div></form>`,(b,close)=>{const f=$('#cf',b);f.onsubmit=e=>{e.preventDefault();c.name=f.name.value.trim()||c.id;c.exam=f.exam.value;c.target=f.target.value.trim();c.wk=+f.wk.value||0;c.parts=f.parts.value.split(',').map(x=>x.trim()).filter(Boolean);O.save('goals');close();O.rerender()};const d=$('[data-del]',b);if(d)d.onclick=()=>{if(!O.sure(d))return;S.goals.courses=courses().filter(x=>x.id!==c.id);O.save('goals');close();O.go('study')}});
}
/* 1.3.1: chứng chỉ (chỉ hiện ở phần dùng cho CV khi đã bấm Đã có chứng chỉ) và lịch học theo buổi */
function cvHtml(cs){const got=[];for(const c of cs)for(const x of (c.certs||[]))if(x.at)got.push([x,c]);
 if(!cs.some(c=>c.certs&&c.certs.length))return '';
 return `<h3 class="h2">Dùng cho CV</h3><div class="card flat small stack">${got.length?got.map(([x])=>`<p><b>${esc(x.name)}</b>, ${fmt(x.at)}</p>`).join('')+`<p class="tiny mut">Chỉ những chứng chỉ đã bấm Đã có chứng chỉ mới hiện ở đây.</p>`:`<p class="mut">Chưa có chứng chỉ nào. Khi thi đạt, mở thẻ môn và bấm Đã có chứng chỉ, chứng chỉ sẽ hiện ở đây để chép vào CV.</p>`}</div>`}
function planHtml(c){let h='';
 if(c.certs&&c.certs.length)h+=`<h3 class="h2">Chứng chỉ</h3><div class="list">${c.certs.map(x=>`<div class="it" style="--c:${x.at?'var(--pri)':'var(--line)'}"><div class="bd"><div class="ti">${esc(x.name)}</div><div class="mt">${x.at?`<span class="badge g">Đã có từ ${fmt(x.at)}</span><span>Đang hiện ở Dùng cho CV</span>`:'<span>Chưa có, chưa hiện ở phần dùng cho CV</span>'}</div></div><button class="btn sm ${x.at?'':'p'}" data-cert="${esc(x.id)}">${x.at?'Bỏ đánh dấu':'Đã có chứng chỉ'}</button></div>`).join('')}</div>`;
 if(c.plan&&c.plan.length){const dn=c.plan.filter(p=>p.done).length;
  h+=`<h3 class="h2">Lịch học (STT ${c.plan[0].n} đến ${c.plan[c.plan.length-1].n}) · ${dn}/${c.plan.length} buổi xong</h3><div class="card flat" style="padding:0"><div class="scroll"><table class="t"><tbody>${c.plan.map((p,i)=>`<tr><td>${p.n}</td><td>${esc(p.t)}<div class="tiny mut">${esc(p.part)}${p.d?' · '+fmt(p.d):''}${p.dur?' · '+p.dur+' phút':''}</div></td><td><button class="btn sm ${p.done?'':'p'}" data-pl="${i}">${p.done?'Đã xong '+fmtS(p.done):'Xong buổi này'}</button></td></tr>`).join('')}</tbody></table></div></div>
  <p class="tiny mut" style="margin-top:6px">${c.planSrc?'Lịch lấy từ '+esc(c.planSrc)+'.':'Nội dung buổi theo khung 5 buổi QuickBooks Online ProAdvisor Level 1, 4 buổi Xero Advisor, 1 buổi portfolio. Nhập file lộ trình ở Cài đặt, Nhập dữ liệu để lấy đúng ngày và nội dung trong sheet Lịch học.'}</p>`}
 return h}
function bindPlan(el,c){
 $$('[data-cert]',el).forEach(b=>b.onclick=()=>{const x=c.certs.find(y=>y.id===b.dataset.cert);x.at=x.at?'':today();O.save('goals');O.toast(x.at?'Đã thêm vào phần dùng cho CV':'Đã bỏ khỏi phần dùng cho CV');O.rerender()});
 $$('[data-pl]',el).forEach(b=>b.onclick=()=>{const p=c.plan[+b.dataset.pl];p.done=p.done?'':today();O.save('goals');O.rerender()});
}
})(window.OXY);
