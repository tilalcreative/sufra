const D=window.__SUFRA__;

const cu={};D.cu.forEach(c=>cu[c.id]=c);
let mute=localStorage.mute==='1',fav=JSON.parse(localStorage.fav||'[]'),done=+localStorage.done||0,shop=JSON.parse(localStorage.shop||'[]');
const $=s=>document.querySelector(s);
function snd(n){if(mute)return;try{const a=new Audio(D.snd[n]);a.play().catch(()=>{})}catch(e){}}
function setMute(){$('#mute').textContent=mute?'🔇':'🔊'}
$('#mute').onclick=()=>{mute=!mute;localStorage.mute=mute?'1':'0';setMute();snd('pop')};setMute();
const LV=[[0,'طاهٍ مبتدئ'],[1,'طاهٍ هاوٍ'],[3,'طاهٍ ماهر'],[6,'شيف'],[10,'شيف محترف']];
function lvl(){let t=LV[0][1];LV.forEach(l=>{if(done>=l[0])t=l[1]});$('#lvl').textContent='👨‍🍳 '+t+' · '+done}
lvl();
const lvT=l=>l==1?'سهل':l==2?'متوسط':'يحتاج خبرة';
const mt=m=>{m=Math.round(m);if(m<60)return m+' دقيقة';const h=Math.floor(m/60),r=m%60;return (h==1?'ساعة':h==2?'ساعتان':h+' ساعات')+(r?' و'+r+' دقيقة':'')};
const norm=s=>s.replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
function fmt(n){const r=Math.round(n*4)/4;const w=Math.floor(r),f=r-w;const fs={0.25:'¼',0.5:'½',0.75:'¾'};if(r==0)return'';return (w?w:'')+(fs[f]||'')}
const R=id=>D.rs.find(r=>r.id==id);
const cardL=r=>`<div class="card" onclick="rec('${r.id}')"><img src="${D.imgs[r.id]}" alt="${r.name}" loading="lazy" decoding="async" width="400" height="250"><div><b>${r.name}</b><div class="sub">${cu[r.c].flag} ${cu[r.c].name}</div><div class="meta">⏱ ${mt(r.min)} · ${lvT(r.lvl)}</div></div></div>`;
const cardH=r=>`<div class="card hcard" onclick="rec('${r.id}')"><img src="${D.imgs[r.id]}" alt="${r.name}" loading="lazy" decoding="async" width="400" height="250"><div>${r.name}</div></div>`;
let stack=[],cur='home';
function go(f){stack.push(cur);cur=f;render()}
function nav(t){stack=[];cur=t;snd('tap');render()}
const today=()=>D.rs[(Math.floor(Date.now()/864e5)+offs)%D.rs.length];let offs=0;
const coll=(t)=>D.rs.filter(r=>r.tags.includes(t)||(t=='quick'&&r.min<=30)||(t=='easy'&&r.lvl==1&&t=='easy'));
function render(){
 const a=$('#app');window.scrollTo(0,0);
 $('#nav').innerHTML=[['home','🏠','الرئيسية'],['cuisines','🌍','المطابخ'],['search','🔎','بحث'],['fav','❤️','المفضلة'],['shop','🛒','التسوق']].map(x=>`<button class="${cur==x[0]?'on':''}" onclick="nav('${x[0]}')">${x[1]}<br>${x[2]}</button>`).join('');
 if(cur=='home'){const t=today();
  a.innerHTML=`<h2>ماذا نطبخ اليوم؟</h2><div class="card hero" onclick="rec('${t.id}')"><img src="${D.imgs[t.id]}" alt="${t.name}" loading="lazy" decoding="async" width="400" height="250"><div style="padding:10px"><b>${t.name}</b><div class="sub">${t.desc}</div></div></div>
  <button class="btn alt" onclick="offs++;snd('pop');render()">اقترح لي شيئاً آخر</button> <button class="btn" onclick="wiz()">مش عارف أطبخ إيه؟</button>`+
  [['quick','وجبات سريعة (30 دقيقة أو أقل)'],['cheap','وجبات اقتصادية'],['sweet','حلويات'],['easy','للمبتدئين']].map(([k,n])=>`<h2>${n}</h2><div class="row">${(k=='easy'?D.rs.filter(r=>r.lvl==1):coll(k)).slice(0,10).map(cardH).join('')}</div>`).join('')+`<h2>المطابخ</h2>`+cus();
 } else if(cur=='cuisines')a.innerHTML=cus();
 else if(cur=='search')a.innerHTML=`<input type="search" id="q" placeholder="ابحث عن وصفة أو مكوّن" oninput="srch()"><div id="res" class="list"></div>`,srch();
 else if(cur=='fav')a.innerHTML=`<h2>المفضلة</h2><div class="list">${fav.map(R).filter(Boolean).map(cardL).join('')||'<p class="sub">لم تضف وصفات بعد.</p>'}</div>`;
 else if(cur=='shop')a.innerHTML=`<h2>قائمة التسوق</h2>${shop.map((s,i)=>`<div class="ing"><span>${s}</span><button onclick="shop.splice(${i},1);sv();render()">✕</button></div>`).join('')||'<p class="sub">القائمة فارغة.</p>'}`;
 else if(cur.startsWith('cu:')){const c=cu[cur.slice(3)];a.innerHTML=`<h2>${c.flag} ${c.name}</h2><div class="step">${c.intro}</div><div class="list">${D.rs.filter(r=>r.c==c.id).map(cardL).join('')}</div>`}
 else if(cur.startsWith('r:'))recPage(R(cur.slice(2)));
}
function cus(){return `<div class="grid">${D.cu.map(c=>`<div class="cu" style="background:${c.color}" onclick="go('cu:${c.id}');snd('tap')"><span>${c.flag}</span>${c.name}</div>`).join('')}</div>`}
function srch(){const q=norm($('#q').value.trim());$('#res').innerHTML=(q?D.rs.filter(r=>norm(r.name+' '+r.desc+' '+r.ing.map(i=>i[2]).join(' ')).includes(q)):[]).map(cardL).join('')}
function sv(){localStorage.fav=JSON.stringify(fav);localStorage.shop=JSON.stringify(shop);localStorage.done=done}
function rec(id){snd('tap');go('r:'+id)}
let sc=1;
function recPage(r){sc=sc||1;const a=$('#app');const isf=fav.includes(r.id);
 a.innerHTML=`<img src="${D.imgs[r.id]}" alt="${r.name}" decoding="async" width="400" height="250" style="width:100%;height:auto;border-radius:14px"><h2>${r.name} <button class="icon" style="color:#b5481f" onclick="tf('${r.id}')">${isf?'❤️':'🤍'}</button></h2><p>${r.desc}</p>${r.src?`<div class="sub" style="margin:-6px 0 10px">المصدر: ${r.src}</div>`:''}
 <span class="chip">⏱ ${mt(r.min)}</span><span class="chip">${lvT(r.lvl)}</span><span class="chip">${cu[r.c].flag} ${cu[r.c].name}</span>
 <h2>المكوّنات لـ <button class="btn alt" style="padding:4px 12px;margin:0" onclick="ss(-1)">−</button> <span id="sv">${Math.round(r.serv*sc)}</span> أشخاص <button class="btn alt" style="padding:4px 12px;margin:0" onclick="ss(1)">+</button></h2>
 <div id="ings">${ings(r)}</div><button class="btn alt" onclick="addShop('${r.id}')">🛒 أضف المكوّنات للتسوق</button>
 <h2>الطريقة</h2>${r.steps.map((s,i)=>`<div class="step"><i>${i+1}</i>${s}</div>`).join('')}
 <button class="btn" style="width:100%" onclick="cook('${r.id}')">ابدأ الطبخ 👨‍🍳</button><br><button class="btn alt" onclick="back()">رجوع</button>`}
