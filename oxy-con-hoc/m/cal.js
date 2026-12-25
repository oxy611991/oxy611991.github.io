/* Oxy Hub · Lịch chung · © 2026 OXY_YOUR BREATH */
(function(O){
const {$,$$,esc,addD,today,parse,iso,WD,fmtS,fmt,weekStart,I,pad}=O;
const SS=[['Cả ngày',-1,0,''],['Sáng',0,12,'08:00'],['Chiều',12,18,'14:00'],['Tối',18,24,'19:30']];
function colorOf(it){const p=O.person(it.who);return p.role==='child'?O.subjColor(it.area):p.color}
function ev(it,d){const dn=O.isDone(it,d);return `<button class="ev ${dn?'dn':''}" style="--c:${colorOf(it)}" data-ev="${it.id}" data-d="${d}"><b>${esc(it.time||'')} ${esc(it.title)}</b>${esc(O.person(it.who).name)}${it.area?' · '+esc(it.area):''}</button>`}
O.M.cal={render(main,r){
 const S=O.S();
 const wide=matchMedia('(min-width:900px)').matches;
 const v=r.q.v||(wide?'week':'list'),d=r.q.d||today(),who=r.q.who||'all';
 const q=x=>Object.assign({v,d,who},x);
 const filt=it=>who==='all'||it.who===who;
 let body='',title='';
 if(v==='month'){
  const f=parse(d);const first=new Date(f.getFullYear(),f.getMonth(),1);const start=weekStart(iso(first));
  title='Tháng '+(f.getMonth()+1)+'/'+f.getFullYear();
  let cells='';for(let i=0;i<42;i++){const x=addD(start,i);const its=O.on(x).filter(filt);const ot=parse(x).getMonth()!==f.getMonth();
   if(i===35&&ot)break;
   cells+=`<div class="dc ${ot?'ot':''} ${x===today()?'td':''}" data-day="${x}"><span class="n">${parse(x).getDate()}</span>${its.slice(0,3).map(it=>`<span class="ln" style="--c:${colorOf(it)}">${esc(it.time||'')} ${esc(it.title)}</span>`).join('')}<span class="dots">${its.slice(0,8).map(it=>`<span class="dot" style="background:${colorOf(it)};width:7px;height:7px;${O.isDone(it,x)?'opacity:.35':''}"></span>`).join('')}</span>${its.length>3?`<span class="tiny mut">+${its.length-3}</span>`:''}</div>`}
  body=`<div class="mo">${[1,2,3,4,5,6,0].map(i=>`<div class="wd">${WD[i]}</div>`).join('')}${cells}</div>`;
 }else{
  const ws=weekStart(d),days=[...Array(7)].map((_,i)=>addD(ws,i));
  title='Tuần '+fmtS(days[0])+' đến '+fmtS(days[6]);
  if(v==='week'){
   let g='<div></div>'+days.map(x=>`<div class="hd ${x===today()?'td':''}" data-day="${x}">${WD[parse(x).getDay()]}<br>${fmtS(x)}</div>`).join('');
   for(const[nm,a,b,t0]of SS){g+=`<div class="ss">${nm}</div>`;for(const x of days){const its=O.on(x).filter(filt).filter(it=>{const h=it.time?+it.time.slice(0,2):-1;return h>=a&&h<b});g+=`<div class="cell" data-cell="${x}" data-t="${t0}">${its.map(it=>ev(it,x)).join('')}</div>`}}
   body=`<div class="scroll"><div class="wk">${g}</div></div><p class="tiny mut" style="margin-top:6px">Bấm vào ô trống để thêm việc vào buổi đó.</p>`;
  }else{
   body=`<div class="dayl">${days.map(x=>{const its=O.on(x).filter(filt);return `<div class="card flat"><div class="row" style="margin-bottom:8px"><b>${O.WDL[parse(x).getDay()]} ${fmtS(x)}</b>${x===today()?'<span class="badge g">Hôm nay</span>':''}<span class="sp1"></span><button class="btn sm" data-addd="${x}">${I.plus} Thêm</button></div>${its.length?`<div class="list">${its.map(it=>O.row(it,x)).join('')}</div>`:'<p class="small mut">Trống</p>'}</div>`}).join('')}</div>`;
  }
 }
 const step=v==='month'?(()=>{const f=parse(d);return k=>iso(new Date(f.getFullYear(),f.getMonth()+k,1))})():k=>addD(d,7*k);
 main.innerHTML=`<div class="row" style="margin-bottom:10px"><div class="tabs" style="margin:0;border:0">${[['list','Tuần dạng danh sách'],['week','Tuần'],['month','Tháng']].map(([k,t])=>`<button class="${v===k?'on':''}" data-v="${k}">${t}</button>`).join('')}</div></div>
 <div class="dnav"><button class="ib" data-st="-1" aria-label="Trước">${I.left}</button><div class="d">${title}</div><button class="ib" data-st="1" aria-label="Sau">${I.right}</button></div>
 <div class="row" style="margin-bottom:10px"><button class="btn sm" data-tod>Về hôm nay</button><button class="btn sm p" data-plan>${I.plus} Đặt lịch học</button><button class="btn sm" data-new>${I.plus} Thêm việc</button></div>
 <div class="chips" style="margin-bottom:10px">${O.personChips(who)}</div>${body}
 <p class="tiny mut" style="margin-top:10px">Mỗi người một màu. Việc của con tô theo màu môn học. Sửa ở đây thì Hôm nay, Con học và Tổng kết đổi theo.</p>`;
 $$('[data-v]',main).forEach(b=>b.onclick=()=>O.go('cal','',q({v:b.dataset.v})));
 $$('[data-st]',main).forEach(b=>b.onclick=()=>O.go('cal','',q({d:step(+b.dataset.st)})));
 $('[data-tod]',main).onclick=()=>O.go('cal','',q({d:today()}));
 $$('[data-who]',main).forEach(b=>b.onclick=()=>O.go('cal','',q({who:b.dataset.who})));
 $('[data-new]',main).onclick=()=>O.editItem(null,{date:d,who:who!=='all'?who:undefined});
 $('[data-plan]',main).onclick=()=>{const k=who!=='all'&&O.person(who).role==='child'?who:(O.kids()[0]||O.me()||{}).id;O.editItem({who:k,area:'Tiếng Anh',title:'',time:'17:30',dur:60,rep:{t:'weekly',dw:[parse(d).getDay()]},date:d})};
 $$('[data-day]',main).forEach(b=>b.onclick=()=>v==='month'?O.go('cal','',q({v:'list',d:b.dataset.day})):O.go('today','',{d:b.dataset.day}));
 $$('[data-addd]',main).forEach(b=>b.onclick=()=>O.editItem(null,{date:b.dataset.addd,who:who!=='all'?who:undefined}));
 $$('[data-cell]',main).forEach(c=>c.onclick=e=>{if(e.target.closest('[data-ev]'))return;O.editItem(null,{date:c.dataset.cell,time:c.dataset.t,who:who!=='all'?who:undefined})});
 $$('[data-ev]',main).forEach(b=>b.onclick=e=>{e.stopPropagation();const it=O.item(b.dataset.ev);if(it)O.occSheet(it,b.dataset.d)});
 O.bindRows(main);
}};
})(window.OXY);
