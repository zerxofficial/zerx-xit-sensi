(()=>{'use strict';
/* ZERX XIT control panel. No credentials, keys or emails live in this file: the admin login is created on first run
   and kept on the server as a salted scrypt hash. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let csrf='',D=null,LV=null,page='dash',poll=0,tt,devQ='',genQ='',editId='';
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)};
async function A(p,b,raw){const o={method:b===undefined?'GET':'POST',credentials:'same-origin',headers:{}};if(csrf)o.headers['X-CSRF']=csrf;
 if(b!==undefined){if(raw){o.body=b;o.headers['Content-Type']='application/octet-stream'}else{o.body=JSON.stringify(b);o.headers['Content-Type']='application/json'}}
 const r=await fetch('/api/admin/'+p,o);let j={};try{j=await r.json()}catch{}if(!r.ok){const e=new Error(j.error||'Request failed');e.status=r.status;throw e}return j}
const IC={grid:'M3 3h8v8H3zM13 3h8v5h-8zM13 11h8v10h-8zM3 14h8v7H3z',target:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM12 1v4M12 19v4M1 12h4M19 12h4',phone:'M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2zM11 18h2',shield:'M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z',mega:'M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM15 8a5 5 0 010 8M18 5a9 9 0 010 14',share:'M18 8a3 3 0 100-6 3 3 0 000 6zM6 15a3 3 0 100-6 3 3 0 000 6zM18 22a3 3 0 100-6 3 3 0 000 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',upload:'M12 15V3M7 8l5-5 5 5M4 17v4h16v-4',spark:'M12 3l2.2 6.3L21 12l-6.8 2.7L12 21l-2.2-6.3L3 12l6.8-2.7z',sliders:'M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M14 4v4M8 10v4M16 16v4',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',out:'M9 4H4v16h5M15 8l5 4-5 4M20 12H9',menu:'M4 7h16M4 12h16M4 17h16',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',link:'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1'};
const ico=(k,s=20)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const N=n=>(+n||0).toLocaleString('en-US'),ago=t=>{const s=Math.max(0,Math.round((Date.now()-t)/1e3));return s<60?s+'s ago':s<3600?Math.round(s/60)+'m ago':s<86400?Math.round(s/3600)+'h ago':Math.round(s/86400)+'d ago'};
const mono=n=>String(n).replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase()||'?',tierOf=g=>g>=80?'Flagship':g>=50?'Mid-range':'Entry-level';
const app=()=>$('#app');
/* ---------------- login / first-run ---------------- */
function login(setup,needsTok){
 app().innerHTML=`<div class="lg"><svg class="gh a" viewBox="0 0 64 64"><use href="#zm" width="64" height="64"/></svg><svg class="gh b" viewBox="0 0 64 64"><use href="#zm" width="64" height="64"/></svg><div class="dots"></div>
 <svg class="mark" viewBox="0 0 64 64" role="img" aria-label="ZERX XIT"><use href="#zm" width="64" height="64"/></svg><h1>ZERX XIT</h1><div class="sub">CONTROL PANEL</div>
 ${setup?`<div class="first"><b>FIRST RUN</b>The username and password you enter now become the admin login. After this step the sign-up is locked for good and nothing is stored in the site code.</div>`:''}
 <form id="lf" novalidate><label class="fl" for="u">Username</label><div class="cw cut"><div class="in"><input id="u" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="32" required></div></div>
 <label class="fl" for="p">Password</label><div class="cw cut"><div class="in"><input id="p" type="password" autocomplete="${setup?'new-password':'current-password'}" maxlength="128" required><button type="button" class="eye" id="eye" aria-label="Show password">${ico('eye',20)}</button></div></div>
 ${setup?`<div class="meter"><span id="mt"></span></div>`:''}
 ${needsTok?`<label class="fl" for="t">Setup token</label><div class="cw cut"><div class="in"><input id="t" type="password" autocomplete="off" required></div></div>`:''}
 <div class="err" id="le" role="alert"></div><button class="go" id="gb" type="submit">${setup?'CREATE ADMIN &amp; LOCK':'SIGN IN'}</button></form><div class="foot">RESTRICTED ACCESS</div></div>`;
 $('#eye').onclick=()=>{const p=$('#p');p.type=p.type==='password'?'text':'password'};
 if(setup)$('#p').oninput=()=>{const v=$('#p').value;const s=Math.min(v.length,16)/16*50+(/[a-z]/.test(v)&&/[A-Z]/.test(v)?15:0)+(/\d/.test(v)?15:0)+(/[^A-Za-z0-9]/.test(v)?20:0),m=$('#mt');m.style.width=Math.min(100,s)+'%';m.style.background=s<45?'#e5262d':s<75?'#e8b030':'#4ade80'};
 $('#lf').onsubmit=async e=>{e.preventDefault();const er=$('#le'),b=$('#gb');er.textContent='';const u=$('#u').value.trim(),p=$('#p').value;
  if(!u||!p){er.textContent='Enter your username and password.';return}
  if(setup&&p.length<10){er.textContent='Use a password of at least 10 characters.';return}
  b.disabled=true;try{const r=await A(setup?'setup':'login',{user:u,pass:p,token:$('#t')?$('#t').value:undefined});csrf=r.csrf;await start()}catch(x){er.textContent=x.message;b.disabled=false}}}
/* ---------------- shell ---------------- */
const NAV=[['Main',[['dash','Dashboard','grid'],['sensi','Sensi generator','target']]],['Manage',[['dev','Devices','phone'],['ver','Verification','shield']]],['Growth',[['ann','Announcements','mega'],['ref','Referrals','share']]],['Content',[['files','Files','upload'],['ai','AI engine','spark']]],['Settings',[['site','Site & branding','sliders'],['acct','Account','user']]]];
const TITLES={dash:['Dashboard','Live activity across the site'],sensi:['Sensi generator','What visitors generate and on which phones'],dev:['Devices','Add phones that are missing from the database'],ver:['Verification','Share gate, code and restricted devices'],ann:['Announcements','Messages shown at the top of the site'],ref:['Referrals','Where visitors come from'],files:['Files','Downloads visitors unlock'],ai:['AI engine','Gemini fine-tunes each profile'],site:['Site & branding','Title, links, logo and effects'],acct:['Account','Your admin login and security']};
function shell(){
 app().innerHTML=`<div class="top"><svg class="zm" viewBox="0 0 64 64"><use href="#zm" width="64" height="64"/></svg><b>ZERX XIT</b><span class="sp"></span><span class="live" id="lv2"><i></i>LIVE</span><button class="mb" id="mb" aria-label="Menu">${ico('menu')}</button></div>
 <div class="sh"><nav class="sb" id="sb" aria-label="Main"><div class="brand"><svg viewBox="0 0 64 64"><use href="#zm" width="64" height="64"/></svg><div><b>ZERX XIT</b><small>CONTROL PANEL</small></div></div>
 ${NAV.map(([g,it])=>`<div class="grp">${g}</div>`+it.map(([k,n,i])=>`<button class="nv" data-go="${k}" ${k===page?'aria-current="page"':''}>${ico(i)}<span>${n}</span>${k==='dev'&&D&&D.devices.length?`<span class="ct">${D.devices.length}</span>`:''}${k==='ver'&&D&&D.locks.length?`<span class="ct">${D.locks.length}</span>`:''}</button>`).join('')).join('')}
 <div class="sbf"><a class="nv" href="/" target="_blank" rel="noopener">${ico('link')}<span>View site</span></a><button class="nv" data-go="out">${ico('out')}<span>Sign out</span></button></div></nav><main class="main" id="main"></main></div>`;
 $('#mb').onclick=()=>$('#sb').classList.toggle('open');
 $('#sb').onclick=async e=>{const b=e.target.closest('[data-go]');if(!b)return;if(b.dataset.go==='out'){try{await A('logout',{})}catch{}csrf='';clearInterval(poll);return boot()}go(b.dataset.go)};
 $('#main').onclick=onClick;$('#main').oninput=onInput;draw()}
function go(p){page=p;editId='';$('#sb').classList.remove('open');$$('.nv[data-go]').forEach(b=>{if(b.dataset.go===p)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});scrollTo(0,0);draw()}
const head=(extra='')=>`<div class="ph"><div><h1>${TITLES[page][0]}</h1><p>${TITLES[page][1]}</p></div>${extra}</div>`;
function draw(){const m=$('#main');if(!m)return;m.innerHTML=head(page==='dash'?`<div class="live" id="lv"><i></i><span id="lvt">LIVE</span></div>`:'')+PAGES[page]();liveBadge()}
function liveBadge(){const on=!!LV&&Date.now()-LV.now<15000;['#lv','#lv2'].forEach(s=>{const e=$(s);if(e)e.classList.toggle('off',!on)});const t=$('#lvt');if(t)t.textContent=LV?'LIVE · '+new Date(LV.now).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'CONNECTING'}
/* ---------------- helpers ---------------- */
function chart(S){const mw=($('#main')||{}).clientWidth||520,W=Math.max(300,Math.min(1000,mw-80)),H=160,L=26,R=6,T=8,B=20,n=S.length,mx=Math.max(4,...S.map(s=>Math.max(s[1],s[2]))),bw=(W-L-R)/n,y=v=>T+(H-T-B)*(1-v/mx);
 const grid=[0,.5,1].map(f=>{const v=Math.round(mx*f),yy=y(v);return`<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" stroke="#2a2a2d" stroke-dasharray="${f?'3 4':'0'}"/><text x="${L-6}" y="${yy+3}" text-anchor="end">${v}</text>`}).join('');
 const bars=S.map((s,i)=>{const x=L+i*bw;return`<rect x="${x+bw*.14}" y="${y(s[1])}" width="${bw*.72}" height="${H-B-y(s[1])}" fill="#3a3a3e"/><rect x="${x+bw*.3}" y="${y(s[2])}" width="${bw*.4}" height="${H-B-y(s[2])}" fill="#e5262d"/>`}).join('');
 const lb=S.map((s,i)=>i%6===0||i===n-1?`<text x="${L+i*bw+bw/2}" y="${H-5}" text-anchor="middle">${String(new Date(s[0]*36e5).getHours()).padStart(2,'0')}:00</text>`:'').join('');
 return`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Activity over the last 24 hours">${grid}${bars}${lb}</svg><div class="lg2"><span><i style="background:#3a3a3e"></i>Visitors</span><span><i style="background:#e5262d"></i>Generations</span></div>`}
const spark=(S,k)=>{const v=S.map(s=>s[k]),mx=Math.max(1,...v),p=v.map((x,i)=>`${(i/(v.length-1)*100).toFixed(1)},${(24-x/mx*22).toFixed(1)}`).join(' ');return`<svg class="sp" viewBox="0 0 100 26" preserveAspectRatio="none"><polyline points="${p}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke" opacity=".7"/></svg>`};
const bars=(rows,red)=>rows.length?`<div class="bars">${rows.map(([n,v],_,a)=>{const mx=Math.max(...a.map(x=>x[1]))||1;return`<div><span class="n" title="${esc(n)}">${esc(n)}</span><span class="t ${red?'r':''}"><span style="width:${Math.max(3,v/mx*100)}%"></span></span><span class="v">${N(v)}</span></div>`}).join('')}</div>`:'<div class="empty">Nothing yet</div>';
const fld=(id,l,v='',t='text',x='')=>`<div><label for="${id}">${l}</label><input id="${id}" type="${t}" value="${esc(v)}" ${x}></div>`;
const sw=(id,t,s,on)=>`<div class="sw"><div><b>${t}</b><small>${s}</small></div><button class="tg" role="switch" id="${id}" aria-checked="${!!on}" aria-label="${t}"></button></div>`;
const S0=()=>({...D.settings});
async function save(o,msg='Saved'){try{const r=await A('settings',o);D.settings=r.settings;toast(msg);return true}catch(x){toast(x.message);return false}}
async function reload(){D=await A('data')}
const gtRows=rows=>rows.map(g=>`<tr><td>${ago(g.t)}</td><td class="n" title="${esc(g.d)}">${esc(g.d)}</td><td>${esc(g.ps)}</td><td>${g.g}</td><td>${g.redDot??'—'}</td><td>${g.scope2x??'—'}</td><td>${g.scope4x??'—'}</td><td>${g.sniper??'—'}</td><td>${g.freeLook??'—'}</td><td>${g.fire??'—'}</td><td>${g.hz||'—'}</td><td>${g.ai?'<span class="badge" style="margin:0">AI</span>':'<span class="badge g" style="margin:0">ENGINE</span>'}</td></tr>`).join('')||'<tr><td colspan="12"><div class="empty">No generations yet</div></td></tr>';
/* ---------------- pages ---------------- */
const PAGES={
dash(){const s=D.stats,S=LV?LV.series:Array.from({length:24},()=>[0,0,0,0,0]),sum=k=>S.reduce((a,x)=>a+x[k],0),st=LV?LV.stats:s,ai=st.ai||{ok:0,fail:0},fun=[['Sessions',st.sessions],['Shares counted',st.shares],['Verified',st.verified],['Generations',st.generations]];
 const dv=Object.entries(s.devices).sort((a,b)=>b[1]-a[1]).slice(0,7);
 return`<div class="tiles"><div class="tile hot"><i>Online now</i><b>${N(LV?LV.online:0)}</b><small>Active in the last 5 minutes</small></div>
 <div class="tile"><i>Visitors · 24h</i><b>${N(sum(1))}</b>${spark(S,1)}</div><div class="tile"><i>Generations · 24h</i><b>${N(sum(2))}</b>${spark(S,2)}</div><div class="tile"><i>Verified · 24h</i><b>${N(sum(4))}</b>${spark(S,4)}</div></div>
 <div class="card"><h2>Last 24 hours<em>${LV?'Updated '+ago(LV.now):''}</em></h2>${chart(S)}</div>
 <div class="g2" style="margin-top:14px"><div class="card"><h2>Live generations</h2><div class="feed">${(LV?LV.gens.slice(0,14):D.gens.slice(0,10)).map(g=>`<div><b>${esc(g.d)}${g.ai?'<span class="badge">AI</span>':''}</b><em>${ago(g.t)}</em><small>${esc(g.ps)} · G ${g.g} · R ${g.redDot??'—'} · 2x ${g.scope2x??'—'} · 4x ${g.scope4x??'—'} · S ${g.sniper??'—'} · FL ${g.freeLook??'—'} · Fire ${g.fire??'—'}</small><small>${esc(g.model|| (g.ai?'Gemini':'Engine'))} · ${esc(g.tuning||'—')} · ${esc(g.researchStatus||'not recorded')} · ${esc(g.confidence||'—')}</small></div>`).join('')||'<div class="empty">Waiting for the first generation</div>'}</div></div>
 <div class="card"><h2>Funnel · all time</h2>${bars(fun)}<h2 style="margin-top:22px">Top devices</h2>${bars(dv,1)}</div></div>
 <div class="tiles" style="margin-top:14px"><div class="tile"><i>Wrong codes</i><b>${N(st.badCodes)}</b></div><div class="tile"><i>Restricted</i><b>${N(D.locks.length)}</b><small>devices locked now</small></div><div class="tile"><i>Downloads</i><b>${N(st.dl.app+st.dl.drag)}</b><small>${N(st.dl.app)} app · ${N(st.dl.drag)} drag</small></div><div class="tile"><i>AI generations</i><b>${N(ai.ok)}</b><small>${N(ai.fail)} AI requests failed</small></div></div>
 <div class="card"><h2>Recent activity</h2><div class="feed">${(LV?LV.log:D.log).map(l=>`<div><b>${esc(l.e)}</b><em>${ago(l.t)}</em><small>${esc(l.d||'')}</small><small></small></div>`).join('')||'<div class="empty">No activity yet</div>'}</div></div>
 <div class="card">${sw('mt','Maintenance mode','Pauses verification and generation for visitors.',D.settings.maintenance)}</div>`},
sensi(){const s=D.stats,G=D.gens,qq=genQ.toLowerCase(),rows=G.filter(g=>!qq||(g.d+' '+g.ps+' '+g.b).toLowerCase().includes(qq)),stl=Object.entries(s.styles||{}).sort((a,b)=>b[1]-a[1]),dv=Object.entries(s.devices).sort((a,b)=>b[1]-a[1]).slice(0,10),ai=s.ai||{ok:0,fail:0};
 return`<div class="tiles"><div class="tile"><i>Total generations</i><b>${N(s.generations)}</b></div><div class="tile"><i>Unique devices</i><b>${N(Object.keys(s.devices).length)}</b></div><div class="tile"><i>Top style</i><b style="font-size:22px;line-height:1.2">${stl[0]?esc(stl[0][0]):'—'}</b></div><div class="tile"><i>AI optimized</i><b>${s.generations?Math.round(ai.ok/s.generations*100):0}%</b><small>${N(ai.ok)} of ${N(s.generations)}</small></div></div>
 <div class="g2 eq"><div class="card"><h2>Play style breakdown</h2>${bars(stl,1)}</div><div class="card"><h2>Top devices</h2>${bars(dv)}</div></div>
 <div class="card" style="margin-top:14px"><h2>Recent generations<em id="gcount">${rows.length} shown</em></h2><div class="row" style="margin-bottom:12px"><input class="q fx" id="gq" style="margin:0" placeholder="Filter by device, brand or style" value="${esc(genQ)}"><button class="btn" data-a="csv">Export CSV</button></div>
 <div class="tw"><table class="tbl"><thead><tr><th>Time</th><th>Device</th><th>Style</th><th>General</th><th>Red Dot</th><th>2x</th><th>4x</th><th>Sniper</th><th>Free Look</th><th>Fire</th><th>Hz</th><th>Source</th></tr></thead><tbody id="gt">${gtRows(rows)}</tbody></table></div></div>`},
dev(){const L=D.devices,q=devQ.toLowerCase(),rows=L.filter(d=>!q||(d.brand+' '+d.model).toLowerCase().includes(q)),e=L.find(d=>d.id===editId)||{brand:'',model:'',cpu:'',gpu:'',ram:'',os:'',hz:60,sz:6.5,perf:50,gam:50};
 return`<div class="card"><h2>${editId?'Edit device':'Add a device'}<em id="tr">${tierOf(e.gam)}</em></h2><div class="f c2">${fld('dvb','Brand',e.brand,'text','maxlength="30" placeholder="Vivo"')}${fld('dvm','Model',e.model,'text','maxlength="50" placeholder="Y21"')}${fld('dvc','Processor',e.cpu,'text','maxlength="40" placeholder="Snapdragon 8 Elite"')}${fld('dvg','GPU',e.gpu,'text','maxlength="40" placeholder="Adreno 830"')}${fld('dvr','RAM',e.ram,'text','maxlength="12" placeholder="12GB"')}${fld('dvo','Operating system',e.os,'text','maxlength="20" placeholder="Android 15"')}${fld('dvh','Refresh rate (Hz)',e.hz,'number','min="30" max="240"')}${fld('dvs','Screen size (inches)',e.sz,'number','min="3" max="9" step="0.1"')}
 <div><label for="dvp">Performance score</label><div class="range"><input id="dvp" type="range" min="0" max="100" value="${e.perf}"><output>${e.perf}</output></div></div><div><label for="dvq">Gaming score</label><div class="range"><input id="dvq" type="range" min="0" max="100" value="${e.gam}"><output>${e.gam}</output></div></div></div>
 <p class="hint" style="margin-top:12px">Gaming score sets the tier: 80+ flagship, 50+ mid-range, below that entry-level. A device with the same name as a built-in phone replaces it and shows first in search.</p>
 <div class="row end" style="margin-top:14px">${editId?'<button class="btn" data-a="devx">Cancel</button>':''}<button class="btn pri" data-a="devs">${editId?'Update device':'Add device'}</button></div></div>
 <div class="card"><h2>Added by you<em>${L.length} · built-in catalogue ${N(D.catalog-L.length)}</em></h2><input class="q" id="dq" placeholder="Search added devices" value="${esc(devQ)}">
 ${rows.map(d=>`<div class="item"><span class="mono2">${mono(d.brand)}</span><div class="fx"><b>${esc(d.brand+' '+d.model)}</b><small>${esc([d.cpu,d.ram,d.hz+' Hz',tierOf(d.gam)].filter(Boolean).join(' · '))}</small></div><button class="btn sm" data-a="deve" data-id="${d.id}">Edit</button><button class="btn sm dng" data-a="devd" data-id="${d.id}">Delete</button></div>`).join('')||`<div class="empty">${L.length?'No device matches your search':'No custom devices yet. Phones you add appear in the visitor search straight away.'}</div>`}</div>`},
ver(){const s=D.settings,channels=s.channels||[];
 return`<div class="card"><h2>Share gate</h2><div class="f c2"><div><label for="code">Verification code</label><div class="row"><input id="code" type="text" value="${esc(s.code)}" style="flex:1;min-width:0;height:46px;padding:0 14px;border:1px solid var(--line);background:var(--in);outline:0"><button class="btn" data-a="rc">Random</button></div></div>${fld('need','Shares required',s.need,'number','min="1" max="10"')}${fld('gens','Generations per verification',s.gens,'number','min="1" max="20"')}${fld('gap','Seconds between shares',Math.round(s.gapMs/1000),'number','min="3" max="120"')}</div>
 <div class="channel-head"><div><h3>Join channels</h3><p class="hint">Manage every destination visitors must open before sharing. Names are shown on the public verification screen.</p></div><span class="pill">${channels.length} / 20</span></div>
 <div id="channelList">${channels.map(ch=>`<div class="channel-row" data-id="${esc(ch.id)}"><div class="channel-top"><b>${esc(ch.label)}</b><button class="btn sm dng" data-a="chdel" data-id="${esc(ch.id)}" type="button">Delete</button></div><div class="f c2"><div><label>Display name</label><input data-field="label" maxlength="60" value="${esc(ch.label)}"></div><div><label>Destination type</label><select data-field="platform"><option value="whatsapp" ${ch.platform==='whatsapp'?'selected':''}>WhatsApp</option><option value="telegram" ${ch.platform==='telegram'?'selected':''}>Telegram</option><option value="other" ${ch.platform==='other'?'selected':''}>Other</option></select></div><div class="channel-url"><label>Share / invite link</label><input data-field="url" type="url" inputmode="url" value="${esc(ch.url)}" placeholder="https://"></div></div></div>`).join('')||'<div class="empty">No channels configured</div>'}</div>
 <div class="channel-add"><div class="f c3"><div><label for="chlabel">New channel name</label><input id="chlabel" maxlength="60" placeholder="Join WhatsApp Channel 2"></div><div><label for="chtype">Destination type</label><select id="chtype"><option value="whatsapp">WhatsApp</option><option value="telegram">Telegram</option><option value="other">Other</option></select></div><div><label for="churl">Invite link</label><input id="churl" type="url" inputmode="url" placeholder="https://"></div></div><div class="row end" style="margin-top:10px"><button class="btn" data-a="chadd" type="button">Add channel</button></div></div>
 <div class="f" style="margin-top:14px"><div><label for="su">Share link (optional)</label><input id="su" type="url" value="${esc(s.shareUrl)}" placeholder="https://"></div><div><label for="ad">WhatsApp advertisement (sent only when visitors tap Share)</label><textarea id="ad" maxlength="1000">${esc(s.adText)}</textarea></div></div><div class="row end" style="margin-top:14px"><button class="btn pri" data-a="vs">Save verification settings</button></div><p class="hint" style="margin-top:10px">Visitors must open every configured channel. Keep at least one WhatsApp and one Telegram destination so the existing verification flow remains available.</p></div>
 <div class="card"><h2>Restricted devices<em>${D.locks.length}</em></h2>${D.locks.map(l=>`<div class="item"><span class="mono2">${esc(l.tag.slice(0,2))}</span><div class="fx"><b>Device ${esc(l.tag)}</b><small>Locked for ${Math.max(1,Math.round((l.until-Date.now())/36e5))}h after 3 wrong codes</small></div><button class="btn sm" data-a="unl" data-id="${l.id}">Unlock</button></div>`).join('')||'<div class="empty">No restricted devices</div>'}${D.locks.length>1?'<div class="row end" style="margin-top:12px"><button class="btn sm" data-a="unla">Unlock all</button></div>':''}</div>`},ann(){const L=D.notices;return`<div class="card"><h2>New announcement</h2><div class="f">${fld('nt','Message','','text','maxlength="160" placeholder="New drag files are live"')}${fld('nl','Link (optional)','','url','placeholder="https://"')}</div><div class="row end" style="margin-top:14px"><button class="btn pri" data-a="nadd">Publish</button></div><p class="hint" style="margin-top:10px">The newest active message shows as a bar at the top of the site. Visitors can dismiss it.</p></div>
 <div class="card"><h2>All announcements<em>${L.length}</em></h2>${L.map(n=>`<div class="item"><div class="fx"><b style="white-space:normal">${esc(n.text)}</b><small>${n.link?esc(n.link):'No link'} · ${ago(n.t)}</small></div><button class="tg" role="switch" aria-checked="${!!n.on}" data-a="ntog" data-id="${n.id}" aria-label="Active"></button><button class="btn sm dng" data-a="ndel" data-id="${n.id}">Delete</button></div>`).join('')||'<div class="empty">Nothing published</div>'}</div>`},
ref(){const R=D.refs;return`<div class="tiles"><div class="tile"><i>Referral visits</i><b>${N(D.stats.refVisits)}</b></div><div class="tile"><i>Active codes</i><b>${R.length}</b></div><div class="tile"><i>Top code</i><b style="font-size:24px">${R[0]?esc(R[0][0]):'—'}</b></div><div class="tile"><i>Shares counted</i><b>${N(D.stats.shares)}</b></div></div>
 <div class="g2 eq"><div class="card"><h2>Top referral codes</h2>${bars(R.map(x=>[x[0],x[1]]),1)}</div><div class="card"><h2>Make a tracked link</h2><div class="f">${fld('rc2','Referral code','zerx','text','maxlength="8"')}<div><label for="rl">Link</label><div class="row"><input class="q fx" id="rl" style="margin:0" readonly value="${esc(location.origin)}/?ref=zerx"><button class="btn" data-a="rcp">Copy</button></div></div></div><p class="hint" style="margin-top:12px">Add <b>?ref=code</b> to any link you post. Letters and numbers, up to 8 characters.</p></div></div>`},
files(){const row=k=>{const x=D.files[k];return`<div class="card"><h2>${k==='app'?'ZERX Nebula (APK)':'Drag files (ZIP)'}${x?`<span class="pill ${x.published?'ok':''}">${x.published?'PUBLISHED':'UNPUBLISHED'}</span>`:''}</h2>${x?`<dl class="kv"><dt>File</dt><dd>${esc(x.name)} v${esc(x.version)}</dd><dt>Size</dt><dd>${(x.size/1048576).toFixed(2)} MB</dd><dt>SHA-256</dt><dd>${esc(x.sha256)}</dd></dl><div class="row" style="margin-top:12px"><button class="btn sm" data-a="pub" data-k="${k}" data-v="${x.published?0:1}">${x.published?'Unpublish':'Publish'}</button></div>`:'<p class="hint">Nothing uploaded yet.</p>'}
 <div class="f c3" style="margin-top:16px">${fld(k+'n','Name',x?x.name:'')}${fld(k+'v','Version',x?x.version:'')}${fld(k+'o','Notes',x?x.notes||'':'')}</div><div class="f" style="margin-top:12px"><div><label for="${k}f">ZIP / APK file</label><input id="${k}f" type="file" accept=".zip,.apk" class="q" style="padding-top:10px"></div></div><div class="prog" id="${k}p" hidden><span></span></div><div class="row end" style="margin-top:6px"><button class="btn pri" data-a="up" data-k="${k}">Upload</button></div></div>`};
 return`<p class="hint" style="margin-bottom:14px">Upload files you own the rights to. Files that modify the game or bypass its protection can get players banned.</p>${row('app')}${row('drag')}`},
ai(){const a=D.ai||{},on=a.enabled&&a.hasKey,state=on?'ACTIVE':a.hasKey?'KEY SAVED · OFF':'NO KEY';
 return`<div class="tiles"><div class="tile ${on?'':'hot'}"><i>Status</i><b style="font-size:24px">${state}</b></div><div class="tile"><i>Saved key</i><b style="font-size:22px">${a.hasKey?esc(a.masked):'none'}</b></div><div class="tile"><i>Generated by AI</i><b>${N((D.stats.ai||{ok:0}).ok)}</b></div><div class="tile"><i>AI failures</i><b>${N((D.stats.ai||{fail:0}).fail)}</b></div></div>
 <div class="card"><h2>Gemini connection</h2><p class="hint" style="margin-bottom:14px">Each profile is refined from the visitor's device and play style. The key stays on the server and is never sent to visitors. Gemini uses one standard request on the Free Tier. Google Search grounding is not available for Gemini 3 models on that tier, so live web sources are not claimed. If Gemini fails, the actual error is shown.</p>${a.source==='env'?'<p class="hint" style="margin-bottom:14px"><b>The key comes from the GEMINI_API_KEY environment variable.</b> It can only be changed on the host.</p>':''}
 <div class="f"><div><label for="gk">API key ${a.hasKey?'· leave blank to keep the saved key':''}</label><input id="gk" type="password" autocomplete="off" spellcheck="false" placeholder="${a.hasKey?'••••••••••••':'AIza…'}"></div>${fld('gm','Model',a.model||'gemini-2.5-flash')}</div>
 ${sw('ge','Use Gemini to generate sensitivity','When off, the built-in engine is used.',a.enabled)}<div class="row" style="margin-top:12px"><button class="btn pri" data-a="ais">Save</button><button class="btn" data-a="ait">Test connection</button>${a.hasKey&&a.source!=='env'?'<button class="btn dng" data-a="air">Remove key</button>':''}</div><p class="hint" id="gs" style="margin-top:10px"></p>
 <p class="hint" style="margin-top:8px">${a.encrypted?'Saved keys are encrypted with SECRET_KEY.':'Tip: set SECRET_KEY on the host to encrypt a saved key on disk, or put the key in GEMINI_API_KEY instead.'}</p></div>`},
site(){const s=D.settings,fx=s.fx||{spot:true,art:true},img=k=>`<div class="item"><img class="thumb" alt="" src="/api/brand/${k}?x=${Date.now()}" onerror="this.style.visibility='hidden'"><div class="fx"><b>${k==='logo'?'Site logo':'Demo character image'}</b><small>${D.brand.includes(k)?'Custom image in use':'Default in use'} · PNG, JPG or WebP, 2 MB max</small></div></div><div class="row" style="margin-bottom:8px"><input id="${k}i" type="file" accept="image/png,image/jpeg,image/webp" class="q fx" style="margin:0;padding-top:10px"><button class="btn" data-a="bu" data-k="${k}">Upload</button>${D.brand.includes(k)?`<button class="btn" data-a="br" data-k="${k}">Reset</button>`:''}</div>`;
 return`<div class="card"><h2>Site</h2><div class="f c2">${fld('ti','Site title',s.title,'text','maxlength="40"')}${fld('yt','YouTube link',s.yt,'url')}</div><div class="row end" style="margin-top:14px"><button class="btn pri" data-a="ss">Save</button></div></div>
 <div class="card"><h2>Effects</h2>${sw('fxs','Red ASCII spotlight','Follows the finger or cursor.',fx.spot)}${sw('fxa','Diagram shimmer','Slow moving bands in the Z-mark.',fx.art)}</div>
 <div class="card"><h2>Brand images</h2>${img('logo')}${img('maxim')}</div>`},
acct(){return`<div class="card"><h2>Signed in</h2><dl class="kv"><dt>Username</dt><dd>${esc(D.user)}</dd></dl></div>
 <div class="card"><h2>Change password</h2><div class="f c3">${fld('op','Current password','','password','autocomplete="current-password"')}${fld('np','New password · 10+ characters','','password','autocomplete="new-password"')}${fld('np2','Repeat new password','','password','autocomplete="new-password"')}</div><div class="row end" style="margin-top:14px"><button class="btn pri" data-a="cp">Update password</button></div></div>
 <div class="card"><h2>How this login is protected</h2><dl class="kv"><dt>Stored as</dt><dd>Salted scrypt hash on the server. The password itself is never saved.</dd><dt>In the code</dt><dd>No username, password, key or email appears in the site or panel files.</dd><dt>Sign-up</dt><dd>Locked after the first admin is created.</dd><dt>Sign-in</dt><dd>Limited to 5 attempts per 15 minutes. Every change is checked with a per-session token.</dd></dl></div>`}};
/* ---------------- events ---------------- */
const val=id=>$('#'+id)?$('#'+id).value:'';
const redraw=()=>{shell()};
const ACT={
 csv(){const rows=[['time','device','brand','style','general','red_dot','scope_2x','scope_4x','sniper','free_look','fire_button_size','hz','tier','source','model','tuning','research_status','research_sources','confidence','device_signals'],...D.gens.map(g=>[new Date(g.t).toISOString(),g.d,g.b,g.ps,g.g,g.redDot??'',g.scope2x??'',g.scope4x??'',g.sniper??'',g.freeLook??'',g.fire??'',g.hz||'',g.tier,g.ai?'ai':'engine',g.model||'',g.tuning||'',g.researchStatus||'',JSON.stringify(g.researchSources||[]),g.confidence||'',JSON.stringify(g.signals||{})])];const b=new Blob([rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n')],{type:'text/csv'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='generations.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},
 rc(){const a=new Uint8Array(4);crypto.getRandomValues(a);$('#code').value='ZX-'+[...a].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()},
 async vs(){const channels=$('#channelList .channel-row').map(row=>({id:row.dataset.id,label:row.querySelector('[data-field=label]').value,platform:row.querySelector('[data-field=platform]').value,url:row.querySelector('[data-field=url]').value}));if(await save({...S0(),channels,code:val('code'),need:val('need'),gens:val('gens'),gapMs:val('gap')*1000,shareUrl:val('su'),adText:val('ad')}))draw()},
 chadd(){const label=val('chlabel').trim(),url=val('churl').trim(),platform=val('chtype');if(!label||!url)return toast('Enter a channel name and invite link');if((D.settings.channels||[]).length>=20)return toast('Channel limit reached (20)');D.settings.channels=D.settings.channels||[];D.settings.channels.push({id:'ch-'+Date.now().toString(36),label,platform,url});draw()},
 chdel(b){if((D.settings.channels||[]).length<=2)return toast('Keep at least two channels');D.settings.channels=D.settings.channels.filter(ch=>ch.id!==b.dataset.id);draw()},
 async ss(){if(await save({...S0(),title:val('ti'),yt:val('yt')}))draw()},
 async devs(){try{const r=await A('device',{id:editId||undefined,brand:val('dvb'),model:val('dvm'),cpu:val('dvc'),gpu:val('dvg'),ram:val('dvr'),os:val('dvo'),hz:val('dvh'),sz:val('dvs'),perf:val('dvp'),gam:val('dvq')});D.devices=r.devices;toast(editId?'Device updated':'Device added');editId='';redraw()}catch(x){toast(x.message)}},
 deve(b){editId=b.dataset.id;draw();scrollTo(0,0)},devx(){editId='';draw()},
 async devd(b){if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='Confirm';setTimeout(()=>{if(b.isConnected){b.dataset.c='';b.textContent='Delete'}},3000);return}try{const r=await A('device-del',{id:b.dataset.id});D.devices=r.devices;toast('Device removed');redraw()}catch(x){toast(x.message)}},
 async unl(b){try{await A('unlock',{id:b.dataset.id});await reload();toast('Device unlocked');redraw()}catch(x){toast(x.message)}},
 async unla(){try{await A('unlock',{all:true});await reload();toast('All devices unlocked');redraw()}catch(x){toast(x.message)}},
 async nadd(){try{const r=await A('notice',{text:val('nt'),link:val('nl')});D.notices=r.notices;toast('Announcement published');draw()}catch(x){toast(x.message)}},
 async ntog(b){try{const r=await A('notice',{id:b.dataset.id,toggle:b.getAttribute('aria-checked')!=='true'});D.notices=r.notices;draw()}catch(x){toast(x.message)}},
 async ndel(b){try{const r=await A('notice',{del:b.dataset.id});D.notices=r.notices;toast('Deleted');draw()}catch(x){toast(x.message)}},
 rcp(){const i=$('#rl');i.select();try{navigator.clipboard.writeText(i.value);toast('Link copied')}catch{document.execCommand('copy');toast('Link copied')}},
 async pub(b){try{await A('publish',{kind:b.dataset.k,published:b.dataset.v==='1'});await reload();toast('Updated');draw()}catch(x){toast(x.message)}},
 up(b){const k=b.dataset.k,f=$('#'+k+'f').files[0];if(!f)return toast('Choose a file');const x=new XMLHttpRequest(),pg=$('#'+k+'p');b.disabled=true;b.textContent='Uploading…';pg.hidden=false;
  x.open('POST','/api/admin/upload?kind='+k+'&name='+encodeURIComponent(val(k+'n'))+'&version='+encodeURIComponent(val(k+'v'))+'&notes='+encodeURIComponent(val(k+'o')));x.setRequestHeader('X-CSRF',csrf);x.setRequestHeader('Content-Type','application/octet-stream');
  x.upload.onprogress=e=>{if(e.lengthComputable)pg.firstChild.style.width=Math.round(e.loaded/e.total*100)+'%'};
  x.onload=async()=>{let j={};try{j=JSON.parse(x.responseText)}catch{}if(x.status<300){toast('Uploaded. Publish it when ready.');await reload();draw()}else{toast(j.error||'Upload failed');b.disabled=false;b.textContent='Upload'}};x.onerror=()=>{toast('Upload failed');b.disabled=false;b.textContent='Upload'};x.send(f)},
 async bu(b){const k=b.dataset.k,f=$('#'+k+'i').files[0];if(!f)return toast('Choose an image');try{await A('brand?kind='+k,f,true);await reload();toast('Image updated');draw()}catch(x){toast(x.message)}},
 async br(b){try{await A('brand-reset',{kind:b.dataset.k});await reload();toast('Reset to default');draw()}catch(x){toast(x.message)}},
 async ais(){try{await A('ai',{key:val('gk'),model:val('gm'),enabled:$('#ge').getAttribute('aria-checked')==='true'});await reload();toast('Saved');draw()}catch(x){toast(x.message)}},
 async ait(b){b.disabled=true;b.textContent='Testing…';const g=$('#gs');g.textContent='';try{await A('ai-test',{key:val('gk'),model:val('gm')});g.textContent='Connected. Gemini answered.';toast('Gemini connected')}catch(x){g.textContent=x.message;toast('Test failed')}b.disabled=false;b.textContent='Test connection'},
 async air(){try{await A('ai',{remove:true,model:val('gm'),enabled:false});await reload();toast('Key removed');draw()}catch(x){toast(x.message)}},
 async cp(){const n=val('np');if(n!==val('np2'))return toast('The new passwords do not match');try{await A('password',{old:val('op'),new:n});toast('Password changed. Sign in again.');csrf='';clearInterval(poll);setTimeout(boot,900)}catch(x){toast(x.message)}}};
function onClick(e){const t=e.target.closest('[data-a],.tg');if(!t)return;
 if(t.matches('.tg')&&!t.dataset.a){const on=t.getAttribute('aria-checked')!=='true';t.setAttribute('aria-checked',on);
  if(t.id==='mt')save({...S0(),maintenance:on},on?'Maintenance on':'Maintenance off');
  if(t.id==='fxs'||t.id==='fxa'){const f={spot:$('#fxs').getAttribute('aria-checked')==='true',art:$('#fxa').getAttribute('aria-checked')==='true'};A('fx',f).then(r=>{D.settings.fx=r.fx;toast('Saved')}).catch(x=>toast(x.message))}return}
 const f=ACT[t.dataset.a];if(f)f(t,e)}
function onInput(e){const t=e.target;
 if(t.id==='gq'){genQ=t.value;$('#gt').innerHTML=gtRows(D.gens.filter(g=>!genQ||(g.d+' '+g.ps+' '+g.b).toLowerCase().includes(genQ.toLowerCase())))}
 if(t.id==='dq'){devQ=t.value;const y=scrollY;draw();const q=$('#dq');q.focus();q.setSelectionRange(devQ.length,devQ.length);scrollTo(0,y)}
 if(t.type==='range'){t.nextElementSibling.textContent=t.value;if(t.id==='dvq')$('#tr').textContent=tierOf(+t.value)}
 if(t.id==='rc2'){const c=t.value.replace(/[^A-Za-z0-9]/g,'').slice(0,8)||'zerx';$('#rl').value=location.origin+'/?ref='+c}}
/* ---------------- live polling ---------------- */
async function live(){
 if(document.hidden||!csrf)return;
 try{
  LV=await A('live');
  if(D&&LV.stats){D.stats=LV.stats;D.gens=LV.gens||D.gens}
  if(page==='dash'){
   const m=$('#main');
   if(m&&!m.querySelector('input:focus')){
    const y=scrollY;
    m.innerHTML=head(`<div class="live" id="lv"><i></i><span id="lvt">LIVE</span></div>`)+PAGES.dash();
    scrollTo(0,y)
   }
  }else if(page==='sensi'&&D){
   const m=$('#main'),focused=m&&m.querySelector('input:focus');
   if(m&&!focused){
    const y=scrollY;
    draw();
    scrollTo(0,y)
   }else if(m){
    const q=genQ.toLowerCase();
    const rows=D.gens.filter(g=>!q||(g.d+' '+g.ps+' '+g.b).toLowerCase().includes(q));
    const table=$('#gt'),count=$('#gcount');
    if(table)table.innerHTML=gtRows(rows);
    if(count)count.textContent=rows.length+' shown'
   }
  }
  liveBadge()
 }catch(x){
  if(x.status===401){
   clearInterval(poll);
   poll=0;
   csrf='';
   boot()
  }
 }
}
async function start(){D=null;app().innerHTML='<div class="lg"><div class="skel" style="width:min(80vw,420px)"></div></div>';await reload();LV=null;shell();await live();clearInterval(poll);poll=setInterval(live,5000)}
async function boot(){try{const s=await A('status');if(s.authed){csrf=s.csrf;return start()}login(s.setup,s.needsToken)}catch(x){app().innerHTML='<div class="lg"><h1>ZERX XIT</h1><div class="sub">CANNOT REACH SERVER</div></div>'}}
boot()})();