function ings(r){return r.ing.map(i=>`<div class="ing"><span>${i[2]}</span><b>${i[0]?fmt(i[0]*sc)+' ':''}${i[1]}</b></div>`).join('')}
function ss(d){sc=Math.max(.5,sc+d*.5);const r=R(cur.slice(2));$('#sv').textContent=Math.round(r.serv*sc);$('#ings').innerHTML=ings(r);snd('pop')}
function back(){cur=stack.pop()||'home';sc=1;render()}
function tf(id){const i=fav.indexOf(id);if(i<0){fav.push(id);snd('fav')}else fav.splice(i,1);sv();render()}
function addShop(id){R(id).ing.forEach(i=>{const s=i[2];if(!shop.includes(s))shop.push(s)});sv();snd('pop');toast('أُضيفت المكوّنات')}
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),1800)}
function wiz(){const t=prompt('كم عندك وقت؟ اكتب 1 للسريع (30 دقيقة)، 2 للمتوسط، 3 لا يهم','1');const pool=t=='1'?D.rs.filter(r=>r.min<=30):t=='2'?D.rs.filter(r=>r.min<=75):D.rs;rec(pool[Math.floor(Math.random()*pool.length)].id)}
let ti=null;
function cook(id){const r=R(id);let i=0;snd('start');const o=document.createElement('div');o.className='cook';document.body.appendChild(o);
 function stepMin(s){const m=s.match(/(\d+)\s*(?:إلى|-)?\s*(\d+)?\s*دقيق|دقيقتين|ساعة/);if(!m)return 0;if(/ساعة/.test(m[0])&&!m[1])return 60;if(/دقيقتين/.test(m[0]))return 2;return +(m[2]||m[1])}
 function draw(){clearInterval(ti);const s=r.steps[i],tm=stepMin(s);
  o.innerHTML=`<div style="display:flex;justify-content:space-between"><b>${r.name}</b><button class="icon" onclick="document.querySelector('.cook').remove();clearInterval(ti)">✕</button></div><div class="bar"><div style="width:${(i+1)/r.steps.length*100}%"></div></div><div class="sub" style="color:#ccc;margin-top:6px">الخطوة ${i+1} من ${r.steps.length}</div><div class="t">${s}</div>${tm?`<div class="timer" id="tm">${tm}:00</div><button class="btn alt" id="tb">ابدأ المؤقّت</button>`:''}<div style="display:flex;gap:10px"><button class="btn alt" style="flex:1" id="pv">السابق</button><button class="btn" style="flex:2" id="nx">${i==r.steps.length-1?'تم! 🎉':'الخطوة التالية'}</button></div>`;
  $('#pv').onclick=()=>{if(i>0){i--;snd('tap');draw()}};
  $('#nx').onclick=()=>{if(i==r.steps.length-1){snd('success');clearInterval(ti);done++;sv();lvl();o.remove();toast('بالهنا والشفا! أنهيت '+r.name+' 🎉');back()}else{i++;snd('step');draw()}};
  if(tm)$('#tb').onclick=()=>{snd('start');let t=tm*60;$('#tb').disabled=true;ti=setInterval(()=>{t--;$('#tm').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');if(t<=0){clearInterval(ti);snd('timer');toast('انتهى الوقت ⏰')}},1000)}}
 draw()}
render();
