/* Oxy Hub · Nhập file danh mục (xlsx) và dữ liệu app cũ · © 2026 OXY_YOUR BREATH
   Tự đọc file Excel ngay trên máy, không cần thư viện ngoài, không gửi file đi đâu. */
(function(O){
const {uid,today,pad}=O;
/* ---------- đọc .xlsx (zip) ---------- */
async function unzip(buf){
 const dv=new DataView(buf),u8=new Uint8Array(buf);let e=-1;
 for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-70000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw new Error('Không phải file Excel .xlsx');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};const td=new TextDecoder();
 for(let k=0;k<n;k++){
  const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),off=dv.getUint32(p+42,true);
  const name=td.decode(u8.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;
  files[name]={method,csize,off};
 }
 return async name=>{const f=files[name];if(!f)return null;const ln=dv.getUint16(f.off+26,true),lx=dv.getUint16(f.off+28,true);const data=u8.subarray(f.off+30+ln+lx,f.off+30+ln+lx+f.csize);
  if(f.method===0)return td.decode(data);
  if(typeof DecompressionStream==='undefined')throw new Error('Trình duyệt này quá cũ để đọc Excel. Bạn mở bằng Chrome, Edge hoặc Safari mới nhé.');
  const ds=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return await new Response(ds).text()};
}
const X=s=>new DOMParser().parseFromString(s,'application/xml');
const colN=ref=>{let n=0;for(const ch of ref.replace(/\d+/g,''))n=n*26+ch.charCodeAt(0)-64;return n-1};
async function readXlsx(file){
 const get=await unzip(await file.arrayBuffer());
 const wb=X(await get('xl/workbook.xml')),rels=X(await get('xl/_rels/workbook.xml.rels')||'<r/>');
 const relMap={};for(const r of rels.getElementsByTagName('Relationship'))relMap[r.getAttribute('Id')]=r.getAttribute('Target');
 const ssx=await get('xl/sharedStrings.xml');const ss=[];
 if(ssx){for(const si of X(ssx).getElementsByTagName('si')){let t='';for(const x of si.getElementsByTagName('t'))t+=x.textContent;ss.push(t)}}
 const out={};
 for(const sh of wb.getElementsByTagName('sheet')){
  const name=sh.getAttribute('name');const rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
  let tg=relMap[rid]||'';tg=tg.startsWith('/')?tg.slice(1):'xl/'+tg.replace(/^\.\//,'');
  const sx=await get(tg);if(!sx)continue;const rows=[];
  for(const row of X(sx).getElementsByTagName('row')){const r=[];for(const c of row.getElementsByTagName('c')){const t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];let val=null;
   if(t==='s')val=v?ss[+v.textContent]:null;else if(t==='inlineStr'){val='';for(const x of c.getElementsByTagName('t'))val+=x.textContent}else if(t==='str'||t==='e')val=v?v.textContent:null;else if(t==='b')val=v?v.textContent==='1':null;else val=v?+v.textContent:null;
   r[colN(c.getAttribute('r'))]=val}rows[+row.getAttribute('r')-1]=r}
  out[name]=rows;
 }
 return out;
}
const toDate=v=>{if(v==null||v==='')return '';if(typeof v==='number'&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
 const s=String(v).trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+'-'+m[2]+'-'+m[3];m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(m)return m[3]+'-'+pad(m[2])+'-'+pad(m[1]);return ''};
function table(rows,first){ // tìm dòng tiêu đề có ô đầu là `first`, trả về mảng object theo tên cột
 const h=rows.findIndex(r=>r&&String(r[0]||'').trim()===first);if(h<0)return[];
 const head=rows[h].map(x=>String(x||'').trim());const out=[];
 for(const r of rows.slice(h+1)){if(!r||r[0]==null||String(r[0]).trim()==='')continue;const o={};head.forEach((k,i)=>{if(k)o[k]=r[i]});out.push(o)}
 return out;
}
const sheetLike=(wb,key)=>{const k=Object.keys(wb).find(n=>n.toLowerCase().includes(key));return k?wb[k]:null};
const mapStatus=s=>{s=String(s||'').toLowerCase();if(s.startsWith('đã xong, chờ'))return 'wait';if(s.startsWith('đã xong'))return 'done';if(s.includes('gộp'))return 'merged';if(s.includes('tạm hoãn'))return 'hold';if(s.includes('đang'))return 'doing';return 'todo'};
const cleanArea=a=>String(a||'').replace(/^\s*\d+\.\s*/,'').trim()||'Khác';
O.importCatalog=async file=>{
 const S=O.S(),wb=await readXlsx(file),me=(O.me()||{}).id||'me';const res={tasks:0,newT:0,ideas:0,videos:0};
 const t2=sheetLike(wb,'việc theo lĩnh vực');
 if(t2)for(const r of table(t2,'Mã')){const code=String(r['Mã']).trim();if(!/^V-/i.test(code))continue;
  const area=cleanArea(r['Lĩnh vực']);if(!S.areas.includes(area))S.areas.push(area);
  let t=S.items.find(x=>x.code===code&&x.src==='catalog');const isNew=!t;
  if(!t){t={id:uid(),who:me,kind:'task',src:'catalog',code,status:mapStatus(r['Trạng thái']),note:''};S.items.push(t);res.newT++}
  else if(t.status!=='done')t.status=mapStatus(r['Trạng thái']);
  Object.assign(t,{title:String(r['Việc']||'').trim(),area,sub:String(r['Mảng']||'').trim(),out:String(r['Đầu ra']||'').trim(),ai:String(r['Ai làm']||'').trim(),pri:String(r['Ưu tiên']||'Thường').trim(),due:toDate(r['Hạn']),st0:String(r['Trạng thái']||'').trim(),pick:String(r['Chị chọn']||'').trim()});
  res.tasks++}
 const t3=sheetLike(wb,'idea');
 if(t3)for(const r of table(t3,'Mã')){const code=String(r['Mã']).trim();if(!/^I-/i.test(code))continue;let x=S.ideas.find(i=>i.code===code);if(!x){x={id:uid(),code};S.ideas.push(x)}
  Object.assign(x,{t:String(r['Idea (ý của chị)']||r['Idea']||'').trim(),grp:String(r['Nhóm']||'').trim(),ch:String(r['Dự án / kênh hợp nhất']||'').trim(),fmt:String(r['Định dạng đề xuất']||'').trim(),ready:String(r['Mức sẵn sàng']||'').trim(),note:String(r['Còn thiếu gì']||'').trim()});res.ideas++}
 const t4=sheetLike(wb,'chờ đăng');
 if(t4)for(const r of table(t4,'Mã')){const code=String(r['Mã']).trim();if(!/^B-/i.test(code))continue;let v=S.videos.find(i=>i.code===code);
  if(!v){v={id:uid(),code,voice:false,cap:false,post:'',plan:'',tt:false,fb:false,yt:false,v24:'',v7:'',v30:''};S.videos.push(v)}
  Object.assign(v,{ch:String(r['Dự án / nơi đăng']||'Oxy').trim(),title:code+' '+String(r['Nội dung']||'').trim(),idea:String(r['Gồm']||'').trim(),shoot:toDate(r['Ngày làm']),note:[r['Tình trạng'],r['Bước còn lại']].filter(Boolean).join('. ')});res.videos++}
 if(!res.tasks&&!res.ideas&&!res.videos)throw new Error('Không thấy trang việc, idea hay chờ đăng trong file này');
 S.settings.catalogAt=today();S.settings.catalogFile=file.name;
 O.save('items','ideas','videos','areas','settings');return res;
};
/* ---------- dữ liệu app ACCA, IELTS, SAP cũ ---------- */
const IELTSK={L:'Listening',S:'Speaking',P:'Pronunciation',R:'Reading',W:'Writing',V:'Vocabulary'};
const LBAND=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[6,3.5],[4,3]];
const RBAND=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[6,3.5],[4,3]];
const toBand=(v,tb)=>{v=+v;if(!(v>=0))return null;if(v<=9)return v;for(const[a,b]of tb)if(v>=a)return b;return 2.5};
O.importOld=obj=>{
 const S=O.S(),me=(O.me()||{}).id||'me';let n=0,m=0;let app='';
 const has=id=>S.logs.some(l=>l.id===id);
 const log=(id,d,course,sub,min,note)=>{if(!(+min>0)||has(id))return;S.logs.push({id,d,who:me,area:'Tự học',course,sub,min:+min,note:note||'',src:'old'});n++};
 const mk=(id,d,course,part,score,note)=>{if(score==null||S.mocks.some(x=>x.id===id))return;S.mocks.push({id,course,d,part,score:+score,note:note||''});m++};
 if(obj.app==='ielts70'){app='IELTS';
  for(const[d,v]of Object.entries(obj.days||{})){for(const[k,mn]of Object.entries(v.min||{}))log('imp:ielts:'+d+':'+k,d,'IELTS',IELTSK[k]||k,mn,v.note);}
  for(const[id,x]of Object.entries(obj.mocks||{})){const d=x.date||id.replace(/^w/,'');mk('imp:ielts:mk:'+d+':L',d,'IELTS','Listening',toBand(x.L,LBAND),x.src);mk('imp:ielts:mk:'+d+':R',d,'IELTS','Reading',toBand(x.R,RBAND),x.src);mk('imp:ielts:mk:'+d+':W',d,'IELTS','Writing',x.W!==''&&x.W!=null?+x.W:null,x.src);mk('imp:ielts:mk:'+d+':S',d,'IELTS','Speaking',x.S!==''&&x.S!=null?+x.S:null,x.src)}
  const c=(S.goals.courses||[]).find(x=>x.id==='IELTS');if(c&&obj.cfg){if(obj.cfg.testDate)c.exam=obj.cfg.testDate;if(obj.cfg.goal){const g=Object.values(obj.cfg.goal).map(Number);if(g.length===4){const v=g.reduce((a,b)=>a+b,0)/4;c.target=(Math.floor(v*2+.5)/2).toFixed(1)}}}
 }else if(obj.app==='acca2027'){app='ACCA';
  for(const[d,v]of Object.entries(obj.days||{}))for(const[k,mn]of Object.entries(v.min||{}))log('imp:acca:'+d+':'+k,d,'ACCA',k,mn,v.note);
  (obj.mocks||[]).forEach((x,i)=>mk('imp:acca:mk:'+i+':'+x.d,x.d,'ACCA',x.paper||x.code||'Mock',x.score,x.code));
  const c=(S.goals.courses||[]).find(x=>x.id==='ACCA');if(c&&obj.cfg){if(obj.cfg.pass)c.target=String(obj.cfg.pass);const codes=(obj.cfg.subj||[]).map(s=>s.code).filter(Boolean);if(codes.length)c.parts=[...new Set(codes.concat(c.parts))]}
 }else if(obj.cfg&&Array.isArray(obj.log)){app='SAP';
  obj.log.forEach((x,i)=>log('imp:sap:'+i+':'+x.d,x.d,'SAP',/^P/i.test(x.code||'')?'Power BI':'SAP FI (C_TS4FI)',x.min,[x.code,x.note].filter(Boolean).join(' ')));
  (obj.prac||[]).forEach((x,i)=>log('imp:sapp:'+i+':'+x.d,x.d,'SAP','SAP FI (C_TS4FI)',x.min,'Practice system '+(x.s||'')));
 }else throw new Error('Không nhận ra file. Bạn chọn file sao lưu .json xuất từ app ACCA, IELTS hoặc SAP cũ nhé.');
 S.legacy[app]={at:today(),data:obj};
 O.save('logs','mocks','goals','legacy');return {app,n,m};
};
O.readXlsx=readXlsx;
/* 1.3.1: đọc sheet Lịch học trong file lộ trình, lấy các buổi QuickBooks, Xero, portfolio gắn vào thẻ QuickBooks và Xero */
O.importStudyPlan=async file=>{
 const wb=await readXlsx(file);const rows=sheetLike(wb,'lịch học')||sheetLike(wb,'lich hoc');
 if(!rows)throw new Error('File không có sheet Lịch học');
 const hi=rows.findIndex(r=>r&&r.some(x=>/^stt$/i.test(String(x==null?'':x).trim())));if(hi<0)throw new Error('Không thấy dòng tiêu đề có cột STT trong sheet Lịch học');
 const H=rows[hi].map(x=>String(x==null?'':x).trim().toLowerCase());
 const col=re=>H.findIndex(h=>re.test(h));
 const cN=col(/^stt$/),cD=col(/ngày|date/),cT=col(/nội dung|chủ đề|bài học|buổi học|topic|việc|task|module|học gì/),cP=col(/phần|môn|nhóm|giai đoạn|chứng chỉ|section|course/),cM=col(/phút|thời lượng|thời gian|duration|giờ học|số giờ/),cTi=col(/^giờ$|giờ bắt đầu|^time$|bắt đầu/);
 const plan=[];
 for(const r of rows.slice(hi+1)){if(!r)continue;const n=+r[cN];if(!n)continue;const txt=r.filter(x=>x!=null).join(' ');if(!/quickbooks|qbo|xero|portfolio/i.test(txt))continue;
  const t=String((cT>=0?r[cT]:null)||txt).trim();const part=/xero/i.test(txt)?'Xero':/portfolio/i.test(txt)&&!/quickbooks|qbo/i.test(t)?'Portfolio':/quickbooks|qbo/i.test(txt)?'QuickBooks Online':'Portfolio';
  let dur=cM>=0?+r[cM]||0:0;if(cM>=0&&/giờ/.test(H[cM])&&dur&&dur<10)dur=Math.round(dur*60);
  let time='';if(cTi>=0&&r[cTi]!=null){const v=r[cTi];if(typeof v==='number'&&v<1){const m=Math.round(v*1440);time=pad(Math.floor(m/60))+':'+pad(m%60)}else{const m=String(v).match(/(\d{1,2})[:h](\d{2})?/);if(m)time=pad(m[1])+':'+(m[2]||'00')}}
  plan.push({n,part,t,d:cD>=0?toDate(r[cD]):'',time,dur:dur||60,done:''})}
 if(!plan.length)throw new Error('Sheet Lịch học không có buổi nào ghi QuickBooks, Xero hay portfolio');
 const S=O.S(),c=O.courses().find(x=>x.id==='QBX');if(!c)throw new Error('Không thấy thẻ QuickBooks và Xero');
 const old={};for(const p of c.plan||[])old[p.n]=p.done;for(const p of plan)p.done=old[p.n]||'';
 c.plan=plan;c.planSrc=(file.name||'file lộ trình')+', sheet Lịch học';
 const me=(O.me()||{}).id;let cal=0;
 for(const p of plan){if(!p.d)continue;const id='qbx-lh-'+p.n;const it={id,who:me,kind:'task',title:p.t,area:'Tự học',course:'QBX',sub:p.part,date:p.d,time:p.time||'',dur:p.dur,rep:{t:'none'},note:'Lịch học STT '+p.n};
  const i=S.items.findIndex(x=>x.id===id);if(i<0)S.items.push(it);else S.items[i]=Object.assign(S.items[i],it);cal++}
 O.save('goals','items');return{n:plan.length,cal,first:plan[0].n,last:plan[plan.length-1].n};
};
O.M.imp={};
})(window.OXY);
