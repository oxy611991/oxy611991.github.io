/* Oxy Hub · Đọc tiếng Anh theo cấp độ · © 2026 OXY_YOUR BREATH
   Truyện do Oxy tự soạn, không dùng truyện hay hình của Raz-Kids. */
(function(O){
const {$,$$,esc,today,I}=O;
let ST=null;
const getStories=()=>ST?Promise.resolve(ST):O.loadScript('stories/stories.js').then(()=>ST=window.OXY_STORIES);
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const LVL={1:'Câu 3 đến 5 từ',2:'Câu ngắn, từ quen',3:'Câu đơn dài hơn',4:'Hai câu mỗi trang',5:'Thì quá khứ, đoạn ngắn',6:'Đoạn văn, hội thoại',7:'Kiến thức và bài toán có lời',8:'Đoạn dài, gần lớp 3 bản ngữ'};
function voice(){const vs=speechSynthesis.getVoices();return vs.find(v=>/^en(-|_)US/i.test(v.lang)&&/female|samantha|aria|jenny|zira/i.test(v.name))||vs.find(v=>/^en(-|_)US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))}
function speak(text,rate,onWord,onEnd){
 if(!('speechSynthesis' in window)){O.toast('Trình duyệt này chưa đọc to được');onEnd&&onEnd();return}
 const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate;const v=voice();if(v)u.voice=v;
 u.onboundary=e=>{if(e.name==='word'||e.charIndex!=null)onWord&&onWord(e.charIndex)};u.onend=()=>onEnd&&onEnd();u.onerror=()=>onEnd&&onEnd();
 speechSynthesis.cancel();speechSynthesis.speak(u);
}
O.M.read={
 shelf(el,c,r){
  getStories().then(list=>{
   const S=O.S(),kid=O.person(c),rd=S.reads[c]||{};
   if(r.q.s){const s=list.find(x=>x.id===r.q.s);if(s)return reader(el,c,s);}
   const lv=+(r.q.lv||kid.level||1);
   const books=list.filter(s=>s.lv===lv);
   const doneLv=books.every(s=>(rd[s.id]||{}).stars>=2);
   const totStars=Object.values(rd).reduce((a,x)=>a+(x.stars||0),0);
   el.innerHTML=`<div class="row" style="margin-bottom:8px"><span class="badge g">⭐ ${totStars} sao</span><span class="badge">Mức của con: ${kid.level||1}</span><span class="sp1"></span></div>
   <div class="chips" style="margin-bottom:6px">${[1,2,3,4,5,6,7,8].map(n=>`<button class="chip ${n===lv?'on':''}" data-lv="${n}">Mức ${n}</button>`).join('')}</div>
   <p class="small mut" style="margin-bottom:12px">Mức ${lv}: ${LVL[lv]}. Mức trong Oxy Hub chỉ để ước lượng, không phải mức chính thức của Raz-Kids.</p>
   ${doneLv&&lv===(kid.level||1)&&lv<8?`<div class="banner g">Con đã đọc tốt cả mức ${lv}! <button class="btn sm p" data-up>Lên mức ${lv+1}</button></div>`:''}
   <div class="shelf">${books.map(s=>{const x=rd[s.id]||{};return `<button class="book" data-s="${s.id}"><span class="cv">${s.e}</span><b>${esc(s.t)}</b><span class="small mut">${esc(s.tp)} · ${s.p.length} trang</span><span class="stars">${stars(x.stars||0)}</span>${x.n?`<span class="tiny mut">Đã đọc ${x.n} lần</span>`:''}</button>`}).join('')}</div>
   <h3 class="h2">Đọc thêm từ nguồn miễn phí</h3>
   <div class="card flat small stack"><p><a href="https://storyweaver.org.in/" target="_blank" rel="noopener">StoryWeaver</a>: hàng nghìn truyện tranh thiếu nhi miễn phí, chọn theo cấp độ 1 đến 4, có tiếng Anh. Nguồn: Pratham Books.</p><p><a href="https://librivox.org/" target="_blank" rel="noopener">LibriVox</a>: sách nói miễn phí đọc từ sách đã hết bản quyền, hợp để con nghe trước khi ngủ.</p><p class="tiny mut">Oxy Hub không lưu sách hay âm thanh trong app, nên app luôn nhẹ. Đọc xong ở nguồn ngoài, bố mẹ ghi phút ở thẻ Tiếng Anh.</p></div>`;
   $$('[data-lv]',el).forEach(b=>b.onclick=()=>O.go('kid','read',{c,lv:b.dataset.lv}));
   $$('[data-s]',el).forEach(b=>b.onclick=()=>O.go('kid','read',{c,s:b.dataset.s}));
   const up=$('[data-up]',el);if(up)up.onclick=()=>{kid.level=lv+1;O.save('people');O.toast('Chúc mừng con lên mức '+(lv+1)+'! 🎉');O.go('kid','read',{c,lv:lv+1})};
  });
 }
};
function reader(el,c,s){
 const S=O.S();let pg=0,rate=.8;const t0=Date.now();
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 const draw=()=>{
  const[art,txt]=s.p[pg];const words=txt.split(/\s+/);
  el.innerHTML=`<div class="row" style="margin-bottom:10px"><button class="btn sm" data-back>${I.left} Kệ truyện</button><span class="sp1"></span><span class="small mut">Trang ${pg+1}/${s.p.length}</span></div>
  <div class="reader"><div class="art" aria-hidden="true">${art}</div><div class="tx" id="tx">${words.map((w,i)=>`<span data-w="${i}">${esc(w)}</span>`).join(' ')}</div></div>
  <div class="row" style="justify-content:center;margin-top:12px"><button class="btn p" data-play>${I.speak} Nghe cả trang</button><button class="btn" data-slow>${rate<.7?'Tốc độ thường':'Đọc chậm'}</button>${SR?'<button class="btn" data-mic>🎤 Con đọc to</button>':''}</div>
  <p class="small mut" style="text-align:center;margin-top:6px" id="hint">Chạm vào một từ để nghe riêng từ đó.</p>
  <div class="row" style="justify-content:space-between;margin-top:12px"><button class="btn" data-prev ${pg?'':'disabled'}>${I.left} Trang trước</button><button class="btn p" data-next>${pg<s.p.length-1?'Trang sau':'Làm câu hỏi'} ${I.right}</button></div>`;
  const spans=$$('#tx span',el);const starts=[];let acc=0;words.forEach((w,i)=>{starts.push(acc);acc+=w.length+1});
  const hl=ci=>{let k=0;for(let i=0;i<starts.length;i++)if(starts[i]<=ci)k=i;spans.forEach((x,i)=>x.classList.toggle('hl',i===k))};
  $('[data-play]',el).onclick=()=>speak(txt,rate,hl,()=>spans.forEach(x=>x.classList.remove('hl')));
  $('[data-slow]',el).onclick=()=>{rate=rate<.7?.8:.55;draw()};
  spans.forEach(sp=>sp.onclick=()=>{spans.forEach(x=>x.classList.remove('hl'));sp.classList.add('hl');speak(sp.textContent.replace(/[^\w'’-]/g,''),.7,null,()=>sp.classList.remove('hl'))});
  $('[data-prev]',el).onclick=()=>{if(pg){pg--;speechSynthesis.cancel();draw()}};
  $('[data-next]',el).onclick=()=>{speechSynthesis.cancel();if(pg<s.p.length-1){pg++;draw()}else quiz(el,c,s,t0)};
  $('[data-back]',el).onclick=()=>{speechSynthesis.cancel();O.go('kid','read',{c,lv:s.lv})};
  const mic=$('[data-mic]',el);
  if(mic)mic.onclick=()=>{
   const rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.maxAlternatives=1;
   $('#hint',el).textContent='Máy đang nghe, con đọc to cả trang nhé...';mic.disabled=true;
   rec.onresult=e=>{const said=(e.results[0][0].transcript||'').toLowerCase().split(/\s+/);const norm=w=>w.toLowerCase().replace(/[^a-z0-9']/g,'');
    let ok=0;words.forEach((w,i)=>{const n=norm(w);if(n&&said.some(x=>norm(x)===n)){ok++;spans[i].classList.add('ok')}});
    const p=Math.round(ok/words.length*100);$('#hint',el).textContent=p>=80?`Tuyệt vời! Máy nghe rõ ${p}% số từ. 🌟`:`Máy nghe rõ ${p}% số từ. Con nghe mẫu rồi đọc lại nhé.`};
   rec.onerror=()=>{$('#hint',el).textContent='Máy chưa nghe được. Phần này cần mạng và cho phép dùng micro.'};
   rec.onend=()=>{mic.disabled=false};
   try{rec.start()}catch(e){mic.disabled=false}
  };
 };
 draw();
}
function quiz(el,c,s,t0){
 const S=O.S();let i=0,score=0;
 const q1=()=>{
  if(i>=s.q.length)return finish();
  const[qq,opts,ans]=s.q[i];
  el.innerHTML=`<div class="card qz"><p class="small mut">Câu ${i+1}/${s.q.length}</p><h3 style="font-size:20px;margin:6px 0 10px">${esc(qq)} <button class="ib" data-sq aria-label="Nghe câu hỏi" style="vertical-align:middle">${I.speak}</button></h3>${opts.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
  $('[data-sq]',el).onclick=()=>speak(qq,.8);
  $$('[data-k]',el).forEach(b=>b.onclick=()=>{const k=+b.dataset.k;$$('[data-k]',el).forEach(x=>x.disabled=true);
   if(k===ans){b.classList.add('ok');score++}else{b.classList.add('no');$(`[data-k="${ans}"]`,el).classList.add('ok')}
   setTimeout(()=>{i++;q1()},k===ans?700:1500)});
 };
 const finish=()=>{
  const p=score/s.q.length,st=p===1?3:p>=.6?2:1;
  const rd=S.reads[c]=S.reads[c]||{};const x=rd[s.id]=rd[s.id]||{n:0,stars:0,best:0};
  x.n++;x.last=today();x.best=Math.max(x.best,score);x.stars=Math.max(x.stars,st);O.save('reads');
  const mins=Math.min(30,Math.max(1,Math.round((Date.now()-t0)/60000)));
  O.addLog({d:today(),who:c,area:'Tiếng Anh',sub:'Đọc truyện',min:mins,note:s.t});
  el.innerHTML=`<div class="card" style="text-align:center"><div class="stars" style="font-size:44px">${stars(st)}</div><h3 style="font-size:22px;margin-top:8px">Con trả lời đúng ${score}/${s.q.length} câu</h3>
  <p class="mut" style="margin-top:6px">${st===3?'Giỏi quá, đọc hiểu hết luôn!':st===2?'Tốt lắm! Đọc lại một lần nữa là được 3 sao.':'Không sao, mình đọc lại chậm hơn một chút nhé.'} Đã ghi ${mins} phút Đọc truyện.</p>
  <div class="card flat" style="text-align:left;margin-top:12px"><b class="small">Từ mới trong truyện</b><div class="row" style="margin-top:8px">${s.w.map(w=>`<button class="chip" data-w="${esc(w)}">${I.speak.replace('<svg','<svg width="16" height="16"')} ${esc(w)}</button>`).join('')}</div><button class="btn sm" style="margin-top:10px" data-addv>Thêm các từ này vào sổ từ vựng</button></div>
  <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-again>Đọc lại</button><button class="btn p" data-shelf>Về kệ truyện</button></div></div>`;
  $$('[data-w]',el).forEach(b=>b.onclick=()=>speak(b.dataset.w,.7));
  $('[data-again]',el).onclick=()=>reader(el,c,s);
  $('[data-shelf]',el).onclick=()=>O.go('kid','read',{c,lv:s.lv});
  $('[data-addv]',el).onclick=e=>{let n=0;for(const w of s.w){if(!S.vocab.some(v=>v.who===c&&v.w.toLowerCase()===w.toLowerCase())){S.vocab.push({id:O.uid(),who:c,w,m:'',ex:'Từ truyện '+s.t,box:1,next:today(),miss:0,add:today()});n++}}O.save('vocab');e.target.disabled=true;O.toast(n?`Đã thêm ${n} từ. Bố mẹ ghi nghĩa trong Sổ từ vựng nhé.`:'Các từ này có trong sổ rồi')};
 };
 q1();
}
})(window.OXY);
