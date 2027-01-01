// "Уй ҳисоби" Telegram боти — Cloudflare Worker.
// Керак: Secret BOT_TOKEN, Secret KOD (ўзингиз ўйлаган узун сўз), KV binding DB.
const T={gas:{n:'Газ',i:'🔥',u:'м³',p:1100,o:2000,norm:m=>m>=4&&m<=10?100:500},el:{n:'Свет',i:'⚡',u:'кВт',p:650,o:900,norm:()=>200}};
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
const now=()=>new Date(Date.now()+5*3600e3); // Тошкент вақти
const mon=()=>now().toISOString().slice(0,7);
const cost=(s,q)=>{const t=T[s],n=t.norm(+mon().slice(5));return Math.min(q,n)*t.p+Math.max(q-n,0)*t.o};
const reach=(s,money,used=0)=>{const t=T[s],left=Math.max(t.norm(+mon().slice(5))-used,0);if(money<=0)return 0;return money<=left*t.p?money/t.p:left+(money-left*t.p)/t.o};
const KB={keyboard:[['📊 Дашборд','📈 Диаграмма'],['🔥 Газ','⚡ Свет'],['ℹ️ Ёрдам']],resize_keyboard:true};
const OPEN={inline_keyboard:[[{text:'📊 Дашбордни очиш',web_app:{url:'https://hasanovazim70-gif.github.io/uy-hisobi/'}}]]};
const HELP=`Нима қила оламан:

• Балансни ёзинг: газ 500000  ёки  свет 300000
• Газ ҳисоблагичидаги рақамни ёзинг: кўрсатгич 24284
  (ҳар кун ёки ҳафтада ёзсангиз, график чиқади)
• 📈 Диаграмма · 📊 Дашборд
• Пул неча кубга етади: 500000
• Неча сўм бўлади: куб 300  ёки  квт 150
• 🔥 Газ / ⚡ Свет: қолдиқ ва неча кунга етиши

Эгаси учун: /ulash КОД — кенгайтмадан келган маълумотни кўриш.`;

const send=(env,chat_id,text,markup=KB)=>fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id,text,reply_markup:markup})});
const get=async(env,k)=>JSON.parse(await env.DB.get(k)||'null');

// қўлда ёзилган кўрсатгичлар орасидаги фарқ кунларга тенг тақсимланади
const fromReadings=rd=>{const day={},k=Object.keys(rd||{}).sort();for(let i=1;i<k.length;i++){const a=Date.parse(k[i-1]),b=Date.parse(k[i]),n=Math.round((b-a)/864e5),per=(rd[k[i]]-rd[k[i-1]])/n;for(let d=1;d<=n;d++)day[new Date(a+d*864e5).toISOString().slice(0,10)]=Math.round(per*100)/100}return day};
// фойдаланувчининг ўз ёзганлари + (эгаси бўлса) кабинетдан келгани
function view(user,cab){
  const day={...fromReadings(user.rd),...cab?.day},mo={};
  for(const[d,v]of Object.entries(day))mo[d.slice(0,7)]=(mo[d.slice(0,7)]||0)+v;
  for(const[m,o]of Object.entries({...user.hist?.mon,...cab?.mon}))mo[m]=o.v;
  const bal=cab?.bal||(user.gas!=null?{v:user.gas,d:user.gasD||now().toISOString().slice(0,10)}:undefined);
  return{day,mo,bal,rd:{...user.rd,...cab?.rd}};
}
const bars=(rows)=>{const max=Math.max(...rows.map(r=>r[1]),1);return rows.map(([l,v])=>`${l} ${'▇'.repeat(Math.max(Math.round(v/max*12),v>0?1:0))} ${fmt(v)}`).join('\n')};
function chart(v){
  const m=Object.keys(v.mo).sort().slice(-12),d=Object.keys(v.day).sort().slice(-10);
  if(!m.length)return 'Диаграмма учун маълумот йўқ.\n\nГаз ҳисоблагичидаги рақамни ёзинг, масалан: кўрсатгич 24284\nЭртага ёки кейинроқ яна ёзсангиз, сарф ҳисоблаб чиқилади.';
  const y=years(v.mo);
  return (y.length>1?'📆 Газ, йиллар бўйича (м³)\n'+bars(y)+'\n\n':'')+'📈 Газ, ойлар бўйича (м³)\n'+bars(m.map(k=>[k.slice(5)+'.'+k.slice(2,4),v.mo[k]]))+(d.length?'\n\n📅 Охирги кунлар (м³)\n'+bars(d.map(k=>[k.slice(8)+'.'+k.slice(5,7),v.day[k]])):'');
}

