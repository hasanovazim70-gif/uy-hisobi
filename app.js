'use strict';
const S={gas:{n:'Газ',i:'flame',c:'#ff6a3d',u:'м³'},el:{n:'Электр энергия',i:'bolt',c:'#22c3e6',u:'кВт'},water:{n:'Ичимлик суви',i:'drop',c:'#4d8dff',u:'м³'},waste:{n:'Чиқинди',i:'bin',c:'#33c26b',u:''},net:{n:'Интернет',i:'wifi',c:'#6f7dff',u:''},tel:{n:'Телефон',i:'phone',c:'#b48cff',u:''},tv:{n:'ТВ',i:'tv',c:'#ff6fa5',u:''},tax:{n:'Солиқ',i:'bank',c:'#f2b53c',u:''}};
const P={flame:'M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 1.500 1 2 2 2 3 2-2 2-5 2-8z',bolt:'M13 2L4 14h6l-1 8 9-12h-6z',drop:'M12 3s7 7.500 7 12a7 7 0 0 1-14 0c0-4.500 7-12 7-12z',bin:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',wifi:'M3 9a14 14 0 0 1 18 0M6.500 13a9 9 0 0 1 11 0M12 18h.01',phone:'M8 3h8v18H8zM11 18h2',tv:'M3 6h18v12H3zM9 21h6',bank:'M3 9l9-5 9 5M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',chart:'M4 20V10M10 20V4M16 20v-8M21 20H3',card:'M3 6h18v12H3zM3 10h18',gear:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',back:'M15 5l-7 7 7 7',go:'M9 5l7 7-7 7'};
const icon=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const badge=s=>`<span class="badge" style="color:${S[s].c};background:${S[s].c}22">${icon(S[s].i)}</span>`;
const M=['Январ','Феврал','Март','Апрел','Май','Июн','Июл','Август','Сентябр','Октябр','Ноябр','Декабр'];
const KEY='uyhisobi1';
const def=()=>({items:[],set:{gasP:1100,gasOver:2000,gasNorm:500,elP:650,elOver:900,elNorm:200,name:'Уйим',meter:0,meterD:'',accGas:'',accEl:'',accWater:'',accWaste:'',kadastr:'',botUrl:''}});
let db=def(),saved=true,tab='home',sel='gas',msg='',mode='m',kind='bar',money=true,month='',year=0,cabAt=0;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));saved=true}catch(e){saved=false}
 if(typeof chrome!=='undefined'&&chrome.storage&&db.set.botUrl)chrome.storage.local.set({db:{items:db.items.filter(i=>!i.demo),set:{...db.set,botUrl:''}}})};
function valid(x){return x&&Array.isArray(x.items)&&x.items.every(i=>S[i.s]&&['bal','pay','use','day'].includes(i.k)&&isFinite(i.v)&&/^\d{4}-\d\d-\d\d$/.test(i.d)&&isFinite(i.id))}
function adopt(x){const set=def().set;for(const k in set){const v=x.set?.[k];if(typeof set[k]==='number'?isFinite(v):typeof v==='string')set[k]=typeof set[k]==='number'?+v:v}db={items:x.items,set}}
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(valid(x))adopt(x)}catch(e){saved=false}
/* шахсий бошланғич маълумот (фақат кенгайтмада seed.js бўлса) */
if(typeof SEED!=='undefined'&&!db.items.some(i=>!i.a&&!i.demo)&&valid(SEED)){const keep=db.items.filter(i=>i.a);const k=i=>i.s+i.k+i.d;const have=new Set(keep.map(k));adopt({items:SEED.items.filter(i=>!have.has(k(i))).concat(keep),set:SEED.set});save()}

