/* Oxy Hub · Thư viện đọc tiếng Anh theo cấp độ · © 2026 OXY_YOUR BREATH (@oxy_yourbreath)
   Truyện, nhân vật, hình và giao diện do Oxy tự làm. Vui lòng không sao chép. */
(function(O){
const {$,$$,esc,today,addD,fmt,fmtS,I}=O;
let ST=null;
const getStories=()=>ST?Promise.resolve(ST):O.loadScript('stories/stories.js').then(()=>ST=window.OXY_STORIES);
const MAXLV=10;
const LV={1:['Hạt mầm','🌱','Câu 3 đến 6 từ, lặp mẫu câu'],2:['Chồi non','🌿','Câu ngắn, từ quen'],3:['Lá xanh','🍃','Một, hai câu đơn mỗi trang'],4:['Nụ hoa','🌷','Hai câu mỗi trang, có lời thoại'],5:['Bông hoa','🌸','Thì quá khứ, đoạn ngắn'],
 6:['Cây nhỏ','🌳','Đoạn văn có hội thoại'],7:['Cây lớn','🌲','Kiến thức và bài toán có lời'],8:['Rừng xanh','🏞️','Đoạn dài, có manh mối'],9:['Núi cao','⛰️','Nhiều đoạn, từ khó hơn'],10:['Bầu trời','🌤️','Gần lớp 3, lớp 4 bản ngữ']};
const TP={Math:'Toán',Science:'Khoa học',Life:'Cuộc sống',Story:'Truyện kể',Social:'Văn hóa'};
const SK={d:'Chi tiết',m:'Ý chính',s:'Trình tự',i:'Suy luận',v:'Từ vựng'};
const BK=['#E3F4DF','#E2ECFA','#FFF0CC','#FCE3E3','#EEE3F8','#DDF2EE','#FFE6D6','#E9EFD3'];
const NEED=4; // số truyện hoàn thành để lên mức
const hue=id=>{let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;return BK[h%BK.length]};
const starsTxt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const graphemes=s=>{try{return [...new Intl.Segmenter().segment(s)].map(x=>x.segment).filter(x=>x.trim())}catch(e){return Array.from(s).filter(x=>x.trim())}};
const tokenize=t=>t.split(/\s+/).filter(Boolean);
const wc=s=>s.p.reduce((a,p)=>a+tokenize(p[1]).length,0);

/* ---------- dữ liệu ---------- */
const RD=c=>{const S=O.S();return S.reads[c]=S.reads[c]||{}};
const BKD=(c,id)=>{const r=RD(c);return r[id]=r[id]||{n:0,stars:0,best:0}};
const isDone=x=>!!x&&(x.lis>0)&&(x.rec>0)&&(x.stars||0)>=2;
const W=c=>{const S=O.S();S.reward=S.reward||{};const w=S.reward[c]=S.reward[c]||{};
 for(const[k,v]of Object.entries({earned:0,spent:0,own:[],placed:[],badges:[],days:[],log:[],sk:{},bg:'la'}))if(w[k]==null)w[k]=Array.isArray(v)?[]:typeof v==='object'?{}:v;return w};
const bal=c=>{const w=W(c);return w.earned-w.spent};
const kidCfg=kid=>{kid.rd=Object.assign({open:false,auto:true},kid.rd||{});kid.level=Math.min(MAXLV,Math.max(1,+kid.level||1));return kid.rd};
let pending=[]; // sao vừa nhận, hiện ở màn kết thúc
function earn(c,n,why){if(!n)return;const w=W(c);w.earned+=n;w.log.unshift({d:today(),n,why});w.log=w.log.slice(0,80);pending.push([n,why]);O.save('reward')}
function dayBonus(c){const w=W(c),t=today();if(w.days.includes(t))return;w.days.push(t);w.days=w.days.slice(-400);earn(c,1,'Đọc sách hôm nay')}
function streak(c){const w=W(c),set=new Set(w.days);let d=today(),n=0;if(!set.has(d))d=addD(d,-1);while(set.has(d)){n++;d=addD(d,-1)}return n}
function logMin(c,s,t0,what){const m=Math.min(30,Math.max(1,Math.round((Date.now()-t0)/60000)));O.addLog({d:today(),who:c,area:'Tiếng Anh',sub:'Đọc truyện',min:m,note:s.t+' · '+what});return m}
const BADGES=[
 ['first','🌟','Cuốn đầu tiên','Hoàn thành 1 truyện (nghe, đọc to, câu hỏi)',a=>a.done>=1],
 ['done5','📗','Mọt sách nhỏ','Hoàn thành 5 truyện',a=>a.done>=5],
 ['done15','📚','Kệ sách đầy','Hoàn thành 15 truyện',a=>a.done>=15],
 ['done30','🏛️','Thư viện của con','Hoàn thành 30 truyện',a=>a.done>=30],
 ['done60','👑','Đọc hết thư viện','Hoàn thành cả 60 truyện',a=>a.done>=60],
 ['rec5','🎤','Giọng đọc tự tin','Ghi âm 5 truyện',a=>a.rec>=5],
 ['rec20','🎙️','Người dẫn chuyện','Ghi âm 20 truyện',a=>a.rec>=20],
 ['perf5','🎯','Trả lời chuẩn','Đúng hết câu hỏi 5 lần',a=>a.perf>=5],
 ['math5','🔢','Bạn của Toán','Hoàn thành 5 truyện Toán',a=>a.math>=5],
 ['sci3','🔬','Nhà khoa học nhí','Hoàn thành 3 truyện Khoa học',a=>a.sci>=3],
 ['st3','🔥','Ba ngày liền','Đọc sách 3 ngày liên tiếp',a=>a.st>=3],
 ['st7','🌈','Một tuần chăm','Đọc sách 7 ngày liên tiếp',a=>a.st>=7],
 ['st30','🏆','Một tháng bền bỉ','Đọc sách 30 ngày liên tiếp',a=>a.st>=30],
 ['lv3','🍃','Lên mức Lá xanh','Đạt mức 3',a=>a.lv>=3],
 ['lv6','🌳','Lên mức Cây nhỏ','Đạt mức 6',a=>a.lv>=6],
 ['lv10','🌤️','Chạm bầu trời','Đạt mức 10',a=>a.lv>=10]];
function agg(c,list){const r=RD(c),kid=O.person(c);const a={done:0,rec:0,perf:0,math:0,sci:0,st:streak(c),lv:kid.level||1};
 for(const s of list){const x=r[s.id];if(!x)continue;if(x.rec)a.rec++;a.perf+=(x.perf||0);if(isDone(x)){a.done++;if(s.tp==='Math')a.math++;if(s.tp==='Science')a.sci++}}return a}
function checkBadges(c,list){const w=W(c),a=agg(c,list),got=[];for(const b of BADGES)if(!w.badges.includes(b[0])&&b[4](a)){w.badges.push(b[0]);got.push(b);earn(c,3,'Huy hiệu '+b[2])}if(got.length)O.save('reward');return got}
function levelInfo(c,list,lv){const r=RD(c),books=list.filter(s=>s.lv===lv);return{books,done:books.filter(s=>isDone(r[s.id])).length}}
function maybeLevelUp(c,list){const kid=O.person(c),cfg=kidCfg(kid),lv=kid.level;const li=levelInfo(c,list,lv);
 if(lv<MAXLV&&li.done>=NEED){if(cfg.auto){kid.level=lv+1;O.save('people');earn(c,10,'Lên mức '+(lv+1));return lv+1}return -1}return 0}

/* ---------- giọng đọc ---------- */
let voiceP=null,noVoiceSaid=false;
function getVoice(){
 if(!('speechSynthesis' in window))return Promise.resolve(null);
 if(!voiceP)voiceP=new Promise(res=>{let fin=false;const pick=()=>{if(fin)return;const vs=speechSynthesis.getVoices();if(!vs.length)return;fin=true;
  const en=vs.filter(v=>/^en([-_]|$)/i.test(v.lang));const us=en.filter(v=>/US/i.test(v.lang));
  const nice=v=>/samantha|aria|jenny|zira|ava|allison|google us english|natural/i.test(v.name);
  res(us.find(v=>nice(v)&&v.localService)||us.find(nice)||us.find(v=>v.localService)||us[0]||en[0]||null)};
  pick();if(speechSynthesis.addEventListener)speechSynthesis.addEventListener('voiceschanged',pick);
  setTimeout(()=>{if(!fin){fin=true;const vs=speechSynthesis.getVoices();res(vs.find(v=>/^en/i.test(v.lang))||null)}},1500)});
 return voiceP;
}
/* đọc một đoạn, tô từng từ. Máy không báo vị trí từ thì app tự ước lượng theo tốc độ đọc. */
function say(text,rate,onWord,onEnd){
 const toks=tokenize(text),starts=[];{let pos=0;for(const t of toks){const i=text.indexOf(t,pos);starts.push(i);pos=i+t.length}}
 const idxAt=ci=>{let k=0;for(let i=0;i<starts.length;i++)if(starts[i]<=ci)k=i;return k};
 const est=t=>(260+62*t.replace(/[^\w]/g,'').length)/rate;
 let stopped=false,timers=[];const clear=()=>{timers.forEach(clearTimeout);timers=[]};
 const finish=()=>{if(stopped)return;stopped=true;clear();onWord&&onWord(-1);onEnd&&onEnd()};
 const ctl={stop(){if(stopped)return;stopped=true;clear();try{speechSynthesis.cancel()}catch(e){}onWord&&onWord(-1)}};
 const simulate=(from,to,then)=>{let t=0;for(let i=from;i<to;i++){const k=i;timers.push(setTimeout(()=>{if(!stopped)onWord&&onWord(k)},t));t+=est(toks[i])}timers.push(setTimeout(()=>{if(!stopped)then()},t+120))};
 getVoice().then(v=>{
  if(stopped)return;
  if(!v){if(!noVoiceSaid){noVoiceSaid=true;O.toast('Máy này chưa có giọng đọc tiếng Anh nên app chỉ tô chữ. Bố mẹ thêm giọng English trong Cài đặt của máy nhé.',6000)}simulate(0,toks.length,finish);return}
  // tách câu cho máy đọc ổn định, không bị ngắt giữa chừng
  const sents=[];const re=/[^.!?]+[.!?]+["”’']*\s*|[^.!?]+$/g;let m;while((m=re.exec(text))){if(m[0].trim())sents.push([m.index,m[0]])}
  if(!sents.length)sents.push([0,text]);
  let si=0;
  const next=()=>{
   if(stopped)return;if(si>=sents.length)return finish();
   const[off,str]=sents[si++];const u=new SpeechSynthesisUtterance(str);u.lang=v.lang||'en-US';u.voice=v;u.rate=rate;
   const w0=idxAt(off),w1=Math.min(toks.length,idxAt(off+str.trimEnd().length-1)+1);
   let gotB=false,ended=false,simOn=false;
   const done=()=>{if(ended)return;ended=true;clear();next()};
   u.onboundary=e=>{if(stopped||simOn)return;if(e.name&&e.name!=='word')return;gotB=true;onWord&&onWord(idxAt(off+(e.charIndex||0)))};
   u.onstart=()=>{onWord&&onWord(w0);timers.push(setTimeout(()=>{if(!gotB&&!ended&&!stopped){simOn=true;simulate(w0,w1,()=>{})}},650))};
   u.onend=done;u.onerror=e=>{if(e&&(e.error==='interrupted'||e.error==='canceled'))return;done()};
   let total=0;for(let i=w0;i<w1;i++)total+=est(toks[i]);
   timers.push(setTimeout(()=>{if(!ended&&!stopped){try{speechSynthesis.cancel()}catch(e){}done()}},total*2.2+4000)); // phòng máy không báo đã đọc xong
   try{speechSynthesis.speak(u)}catch(e){simOn=true;simulate(w0,w1,done)}
  };
  try{speechSynthesis.cancel()}catch(e){}
  setTimeout(next,60);
 });
 return ctl;
}
const sayWord=w=>say(w.replace(/[^\w'’-]/g,'')||w,.7,null,null);
let cur=null,recNow=null;const stopAll=()=>{if(cur){cur.stop();cur=null}if(recNow)recNow.cancel()};
window.addEventListener('hashchange',stopAll);

/* ---------- vẽ một trang ---------- */
function pageHtml(s,pg){
 const[art,txt]=s.p[pg];const words=tokenize(txt);
 return `<div class="rd-page" style="--bk:${hue(s.id)}"><div class="rd-art" aria-hidden="true">${graphemes(art).map((g,i)=>`<span style="animation-delay:${i*.35}s">${g}</span>`).join('')}</div>
 <div class="rd-tx lv${s.lv}" id="tx">${words.map((w,i)=>`<span data-w="${i}">${esc(w)}</span>`).join(' ')}</div></div>`;
}
function hlFn(el){const spans=$$('#tx span',el);return k=>spans.forEach((x,i)=>x.classList.toggle('hl',i===k))}
function bindWords(el,enabled){$$('#tx span',el).forEach(sp=>sp.onclick=()=>{if(!enabled())return;if(cur){cur.stop();cur=null}$$('#tx span',el).forEach(x=>x.classList.remove('hl'));sp.classList.add('hl');cur=say(sp.textContent,.7,null,()=>sp.classList.remove('hl'))})}
const topBar=(c,s,label)=>`<div class="row rd-top"><button class="btn sm" data-bk>${I.left} ${label||'Về cuốn sách'}</button><span class="small mut rd-bt">${esc(s.t)}</span><span class="sp1"></span><span class="badge g" title="Sao của con">⭐ ${bal(c)}</span></div>`;

/* ---------- màn chính: kệ sách theo mức ---------- */
O.M.read={
 shelf(el,c,r){
  getStories().then(list=>{
   stopAll();const kid=O.person(c);kidCfg(kid);
   if(r.q.v==='parent')return parent(el,c,list);
   if(r.q.v==='room')return room(el,c,list);
   if(r.q.v==='badges')return badges(el,c,list);
   if(r.q.s){const s=list.find(x=>x.id===r.q.s);if(s){if(r.q.m)requestAnimationFrame(()=>{const y=el.getBoundingClientRect().top+scrollY-64;if(y>0)scrollTo(0,y)});if(r.q.m==='listen')return listen(el,c,s,list);if(r.q.m==='rec')return readAloud(el,c,s,list);if(r.q.m==='quiz')return quiz(el,c,s,list);return bookHome(el,c,s,list)}}
   const cfg=kid.rd,klv=kid.level,lv=Math.min(MAXLV,Math.max(1,+(r.q.lv||klv)));
   const rd=RD(c),li=levelInfo(c,list,lv),canSee=n=>cfg.open||n<=klv;
   const a=agg(c,list),eligible=lv===klv&&klv<MAXLV&&li.done>=NEED&&!cfg.auto;
   el.innerHTML=`<div class="rd-hero"><div><div class="small mut">Mức của ${esc(kid.name)}</div><div class="rd-lvname">${LV[klv][1]} Mức ${klv} · ${LV[klv][0]}</div></div><span class="sp1"></span>
    <div class="rd-wallet"><b>⭐ ${bal(c)}</b><span>sao</span></div></div>
   <div class="rd-nav"><button class="btn" data-go="room">🏡 Nhà cây</button><button class="btn" data-go="badges">🏅 Huy hiệu ${W(c).badges.length}</button><button class="btn" data-go="parent">👪 Bố mẹ</button></div>
   <div class="chips rd-lvs">${Array.from({length:MAXLV},(_,i)=>i+1).map(n=>`<button class="chip ${n===lv?'on':''}" data-lv="${n}" ${canSee(n)?'':'data-lock="1"'}>${canSee(n)?LV[n][1]:'🔒'} Mức ${n}</button>`).join('')}</div>
   <div class="card flat rd-prog"><div class="row"><b>Mức ${lv} · ${LV[lv][0]}</b><span class="small mut">${LV[lv][2]}</span><span class="sp1"></span><span class="small">${li.done}/${li.books.length} truyện hoàn thành</span></div>${O.bar(li.done,li.books.length)}
    <p class="tiny mut" style="margin-top:6px">${lv===klv&&klv<MAXLV?`Hoàn thành ${NEED} truyện (nghe, đọc to, trả lời đúng từ 2 sao) để lên mức ${klv+1}.`:lv<klv?'Mức đã qua, con đọc lại bao nhiêu cũng được.':lv===MAXLV&&klv===MAXLV?'Mức cao nhất của thư viện.':'Mức cao hơn, bố mẹ đã mở cho con xem trước.'}</p></div>
   ${eligible?`<div class="banner g">Con đã đủ điều kiện lên mức ${klv+1}! <button class="btn sm p" data-up>Lên mức ${klv+1}</button></div>`:''}
   ${canSee(lv)?`<div class="shelf rd-shelf">${li.books.map(s=>{const x=rd[s.id]||{};const dn=isDone(x);return `<button class="book rd-book ${dn?'dn':''}" data-s="${s.id}"><span class="cv" style="--bk:${hue(s.id)}">${s.e}${dn?'<i class="rib">Xong</i>':''}</span><b>${esc(s.t)}</b><span class="small mut">${TP[s.tp]||s.tp} · ${s.p.length} trang</span>
     <span class="rd-steps"><span class="${x.lis?'on':''}" title="Nghe">🎧</span><span class="${x.rec?'on':''}" title="Đọc to">🎤</span><span class="stars" title="Câu hỏi">${starsTxt(x.stars||0)}</span></span></button>`}).join('')}</div>`
   :`<div class="empty">🔒 Mức ${lv} mở khi con lên mức. Bố mẹ có thể mở xem trước trong mục Bố mẹ.</div>`}
   <p class="tiny mut" style="margin-top:14px">${a.done}/${list.length} truyện đã hoàn thành · chuỗi ${a.st} ngày đọc liền · Mức trong app là mức của Oxy, không phải mức chính thức của chương trình khác.</p>
   <details class="card flat small" style="margin-top:10px"><summary>Đọc thêm từ nguồn miễn phí</summary><div class="stack" style="margin-top:8px"><p><a href="https://storyweaver.org.in/" target="_blank" rel="noopener">StoryWeaver</a>: truyện tranh thiếu nhi miễn phí của Pratham Books, chọn theo cấp độ.</p><p><a href="https://librivox.org/" target="_blank" rel="noopener">LibriVox</a>: sách nói miễn phí từ sách đã hết bản quyền.</p><p class="tiny mut">Đọc ở nguồn ngoài xong, bố mẹ ghi phút ở thẻ Tiếng Anh.</p></div></details>`;
   $$('[data-lv]',el).forEach(b=>b.onclick=()=>{if(b.dataset.lock){O.toast('Mức '+b.dataset.lv+' chưa mở. Con đọc xong mức đang học nhé.');return}O.go('kid','read',{c,lv:b.dataset.lv})});
   $$('[data-s]',el).forEach(b=>b.onclick=()=>O.go('kid','read',{c,s:b.dataset.s}));
   $$('[data-go]',el).forEach(b=>b.onclick=()=>O.go('kid','read',{c,v:b.dataset.go}));
   const up=$('[data-up]',el);if(up)up.onclick=()=>{kid.level=klv+1;O.save('people');earn(c,10,'Lên mức '+(klv+1));pending=[];checkBadges(c,list);pending=[];O.go('kid','read',{c,lv:klv+1});setTimeout(()=>celebrate(`Chúc mừng ${esc(kid.name)} lên mức ${klv+1}!`,LV[klv+1][1],'+10 sao thưởng'),300)};
  });
 }
};
function celebrate(title,emo,sub){O.sheet('Chúc mừng',`<div class="cele"><div class="ce">${emo}</div><h3>${title}</h3>${sub?`<p class="mut">${sub}</p>`:''}<button class="btn p" data-x>Tuyệt quá</button></div>`)}

/* ---------- trang một cuốn sách ---------- */
function bookHome(el,c,s,list){
 const x=RD(c)[s.id]||{};
 el.innerHTML=`<div class="row rd-top"><button class="btn sm" data-sh>${I.left} Kệ sách mức ${s.lv}</button><span class="sp1"></span><span class="badge g">⭐ ${bal(c)}</span></div>
 <div class="rd-cover" style="--bk:${hue(s.id)}"><div class="e">${s.e}</div><div><h2>${esc(s.t)}</h2><p class="small mut">Mức ${s.lv} · ${LV[s.lv][0]} · ${TP[s.tp]||s.tp} · ${s.p.length} trang · ${wc(s)} từ</p>${isDone(x)?'<span class="badge g">Đã hoàn thành</span>':''}</div></div>
 <div class="rd-acts">
  <button class="rd-act ${x.lis?'on':''}" data-m="listen"><span class="n">1</span><span class="i">🎧</span><b>Nghe đọc</b><small>${x.lis?'Đã nghe '+x.lis+' lần':'Máy đọc, chữ sáng theo'}</small></button>
  <button class="rd-act ${x.rec?'on':''}" data-m="rec"><span class="n">2</span><span class="i">🎤</span><b>Con đọc to</b><small>${x.rec?'Đã đọc to '+x.rec+' lần':'Ghi âm giọng con'}</small></button>
  <button class="rd-act ${x.stars?'on':''}" data-m="quiz"><span class="n">3</span><span class="i">❓</span><b>Trả lời câu hỏi</b><small>${x.n?`<span class="stars">${starsTxt(x.stars||0)}</span>`:s.q.length+' câu'}</small></button>
 </div>
 <div class="card flat" style="margin-top:12px"><b class="small">Từ mới trong truyện</b><div class="row" style="margin-top:8px">${s.w.map(w=>`<button class="chip" data-wd="${esc(w)}">🔊 ${esc(w)}</button>`).join('')}</div><button class="btn sm" style="margin-top:10px" data-addv>Thêm vào sổ từ vựng</button></div>
 <div id="myrec"></div>`;
 $('[data-sh]',el).onclick=()=>O.go('kid','read',{c,lv:s.lv});
 $$('[data-m]',el).forEach(b=>b.onclick=()=>O.go('kid','read',{c,s:s.id,m:b.dataset.m}));
 $$('[data-wd]',el).forEach(b=>b.onclick=()=>{stopAll();cur=sayWord(b.dataset.wd)});
 $('[data-addv]',el).onclick=e=>{const S=O.S();let n=0;for(const w of s.w){if(!S.vocab.some(v=>v.who===c&&v.w.toLowerCase()===w.toLowerCase())){S.vocab.push({id:O.uid(),who:c,w,m:'',ex:'Từ truyện '+s.t,box:1,next:today(),miss:0,add:today()});n++}}O.save('vocab');e.target.disabled=true;O.toast(n?`Đã thêm ${n} từ. Bố mẹ ghi nghĩa trong Sổ từ vựng nhé.`:'Các từ này có trong sổ rồi')};
 recPanel($('#myrec',el),c,s);
}
const blobUrl=r=>URL.createObjectURL(new Blob([r.data],{type:r.type}));
/* bản ghi webm không ghi sẵn thời lượng, nên thanh tua không chạy: cho trình duyệt dò một lần */
function fixDur(a){a.addEventListener('loadedmetadata',function f(){if(a.duration===Infinity){a.currentTime=1e101;a.addEventListener('timeupdate',function g(){a.removeEventListener('timeupdate',g);a.currentTime=0})}a.removeEventListener('loadedmetadata',f)})}
document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')$$('audio').forEach(a=>{if(a!==e.target)a.pause()})},true);
async function recPanel(box,c,s){
 if(!O.rec.ok())return;let a,b;try{[a,b]=await Promise.all([O.rec.get(c+'|'+s.id+'|first'),O.rec.get(c+'|'+s.id+'|new')])}catch(e){return}
 if(!a&&!b)return;
 const one=(r,t)=>r?`<div class="rd-recrow"><b class="small">${t}</b><span class="tiny mut">${fmt(r.at.slice(0,10))} · ${Math.round(r.dur)} giây</span><audio controls preload="metadata" src="${blobUrl(r)}"></audio></div>`:'';
 box.innerHTML=`<div class="card flat" style="margin-top:12px"><b class="small">Giọng đọc của con</b>${one(a,'Lần đầu')}${one(b,'Mới nhất')}<p class="tiny mut">${b?'Nghe lần đầu và lần mới nhất để thấy con tiến bộ.':'Lần sau con đọc to, app giữ thêm bản mới nhất để so với lần đầu.'}</p></div>`;$$('audio',box).forEach(fixDur);
}

/* ---------- 1. Nghe đọc ---------- */
const RATES=[['Chậm',.6],['Vừa',.8],['Nhanh',1]];
function listen(el,c,s,list){
 let pg=0,ri=+(sessionStorage.getItem('oxy.rate')||1),auto=true,playing=false;const t0=Date.now();
 const draw=()=>{
  el.innerHTML=`${topBar(c,s)}${pageHtml(s,pg)}
  <div class="rd-ctl"><button class="btn p big" data-play>${playing?'⏸ Dừng':'▶ Nghe trang này'}</button>
   <div class="seg">${RATES.map((r,i)=>`<button class="${i===ri?'on':''}" data-r="${i}">${r[0]}</button>`).join('')}</div>
   <label class="small rd-chk"><input type="checkbox" data-auto ${auto?'checked':''}> Tự lật trang</label></div>
  <p class="small mut" style="text-align:center;margin-top:4px">Chạm vào một từ để nghe riêng từ đó.</p>
  <div class="rd-pn"><button class="btn" data-prev ${pg?'':'disabled'}>${I.left} Trang trước</button><span class="small mut">Trang ${pg+1}/${s.p.length}</span><button class="btn ${pg===s.p.length-1?'p':''}" data-next>${pg<s.p.length-1?'Trang sau':'Nghe xong'} ${I.right}</button></div>`;
  const hl=hlFn(el);
  const play=()=>{if(cur){cur.stop();cur=null}playing=true;const pb=$('[data-play]',el);if(pb)pb.textContent='⏸ Dừng';cur=say(s.p[pg][1],RATES[ri][1],hl,()=>{playing=false;cur=null;const b=$('[data-play]',el);if(b)b.textContent='▶ Nghe lại trang này';
   if(auto)setTimeout(()=>{if(!el.isConnected||playing||!$('[data-play]',el))return;if(pg<s.p.length-1){pg++;draw()()}else end()},700)})};
  $('[data-play]',el).onclick=()=>{if(playing){if(cur){cur.stop();cur=null}playing=false;$('[data-play]',el).textContent='▶ Nghe trang này'}else play()};
  $$('[data-r]',el).forEach(b=>b.onclick=()=>{ri=+b.dataset.r;sessionStorage.setItem('oxy.rate',ri);const was=playing;if(cur){cur.stop();cur=null}playing=false;const p=draw();if(was)p()});
  $('[data-auto]',el).onchange=e=>auto=e.target.checked;
  bindWords(el,()=>!playing);
  $('[data-prev]',el).onclick=()=>{if(cur){cur.stop();cur=null}playing=false;if(pg){pg--;draw()}};
  $('[data-next]',el).onclick=()=>{if(cur){cur.stop();cur=null}playing=false;if(pg<s.p.length-1){pg++;const p=draw();if(auto)p()}else end()};
  $('[data-bk]',el).onclick=()=>{stopAll();O.go('kid','read',{c,s:s.id})};
  return play;
 };
 const end=()=>{stopAll();playing=false;const x=BKD(c,s.id);pending=[];dayBonus(c);if(!x.lis)earn(c,2,'Nghe hết truyện '+s.t);x.lis=(x.lis||0)+1;x.last=today();O.save('reads');const mins=logMin(c,s,t0,'Nghe');const up=maybeLevelUp(c,list);const bs=checkBadges(c,list);
  finishScreen(el,c,s,'🎧','Con đã nghe hết truyện!',`Đã ghi ${mins} phút Đọc truyện. Giờ con thử tự đọc to nhé.`,'rec','🎤 Con đọc to',up,bs)};
 const play=draw();setTimeout(()=>{if(el.isConnected&&!playing&&$('[data-play]',el))play()},250);
}
function finishScreen(el,c,s,emo,title,msg,nextM,nextL,up,bs){
 const got=pending.splice(0);const tot=got.reduce((a,x)=>a+x[0],0);
 el.innerHTML=`<div class="card cele"><div class="ce">${emo}</div><h3>${title}</h3><p class="mut">${msg}</p>
 ${tot?`<div class="rd-got"><b>+${tot} ⭐</b>${got.map(g=>`<span class="tiny">+${g[0]} ${esc(g[1])}</span>`).join('')}</div>`:''}
 ${bs&&bs.length?`<div class="rd-bnew">${bs.map(b=>`<span class="badge g">${b[1]} Huy hiệu mới: ${esc(b[2])}</span>`).join('')}</div>`:''}
 ${up>0?`<div class="banner g">🎉 Con đã lên mức ${up} · ${LV[up][0]}!</div>`:up<0?`<div class="banner g">Con đã đủ điều kiện lên mức mới. Bố mẹ bấm Lên mức ở kệ sách nhé.</div>`:''}
 <div id="extra"></div>
 <div class="row rd-fin">${nextM?`<button class="btn p" data-nx>${nextL}</button>`:''}<button class="btn" data-bh>Về cuốn sách</button><button class="btn" data-sh>Về kệ sách</button></div></div>`;
 const nx=$('[data-nx]',el);if(nx)nx.onclick=()=>O.go('kid','read',{c,s:s.id,m:nextM});
 $('[data-bh]',el).onclick=()=>O.go('kid','read',{c,s:s.id});
 $('[data-sh]',el).onclick=()=>O.go('kid','read',{c,lv:up>0?up:s.lv});
 if(up>0)celebrate('Lên mức '+up+'!',LV[up][1],'+10 sao thưởng');
 return $('#extra',el);
}

/* ---------- 2. Con đọc to và ghi âm ---------- */
function pickType(){const ts=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'];try{return ts.find(t=>MediaRecorder.isTypeSupported(t))||''}catch(e){return ''}}
function readAloud(el,c,s,list){
 let pg=0,state='idle',marks=[],tStart=0,chunks=[],mr=null,stream=null,tick=null;const t0=Date.now();
 const canRec=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
 const release=()=>{clearInterval(tick);try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}stream=null};
 const stopTTS=()=>{if(cur){cur.stop();cur=null}};
 const draw=()=>{
  const sec=state==='rec'?Math.round((Date.now()-tStart)/1000):0;
  el.innerHTML=`${topBar(c,s)}${pageHtml(s,pg)}
  <div class="rd-ctl">${state==='rec'?`<span class="rd-recdot">● Đang ghi âm <b id="sec">${sec}</b> giây</span>`:canRec?`<button class="btn p big" data-st>🔴 Bắt đầu ghi âm</button>`:''}
  ${state!=='rec'?`<button class="btn" data-hear>🔊 Nghe mẫu trang này</button>`:''}</div>
  <p class="small mut" style="text-align:center;margin-top:4px" id="hint">${state==='rec'?'Con đọc to trang này rồi bấm Trang sau. Đọc xong trang cuối thì bấm Dừng và lưu.':canRec?'Bấm Bắt đầu ghi âm rồi đọc to từng trang. Quên từ nào thì chạm vào từ đó để nghe trước khi ghi.':'Máy này chưa ghi âm được trong trình duyệt. Con đọc to cho bố mẹ nghe, đọc hết thì bấm Con đã đọc xong.'}</p>
  <div class="rd-pn"><button class="btn" data-prev ${pg?'':'disabled'}>${I.left} Trang trước</button><span class="small mut">Trang ${pg+1}/${s.p.length}</span>${pg<s.p.length-1?`<button class="btn" data-next>Trang sau ${I.right}</button>`:state==='rec'?`<button class="btn p" data-stop>⏹ Dừng và lưu</button>`:canRec?`<button class="btn" data-manual>Con đã đọc xong</button>`:`<button class="btn p" data-manual>Con đã đọc xong</button>`}</div>`;
  bindWords(el,()=>state!=='rec');
  const st=$('[data-st]',el);if(st)st.onclick=start;
  const he=$('[data-hear]',el);if(he)he.onclick=()=>{stopTTS();const hl=hlFn(el);cur=say(s.p[pg][1],.8,hl,()=>{cur=null})};
  $('[data-prev]',el).onclick=()=>{stopTTS();if(pg){pg--;if(state==='rec')marks.push([pg,(Date.now()-tStart)/1000]);draw()}};
  const nx=$('[data-next]',el);if(nx)nx.onclick=()=>{stopTTS();pg++;if(state==='rec')marks.push([pg,(Date.now()-tStart)/1000]);draw()};
  const sp=$('[data-stop]',el);if(sp)sp.onclick=stop;
  const mn=$('[data-manual]',el);if(mn)mn.onclick=()=>saved(null);
  $('[data-bk]',el).onclick=()=>{stopAll();O.go('kid','read',{c,s:s.id})};
  if(state==='rec'){clearInterval(tick);tick=setInterval(()=>{const e=$('#sec',el);if(!e||!el.isConnected){clearInterval(tick);return}e.textContent=Math.round((Date.now()-tStart)/1000)},500)}
 };
 async function start(){
  stopTTS();const b=$('[data-st]',el);if(b)b.disabled=true;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){
   $('#hint',el).textContent='Máy chưa cho dùng micro. Bố mẹ cho phép micro cho trang này (biểu tượng ổ khóa cạnh địa chỉ), hoặc con đọc to cho bố mẹ nghe rồi bấm Con đã đọc xong ở trang cuối.';
   if(b)b.disabled=false;return}
  const type=pickType();chunks=[];
  try{mr=new MediaRecorder(stream,Object.assign({audioBitsPerSecond:32000},type?{mimeType:type}:{}))}catch(e){mr=new MediaRecorder(stream)}
  recNow={cancel(){if(mr&&mr.state!=='inactive'){mr.onstop=null;try{mr.stop()}catch(e){}}release();state='idle';recNow=null}};
  mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  mr.onstop=async()=>{const dur=(Date.now()-tStart)/1000;release();recNow=null;const blob=new Blob(chunks,{type:mr.mimeType||type||'audio/webm'});
   if(dur<3||!blob.size){state='idle';pg=0;draw();$('#hint',el).textContent='Bản ghi ngắn quá. Con bấm Bắt đầu ghi âm và đọc lại nhé.';return}
   const r={type:blob.type,at:new Date().toISOString(),dur,marks,pages:s.p.length,data:await blob.arrayBuffer()};
   let ok=true;try{const k=c+'|'+s.id;const f=await O.rec.get(k+'|first');await O.rec.put(k+(f?'|new':'|first'),r)}catch(e){ok=false}
   saved(r,ok)};
  pg=0;marks=[[0,0]];tStart=Date.now();state='rec';mr.start(1000);draw();
 }
 function stop(){if(mr&&mr.state!=='inactive'){state='saving';const sp=$('[data-stop]',el);if(sp)sp.disabled=true;$('#hint',el).textContent='Đang lưu bản ghi...';try{mr.stop()}catch(e){}}}
 function saved(r,ok=true){
  const x=BKD(c,s.id);pending=[];dayBonus(c);if(!x.rec)earn(c,3,'Đọc to truyện '+s.t);x.rec=(x.rec||0)+1;x.last=today();if(!r)x.recManual=(x.recManual||0)+1;O.save('reads');
  const mins=logMin(c,s,t0,'Đọc to');const up=maybeLevelUp(c,list);const bs=checkBadges(c,list);
  const ex=finishScreen(el,c,s,'🎤','Con đọc to giỏi lắm!',r?(ok?`Đã lưu bản ghi ${Math.round(r.dur)} giây. Đã ghi ${mins} phút Đọc truyện.`:'Máy chưa lưu được bản ghi (bộ nhớ đầy hoặc chế độ ẩn danh), nhưng lượt đọc vẫn được tính.'):`Bố mẹ đã xác nhận con đọc xong. Đã ghi ${mins} phút Đọc truyện.`,'quiz','❓ Trả lời câu hỏi',up,bs);
  if(r&&ok){ex.innerHTML=`<div class="rd-play"><b class="small">Nghe lại giọng con</b><audio controls src="${blobUrl(r)}"></audio><div class="rd-sync small mut" id="sync">Bấm nút phát để nghe, chữ của từng trang hiện ở đây.</div></div>`;
   const au=$('audio',ex),sy=$('#sync',ex);fixDur(au);au.ontimeupdate=()=>{let p=0;for(const[m,t]of r.marks)if(t<=au.currentTime)p=m;sy.textContent='Trang '+(p+1)+': '+s.p[p][1]}}
 }
 draw();
}

/* ---------- 3. Câu hỏi ---------- */
function shuffle(n){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function quiz(el,c,s,list){
 let i=0,score=0;const t0=Date.now(),res=[];
 const q1=()=>{
  if(i>=s.q.length)return finish();
  const[qq,opts,ans,sk]=s.q[i];const ord=shuffle(opts.length);
  el.innerHTML=`${topBar(c,s)}<div class="card qz"><div class="row"><span class="small mut">Câu ${i+1}/${s.q.length}</span><span class="badge">${SK[sk]||SK.d}</span><span class="sp1"></span><button class="btn sm" data-look>📖 Xem lại truyện</button></div>${O.bar(i,s.q.length)}
  <h3 class="rd-q">${esc(qq)} <button class="ib" data-sq aria-label="Nghe câu hỏi">${I.speak}</button></h3>${ord.map(k=>`<button class="opt" data-k="${k}">${esc(opts[k])}</button>`).join('')}<div id="lk"></div></div>`;
  $('[data-bk]',el).onclick=()=>{stopAll();O.go('kid','read',{c,s:s.id})};
  $('[data-sq]',el).onclick=()=>{stopAll();cur=say(qq+' '+ord.map(k=>opts[k]).join('. ')+'.',.8,null,null)};
  $('[data-look]',el).onclick=()=>{const b=$('#lk',el);b.innerHTML=b.innerHTML?'':`<div class="rd-look">${s.p.map(p=>`<p>${esc(p[1])}</p>`).join('')}</div>`};
  $$('[data-k]',el).forEach(b=>b.onclick=()=>{stopAll();const k=+b.dataset.k;$$('[data-k]',el).forEach(x=>x.disabled=true);const ok=k===ans;
   if(ok){b.classList.add('ok');score++}else{b.classList.add('no');$(`[data-k="${ans}"]`,el).classList.add('ok')}
   res.push([qq,opts[ans],ok?'':opts[k],sk||'d',ok]);
   setTimeout(()=>{i++;q1()},ok?800:1700)});
 };
 const finish=()=>{
  const p=score/s.q.length,st=p===1?3:p>=.6?2:p>0?1:0;
  const x=BKD(c,s.id),prev=x.stars||0;pending=[];dayBonus(c);
  if(st>prev)earn(c,(st-prev)*2,(prev?'Tiến bộ ở câu hỏi ':'Trả lời câu hỏi ')+s.t);else if(!x.n)earn(c,1,'Đã thử câu hỏi '+s.t);
  x.n=(x.n||0)+1;x.last=today();x.best=Math.max(x.best||0,score);x.stars=Math.max(prev,st);if(p===1)x.perf=(x.perf||0)+1;
  x.qz={best:Math.max((x.qz&&x.qz.best)||0,score),tot:s.q.length,last:today(),lastScore:score};O.save('reads');
  const w=W(c);for(const r of res){const a=w.sk[r[3]]=w.sk[r[3]]||[0,0];a[1]++;if(r[4])a[0]++}O.save('reward');
  const mins=logMin(c,s,t0,'Câu hỏi');const up=maybeLevelUp(c,list);const bs=checkBadges(c,list);
  const ex=finishScreen(el,c,s,`<span class="stars" style="font-size:46px">${starsTxt(st)}</span>`,`Con trả lời đúng ${score}/${s.q.length} câu`,(st===3?'Giỏi quá, hiểu hết truyện luôn!':st===2?'Tốt lắm! Đọc lại một lần nữa là được 3 sao.':'Không sao, mình nghe lại truyện chậm hơn rồi thử lại nhé.')+` Đã ghi ${mins} phút.`,st<2?'listen':'',st<2?'🎧 Nghe lại truyện':'',up,bs);
  ex.innerHTML=`<div class="rd-rev">${res.map((r,k)=>`<div class="${r[4]?'ok':'no'}"><b>${r[4]?'✓':'✗'} ${k+1}. ${esc(r[0])}</b><span class="small">${r[4]?'':'Con chọn: '+esc(r[2])+' · '}Đáp án: ${esc(r[1])}</span></div>`).join('')}<button class="btn sm" data-again>Làm lại câu hỏi</button></div>`;
  $('[data-again]',el).onclick=()=>quiz(el,c,s,list);
 };
 q1();
}

/* ---------- Nhà cây: dùng sao đổi đồ trang trí ---------- */
const SHOP=[
 ['bed','🛏️','Giường ngủ',8],['sofa','🛋️','Ghế sofa',10],['chair','🪑','Ghế gỗ',5],['lamp','💡','Đèn sáng',4],['plant','🪴','Chậu cây',4],['books','📚','Chồng sách',6],
 ['clock','⏰','Đồng hồ',5],['globe','🌍','Quả địa cầu',9],['paint','🎨','Bộ màu vẽ',7],['guitar','🎸','Đàn ghi ta',12],['ball','⚽','Quả bóng',5],['kite','🪁','Diều',6],
 ['bear','🧸','Gấu bông',8],['rocket','🚀','Tên lửa đồ chơi',14],['tele','🔭','Kính thiên văn',16],['robot','🤖','Rô bốt',18],['trophy','🏆','Cúp vàng',25],['crown','👑','Vương miện',30],
 ['cat','🐱','Mèo con',15],['dog','🐶','Cún con',15],['bunny','🐰','Thỏ trắng',14],['turtle','🐢','Rùa nhỏ',12],['fish','🐠','Cá vàng',10],['parrot','🦜','Vẹt xanh',18],['owl','🦉','Cú mèo',20],['unicorn','🦄','Kỳ lân',35]];
const BGS=[['la','Lá xanh',0,'linear-gradient(#D9F2D4,#F4FBF2)'],['bien','Biển xanh',12,'linear-gradient(#CFE8FF,#FFF4D6)'],['dem','Bầu trời sao',20,'linear-gradient(#1D2B5A,#4B3F86)'],['hoa','Vườn hoa',16,'linear-gradient(#FFE0EC,#FFF7E0)'],['tuyet','Mùa đông',18,'linear-gradient(#E8F1FA,#FFFFFF)']];
const SLOTS=12;
function room(el,c,list){
 const w=W(c),kid=O.person(c);
 const bg=(BGS.find(b=>b[0]===w.bg)||BGS[0]);
 const owned=id=>w.own.includes(id);
 const it=id=>SHOP.find(x=>x[0]===id);
 el.innerHTML=`<div class="row rd-top"><button class="btn sm" data-sh>${I.left} Kệ sách</button><span class="sp1"></span><span class="badge g">⭐ ${bal(c)} sao</span></div>
 <h3 class="h2">🏡 Nhà cây của ${esc(kid.name)}</h3>
 <div class="rd-room" style="background:${bg[3]}"><div class="roof" aria-hidden="true">🌳</div><div class="slots">${Array.from({length:SLOTS},(_,k)=>{const id=w.placed[k];const x=id&&it(id);return `<button class="slot ${x?'has':''} ${x&&SHOP.indexOf(x)>=18?'pet':''}" data-slot="${k}" aria-label="${x?esc(x[2]):'Chỗ trống'}">${x?x[1]:''}</button>`}).join('')}</div></div>
 <p class="tiny mut" style="margin:6px 0 12px">Chạm vào món trong nhà để cất đi. Chạm vào món đã có ở dưới để đặt vào nhà. Món mới cần chạm hai lần để đổi sao.</p>
 <h3 class="h2">Cửa hàng</h3>
 <div class="rd-shop">${SHOP.map(x=>{const o=owned(x[0]),on=w.placed.includes(x[0]);return `<button class="rd-item ${o?'own':''} ${on?'on':''}" data-it="${x[0]}"><span class="e">${x[1]}</span><b>${x[2]}</b><span class="small">${o?(on?'Đang đặt':'Đã có'):'⭐ '+x[3]}</span></button>`}).join('')}</div>
 <h3 class="h2">Hình nền</h3>
 <div class="rd-shop">${BGS.map(b=>{const o=!b[2]||w.own.includes('bg:'+b[0]);return `<button class="rd-item ${o?'own':''} ${w.bg===b[0]?'on':''}" data-bg="${b[0]}"><span class="sw" style="background:${b[3]}"></span><b>${b[1]}</b><span class="small">${w.bg===b[0]?'Đang dùng':o?'Đã có':'⭐ '+b[2]}</span></button>`}).join('')}</div>`;
 $('[data-sh]',el).onclick=()=>O.go('kid','read',{c});
 const redraw=()=>room(el,c,list);
 $$('[data-slot]',el).forEach(b=>b.onclick=()=>{const k=+b.dataset.slot;if(w.placed[k]){w.placed[k]=null;O.save('reward');redraw()}});
 $$('[data-it]',el).forEach(b=>b.onclick=()=>{const x=it(b.dataset.it);
  if(!owned(x[0])){if(bal(c)<x[3]){O.toast(`Cần ${x[3]} sao, con đang có ${bal(c)} sao. Đọc thêm truyện nhé!`);return}
   if(!b.dataset.sure){b.dataset.sure=1;b.querySelector('.small').textContent='Chạm lần nữa để đổi';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.querySelector('.small').textContent='⭐ '+x[3]}},3000);return}
   w.spent+=x[3];w.own.push(x[0]);w.log.unshift({d:today(),n:-x[3],why:'Đổi '+x[2]});O.toast('Con đã đổi '+x[2]+'! 🎉')}
  const pi=w.placed.indexOf(x[0]);
  if(pi>=0)w.placed[pi]=null;else{let k=-1;for(let j=0;j<SLOTS;j++)if(!w.placed[j]){k=j;break}if(k<0){O.toast('Nhà đầy rồi, cất bớt một món nhé');O.save('reward');redraw();return}w.placed[k]=x[0]}
  O.save('reward');redraw()});
 $$('[data-bg]',el).forEach(b=>b.onclick=()=>{const g=BGS.find(x=>x[0]===b.dataset.bg),o=!g[2]||w.own.includes('bg:'+g[0]);
  if(!o){if(bal(c)<g[2]){O.toast(`Cần ${g[2]} sao để đổi hình nền này`);return}if(!b.dataset.sure){b.dataset.sure=1;b.querySelector('.small').textContent='Chạm lần nữa để đổi';return}w.spent+=g[2];w.own.push('bg:'+g[0]);w.log.unshift({d:today(),n:-g[2],why:'Hình nền '+g[1]})}
  w.bg=g[0];O.save('reward');redraw()});
}

/* ---------- Huy hiệu ---------- */
function badges(el,c,list){
 const w=W(c),a=agg(c,list);
 el.innerHTML=`<div class="row rd-top"><button class="btn sm" data-sh>${I.left} Kệ sách</button><span class="sp1"></span><span class="badge g">⭐ ${bal(c)} sao</span></div>
 <h3 class="h2">🏅 Huy hiệu ${w.badges.length}/${BADGES.length}</h3>
 <div class="rd-badges">${BADGES.map(b=>`<div class="rd-bdg ${w.badges.includes(b[0])?'on':''}"><span class="e">${b[1]}</span><b>${b[2]}</b><span class="tiny mut">${b[3]}</span></div>`).join('')}</div>
 <p class="small mut" style="margin-top:12px">Chuỗi đọc hiện tại: ${a.st} ngày · ${a.done} truyện hoàn thành · ${a.rec} truyện đã đọc to.</p>
 <h3 class="h2">Sao gần đây</h3><div class="card flat"><table class="t"><tbody>${w.log.slice(0,15).map(l=>`<tr><td>${fmtS(l.d)}</td><td>${esc(l.why)}</td><td style="text-align:right"><b>${l.n>0?'+':''}${l.n}</b></td></tr>`).join('')||'<tr><td class="mut">Chưa có sao nào. Mở một cuốn sách để bắt đầu nhé.</td></tr>'}</tbody></table></div>`;
 $('[data-sh]',el).onclick=()=>O.go('kid','read',{c});
}

/* ---------- Bố mẹ: báo cáo và cài đặt ---------- */
function gate(el,c,then){
 const a=6+Math.floor(Math.random()*4),b=6+Math.floor(Math.random()*4);
 el.innerHTML=`<div class="row rd-top"><button class="btn sm" data-sh>${I.left} Kệ sách</button></div><div class="card" style="max-width:420px;margin:20px auto;text-align:center"><div style="font-size:40px">👪</div><h3>Dành cho bố mẹ</h3><p class="small mut" style="margin:6px 0 12px">Bố mẹ trả lời phép tính để vào xem báo cáo.</p>
 <form id="gf" class="row" style="justify-content:center"><b style="font-size:22px">${a} × ${b} =</b><input id="ga" type="text" inputmode="numeric" autocomplete="off" style="width:90px;font-size:22px;text-align:center;padding:6px;border:1px solid var(--line);border-radius:10px" aria-label="Kết quả"><button class="btn p">Vào</button></form></div>`;
 $('[data-sh]',el).onclick=()=>O.go('kid','read',{c});
 $('#gf',el).onsubmit=e=>{e.preventDefault();if(+$('#ga',el).value.trim()===a*b){sessionStorage.setItem('oxy.gate',Date.now());then()}else{O.toast('Chưa đúng, thử lại nhé');gate(el,c,then)}};
}
function parent(el,c,list){
 const g=+(sessionStorage.getItem('oxy.gate')||0);if(Date.now()-g>15*60000)return gate(el,c,()=>parent(el,c,list));
 const kid=O.person(c),cfg=kidCfg(kid),w=W(c),rd=RD(c),a=agg(c,list);
 const t=today(),wk=addD(t,-6);const logs=O.S().logs.filter(l=>l.who===c&&l.sub==='Đọc truyện');
 const m7=logs.filter(l=>l.d>=wk).reduce((s,l)=>s+(+l.min||0),0),m30=logs.filter(l=>l.d>=addD(t,-29)).reduce((s,l)=>s+(+l.min||0),0);
 const qs=Object.values(rd).filter(x=>x&&x.qz&&x.qz.tot);const avg=qs.length?Math.round(qs.reduce((s,x)=>s+x.qz.best/x.qz.tot,0)/qs.length*100):0;
 el.innerHTML=`<div class="row rd-top"><button class="btn sm" data-sh>${I.left} Kệ sách</button><span class="sp1"></span><button class="btn sm noprint" data-pr>In hoặc lưu PDF</button></div>
 <h3 class="h2">Báo cáo đọc của ${esc(kid.name)} · ${fmt(t)}</h3>
 <div class="grid g4"><div class="kpi"><b>Mức ${kid.level}</b><span>${LV[kid.level][0]}</span></div><div class="kpi"><b>${a.done}/${list.length}</b><span>truyện hoàn thành</span></div><div class="kpi"><b>${O.hm(m7)}</b><span>đọc 7 ngày qua (30 ngày: ${O.hm(m30)})</span></div><div class="kpi"><b>${qs.length?avg+'%':'·'}</b><span>đúng câu hỏi, lần tốt nhất</span></div></div>
 <div class="grid g4" style="margin-top:10px"><div class="kpi"><b>${a.st} ngày</b><span>chuỗi đọc liền</span></div><div class="kpi"><b>${a.rec}</b><span>truyện đã đọc to</span></div><div class="kpi"><b>⭐ ${w.earned}</b><span>sao đã nhận (đã đổi ${w.spent})</span></div><div class="kpi"><b>${w.badges.length}/${BADGES.length}</b><span>huy hiệu</span></div></div>
 <h3 class="h2">Kỹ năng đọc hiểu</h3><div class="card flat">${Object.keys(SK).map(k=>{const v=w.sk[k]||[0,0];return `<div class="hb"><span>${SK[k]}</span>${O.bar(v[0],v[1])}<span class="small">${v[1]?Math.round(v[0]/v[1]*100)+'% ('+v[0]+'/'+v[1]+')':'chưa có'}</span></div>`}).join('')}<p class="tiny mut" style="margin-top:6px">Tính trên mọi lần con trả lời. Kỹ năng thấp nhất là chỗ nên đọc cùng con nhiều hơn.</p></div>
 <h3 class="h2">Theo từng mức</h3><div class="card flat" style="overflow-x:auto"><table class="t"><thead><tr><th>Mức</th><th>Hoàn thành</th><th>Đã nghe</th><th>Đã đọc to</th><th>Sao câu hỏi</th></tr></thead><tbody>${Object.keys(LV).map(n=>{n=+n;const bs=list.filter(s=>s.lv===n);const xs=bs.map(s=>rd[s.id]||{});return `<tr${n===kid.level?' class="cur"':''}><td>${LV[n][1]} ${n} ${LV[n][0]}</td><td>${xs.filter(isDone).length}/${bs.length}</td><td>${xs.filter(x=>x.lis).length}</td><td>${xs.filter(x=>x.rec).length}</td><td>${xs.reduce((s,x)=>s+(x.stars||0),0)}/${bs.length*3}</td></tr>`}).join('')}</tbody></table></div>
 <h3 class="h2">Giọng đọc đã ghi</h3><div class="card flat" id="recs"><p class="small mut">Đang tải...</p></div>
 <h3 class="h2">Từng cuốn sách</h3><div class="card flat" style="overflow-x:auto"><table class="t"><thead><tr><th>Sách</th><th>Nghe</th><th>Đọc to</th><th>Câu hỏi</th><th>Gần nhất</th></tr></thead><tbody>${list.filter(s=>rd[s.id]).map(s=>{const x=rd[s.id];return `<tr><td>${s.e} ${esc(s.t)} <span class="tiny mut">M${s.lv}</span></td><td>${x.lis||0}</td><td>${x.rec||0}${x.recManual?' <span class="tiny mut">('+x.recManual+' bố mẹ xác nhận)</span>':''}</td><td>${x.qz&&x.qz.tot?x.qz.best+'/'+x.qz.tot+' ':''}<span class="stars">${starsTxt(x.stars||0)}</span></td><td>${x.last?fmtS(x.last):''}</td></tr>`}).join('')||'<tr><td class="mut" colspan="5">Con chưa mở cuốn nào.</td></tr>'}</tbody></table></div>
 <h3 class="h2 noprint">Cài đặt đọc cho ${esc(kid.name)}</h3><div class="card flat stack noprint">
  <label class="f"><span>Mức hiện tại</span><select id="lvs">${Object.keys(LV).map(n=>`<option value="${n}" ${+n===kid.level?'selected':''}>Mức ${n} · ${LV[n][0]} (${LV[n][2]})</option>`).join('')}</select></label>
  <label class="row small"><input type="checkbox" id="auto" ${cfg.auto?'checked':''} style="width:22px;height:22px"> Tự lên mức khi con hoàn thành ${NEED}/6 truyện của mức</label>
  <label class="row small"><input type="checkbox" id="open" ${cfg.open?'checked':''} style="width:22px;height:22px"> Cho con xem cả các mức cao hơn</label>
  <p class="tiny mut">Gợi ý chọn mức: con đọc to một trang dễ dàng, sai không quá 1 đến 2 từ trong 20 từ, và trả lời đúng từ 2 sao là vừa sức.</p></div>`;
 $('[data-sh]',el).onclick=()=>O.go('kid','read',{c});
 $('[data-pr]',el).onclick=()=>window.print();
 $('#lvs',el).onchange=e=>{kid.level=+e.target.value;O.save('people');O.toast('Đã đổi mức của con sang mức '+kid.level)};
 $('#auto',el).onchange=e=>{cfg.auto=e.target.checked;O.save('people')};
 $('#open',el).onchange=e=>{cfg.open=e.target.checked;O.save('people')};
 recList($('#recs',el),c,list);
}
async function recList(box,c,list){
 if(!O.rec.ok()){box.innerHTML='<p class="small mut">Trình duyệt này không lưu được ghi âm (có thể đang ở chế độ ẩn danh).</p>';return}
 let all=[];try{all=(await O.rec.all()).filter(([k])=>k.startsWith(c+'|'))}catch(e){}
 if(!all.length){box.innerHTML='<p class="small mut">Chưa có bản ghi nào. Con ghi âm ở bước 2 Con đọc to của mỗi cuốn sách.</p>';return}
 const by={};for(const[k,v]of all){const[,id,kind]=k.split('|');(by[id]=by[id]||{})[kind]=[k,v]}
 const size=all.reduce((s,[,v])=>s+(v.data&&v.data.byteLength||0),0);
 box.innerHTML=`<p class="tiny mut">${Object.keys(by).length} truyện, khoảng ${(size/1048576).toFixed(1)} MB. Bản ghi nằm trong máy này và đi kèm file sao lưu nếu bố mẹ chọn.</p>`+Object.entries(by).map(([id,o])=>{const s=list.find(x=>x.id===id)||{t:id,e:'📖',lv:''};
  const row=(p,t)=>p?`<div class="rd-recrow"><span class="small">${t} · ${fmt(p[1].at.slice(0,10))} · ${Math.round(p[1].dur)} giây</span><audio controls preload="metadata" data-k="${esc(p[0])}"></audio><button class="btn sm" data-dl="${esc(p[0])}">Tải về</button><button class="btn sm d" data-del="${esc(p[0])}">Xóa</button></div>`:'';
  return `<div class="rd-recbk"><b>${s.e} ${esc(s.t)} <span class="tiny mut">Mức ${s.lv}</span></b>${row(o.first,'Lần đầu')}${row(o.new,'Mới nhất')}</div>`}).join('');
 const blobOf=k=>{const v=all.find(x=>x[0]===k)[1];return new Blob([v.data],{type:v.type})};
 $$('audio[data-k]',box).forEach(a=>{fixDur(a);a.src=URL.createObjectURL(blobOf(a.dataset.k))});
 $$('[data-dl]',box).forEach(b=>b.onclick=()=>{const k=b.dataset.dl;const bl=blobOf(k);const ext=/mp4/.test(bl.type)?'m4a':/ogg/.test(bl.type)?'ogg':'webm';O.dlBlob('Oxy-giong-doc-'+k.split('|').slice(1).join('-')+'.'+ext,bl)});
 $$('[data-del]',box).forEach(b=>b.onclick=async()=>{if(!O.sure(b,'Bấm lần nữa để xóa'))return;const k=b.dataset.del,[cc,id,kind]=k.split('|');await O.rec.del(k);
  if(kind==='first'){const n=all.find(x=>x[0]===cc+'|'+id+'|new');if(n){await O.rec.put(cc+'|'+id+'|first',n[1]);await O.rec.del(n[0])}} // xóa lần đầu thì bản mới nhất thành lần đầu
  recList(box,c,list)});
}
})(window.OXY);