// йиллик жами (тарих юкланган бўлса)
const years=mo=>{const y={};for(const[m,v]of Object.entries(mo))y[m.slice(0,4)]=(y[m.slice(0,4)]||0)+v;return Object.keys(y).sort().map(k=>[k,y[k]])};

// ботга юборилган тарих файлидан фақат газ сарфи ва тўловлари олинади
async function history(env,doc){
  if(!/\.json$/i.test(doc.file_name||'')||doc.file_size>2e5)return null;
  const f=await(await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/getFile?file_id=${encodeURIComponent(doc.file_id)}`)).json();
  if(!f.ok)return null;
  let x;try{x=await(await fetch(`https://api.telegram.org/file/bot${env.BOT_TOKEN}/${f.result.file_path}`)).json()}catch(e){return null}
  const mon={},pay={};
  for(const i of Array.isArray(x?.items)?x.items:[]){
    if(i?.s!=='gas'||!Number.isFinite(i.v)||!/^\d{4}-\d\d-\d\d$/.test(i.d))continue;
    if(i.k==='use')mon[i.d.slice(0,7)]={v:i.v,c:Number.isFinite(i.c)?i.c:undefined};
    if(i.k==='pay')pay[i.d]={v:i.v,d:i.d};
  }
  return Object.keys(mon).length?{mon,pay}:null;
}

// охирги 7 кунлик ўртача сарф
const rate=cab=>{const v=Object.keys(cab?.day||{}).sort().slice(-7).map(d=>cab.day[d]);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0};

function report(s,user,cab){
  const t=T[s],c=user.owner&&s==='gas'?cab:null;
  const money=c?.bal?c.bal.v:user[s];
  if(money==null)return `${t.i} ${t.n}: баланс киритилмаган.\nЁзинг: ${s==='gas'?'газ':'свет'} 500000`;
  const used=c?.mon?.[mon()]?.v||0,q=reach(s,money,used),r=c?rate(c):0;
  let h=`${t.i} ${t.n}\nҲисобда: ${fmt(money)} сўм${c?.bal?` (${c.bal.d})`:''}\nЕтади: ${fmt(q)} ${t.u}`;
  if(r>0)h+=`\nКунига ~${fmt(r)} ${t.u} сарфда: ${Math.floor(q/r)} кунга`;
  if(c){const m=Object.keys(c.mon||{}).sort().pop();if(m)h+=`\n${m} ойида: ${fmt(c.mon[m].v)} ${t.u} = ${fmt(c.mon[m].c)} сўм`;
    const d=Object.keys(c.day||{}).sort().slice(-5).reverse();if(d.length)h+='\n\nОхирги кунлар:\n'+d.map(x=>`${x}: ${fmt(c.day[x])} м³`).join('\n')}
  return h;
}

async function handle(env,msg){
  const id=msg.chat.id,text=(msg.text||'').trim(),low=text.toLowerCase();
  const user=await get(env,'u'+id)||{};
  const number=x=>Number(x.replace(/[\s']/g,'').replace(',','.'));
  let m;
  if(m=text.match(/^\/ulash\s+(\S+)/)){
    if(!env.KOD||m[1]!==env.KOD)return send(env,id,'Код нотўғри.');
    user.owner=true;await env.DB.put('u'+id,JSON.stringify(user));await env.DB.put('owner',String(id));
    return send(env,id,'✅ Уланди. Энди кабинетдан келган маълумот шу ерда кўринади.');
  }
  const cab=user.owner?await get(env,'cab'):null;
  if(msg.document){
    const h=await history(env,msg.document);
    if(!h)return send(env,id,'Бу файлни ўқиб бўлмади.');
    user.hist={mon:{...user.hist?.mon,...h.mon},pay:{...user.hist?.pay,...h.pay}};await env.DB.put('u'+id,JSON.stringify(user));
    await send(env,id,`✅ Тарих юкланди: ${Object.keys(h.mon).length} ой.`);
    return send(env,id,chart(view(user,cab)));
  }
  if(m=low.match(/^(?:кўрсатгич|курсатгич|курсаткич|кўрсаткич|ҳисоблагич)\s+([\d\s.,']+)$/)){
    const v=number(m[1]),d=now().toISOString().slice(0,10);if(!isFinite(v))return send(env,id,'Рақамни тўғри ёзинг.');
    const prev=Object.keys(user.rd||{}).sort().filter(x=>x<d).pop();
    if(prev&&v<user.rd[prev])return send(env,id,`Бу аввалги кўрсатгичдан (${fmt(user.rd[prev])}) кичик. Қайта текширинг.`);
    user.rd={...user.rd,[d]:v};await env.DB.put('u'+id,JSON.stringify(user));
    return send(env,id,prev?`✅ Сақланди: ${fmt(v)}\n${prev} дан бери сарф: ${fmt(v-user.rd[prev])} м³ ≈ ${fmt(cost('gas',v-user.rd[prev]))} сўм`:`✅ Сақланди: ${fmt(v)}\nЭртага яна ёзинг, сарфни ҳисоблаб бераман.`);
  }
  if(low.includes('дашборд'))return send(env,id,'Графиклар ва жадваллар шу ерда:',OPEN);
  if(low.includes('диаграмма'))return send(env,id,chart(view(user,cab)));
  if(/^\d{10}$/.test(low))return send(env,id,'Бу ҳисоб рақамга ўхшайди. Ҳисоб рақамнинг ўзи билан маълумот олиб бўлмайди.\nГаз балансини ёзинг (газ 500000) ёки ҳисоблагич рақамини (кўрсатгич 24284).');
  if(low==='/start'){await send(env,id,HELP);return send(env,id,'Дашборд:',OPEN)}
  if(m=low.match(/^(газ|свет)\s+(-?[\d\s.,']+)$/)){
    const s=m[1]==='газ'?'gas':'el',v=number(m[2]);if(!isFinite(v))return send(env,id,'Рақамни тўғри ёзинг.');
    user[s]=v;if(s==='gas')user.gasD=now().toISOString().slice(0,10);await env.DB.put('u'+id,JSON.stringify(user));return send(env,id,report(s,user,cab));
  }
  if(m=low.match(/^(куб|квт)\s+([\d\s.,']+)$/)){
    const s=m[1]==='куб'?'gas':'el',q=number(m[2]);if(!isFinite(q))return send(env,id,'Рақамни тўғри ёзинг.');
    return send(env,id,`${T[s].i} ${fmt(q)} ${T[s].u} ≈ ${fmt(cost(s,q))} сўм (шу ой тарифида)`);
  }
  if(/^[\d\s']+$/.test(low)&&number(low)>0){const v=number(low);return send(env,id,`${fmt(v)} сўм:\n🔥 ${fmt(reach('gas',v))} м³ газ\n⚡ ${fmt(reach('el',v))} кВт свет\n(ой бошидан ҳисобланганда)`)}
  if(low.includes('газ'))return send(env,id,report('gas',user,cab));
  if(low.includes('свет'))return send(env,id,report('el',user,cab));
  if(low.includes('ҳисобим'))return send(env,id,report('gas',user,cab)+'\n\n'+report('el',user,null));
  return send(env,id,HELP);
}

const hookSecret=async env=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('hook'+env.BOT_TOKEN)))].map(b=>b.toString(16).padStart(2,'0')).join('');

const APP='https://hasanovazim70-gif.github.io';
const hmac=async(key,data)=>new Uint8Array(await crypto.subtle.sign('HMAC',await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['sign']),new TextEncoder().encode(data)));
// Telegram мини апп имзоси (initData) текширилади; маълумот фақат эгасига берилади
async function tgUser(env,init){
  const p=new URLSearchParams(init),hash=p.get('hash');p.delete('hash');
  const check=[...p.entries()].map(([k,v])=>k+'='+v).sort().join('\n');
  const key=await hmac(new TextEncoder().encode('WebAppData'),env.BOT_TOKEN);
  const sign=[...await hmac(key,check)].map(b=>b.toString(16).padStart(2,'0')).join('');
  if(sign!==hash||Date.now()/1000-Number(p.get('auth_date'))>86400)return null;
  return JSON.parse(p.get('user')||'null');
}

export default{
  async fetch(req,env){
    const url=new URL(req.url);
    if(url.pathname==='/setup'){
      const r=await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/setWebhook`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url:url.origin+'/tg',secret_token:await hookSecret(env)})});
      return new Response(await r.text());
    }
    if(url.pathname==='/tg'&&req.method==='POST'){
      if(req.headers.get('x-telegram-bot-api-secret-token')!==await hookSecret(env))return new Response('no',{status:403});
      const u=await req.json();if(u.message)await handle(env,u.message);return new Response('ok');
    }
    if(url.pathname==='/data'){
      const h={'access-control-allow-origin':APP,'access-control-allow-headers':'x-tg-init'};
      if(req.method==='OPTIONS')return new Response(null,{headers:h});
      const user=await tgUser(env,req.headers.get('x-tg-init')||''),owner=await env.DB.get('owner');
      if(!user)return new Response('no',{status:403,headers:h});
      // ҳар ким фақат ўз маълумотини олади; кабинет маълумоти фақат эгасига
      const own=String(user.id)===owner,u=await get(env,'u'+user.id)||{},cab=own?await get(env,'cab'):null,v=view(u,cab);
      return Response.json({db:own?await get(env,'db'):null,cab:{at:Date.now(),day:v.day,rd:v.rd,bal:v.bal,mon:{...u.hist?.mon,...cab?.mon},pay:{...u.hist?.pay,...cab?.pay}}},{headers:h});
    }
    if(url.pathname==='/sync'&&req.method==='POST'){
      if(!env.KOD||url.searchParams.get('k')!==env.KOD)return new Response('no',{status:403});
      const c=await req.json(),old=await get(env,'cab')||{};
      if(c.db)await env.DB.put('db',JSON.stringify(c.db));
      await env.DB.put('cab',JSON.stringify({at:Date.now(),bal:c.bal||old.bal,day:{...old.day,...c.day},mon:{...old.mon,...c.mon},rd:{...old.rd,...c.rd},pay:{...old.pay,...c.pay}}));
      return new Response('ok');
    }
    return new Response('Уй ҳисоби боти ишлаяпти');
  },
  // ихтиёрий: Cron "0 4 * * *" (Тошкентда 09:00) қўшилса, пул тугаётганда огоҳлантиради
  async scheduled(_,env){
    const id=await env.DB.get('owner'),c=await get(env,'cab');if(!id||!c?.bal)return;
    const r=rate(c),days=r>0?reach('gas',c.bal.v,c.mon?.[mon()]?.v||0)/r:99;
    if(days<7)await send(env,id,`⚠️ Газ пули тахминан ${Math.floor(days)} кунга қолди.\n`+report('gas',{owner:true},c));
  }
};