if(typeof SEED!=='undefined'){let ch=false;for(const k of['accGas','accEl'])if(!db.set[k]&&SEED.set[k]){db.set[k]=SEED.set[k];ch=true}if(ch)save()}
const ACC=[['accGas','gas','Газ ҳисоб рақами','https://cabinetaskug.hududgaz.uz/#/my-cabinet'],['accEl','el','Свет ҳисоб рақами','https://cabinet.het.uz'],['accWaste','waste','Мусор ҳисоб рақами',''],['accWater','water','Сув ҳисоб рақами',''],['kadastr','tax','Кадастр рақами','']];
const accounts=()=>`<h2>Менинг ҳисобларим</h2><div class="card list">${ACC.map(([k,s,t,url])=>`<div class="rowline acc">${badge(s)}<div><small>${t}</small>${db.set[k]?`<b>${esc(db.set[k])}</b>`:'<button class="link" data-tab="set">Киритиш +</button>'}</div>${db.set[k]?`<button class="chip" data-copy="${k}">Нусха</button>`:''}${url?`<a class="chip" target="_blank" rel="noopener" href="${url}">Кабинет</a>`:''}</div>`).join('')}</div>`;
const num=(n,d=2)=>{const r=Math.round(n*10**d)/10**d;return (r||0).toLocaleString('ru-RU')};
const short=n=>n>=1e6?num(n/1e6,1)+' млн':n>=1e3?num(n/1e3,0)+' минг':num(n,0);
const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const today=()=>iso(new Date());
const dm=d=>d.slice(8)+'.'+d.slice(5,7)+'.'+d.slice(0,4);
const shift=(m,k)=>{const d=new Date(+m.slice(0,4),+m.slice(5,7)-1+k,1);return iso(d).slice(0,7)};
const days=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
const mname=m=>M[+m.slice(5,7)-1]+', '+m.slice(0,4);
const of=(s,k)=>db.items.filter(i=>i.s===s&&i.k===k).sort((a,b)=>a.d.localeCompare(b.d)||a.id-b.id);
const balance=s=>of(s,'bal').pop()||null;
const inM=(s,k,m)=>of(s,k).filter(i=>i.d.startsWith(m));
const total=a=>a.reduce((t,i)=>t+i.v,0);
const used=(s,m)=>{const a=inM(s,'use',m);return total(a.length?a:inM(s,'day',m))};
const tariff=(s,m)=>{const t=db.set,mo=+m.slice(5,7);if(s==='gas')return[t.gasP,t.gasOver,mo>=4&&mo<=10?100:t.gasNorm];if(s==='el')return[t.elP,t.elOver,t.elNorm];return null};
const cost=(s,q,m)=>{const x=tariff(s,m);if(!x)return 0;const[p,o,n]=x;return Math.min(q,n)*p+Math.max(q-n,0)*o};
const spent=(s,m)=>{if(!tariff(s,m))return total(inM(s,'pay',m));const a=inM(s,'use',m);return a.length&&a.every(i=>isFinite(i.c))?a.reduce((t,i)=>t+i.c,0):cost(s,used(s,m),m)};
/* кунлик харажат: ой бошидан йиғиб борилган ҳажмга қараб тариф поғонаси */
function dayRows(s,m){const by={};for(const i of inM(s,'day',m))by[i.d]=i.v;let cum=0;return Object.keys(by).sort().map(d=>{const before=cost(s,cum,m);cum+=by[d];return{d,v:by[d],sum:cost(s,cum,m)-before}})}
const months=()=>{const set=new Set([today().slice(0,7)]);for(const i of db.items)if(i.k==='use'||i.k==='day'||i.k==='pay')set.add(i.d.slice(0,7));return[...set].sort().reverse()};
const lastData=s=>months().find(m=>used(s,m)>0)||today().slice(0,7);
/* ой охиридаги ҳисоблагич кўрсатгичи: охирги маълум кўрсатгичдан кейинги ойлар сарфи айирилади */
function meterAt(m){const{meter,meterD}=db.set;if(!meter||!meterD||m>meterD.slice(0,7))return null;let v=meter;for(let x=meterD.slice(0,7);x>m;x=shift(x,-1))v-=used('gas',x);return v}
function reach(s,money,already,m){const[p,o,n]=tariff(s,m);if(money<=0||p<=0||o<=0)return 0;const left=Math.max(n-already,0);return money<=left*p?money/p:left+(money-left*p)/o}
function forecast(s){
 const t=today(),m=t.slice(0,7),b=balance(s);if(!b)return null;
 const q=reach(s,b.v,used(s,m),m),day=+t.slice(8);
 const rate=used(s,m)>0&&day>=3?used(s,m)/day:used(s,shift(m,-1))/days(shift(m,-1));
 return{q,rate,left:rate>0?Math.floor(q/rate):null};
}
function line(series,labels,kind,unit){
 const W=360,H=170,top=16,bot=20,all=series.flatMap(s=>s.v).filter(x=>x!=null),max=Math.max(...all,1),n=labels.length,w=W/n;
 const y=v=>H-bot-v/max*(H-bot-top);
 let g=[0,.5,1].map(f=>`<line x1="0" x2="${W}" y1="${y(max*f)}" y2="${y(max*f)}" class="grid"/><text x="${W}" y="${y(max*f)-3}" text-anchor="end">${short(max*f)}</text>`).join('');
 series.forEach((s,k)=>{
  if(kind==='bar'&&k===0)g+=s.v.map((v,i)=>v==null?'':`<rect x="${i*w+w*.15}" y="${y(v)}" width="${w*.7}" height="${Math.max(H-bot-y(v),1.5)}" rx="${Math.min(w*.2,5)}" fill="${s.c}"><title>${labels[i]}: ${num(v)} ${unit}</title></rect>`).join('');
  else{const pts=s.v.map((v,i)=>v==null?null:`${i*w+w/2},${y(v)}`).filter(Boolean);if(pts.length){if(k===0)g+=`<path d="M${pts[0].split(',')[0]},${H-bot} L${pts.join(' L')} L${pts[pts.length-1].split(',')[0]},${H-bot}Z" fill="${s.c}" opacity=".14"/>`;g+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" ${k?'stroke-dasharray="4 4"':''}/>`}}
 });
 const step=n>14?5:1;
 g+=labels.map((l,i)=>i%step?'':`<text x="${i*w+w/2}" y="${H-5}" text-anchor="middle">${l}</text>`).join('');
 return `<svg class="chart" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}
const dayValues=(s,m,inMoney)=>{const a=Array(days(m)).fill(null);for(const r of dayRows(s,m))a[+r.d.slice(8)-1]=inMoney?r.sum:r.v;return a};
const pct=(now,was)=>{if(!was)return '';const p=Math.round((now-was)/was*100);return `<span class="${p>0?'bad':'good'}">${p>0?'▲ +':'▼ '}${p}%</span>`};

function tariffCard(s){
 const m=today().slice(0,7),u=used(s,m),[p,o,n]=tariff(s,m),over=u>n,f=forecast(s);
 return `<div class="card"><button class="rowbtn" data-hist="${s}">${badge(s)}<b>${S[s].n}</b><span class="link">Тарих ${icon('go')}</span></button>
 <div class="meter"><i style="width:${Math.max(Math.min(u/n,1)*100,3)}%;background:${over?'var(--bad)':'var(--good)'}"></i><span>${num(over?o:p)} сўм</span></div>
 <div class="range"><span>0</span><b>${num(u)} ${S[s].u} = ${num(spent(s,m),0)} сўм</b><span>${num(n)} ${S[s].u}</span></div>
 ${f?`<div class="hint">Пулингиз яна <b style="color:${S[s].c}">${num(f.q,0)} ${S[s].u}</b> га етади${f.left!=null?` · тахминан <b>${f.left} кун</b>`:''}</div>${f.left!=null&&f.left<15?`<div class="warn">⚠ Пул тугаяпти. 30 кунга яна тахминан ${num(Math.max(cost(s,used(s,m)+f.rate*30,m)-cost(s,used(s,m),m)-balance(s).v,0),0)} сўм керак</div>`:''}`:'<div class="hint">Баланс киритилмаган</div>'}</div>`;
}
const views={
home(){
 let h=`<header><div><h1>${esc(db.set.name)}</h1><small>${cabAt?'Янгиланган: '+new Date(cabAt).toLocaleString('ru-RU'):'Уй ҳисоби'}</small></div>${typeof chrome!=='undefined'&&chrome.storage?'<a class="round" target="_blank" title="Кабинетдан янгилаш" href="https://cabinetaskug.hududgaz.uz/#/my-cabinet">↻</a>':''}</header>`;
 const g=balance('gas');
 h+=`<div class="hero"><small>Газ ҳисобидаги пул</small><div>${g?num(g.v):'—'} <em>сўм</em></div>${g?`<small>${dm(g.d)} ҳолатига</small>`:''}</div>`;
 h+='<div class="card list">'+Object.keys(S).map(s=>{const b=balance(s);return `<button class="rowbtn" data-hist="${s}">${badge(s)}<span>${S[s].n}</span>${b?`<b class="${b.v<0?'bad':''}">${num(b.v)} <em>сўм</em></b>`:'<span class="link">Қўшиш +</span>'}</button>`}).join('')+'</div>';
 h+=accounts()+`<h2>${M[+today().slice(5,7)-1]} истеъмоли</h2>`+tariffCard('gas')+tariffCard('el');
 return h;
},
stats(){
 const m=month||lastData('gas'),prev=shift(m,-1);
 const parts=Object.keys(S).map(s=>({s,v:spent(s,m)})).filter(x=>x.v>0),sum=parts.reduce((t,x)=>t+x.v,0),was=Object.keys(S).reduce((t,s)=>t+spent(s,prev),0);
 const rows=dayRows('gas',m),cur=+m===0?0:(m===today().slice(0,7)?+today().slice(8):days(m)),avg=sum/Math.max(cur,1),last=rows[rows.length-1];
 let h=`<header><div><h1>Таҳлил</h1><small>${mname(m)}</small></div><select data-pick="month">${months().map(x=>`<option value="${x}" ${x===m?'selected':''}>${mname(x)}</option>`).join('')}</select></header>`;
 h+=`<div class="two"><div class="card c"><small>Жами харажат</small><div class="big">${num(sum,0)}</div>${pct(sum,was)}<small>${M[+prev.slice(5)-1]}га нисбатан</small></div>
 <div class="card c"><small>${last?'Газ, '+dm(last.d):'Охирги кун'}</small><div class="big">${last?num(last.sum,0):'—'}</div>${last?pct(last.v,total(inM('gas','day',m))/rows.length):''}<small>ўртача кунликка нисбатан</small></div></div>`;
 h+=`<div class="card"><small>Ўртача кунлик харажат</small><div class="big" style="color:${S.gas.c}">${num(avg,0)} сўм</div>
 ${rows.length?`<div class="legend"><span><i style="background:${S.gas.c}"></i>${M[+m.slice(5)-1]}</span><span><i style="background:var(--mut)"></i>${M[+prev.slice(5)-1]}</span></div>`+line([{v:dayValues('gas',m,true),c:S.gas.c},{v:dayValues('gas',prev,true).slice(0,days(m)),c:'var(--mut)'}],Array.from({length:days(m)},(_,i)=>i+1),'line','сўм'):'<div class="empty">Бу ой учун кунлик маълумот йўқ</div>'}</div>`;
 if(sum){let a=0;const ring=parts.map(x=>{const p=x.v/sum*100,o=`<circle r="15.915" cx="21" cy="21" fill="none" stroke="${S[x.s].c}" stroke-width="7" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${25-a}"/>`;a+=p;return o}).join('');
  h+=`<div class="card"><small>Харажат таркиби</small><div class="donut"><svg viewBox="0 0 42 42">${ring}</svg><div>${parts.map(x=>`<div><i style="background:${S[x.s].c}"></i>${S[x.s].n}<b>${Math.round(x.v/sum*100)}%</b></div>`).join('')}</div></div></div>`}
 const y=m.slice(0,4),yv=M.map((_,i)=>spent('gas',y+'-'+String(i+1).padStart(2,'0'))),yt=yv.reduce((a,b)=>a+b,0),maxI=yv.indexOf(Math.max(...yv)),qt=M.reduce((t,_,i)=>t+used('gas',y+'-'+String(i+1).padStart(2,'0')),0);
 if(yt)h+=`<div class="card"><small>${y} йил якуни · газ</small><div class="facts"><div><b>${num(qt,0)} м³</b><small>жами сарф</small></div><div><b>${short(yt)}</b><small>жами сўм</small></div><div><b>${M[maxI]}</b><small>энг қиммат ой</small></div></div></div>`;
 return h;
},
hist(){
 const s=sel,x=S[s],measured=!!x.u;
 let h=`<header><button class="round" data-tab="home" aria-label="Орқага">${icon('back')}</button><h1 class="mid">${x.n}</h1>${tariff(s,today())?`<button class="sw ${money?'on':''}" data-a="money">сўм<i></i></button>`:'<span class="round ghost"></span>'}</header>`;
 const b=balance(s);
 h+=`<div class="card rowline">${badge(s)}<div><small>Баланс</small><div class="big">${b?num(b.v)+' сўм':'—'}</div></div></div>`;
 if(measured){
  const dayMonths=months().filter(m=>inM(s,'day',m).length),m=month&&dayMonths.includes(month)?month:dayMonths[0];
  const years=[...new Set(months().map(v=>+v.slice(0,4)))],yr=year||+lastData(s).slice(0,4),asMoney=money&&!!tariff(s,today());
  h+=`<div class="seg"><button data-mode="d" class="${mode==='d'?'on':''}">Кунлик</button><button data-mode="m" class="${mode==='m'?'on':''}">Ойлик</button></div>`;
  h+=`<div class="tools">${mode==='d'?`<select data-pick="month">${dayMonths.map(v=>`<option value="${v}" ${v===m?'selected':''}>${mname(v)}</option>`).join('')||'<option>—</option>'}</select>`:`<select data-pick="year">${years.map(v=>`<option ${v===yr?'selected':''}>${v}</option>`).join('')}</select>`}<span><button data-kind="bar" class="${kind==='bar'?'on':''}">Устун</button><button data-kind="line" class="${kind==='line'?'on':''}">Чизиқ</button></span></div>`;
  if(mode==='d'){
   if(!m)return h+'<div class="card empty">Кунлик маълумот йўқ</div>';
   const rows=dayRows(s,m).reverse(),q=used(s,m);
   h+=`<div class="card"><div class="big">${asMoney?num(spent(s,m),0)+' сўм':num(q)+' '+x.u}</div><small>${mname(m)}</small>${line([{v:dayValues(s,m,asMoney),c:x.c}],Array.from({length:days(m)},(_,i)=>i+1),kind,asMoney?'сўм':x.u)}</div>`;
   h+='<div class="card table"><div class="th"><span>Истеъмол</span><span>Харажат</span></div>'+rows.map(r=>`<div class="tr"><div><small>${dm(r.d)}</small>${r.v?`<b>${num(r.v)} ${x.u}</b>`:'<b class="bad">Ўзгариш қайд этилмаган</b>'}</div><span class="link">${num(r.sum,0)} сўм</span></div>`).join('')+'</div>';
  }else{
   const keys=M.map((_,i)=>yr+'-'+String(i+1).padStart(2,'0')),vals=keys.map(k=>used(s,k)>0?(asMoney?spent(s,k):used(s,k)):null);
   h+=`<div class="card"><div class="big">${asMoney?num(keys.reduce((t,k)=>t+spent(s,k),0),0)+' сўм':num(keys.reduce((t,k)=>t+used(s,k),0))+' '+x.u}</div><small>${yr} йил</small>${line([{v:vals,c:x.c}],M.map(v=>v.slice(0,3)),kind,asMoney?'сўм':x.u)}</div>`;
   const rows=keys.filter(k=>used(s,k)>0).reverse();
   h+='<div class="card table"><div class="th"><span>'+(s==='gas'?'Ҳисоблагич кўрсатгичи':'Ой')+'</span><span>Истеъмол / Харажат</span></div>'+(rows.map(k=>{const r=s==='gas'?meterAt(k):null;return `<div class="tr"><div><small>${M[+k.slice(5)-1]}</small><b>${r!=null?num(r,0):yr}</b></div><div class="r"><b>${num(used(s,k))} ${x.u}</b><span class="link">${num(spent(s,k),0)} сўм</span></div></div>`}).join('')||'<div class="empty">Маълумот йўқ</div>')+'</div>';
  }
 }else{
  const rows=db.items.filter(i=>i.s===s).sort((a,b)=>b.d.localeCompare(a.d));
  h+='<div class="card table">'+(rows.map(i=>`<div class="tr"><div><small>${dm(i.d)}</small><b>${i.k==='pay'?'Тўлов':'Баланс'}</b></div><span>${num(i.v)} сўм</span></div>`).join('')||'<div class="empty">Ёзув йўқ</div>')+'</div>';
 }
 return h+'<button class="main" data-tab="add">+ Маълумот киритиш</button>';
},
pay(){
 const rows=db.items.filter(i=>i.k==='pay').sort((a,b)=>b.d.localeCompare(a.d));
 return `<header><h1>Тўловлар</h1></header><div class="card table">${rows.map(i=>`<div class="tr rowline">${badge(i.s)}<div><b>${S[i.s].n}</b><small>${dm(i.d)}</small></div><b>${num(i.v)} сўм</b></div>`).join('')||'<div class="empty">Тўловлар тарихи бўш. Тўлов кабинетдан олинади ёки қўлда киритилади.</div>'}</div><button class="main" data-tab="add">+ Тўлов киритиш</button>`;
},
add(){
 return `<header><h1>Киритиш</h1></header><div class="card"><label>Хизмат</label><select id="s">${Object.keys(S).map(s=>`<option value="${s}" ${s===sel?'selected':''}>${S[s].n}</option>`).join('')}</select>
 <label>Нима</label><select id="k"><option value="bal">Ҳозирги баланс (сўм)</option><option value="use">Ойлик сарф (м³ ёки кВт)</option><option value="day">Кунлик сарф (м³ ёки кВт)</option><option value="pay">Тўлов (сўм)</option></select>
 <label>Қиймат (қарз бўлса минус билан)</label><input id="v" inputmode="decimal"><label>Сана</label><input id="d" type="date" value="${today()}">
 <button class="main" data-a="add">Сақлаш</button><div class="${msg.startsWith('✓')?'good':'bad'}">${msg}</div></div>`;
},
set(){
 const f=(k,t,type='numeric')=>`<label>${t}</label><input data-set="${k}" inputmode="${type}" value="${esc(db.set[k])}">`;
 return `<header><h1>Созлама</h1></header><div class="card">${f('name','Уй номи','text')}</div>
 <div class="card"><b>Ҳисоб рақамлар</b>${ACC.map(([k,,t])=>f(k,t,'text')).join('')}</div>
 <div class="card"><b>Газ тарифи</b>${f('gasP','Норма ичида, сўм/м³')}${f('gasOver','Нормадан ортиқ, сўм/м³')}${f('gasNorm','Қишки ойлик норма, м³ (апрель–октябрда 100)')}</div>
 <div class="card"><b>Свет тарифи</b>${f('elP','Норма ичида, сўм/кВт')}${f('elOver','Нормадан ортиқ, сўм/кВт')}${f('elNorm','Ойлик норма, кВт')}</div>
 ${ext?`<div class="card"><b>Telegram бот</b>${f('botUrl','Боғлаш манзили: https://….workers.dev/sync?k=КОД','url')}</div>`:''}
 <div class="card"><b>Захира нусха</b><label>Маълумот файлини танланг</label><input type="file" id="file" accept=".json,.txt"><label>Нусха матни</label><textarea id="bk" rows="4">${esc(JSON.stringify(db))}</textarea><button class="main" data-a="load">Матндан тиклаш</button><div class="bad">${msg}</div></div>`;
}};
function render(){
 $('app').innerHTML=(saved?'':'<div class="card bad">Бу ойнада маълумот сақланмайди.</div>')+views[tab]();
 $('nav').innerHTML=[['home','Уйим','home'],['stats','Таҳлил','chart'],['pay','Тўлов','card'],['add','Киритиш','drop'],['set','Созлама','gear']].map(([k,t,i])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${k==='add'?'<span class="plus">+</span>':icon(i)}<span>${t}</span></button>`).join('');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset;msg='';
 if(a.copy){navigator.clipboard?.writeText(db.set[a.copy]).then(()=>{b.textContent='✓'},()=>{b.textContent='Бўлмади'});return}
 if(a.tab){tab=a.tab;scrollTo(0,0)}
 else if(a.hist){sel=a.hist;tab='hist';month='';year=0;scrollTo(0,0)}
 else if(a.mode)mode=a.mode;
 else if(a.kind)kind=a.kind;
 else if(a.a==='money')money=!money;
 else if(a.a==='add'){
  const s=$('s').value,k=$('k').value,v=Number($('v').value.replace(/\s/g,'').replace(',','.')),d=$('d').value;sel=s;
  if($('v').value.trim()===''||!isFinite(v)||!d)msg='Қиймат ва санани тўғри ёзинг';
  else if(k!=='bal'&&v<0)msg='Сарф ва тўлов манфий бўлмайди';
  else if((k==='use'||k==='day')&&!S[s].u)msg='Бу хизматда сарф ўлчанмайди';
  else{db.items.push({id:Date.now(),s,k,v,d});save();msg='✓ Сақланди: '+S[s].n+' '+num(v)}
 }
 else if(a.a==='load'){try{const x=JSON.parse($('bk').value);if(!valid(x))throw 0;adopt(x);save();tab='home'}catch(_){msg='Матн нотўғри'}}
 else return;
 render();
});
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='file'){const f=t.files[0];if(f)f.text().then(v=>{$('bk').value=v;document.querySelector('[data-a=load]').click()});return}
 if(t.dataset.pick){if(t.dataset.pick==='month')month=t.value;else year=+t.value;render();return}
 const k=t.dataset.set;if(!k)return;
 if(typeof db.set[k]==='string'){db.set[k]=t.value.trim();save();if(k==='botUrl'&&ext){chrome.storage.local.set({botUrl:db.set.botUrl});save()}return}
 const v=Number(t.value);if(isFinite(v)&&v>=0){db.set[k]=v;save()}
});
/* Ҳудудгаз кабинетидан кенгайтма йиққан маълумот */
const ext=typeof chrome!=='undefined'&&chrome.storage&&chrome.storage.local;
function merge(c){
 if(!c||!c.at)return;cabAt=c.at;
 const auto=[];let n=1;const put=(k,v,d,x={})=>auto.push({id:9e12+n++,s:'gas',k,v,d,a:1,...x});
 for(const[d,v]of Object.entries(c.day||{}))put('day',v,d);
 for(const[m,o]of Object.entries(c.mon||{}))put('use',o.v,m+'-01',{c:o.c});
 for(const p of Object.values(c.pay||{}))put('pay',p.v,p.d);
 if(c.bal)put('bal',c.bal.v,c.bal.d);
 const key=i=>i.s+i.k+i.d+(i.k==='pay'?'/'+i.v:''),keys=new Set(auto.map(key));
 db.items=db.items.filter(i=>!i.a&&!i.demo&&!keys.has(key(i))).concat(auto);
 const r=Object.keys(c.rd||{}).sort().pop();if(r&&r>=db.set.meterD){db.set.meter=c.rd[r];db.set.meterD=r}
 save();
}
/* мини апп: эгасининг маълумоти ўз ботидан олинади */
const tg=typeof window!=='undefined'&&window.Telegram?.WebApp?.initData;
if(tg&&window.BOT_API)fetch(window.BOT_API+'/data',{headers:{'x-tg-init':tg}}).then(r=>r.ok?r.json():null).then(x=>{
 if(!x)return;if(x.db&&valid(x.db))adopt(x.db);if(x.cab)merge(x.cab);save();render();
}).catch(()=>{});
if(ext){chrome.storage.local.get('cab',r=>{merge(r.cab);render()});chrome.storage.onChanged.addListener(ch=>{if(ch.cab){merge(ch.cab.newValue);render()}})}
render();
