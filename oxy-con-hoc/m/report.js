/* Oxy Hub · Tổng kết tuần, tháng, năm · © 2026 OXY_YOUR BREATH */
(function(O){
const {$,$$,esc,addD,today,parse,iso,fmt,fmtS,weekStart,I,sum,hm,pad}=O;
function range(t,d){
 if(t==='week'){const a=weekStart(d);return[a,addD(a,6),'Tuần '+fmtS(a)+' đến '+fmtS(addD(a,6))]}
 const x=parse(d);
 if(t==='month'){const a=iso(new Date(x.getFullYear(),x.getMonth(),1)),b=iso(new Date(x.getFullYear(),x.getMonth()+1,0));return[a,b,'Tháng '+(x.getMonth()+1)+'/'+x.getFullYear()]}
 return[x.getFullYear()+'-01-01',x.getFullYear()+'-12-31','Năm '+x.getFullYear()];
}
function step(t,d,k){const x=parse(d);if(t==='week')return addD(d,7*k);if(t==='month')return iso(new Date(x.getFullYear(),x.getMonth()+k,1));return iso(new Date(x.getFullYear()+k,0,1))}
function series(t,a,b,byDay){
 if(t==='year'){return[...Array(12)].map((_,m)=>{const pre=a.slice(0,4)+'-'+pad(m+1);return[String(m+1),sum(Object.entries(byDay).filter(([d])=>d.startsWith(pre)),x=>x[1])]})}
 const out=[];for(let d=a;d<=b;d=addD(d,1))out.push([t==='week'?O.WD[parse(d).getDay()]:String(parse(d).getDate()),byDay[d]||0]);return out;
}
function personBlock(p,t,a,b){
 const S=O.S(),y=a.slice(0,4),ar=S.arch[y]&&S.arch[y].people&&S.arch[y].people[p.id];
 let st=O.stats(a,b,{who:p.id});
 if(ar&&t==='year'){st={planned:ar.planned,done:ar.done,min:ar.min,byArea:ar.byArea||{},bySub:ar.bySub||{},byDay:{},missed:{}};for(const[m,v]of Object.entries(ar.months||{}))st.byDay[y+'-'+m+'-01']=v.min}
 const pc=O.pct(st.done,st.planned);
 const ser=series(t,a,b,st.byDay),mx=Math.max(1,...ser.map(x=>x[1]));
 const areas=Object.entries(st.byArea).sort((x,y)=>y[1]-x[1]);
 let extra='';
 if(p.role==='child'){
  const en=O.stats(a,b,{who:p.id,area:'Tiếng Anh'});
  const rd=S.reads[p.id]||{};const readN=Object.values(rd).filter(x=>x.last&&x.last>=a&&x.last<=b).length;
  const hs=S.items.filter(it=>it.who===p.id&&it.kind==='habit');
  extra=`<h4 class="small" style="margin:12px 0 6px">Tiếng Anh theo kỹ năng: ${hm(en.min)}</h4>${O.K.SKILLS.filter(k=>en.bySub[k]).map(k=>`<div class="hb"><span>${k}</span>${O.bar(en.bySub[k],en.min)}<span class="small">${en.bySub[k]}′</span></div>`).join('')||'<p class="small mut">Chưa ghi phút tiếng Anh.</p>'}
  <div class="row small" style="margin-top:8px"><span class="badge b">📖 ${readN} truyện đã đọc</span><span class="badge">🔤 ${S.vocab.filter(v=>v.who===p.id&&v.add>=a&&v.add<=b).length} từ mới</span>${hs.map(h=>`<span class="badge g">${esc(h.title.split(' ').slice(0,3).join(' '))}: 🔥${O.streak(h,b<today()?b:today())}</span>`).join('')}</div>`;
 }else{
  const cs=(O.courses?O.courses():(S.goals.courses||[]));
  const parts=cs.map(c=>[c.id,O.stats(a,b,{who:p.id,area:'Tự học',course:c.id}).min]).filter(x=>x[1]);
  if(parts.length)extra=`<h4 class="small" style="margin:12px 0 6px">Tự học</h4>${parts.map(([k,m])=>`<div class="hb"><span>${esc(k)}</span>${O.bar(m,Math.max(...parts.map(x=>x[1])))}<span class="small">${hm(m)}</span></div>`).join('')}`;
 }
 return {st,pc,html:`<div class="card" data-person="${p.id}"><div class="row"><span class="dot" style="background:${p.color};width:14px;height:14px"></span><h3 style="margin:0">${esc(p.name)}</h3><span class="sp1"></span><span class="badge ${pc>=80?'g':pc>=50?'b':'a'}">${pc}% việc xong</span></div>
 <div class="grid g3" style="margin:12px 0"><div class="kpi"><b>${st.done}/${st.planned}</b><span>việc đã xong</span></div><div class="kpi"><b>${hm(st.min)}</b><span>tổng thời gian</span></div><div class="kpi"><b>${areas[0]?esc(areas[0][0]):'·'}</b><span>làm nhiều nhất</span></div></div>
 <div class="vb" aria-label="Biểu đồ số phút">${ser.map(([l,v])=>`<div title="${l}: ${v} phút"><i style="height:${Math.round(v/mx*100)}%;background:${p.color}"></i></div>`).join('')}</div><div class="vbl">${ser.map(([l])=>`<span>${t==='month'&&+l%5&&+l!==1?'':l}</span>`).join('')}</div>
 <h4 class="small" style="margin:12px 0 6px">Phút theo ${p.role==='child'?'môn':'lĩnh vực'}</h4>${areas.map(([k,m])=>`<div class="hb"><span>${esc(k)}</span>${O.bar(m,areas[0][1])}<span class="small">${hm(m)}</span></div>`).join('')||'<p class="small mut">Chưa có số phút nào.</p>'}${extra}</div>`};
}
O.M.report={render(main,r){
 const S=O.S(),t=r.q.t||'week',d=r.q.d||today(),who=r.q.who||'all';
 const[a,b,label]=range(t,d);
 const ppl=S.people.filter(p=>who==='all'||p.id===who);
 const blocks=ppl.map(p=>({p,...personBlock(p,t,a,b)}));
 const qs=x=>Object.assign({t,d,who},x);
 main.innerHTML=`<div class="tabs noprint">${[['week','Tuần'],['month','Tháng'],['year','Năm']].map(([k,l])=>`<button class="${t===k?'on':''}" data-t="${k}">${l}</button>`).join('')}</div>
 <div class="dnav noprint"><button class="ib" data-s="-1" aria-label="Trước">${I.left}</button><div class="d">${label}</div><button class="ib" data-s="1" aria-label="Sau">${I.right}</button></div>
 <div class="chips noprint" style="margin-bottom:10px">${O.personChips(who)}</div>
 <h1 class="h1">Tổng kết ${label.toLowerCase()}</h1>
 <div class="grid">${blocks.map(x=>x.html).join('')}</div>
 <div class="plogo"><span>© 2026 OXY_YOUR BREATH · @oxy_yourbreath · tạo bằng Oxy Hub</span><img src="img/logo.png" alt=""></div>
 <div class="row noprint" style="margin-top:14px"><button class="btn p" data-png>Tạo ảnh báo cáo</button><button class="btn" data-pdf>In hoặc lưu PDF</button></div>
 <p class="tiny mut noprint" style="margin-top:8px">Ảnh và PDF lưu về máy bạn. Bạn tự gửi cho cô giáo hay người thân, app không gửi đi đâu.</p>`;
 $$('[data-t]',main).forEach(x=>x.onclick=()=>O.go('report','',qs({t:x.dataset.t})));
 $$('[data-s]',main).forEach(x=>x.onclick=()=>O.go('report','',qs({d:step(t,d,+x.dataset.s)})));
 $$('[data-who]',main).forEach(x=>x.onclick=()=>O.go('report','',qs({who:x.dataset.who})));
 $('[data-pdf]',main).onclick=()=>window.print();
 $('[data-png]',main).onclick=()=>png(label,blocks,t,a,b);
}};
function png(label,blocks,t,a,b){
 const W=1080,rowH=330,H=220+blocks.length*rowH+90;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const F='"Be Vietnam Pro",system-ui,sans-serif';
 g.fillStyle='#F6F8F6';g.fillRect(0,0,W,H);g.fillStyle='#3DAA35';g.fillRect(0,0,W,12);
 g.fillStyle='#142014';g.font='700 46px '+F;g.fillText('Tổng kết '+label.toLowerCase(),60,96);
 g.fillStyle='#5B6B5B';g.font='400 26px '+F;g.fillText('Từ '+fmt(a)+' đến '+fmt(b),60,140);
 let y=190;
 for(const x of blocks){const{p,st,pc}=x;
  g.fillStyle='#FFFFFF';rr(g,40,y,W-80,rowH-30,24);g.fill();g.strokeStyle='#E1E7E1';g.lineWidth=2;g.stroke();
  g.fillStyle=p.color;g.beginPath();g.arc(84,y+50,14,0,7);g.fill();
  g.fillStyle='#142014';g.font='700 34px '+F;g.fillText(p.name,110,y+62);
  g.font='700 54px '+F;g.fillStyle='#2B8526';g.fillText(pc+'%',70,y+140);
  g.font='400 24px '+F;g.fillStyle='#5B6B5B';g.fillText('việc xong ('+st.done+'/'+st.planned+')',70,y+176);
  g.font='700 40px '+F;g.fillStyle='#142014';g.fillText(hm(st.min),70,y+240);g.font='400 24px '+F;g.fillStyle='#5B6B5B';g.fillText('tổng thời gian',70,y+272);
  const ar=Object.entries(st.byArea).sort((m,n)=>n[1]-m[1]).slice(0,5),mx=ar[0]?ar[0][1]:1;
  ar.forEach(([k,m],i)=>{const yy=y+70+i*44;g.fillStyle='#142014';g.font='600 22px '+F;g.fillText(k.slice(0,18),420,yy+18);g.fillStyle='#F1F4F1';rr(g,640,yy,260,20,10);g.fill();g.fillStyle=p.role==='child'?O.subjColor(k):p.color;rr(g,640,yy,Math.max(10,260*m/mx),20,10);g.fill();g.fillStyle='#5B6B5B';g.font='400 20px '+F;g.fillText(m+'′',912,yy+17)});
  y+=rowH}
 g.fillStyle='#5B6B5B';g.font='600 22px '+F;g.fillText('© 2026 OXY_YOUR BREATH · @oxy_yourbreath',60,H-40);
 const im=new Image();im.onload=()=>{const h=70,w=im.width*h/im.height;g.drawImage(im,W-w-40,H-h-20,w,h);done()};im.onerror=done;im.src='img/logo.png';
 function done(){cv.toBlob(bl=>{O.dlBlob('Oxy-Hub-tong-ket-'+a+'.png',bl);O.toast('Đã tạo ảnh, xem trong thư mục Tải xuống')},'image/png')}
}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
})(window.OXY);
