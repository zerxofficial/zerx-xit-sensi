'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os'),ZX=require('./public/js/engine.js');
const {Pool}=require('pg');
const {S3Client,PutObjectCommand,GetObjectCommand,DeleteObjectCommand}=require('@aws-sdk/client-s3');
const PORT=+process.env.PORT||3000,DATA=process.env.DATA_DIR||path.join(os.tmpdir(),'zerx-xit'),UP=path.join(DATA,'uploads'),PUB=path.join(__dirname,'public');
const TRUST=process.env.TRUST_PROXY==='1',SETUP_TOKEN=process.env.SETUP_TOKEN||'',MAXUP=(+process.env.MAX_UPLOAD_MB||150)*1048576;
fs.mkdirSync(UP,{recursive:true});
const rnd=n=>crypto.randomBytes(n).toString('hex');
const DEFAULT_AD='🔥 ZERX XIT SENSI — YOUR FREE FIRE SENSITIVITY TOOL\n\nNeed a sensitivity setup tailored to your device?\n\n🎯 Generate a personalized Free Fire sensitivity profile.\n📱 Get the ZERX Android APK.\n⚡ Get the drag practice file to help improve your drag control and headshot consistency.\n\n📢 JOIN OUR WHATSAPP CHANNEL: the\nhttps://whatsapp.com/channel/0029Vb7lJZ12ER6kwDPt042K\n\n🌐 GENERATE YOUR PROFILE:\nhttps://zerx-xit-sensi.onrender.com/\n\n🚀 Generate. Practice. Improve.\n\nZERX XIT — Built for better gameplay.';
const DEF=()=>({admin:null,salt:rnd(16),settings:{title:'ZERX XIT',wa:'https://whatsapp.com/channel/0029Vb7lJZ12ER6kwDPt042K',tg:'https://t.me/zerxgaming',tgs:[{id:'main',label:'Telegram channel 1',url:'https://t.me/zerxgaming'}],joinLinks:[{id:'wa-main',platform:'whatsapp',label:'WhatsApp channel 1',url:'https://whatsapp.com/channel/0029Vb7lJZ12ER6kwDPt042K'},{id:'tg-main',platform:'telegram',label:'Telegram channel 1',url:'https://t.me/zerxgaming'}],yt:'https://www.youtube.com/@zerxgaming',shareUrl:'',adText:DEFAULT_AD,code:'ZERX FOR 2027',need:5,gens:1,gapMs:10000,maintenance:false,ai:{enabled:false,model:'gemini-3.5-flash-lite'},notices:[],fx:{spot:true,art:true}},devices:[],gens:[],secret:{},stats:{sessions:0,shares:0,verified:0,badCodes:0,generations:0,refVisits:0,dl:{app:0,drag:0},devices:{},ai:{ok:0,fail:0},hourly:{},styles:{},refs:{}},files:{},brand:{},locks:{},log:[]});
let db=DEF();
db.sensiProfiles=db.sensiProfiles||{};
let persistState=()=>{};
let writeQueue=Promise.resolve();
const pool=new Pool({connectionString:process.env.DATABASE_URL,max:5,idleTimeoutMillis:30000,connectionTimeoutMillis:15000});
const s3=new S3Client({
 region:process.env.AWS_REGION,
 endpoint:process.env.AWS_ENDPOINT_URL_S3,
 forcePathStyle:true,
 requestChecksumCalculation:'WHEN_REQUIRED',
 credentials:{accessKeyId:process.env.AWS_ACCESS_KEY_ID,secretAccessKey:process.env.AWS_SECRET_ACCESS_KEY}
});
const BUCKET=process.env.S3_BUCKET;
const save=()=>{
 persistState();
 const payload=JSON.stringify(db);
 writeQueue=writeQueue.catch(()=>{}).then(()=>pool.query(
  'INSERT INTO public.zerx_app_state (id,payload,updated_at,version) VALUES ($1,$2::jsonb,now(),1) ON CONFLICT (id) DO UPDATE SET payload=EXCLUDED.payload,updated_at=now(),version=public.zerx_app_state.version+1',
  ['main',payload]
 ));
 return writeQueue;
};
const putObject=async(key,file,mime)=>s3.send(new PutObjectCommand({Bucket:BUCKET,Key:key,Body:fs.createReadStream(file),ContentLength:fs.statSync(file).size,ContentType:mime||'application/octet-stream'}));
const getObject=key=>s3.send(new GetObjectCommand({Bucket:BUCKET,Key:key}));
const deleteObject=key=>key?s3.send(new DeleteObjectCommand({Bucket:BUCKET,Key:key})).catch(e=>console.error('S3 delete failed:',e.message)):Promise.resolve();
const normalizeDb=o=>{
 const d=DEF();
 const x=Object.assign(d,o||{});
 x.settings=Object.assign(d.settings,(o&&o.settings)||{});const legacyTgs=Array.isArray(x.settings.tgs)&&x.settings.tgs.length?x.settings.tgs:[{id:'tg-main',label:'Telegram channel 1',url:x.settings.tg||d.settings.tg}];const savedLinks=o&&o.settings&&Array.isArray(o.settings.joinLinks)&&o.settings.joinLinks.length?o.settings.joinLinks:null;const rawLinks=savedLinks||[{id:'wa-main',platform:'whatsapp',label:'WhatsApp channel 1',url:x.settings.wa||d.settings.wa},...legacyTgs.map((c,i)=>({id:c.id||'tg'+i,platform:'telegram',label:c.label||'Telegram channel '+(i+1),url:c.url}))];const counts={whatsapp:0,telegram:0};x.settings.joinLinks=rawLinks.slice(0,20).map((c,i)=>{const platform=c&&c.platform==='telegram'?'telegram':'whatsapp';counts[platform]++;return{id:/^[a-z0-9_-]{1,24}$/i.test(c&&c.id||'')?c.id:(platform==='telegram'?'tg':'wa')+i,platform,label:str(c&&c.label,40)||(platform==='telegram'?'Telegram channel ':'WhatsApp channel ')+counts[platform],url:str(c&&c.url,200)}}).filter(c=>c.url);x.settings.tgs=x.settings.joinLinks.filter(c=>c.platform==='telegram').slice(0,10).map(c=>({id:c.id,label:c.label,url:c.url}));x.settings.wa=x.settings.joinLinks.find(c=>c.platform==='whatsapp')?.url||x.settings.wa||d.settings.wa;x.settings.tg=x.settings.joinLinks.find(c=>c.platform==='telegram')?.url||x.settings.tg||d.settings.tg;
 x.stats=Object.assign(d.stats,(o&&o.stats)||{});
 x.stats.dl=Object.assign(d.stats.dl,(x.stats&&x.stats.dl)||{});
 x.stats.devices=x.stats.devices||{};x.stats.ai=Object.assign(d.stats.ai,(x.stats&&x.stats.ai)||{});
 x.stats.hourly=x.stats.hourly||{};x.stats.styles=x.stats.styles||{};x.stats.refs=x.stats.refs||{};
 x.files=x.files||{};x.brand=x.brand||{};x.secret=x.secret||{};x.locks=x.locks||{};
 x.devices=x.devices||[];x.gens=x.gens||[];x.log=x.log||[];x.sensiProfiles=x.sensiProfiles||{};
 x.deviceSessions=x.deviceSessions||{};x.adminSessions=x.adminSessions||{};
 return x;
};
const log=(e,d)=>{db.log.push({t:Date.now(),e,d:d||''});if(db.log.length>40)db.log.shift()};
const LEGACY_AD='Free Fire sensitivity generator + drag files. Generate your personalized sensitivity and download the ZERX tools: {link}';

/* ---- Gemini: key is kept server-side only. GEMINI_API_KEY env wins; SECRET_KEY env encrypts a key saved from the admin panel ---- */
const SK=process.env.SECRET_KEY?crypto.scryptSync(process.env.SECRET_KEY,'zx-secret-v1',32):null;
const encS=t=>{if(!SK)return{p:t};const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',SK,iv),e=Buffer.concat([c.update(t,'utf8'),c.final()]);return{iv:iv.toString('hex'),tag:c.getAuthTag().toString('hex'),e:e.toString('hex')}};
const decS=o=>{try{if(o.p!==undefined)return o.p;if(!SK)return'';const d=crypto.createDecipheriv('aes-256-gcm',SK,Buffer.from(o.iv,'hex'));d.setAuthTag(Buffer.from(o.tag,'hex'));return Buffer.concat([d.update(Buffer.from(o.e,'hex')),d.final()]).toString('utf8')}catch{return''}};
const AIK=()=>process.env.GEMINI_API_KEY||(db.secret&&db.secret.gemini?decS(db.secret.gemini):'');
const mask=k=>k?(k.length>10?k.slice(0,4)+'••••••••'+k.slice(-4):'••••••••'):'';

const DEVICE_FACTS={
 'Vivo V23e (V2116)':{
  screenResolution:'1080x2400',
  screenPpi:409,
  ramGB:8,
  cpu:'MediaTek Helio G96',
  gpu:'Mali-G57 MC2'
 }
};

async function gem(key,model,prompt,ms,jsonMode=false,googleSearch=false){
 let lastError=null;
 for(let attempt=0;attempt<2;attempt++){
  const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
  try{
   const body={contents:[{role:'user',parts:[{text:prompt}]}],generationConfig:{temperature:0}};
   if(jsonMode)body.generationConfig.responseMimeType='application/json';
   if(googleSearch)body.tools=[{googleSearch:{}}];
   const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body)});
   const j=await r.json().catch(()=>({}));
   if(!r.ok){
    const e=j.error||{},details=Array.isArray(e.details)?e.details:[];
    const violations=details.flatMap(x=>Array.isArray(x.violations)?x.violations:[]).map(x=>x.quotaMetric||x.quotaId).filter(Boolean);
    const extra=violations.length?' Quota: '+[...new Set(violations)].join(', '):'';
    const message='HTTP '+r.status+' '+(e.status||'')+': '+String(e.message||'Gemini request failed').slice(0,220)+extra;
    if(attempt===0&&[429,500,502,503,504].includes(r.status)){lastError=new Error(message);await new Promise(resolve=>setTimeout(resolve,1400));continue}
    throw new Error(message);
   }
   const c=j.candidates&&j.candidates[0],p=c&&c.content&&c.content.parts,textOut=p?p.map(x=>x.text||'').join(''):'';
   if(!textOut)throw new Error('Gemini returned an empty response');
   const chunks=c&&c.groundingMetadata&&c.groundingMetadata.groundingChunks||[];
   const sources=chunks.map(x=>x.web).filter(x=>x&&/^https:\/\//i.test(x.uri||'')).map(x=>({title:str(x.title,120)||'Device specification source',url:str(x.uri,500)})).slice(0,8);
   const meta=c&&c.groundingMetadata||{},searchQueries=Array.isArray(meta.webSearchQueries)?meta.webSearchQueries.map(x=>str(x,160)).filter(Boolean).slice(0,6):[];
   return{text:textOut,sources,searchQueries};
  }catch(e){
   lastError=e;
   if(attempt===0&&(e.name==='AbortError'||/fetch failed|network|socket|timed out/i.test(String(e.message)))){await new Promise(resolve=>setTimeout(resolve,900));continue}
   throw new Error(e.name==='AbortError'?'Gemini timed out after retry':e.message);
  }finally{clearTimeout(t)}
 }
 throw new Error(lastError&&lastError.message||'Gemini request failed after retry');
}

async function aiTune(info){
 const prompt=[
  'You are a careful Free Fire sensitivity analyst and smartphone specification researcher.',
  'Use Google Search grounding to research the exact phone model and variant supplied. Prefer manufacturer specification pages and reputable device databases. Verify model variants and do not transfer specs from a similarly named phone.',
  'Generate six Free Fire sensitivity values and a separate fire-button size, plus a deviceResearch object for any missing, verifiable hardware specifications.',
  'Prioritize visitor-entered values; never overwrite or contradict them. For each researched specification, use null if sources disagree or the exact variant cannot be verified.',
  'Use processor class, chipset, GPU, RAM, screen size, resolution, PPI, refresh rate, OS, release year and browser/device signals as available.',
  'Adapt the sensitivity to the full player profile: experience, finger layout, aim feel, movement, scope, game mode, gyro use, preferred engagement distance, aiming technique and reported issues.',
  'Do not copy a generic preset or the built-in calculator values. Choose six practical integer sensitivity values from 1 to 200 and Fire Button Size independently from 1 to 100.',
  'Keep General >= Red Dot >= 2x Scope >= 4x Scope >= Sniper Scope. Free Look is independent.',
  'Do not promise headshots, lower latency or guaranteed performance. Treat every result as a starting point for the player to test.',
  'Do not infer current display DPI or Android Smallest width from a model name or browser data. These are user-specific system settings; return null unless the visitor explicitly supplied a value.',
  'Do not recommend increasing DPI or changing Smallest width as a universal performance fix. Recommend keeping system display settings unchanged when the exact current value is unknown.',
  'For iOS, return null for Android-only density and Smallest width fields.',
  'Do not recommend root, ADB commands, disabling hardware overlays, forcing 4x MSAA, changing background process limits or unsupported FPS modes.',
  'Return ONLY valid JSON with this exact shape:',
  '{"values":[General,RedDot,Scope2x,Scope4x,SniperScope,FreeLook],"fire":50,"note":"brief explanation tailored to the player","deviceResearch":{"processorClass":"mid","cpu":"exact chipset","gpu":"exact GPU","ramGB":8,"osVersion":"Android 14","screenResolution":"1080x2400","screenInches":6.6,"screenPpi":395,"refreshHz":120,"releaseYear":2024},"deviceSettings":{"graphics":{"value":"...","detail":"..."},"refresh":{"value":"...","detail":"..."},"power":{"value":"...","detail":"..."},"developer":{"value":"...","detail":"..."},"smallestWidthDp":null,"smallestWidthRangeDp":null,"displayDensityDpi":null,"dpiConfidence":"low","dpiBasis":"","note":"..."}}',
  'Only populate deviceResearch fields supported by reliable model-specific sources. Do not invent sources or facts.',
  'DEVICE AND PLAYER DATA: '+JSON.stringify(info)
 ].join(' ');
 const generated=await gem(AIK(),db.settings.ai.model,prompt,30000,true,true);
 const raw=generated.text.trim().replace(new RegExp('^'+String.fromCharCode(96).repeat(3)+'(?:json)?\\s*','i'),'').replace(new RegExp('\\s*'+String.fromCharCode(96).repeat(3)+'$'),'');
 let o;try{o=JSON.parse(raw)}catch{throw new Error('Gemini returned invalid JSON')}
 if(!o||!Array.isArray(o.values)||o.values.length!==6||!Number.isFinite(Number(o.fire)))throw new Error('Gemini returned the wrong sensitivity shape');
 const v=o.values.map(x=>{x=Number(x);if(!Number.isFinite(x))throw new Error('Gemini returned a non-number');return Math.max(1,Math.min(200,Math.round(x)))});
 for(let i=1;i<5;i++)if(v[i]>v[i-1])v[i]=v[i-1];
 const fire=Math.max(1,Math.min(100,Math.round(Number(o.fire))));
 const ds=cleanAiDeviceSettings(o.deviceSettings,info),note=str(o.note,140);
 return{vals:v,fire,note:(note?note+' · ':'')+'AI-generated with grounded device research where sources were available.',sources:generated.sources||[],deviceResearch:cleanAiDeviceResearch(o.deviceResearch,info,generated.sources||[]),searchSuggestions:generated.searchQueries||[],deviceSettings:ds};
}
function cleanAiDeviceResearch(raw,info,sources){
 if(!raw||typeof raw!=='object')return null;
 const txt=(k,n)=>str(raw[k],n)||null;
 const numeric=(k,min,max)=>{const v=num(raw[k],min,max);return v||null};
 const supplied={processorClass:info.processorClass,cpu:info.cpu,gpu:info.gpu,ramGB:info.ramGB,osVersion:info.androidVersion,screenResolution:info.screenResolution,screenInches:info.screenInches,screenPpi:info.screenPpi,refreshHz:info.refreshHz,releaseYear:info.manufactureYear};
 const out={processorClass:['entry','mid','upper-mid','flagship'].includes(raw.processorClass)?raw.processorClass:null,cpu:txt('cpu',100),gpu:txt('gpu',100),ramGB:numeric('ramGB',1,64),osVersion:txt('osVersion',30),screenResolution:txt('screenResolution',30),screenInches:numeric('screenInches',3,9),screenPpi:numeric('screenPpi',100,1000),refreshHz:numeric('refreshHz',30,240),releaseYear:numeric('releaseYear',2005,2035),sources:sources.slice(0,8)};
 if(!sources.length){return{processorClass:supplied.processorClass||null,cpu:supplied.cpu||null,gpu:supplied.gpu||null,ramGB:supplied.ramGB||null,osVersion:supplied.osVersion||null,screenResolution:supplied.screenResolution||null,screenInches:supplied.screenInches||null,screenPpi:supplied.screenPpi||null,refreshHz:supplied.refreshHz||null,releaseYear:supplied.releaseYear||null,sources:[]}}
 for(const k of Object.keys(supplied))if(supplied[k]!==null&&supplied[k]!==undefined&&supplied[k]!=='')out[k]=supplied[k];
 return out;
}

function cleanAiDeviceSettings(raw,info){
 if(!raw||typeof raw!=='object')return null;

 const cleanItem=x=>({
  value:str(x&&x.value,180),
  detail:str(x&&x.detail,260)
 });

 const graphics=cleanItem(raw.graphics);
 const refresh=cleanItem(raw.refresh);
 const power=cleanItem(raw.power);
 const developer=cleanItem(raw.developer);



 const sw=Math.round(num(raw.smallestWidthDp,320,600))||null;
 const dpi=Math.round(num(raw.displayDensityDpi,280,560))||null;

 let range=null;
 if(Array.isArray(raw.smallestWidthRangeDp)&&raw.smallestWidthRangeDp.length===2){
  const lo=Math.round(num(raw.smallestWidthRangeDp[0],320,600));
  const hi=Math.round(num(raw.smallestWidthRangeDp[1],320,600));
  if(lo&&hi&&hi>=lo&&hi-lo<=100)range=[lo,hi];
 }
 if(sw&&!range)range=[Math.max(320,sw-12),Math.min(600,sw+12)];

 const confidence=['high','medium','low','estimated'].includes(raw.dpiConfidence)
  ?raw.dpiConfidence:'estimated';

 return{
  graphics,refresh,power,developer,
  smallestWidthDp:sw,
  smallestWidthRangeDp:range,
  displayDensityDpi:dpi,
  dpiConfidence:confidence,
  dpiBasis:str(raw.dpiBasis,180),
  note:str(raw.note,260)
 };
}

function deviceSettings(info,ai){
 const name=str(info.name,80)||'Selected device';
 const brand=str(info.brand,40);
 const os=info.os||(/apple/i.test(brand)||/iphone|ipad/i.test(name)?'iOS':'Android');
 const hz=num(info.refreshHz,30,240);
 const known=!!info.modelKnown;
 const items=[];
 const use=(key,value,detail)=>{
  const x=ai&&ai[key];
  return x&&x.value&&x.detail?{value:x.value,detail:x.detail}:{value,detail};
 };

 if(os==='iOS'||os==='iPadOS'){
  const g=use('graphics','Smooth; choose the highest FPS option that remains stable','Lower the FPS option if frame drops or overheating occur.');
  const r=use('refresh',hz>=90?'Use the supported ProMotion / high-refresh mode':'Keep the normal display setting',hz?('Catalogue panel rate: up to '+hz+' Hz; the game may run below this.'):'Exact panel refresh rate is not confirmed.');
  const p=use('power','Turn Low Power Mode off while playing; close apps you do not need','Return to your usual power setting after gaming.');
  const d=use('developer','No Android Developer Options or DPI changes apply to iOS','Keep display scaling and system defaults unchanged.');
  items.push({title:'Free Fire graphics',...g});
  items.push({title:'Display refresh rate',...r});
  items.push({title:'Power and background activity',...p});
  items.push({title:'Developer settings',...d});
 }else{
  const g=use('graphics','Smooth; choose the highest FPS option that remains stable','Do not force an FPS mode the game or phone does not offer. Lower it if the phone heats up or frames drop.');
  const r=use('refresh',hz>=90?'Select the phone’s highest supported refresh-rate mode':hz?'Use the standard display mode for this '+hz+' Hz panel':'Leave refresh rate on the phone’s default / adaptive setting',hz?('Device catalogue panel rate: up to '+hz+' Hz. Actual game FPS can be lower.'):'The exact panel rate is not confirmed.');
  const p=use('power','Turn Battery Saver off during play; use the manufacturer’s balanced or game mode','Use a performance mode only if the phone remains stable and does not overheat.');
  const d=use('developer','Keep animation scales and background-process limits at their defaults','Do not force 4× MSAA, disable hardware overlays, or change process limits.');

  items.push({title:'Free Fire graphics',...g});
  items.push({title:'Display refresh rate',...r});
  items.push({title:'Battery / performance mode',...p});

  const sw=ai&&ai.smallestWidthDp;
  const range=ai&&ai.smallestWidthRangeDp;
  const dpi=ai&&ai.displayDensityDpi;
  const basis=ai&&ai.dpiBasis?ai.dpiBasis:'available model and display information';

  items.push({
   title:'Developer Options — Smallest width (dp)',
   value:sw
    ?'Estimated starting point: '+sw+' dp'+(range?' (test range '+range[0]+'–'+range[1]+' dp)':'')
    :'Keep the factory default; no reliable numeric estimate is available',
   detail:sw
    ?'AI estimate ('+(ai.dpiConfidence||'estimated')+' confidence), based on '+basis+'. Record the original value first. Revert if the interface becomes too small or controls are difficult to tap.'
    :'The exact logical display width could not be verified. Do not apply a universal number.'
  });

  items.push({
   title:'Developer Options — Display density (DPI)',
   value:dpi?('Estimated display density: '+dpi+' DPI'):'Keep the factory default; no reliable numeric DPI estimate is available',
   detail:dpi
    ?'This is display density in DPI, not the Smallest width value in dp. Treat it as an estimate, not a measured factory setting.'
    :'Display density and Smallest width are different settings. Do not substitute one value for the other.'
  });

  items.push({title:'Developer Options — animation and background limits',...d});
 }

 return{
  platform:os,
  device:name,
  known,
  items,
  note:ai
   ?'AI-generated sensitivity and device recommendations. DPI values are estimates, not measured factory settings. No live web research was used. Keep the original display values available so you can restore them.'
   :'Built-in device baseline. Enable AI in Admin settings for model-aware sensitivity and DPI recommendations. These settings do not guarantee better aim or performance.'
 };
}
const bump=
k=>{const h=String(Math.floor(Date.now()/36e5)),H=db.stats.hourly;(H[h]=H[h]||{v:0,g:0,s:0,o:0})[k]++;const ks=Object.keys(H);if(ks.length>72)ks.sort().slice(0,ks.length-72).forEach(x=>delete H[x])};
const customList=()=>db.devices.map(d=>({b:d.brand,m:d.model,t:d.gam>=80?3:d.gam>=50?2:1,hz:d.hz||60,sz:d.sz||6.5,cpu:d.cpu||'',ram:d.ram||'',gpu:d.gpu||'',os:d.os||'',osv:d.osv||'',resolution:d.resolution||'',ppi:d.ppi||0,displayDpi:d.displayDpi||0,smallestWidthDp:d.smallestWidthDp||0,year:d.year||0,c:1}));
ZX.setCustom(customList());
db.deviceSessions=db.deviceSessions||{};db.adminSessions=db.adminSessions||{};const hits=new Map(),sess=new Map(Object.entries(db.deviceSessions)),adm=new Map(Object.entries(db.adminSessions));let sessionsDirty=false;persistState=()=>{db.deviceSessions=Object.fromEntries(sess);db.adminSessions=Object.fromEntries(adm)};
const rl=(k,max,win)=>{const n=Date.now();let h=hits.get(k);if(!h||n>h.t){h={c:0,t:n+win};hits.set(k,h)}return++h.c<=max};
setInterval(()=>{const n=Date.now();let dirty=sessionsDirty;sessionsDirty=false;for(const[k,h]of hits)if(n>h.t)hits.delete(k);for(const[k,x]of sess)if(n-x.seen>2592e6){sess.delete(k);dirty=true}for(const[k,a]of adm)if(n>a.exp){adm.delete(k);dirty=true}if(dirty)save()},6e4).unref();
const ipOf=r=>TRUST&&r.headers['x-forwarded-for']?r.headers['x-forwarded-for'].split(',')[0].trim():r.socket.remoteAddress;
const ihash=r=>crypto.createHash('sha256').update(db.salt+ipOf(r)).digest('hex').slice(0,16);
const https_=r=>!!r.socket.encrypted||(TRUST&&r.headers['x-forwarded-proto']==='https');
const cookies=r=>Object.fromEntries((r.headers.cookie||'').split(';').map(c=>c.trim().split(/=(.*)/s).slice(0,2)).filter(a=>a[0]));
function setCookie(req,res,n,v,o){const p=res.getHeader('Set-Cookie')||[];res.setHeader('Set-Cookie',[].concat(p,`${n}=${v}; Path=/; HttpOnly; SameSite=${o.ss}; Max-Age=${o.age}${https_(req)?'; Secure':''}`))}
function hdrs(req,res){res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'");
res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');res.setHeader('Cross-Origin-Opener-Policy','same-origin');if(https_(req))res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains')}
const send=async(res,c,o)=>{
 try{await writeQueue}catch(e){console.error('Postgres save failed:',e.message);if(!res.headersSent){res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'Persistent storage is temporarily unavailable. Please retry.'}));}return}
 if(!res.headersSent){res.writeHead(c,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o))}
};
const fail=(c,m,d)=>Object.assign(new Error(m),{code:c,data:d});
const jbody=req=>new Promise((ok,no)=>{let b=[],n=0;req.on('data',c=>{n+=c.length;if(n>20000){no(fail(413,'Request too large'));req.destroy()}else b.push(c)});req.on('end',()=>{try{ok(JSON.parse(Buffer.concat(b).toString()||'{}'))}catch{no(fail(400,'Invalid JSON'))}})});
const str=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const num=(v,lo,hi)=>{v=+v;return isFinite(v)&&v>=lo&&v<=hi?v:0};
const eq=(a,b)=>{const x=crypto.createHash('sha256').update(String(a)).digest(),y=crypto.createHash('sha256').update(String(b)).digest();return crypto.timingSafeEqual(x,y)};
const hashPw=(p,s)=>crypto.scryptSync(p,s,64).toString('hex');
function sessOf(req,res){const id=cookies(req).zx_sid;let s=id&&sess.get(id);if(!s){const n=rnd(18);s={id:n,o:{},sh:0,last:0,pend:0,ok:false,gens:0,fails:0,gen:0,lock:0,seen:0};sess.set(n,s);db.stats.sessions++;bump('v')}s.seen=Date.now();sessionsDirty=true;setCookie(req,res,'zx_sid',s.id,{ss:'Lax',age:2592000});if(!id||!sess.has(id))save();return s}
const locked=(req,s)=>Math.max(s.lock,db.locks[ihash(req)]||0)>Date.now();
const origin=req=>`${https_(req)?'https':'http'}://${req.headers.host}`;
const msgOf=(req,s)=>db.settings.adText;
const pubFiles=()=>{const o={};for(const k in db.files){const f=db.files[k];if(f.published)o[k]={name:f.name,version:f.version,notes:f.notes,size:f.size,sha256:f.sha256,updated:f.updated}}return o};
const TUNE_N={'-2':'much lower','-1':'lower','0':'recommended','1':'higher','2':'much higher'};
const joinLinks=()=>Array.isArray(db.settings.joinLinks)?db.settings.joinLinks:[];
const joinLinksDone=s=>joinLinks().every(c=>!!(s.o&&s.o.links&&s.o.links[c.id]));
const state=(req,s)=>({opened:{all:joinLinksDone(s),wa:joinLinks().filter(c=>c.platform==='whatsapp').every(c=>!!(s.o&&s.o.links&&s.o.links[c.id])),tg:joinLinks().filter(c=>c.platform==='telegram').every(c=>!!(s.o&&s.o.links&&s.o.links[c.id])),links:joinLinks().map(c=>({id:c.id,platform:c.platform,label:c.label,url:c.url,joined:!!(s.o&&s.o.links&&s.o.links[c.id])})),tgs:joinLinks().filter(c=>c.platform==='telegram').map(c=>({id:c.id,label:c.label,url:c.url,joined:!!(s.o&&s.o.links&&s.o.links[c.id])}))},shares:s.sh,need:db.settings.need,verified:s.ok,gensLeft:s.gens,locked:locked(req,s),canDownload:s.gen>0,files:pubFiles(),maintenance:db.settings.maintenance,shareMessage:msgOf(req,s)});
const admKey=t=>crypto.createHash('sha256').update(String(t)).digest('hex');function admOf(req){const t=cookies(req).zx_adm,a=t&&adm.get(admKey(t));return a&&a.exp>Date.now()?a:null}
function needAdm(req,res){const a=admOf(req);if(!a)throw fail(401,'Not signed in');if(req.method!=='GET'){if(req.headers['x-csrf']!==a.csrf)throw fail(403,'Bad CSRF token');const o=req.headers.origin;if(o&&o!==origin(req))throw fail(403,'Bad origin')}a.exp=Date.now()+2592e6;sessionsDirty=true;setCookie(req,res,'zx_adm',cookies(req).zx_adm,{ss:'Strict',age:2592000});return a}
function login(req,res){const t=rnd(32),csrf=rnd(16);adm.set(admKey(t),{csrf,exp:Date.now()+2592e6});save();setCookie(req,res,'zx_adm',t,{ss:'Strict',age:2592000});return csrf}
const URLOK=u=>{try{return new URL(u).protocol==='https:'}catch{return false}};
function saveUpload(req,max,magics){return new Promise((ok,no)=>{const id=rnd(12),fp=path.join(UP,id),ws=fs.createWriteStream(fp),h=crypto.createHash('sha256');let n=0,head=Buffer.alloc(0),dead=false;
const bad=m=>{if(dead)return;dead=true;req.unpipe(ws);ws.destroy();fs.unlink(fp,()=>{});no(fail(400,m))};
req.on('data',c=>{if(dead)return;n+=c.length;if(head.length<4)head=Buffer.concat([head,c]).subarray(0,4);if(n>max)return bad('File too large');h.update(c)});
req.on('error',()=>bad('Upload failed'));req.pipe(ws);
ws.on('finish',async()=>{if(dead)return;if(n<4||!magics.some(m=>head.toString('hex').startsWith(m)))return bad('Unsupported file type');try{const storageKey='uploads/'+id;await putObject(storageKey,fp);fs.unlink(fp,()=>{});ok({id,size:n,sha256:h.digest('hex'),head:head.toString('hex'),storageKey})}catch(e){
 console.error('S3 PutObject failed:',{
  name:e.name,
  code:e.Code||e.code,
  status:e.$metadata?.httpStatusCode,
  requestId:e.$metadata?.requestId
 });
 fs.unlink(fp,()=>{});
 no(fail(503,'Object storage upload failed'));
}})})}
const MT={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.json':'application/json'};
function serve(req,res,p){if(p==='/admin'||p==='/admin/')p='/admin/index.html';if(p==='/')p='/index.html';let fp;try{fp=path.normalize(path.join(PUB,decodeURIComponent(p)))}catch{fp=''}
if(!fp.startsWith(PUB+path.sep))return send(res,404,{error:'Not found'});fs.stat(fp,(e,st)=>{if(e||!st.isFile())return send(res,404,{error:'Not found'});const x=path.extname(fp);res.writeHead(200,{'Content-Type':MT[x]||'application/octet-stream','Cache-Control':x==='.html'||x==='.js'||x==='.css'?'no-cache':'public, max-age=3600'});fs.createReadStream(fp).pipe(res)})}
async function api(req,res,u){const p=u.pathname.slice(5),G=req.method==='GET',ih=ihash(req);
if(!rl('g:'+ih,240,6e4))throw fail(429,'Too many requests');
const S=db.settings;
if(p.startsWith('admin/')){const a=p.slice(6);
 if(a==='status'){const ad=admOf(req);return send(res,200,{setup:!db.admin,authed:!!ad,csrf:ad?ad.csrf:null,needsToken:!!SETUP_TOKEN})}
 if(a==='setup'&&!G){if(db.admin)throw fail(409,'Admin already exists');if(!rl('setup:'+ih,5,36e5))throw fail(429,'Too many attempts');const b=await jbody(req);
  if(SETUP_TOKEN&&!eq(b.token||'',SETUP_TOKEN))throw fail(403,'Wrong setup token');const user=str(b.user,32),pw=String(b.pass||'');
  if(!/^[A-Za-z0-9_.-]{3,32}$/.test(user))throw fail(400,'Username: 3-32 letters, numbers, . _ -');if(pw.length<10||pw.length>128)throw fail(400,'Password must be 10-128 characters');
  const salt=rnd(16);db.admin={user,salt,hash:hashPw(pw,salt)};log('admin created');save();return send(res,200,{ok:true,csrf:login(req,res)})}
 if(a==='login'&&!G){if(!db.admin)throw fail(409,'Setup required');if(!rl('adm:'+ih,5,9e5))throw fail(429,'Too many attempts. Try again in 15 minutes.');const b=await jbody(req);
  const okU=eq(b.user||'',db.admin.user),okP=eq(hashPw(String(b.pass||'').slice(0,128),db.admin.salt),db.admin.hash);if(!(okU&&okP)){log('admin login failed');throw fail(401,'Wrong username or password')}
  return send(res,200,{ok:true,csrf:login(req,res)})}
 if(a==='logout'&&!G){adm.delete(admKey(cookies(req).zx_adm||''));save();setCookie(req,res,'zx_adm','',{ss:'Strict',age:0});return send(res,200,{ok:true})}
 needAdm(req,res);
 if(a==='live'&&G){const now=Date.now(),H=db.stats.hourly,cur=Math.floor(now/36e5),series=[];for(let i=23;i>=0;i--){const b=H[cur-i]||{v:0,g:0,s:0,o:0};series.push([cur-i,b.v,b.g,b.s,b.o])}
  let online=0;for(const x of sess.values())if(now-x.seen<3e5)online++;
  return send(res,200,{now,online,series,gens:db.gens.slice(-100).reverse(),log:db.log.slice(-14).reverse(),stats:db.stats})}
 if(a==='device'&&!G){const b=await jbody(req),brand=str(b.brand,30),model=str(b.model,50);if(!brand||!model)throw fail(400,'Brand and model are required');
  const d={id:/^[a-f0-9]{8,24}$/.test(b.id||'')?b.id:rnd(6),brand,model,cpu:str(b.cpu,100),gpu:str(b.gpu,100),ram:str(b.ram,12),os:str(b.os,20),osv:str(b.osv,24),resolution:str(b.resolution,24),ppi:Math.round(num(b.ppi,100,1000)),displayDpi:Math.round(num(b.displayDpi,120,800)),smallestWidthDp:Math.round(num(b.smallestWidthDp,240,1000)),year:Math.round(num(b.year,2005,2035)),hz:Math.round(num(b.hz,30,240))||60,perf:Math.round(num(b.perf,0,100)),gam:Math.round(num(b.gam,0,100)),sz:+(num(b.sz,3,9)||6.5).toFixed(2)};
  const i=db.devices.findIndex(x=>x.id===d.id||(x.brand.toLowerCase()===brand.toLowerCase()&&x.model.toLowerCase()===model.toLowerCase()));if(i>=0)db.devices[i]=Object.assign(d,{id:db.devices[i].id});else{if(db.devices.length>=500)throw fail(400,'Device limit reached (500)');db.devices.push(d)}
  ZX.setCustom(customList());log('device saved',brand+' '+model);save();return send(res,200,{ok:true,devices:db.devices})}
 if(a==='device-del'&&!G){const b=await jbody(req);db.devices=db.devices.filter(x=>x.id!==b.id);ZX.setCustom(customList());log('device removed');save();return send(res,200,{ok:true,devices:db.devices})}
 if(a==='notice'&&!G){const b=await jbody(req),t=str(b.text,160);if(b.id&&b.toggle!==undefined){const n=S.notices.find(x=>x.id===b.id);if(n)n.on=!!b.toggle;save();return send(res,200,{ok:true,notices:S.notices})}
  if(b.del){S.notices=S.notices.filter(x=>x.id!==b.del);save();return send(res,200,{ok:true,notices:S.notices})}
  if(!t)throw fail(400,'Write the announcement text');const l=str(b.link,200);if(l&&!URLOK(l))throw fail(400,'Link must be an https URL');if(S.notices.length>=20)throw fail(400,'Too many announcements. Delete one first');S.notices.unshift({id:rnd(4),text:t,link:l,on:true,t:Date.now()});log('announcement added');save();return send(res,200,{ok:true,notices:S.notices})}
 if(a==='unlock'&&!G){const b=await jbody(req);const lv=db.locks[b.id];if(b.all){db.locks={}}else delete db.locks[b.id];for(const x of sess.values())if(b.all||(lv&&x.lock===lv))x.lock=0;log('device unlocked');save();return send(res,200,{ok:true})}
 if(a==='fx'&&!G){const b=await jbody(req);S.fx={spot:!!b.spot,art:!!b.art};save();return send(res,200,{ok:true,fx:S.fx})}
 if(a==='data'&&G)return send(res,200,{settings:S,stats:db.stats,files:db.files,brand:Object.keys(db.brand),log:db.log.slice(-15).reverse(),user:db.admin.user,catalog:ZX.LIST.length,devices:db.devices,notices:S.notices,locks:Object.entries(db.locks).filter(([k,v])=>v>Date.now()).map(([k,v])=>({id:k,until:v,tag:k.slice(0,6).toUpperCase()})),refs:Object.entries(db.stats.refs).sort((a,b)=>b[1]-a[1]).slice(0,10),gens:db.gens.slice().reverse(),ai:{enabled:!!(S.ai.enabled&&AIK()),model:S.ai.model,hasKey:!!AIK(),masked:mask(AIK()),source:process.env.GEMINI_API_KEY?'env':'admin',encrypted:!!SK}});
 if(a==='settings'&&!G){const b=await jbody(req),n={};
  n.title=str(b.title,40)||S.title;n.adText=str(b.adText,1000)||S.adText;n.shareUrl=b.shareUrl?str(b.shareUrl,200):'';if(n.shareUrl&&!URLOK(n.shareUrl))throw fail(400,'Share link must be an https URL');
  const rawLinks=Array.isArray(b.joinLinks)?b.joinLinks:[];if(rawLinks.length>20)throw fail(400,'You can add up to 20 join links');const counts={whatsapp:0,telegram:0};n.joinLinks=rawLinks.map((c,i)=>{const platform=c&&c.platform==='telegram'?'telegram':'whatsapp';counts[platform]++;return{id:/^[a-z0-9_-]{1,24}$/i.test(c&&c.id||'')?c.id:(platform==='telegram'?'tg':'wa')+i,platform,label:str(c&&c.label,40)||(platform==='telegram'?'Telegram channel ':'WhatsApp channel ')+counts[platform],url:str(c&&c.url,200)}});if(!n.joinLinks.length)throw fail(400,'Add at least one WhatsApp or Telegram join link');if(!n.joinLinks.some(c=>c.platform==='whatsapp')||!n.joinLinks.some(c=>c.platform==='telegram'))throw fail(400,'Add at least one WhatsApp and one Telegram join link');if(n.joinLinks.some(c=>!URLOK(c.url))||new Set(n.joinLinks.map(c=>c.id)).size!==n.joinLinks.length)throw fail(400,'Each join link needs a unique ID and a valid https URL');n.wa=n.joinLinks.find(c=>c.platform==='whatsapp')?.url||S.wa;n.tgs=n.joinLinks.filter(c=>c.platform==='telegram').slice(0,10).map(c=>({id:c.id,label:c.label,url:c.url}));n.tg=n.joinLinks.find(c=>c.platform==='telegram')?.url||S.tg;n.yt=str(b.yt,200)||S.yt;if(!URLOK(n.yt))throw fail(400,'YouTube link must be an https URL');
  n.code=str(b.code,40);if(!/^[A-Za-z0-9 _-]{4,40}$/.test(n.code))throw fail(400,'Code: 4-40 letters, numbers, spaces, - _');
  n.need=Math.round(num(b.need,1,10));n.gens=Math.round(num(b.gens,1,20));n.gapMs=Math.round(num(b.gapMs,3000,120000));if(!n.need||!n.gens||!n.gapMs)throw fail(400,'Check the numeric fields');n.maintenance=!!b.maintenance;
  const linksChanged=JSON.stringify(S.joinLinks||[])!==JSON.stringify(n.joinLinks);Object.assign(S,n);if(linksChanged)for(const visitor of sess.values())visitor.o.links={};log('settings saved');save();return send(res,200,{ok:true,settings:S})}
 if(a==='upload'&&!G){const k=u.searchParams.get('kind');if(k!=='app'&&k!=='drag')throw fail(400,'Bad kind');const m={name:str(u.searchParams.get('name'),60),version:str(u.searchParams.get('version'),20),notes:str(u.searchParams.get('notes'),500)};
  if(!m.name||!m.version)throw fail(400,'Name and version are required');const f=await saveUpload(req,MAXUP,['504b0304']);const old=db.files[k];
  db.files[k]=Object.assign(m,f,{updated:Date.now(),published:false});log('upload',k+' '+m.version);await save();if(old)await deleteObject(old.storageKey);return send(res,200,{ok:true,file:db.files[k]})}
 if(a==='publish'&&!G){const b=await jbody(req),f=db.files[b.kind];if(!f)throw fail(404,'No file uploaded');f.published=!!b.published;log(f.published?'published':'unpublished',b.kind);save();return send(res,200,{ok:true})}
 if(a==='brand'&&!G){const k=u.searchParams.get('kind');if(k!=='logo'&&k!=='maxim')throw fail(400,'Bad kind');const f=await saveUpload(req,2097152,['ffd8ff','89504e47','52494646']);const mime=f.head.startsWith('ffd8ff')?'image/jpeg':f.head.startsWith('89504e47')?'image/png':'image/webp';const old=db.brand[k];db.brand[k]={id:f.id,mime,storageKey:f.storageKey};log('brand image',k);await save();if(old)await deleteObject(old.storageKey);return send(res,200,{ok:true})}
 if(a==='brand-reset'&&!G){const b=await jbody(req),old=db.brand[b.kind];if(old){delete db.brand[b.kind];await save();await deleteObject(old.storageKey)}return send(res,200,{ok:true})}
 if(a==='ai'&&!G){const b=await jbody(req),m=str(b.model,60)||S.ai.model;if(!/^[A-Za-z0-9._-]{3,60}$/.test(m))throw fail(400,'Model name looks invalid');
  if(b.remove&&!process.env.GEMINI_API_KEY){delete db.secret.gemini}
  const k=str(b.key,200);if(k){if(!/^[A-Za-z0-9._-]{20,200}$/.test(k))throw fail(400,'That does not look like a Gemini API key');db.secret.gemini=encS(k)}
  if(b.enabled&&!AIK())throw fail(400,'Add a Gemini API key first');S.ai={enabled:!!b.enabled&&!!AIK(),model:m};log('ai settings',S.ai.enabled?'on '+m:'off');save();return send(res,200,{ok:true})}
 if(a==='ai-test'&&!G){const b=await jbody(req),k=str(b.key,200)||AIK(),m=str(b.model,60)||S.ai.model;if(!k)throw fail(400,'No API key to test');if(!/^[A-Za-z0-9._-]{3,60}$/.test(m))throw fail(400,'Model name looks invalid');if(!rl('aitest:'+ih,10,6e4))throw fail(429,'Slow down');
  try{const tx=await gem(k,m,'Reply with JSON {"ok":true}',10000);return send(res,200,{ok:true,sample:str(tx,60)})}catch(e){throw fail(400,'Gemini: '+e.message)}}
 if(a==='password'&&!G){const b=await jbody(req),pw=String(b.new||'');if(!eq(hashPw(String(b.old||''),db.admin.salt),db.admin.hash))throw fail(401,'Current password is wrong');if(pw.length<10||pw.length>128)throw fail(400,'Password must be 10-128 characters');
  const salt=rnd(16);db.admin.salt=salt;db.admin.hash=hashPw(pw,salt);adm.clear();log('password changed');save();return send(res,200,{ok:true,relogin:true})}
 throw fail(404,'Not found')}
if(p.startsWith('brand/')&&G){const k=p.slice(6),c=db.brand[k];if(c&&c.storageKey){try{const o=await getObject(c.storageKey);res.writeHead(200,{'Content-Type':c.mime,'Cache-Control':'public, max-age=300'});return o.Body.pipe(res)}catch(e){throw fail(404,'No image')}}const d=path.join(PUB,'img'),hit=(k==='logo'?['logo.jpg']:k==='maxim'?['maxim.png','maxim.jpg','maxim.webp']:[]).find(x=>fs.existsSync(path.join(d,x)));if(!hit)throw fail(404,'No image');const fp=path.join(d,hit),mime=hit.endsWith('.png')?'image/png':hit.endsWith('.webp')?'image/webp':'image/jpeg';res.writeHead(200,{'Content-Type':mime,'Cache-Control':'public, max-age=300'});return fs.createReadStream(fp).pipe(res)}
const s=sessOf(req,res);
if(p==='config'&&G)return send(res,200,{title:S.title,joinLinks:joinLinks(),codeChannelLabel:joinLinks().find(c=>c.platform==='whatsapp')?.label||'',aiAvailable:!!(S.ai.enabled&&AIK()),maxim:!!db.brand.maxim||['maxim.png','maxim.jpg','maxim.webp'].some(x=>fs.existsSync(path.join(PUB,'img',x))),devices:ZX.LIST.length,wa:S.wa,tg:S.tg,yt:S.yt,need:S.need,maintenance:S.maintenance,brands:ZX.BRANDS,custom:customList(),notices:S.notices.filter(n=>n.on).slice(0,3).map(n=>({id:n.id,text:n.text,link:n.link||''})),fx:S.fx,styles:Object.fromEntries(Object.entries(ZX.PS).map(([k,v])=>[k,{n:v.n,d:v.d}]))});
if(p==='state'&&G)return send(res,200,state(req,s));
if(p==='devices'&&G)return send(res,200,ZX.search(u.searchParams.get('q'),str(u.searchParams.get('brand')||'',20)));
if(p.startsWith('download/')&&G){const f=db.files[p.slice(9)];if(!s.gen)throw fail(403,'Generate your sensitivity first');if(!f||!f.published)throw fail(404,'Not published');
 if(!f.storageKey)throw fail(404,'File missing');db.stats.dl[p.slice(9)]++;save();
 const ext=p.slice(9)==='app'?'.apk':'.zip',nm=(f.name+'-'+f.version).replace(/[^A-Za-z0-9._-]+/g,'_')+ext;
 const obj=await getObject(f.storageKey);
 res.writeHead(200,{'Content-Type':ext==='.apk'?'application/vnd.android.package-archive':'application/zip','Content-Length':f.size,'Content-Disposition':`attachment; filename="${nm}"`,'Cache-Control':'private, no-store'});return obj.Body.pipe(res)}
if(G)throw fail(404,'Not found');
const b=await jbody(req);
if(S.maintenance)throw fail(503,'The site is in maintenance mode');
if(p==='open'){const id=str(b.id,24);if(id){const channel=joinLinks().find(c=>c.id===id);if(!channel)throw fail(400,'Unknown join link');s.o.links=s.o.links&&typeof s.o.links==='object'?s.o.links:{};s.o.links[id]=Date.now()}else if(b.ch==='wa'||b.ch==='tg'){s.o.links=s.o.links&&typeof s.o.links==='object'?s.o.links:{};for(const c of joinLinks())if(c.platform===(b.ch==='wa'?'whatsapp':'telegram'))s.o.links[c.id]=Date.now()}else throw fail(400,'Bad join link');save();return send(res,200,state(req,s))}
if(p==='share/start'){if(!joinLinksDone(s))throw fail(400,'Open every configured WhatsApp and Telegram join link first');if(s.sh>=S.need)throw fail(400,'Sharing is complete');if(!rl('sh:'+ih,60,36e5))throw fail(429,'Too many share attempts');s.pend=Date.now();save();return send(res,200,{message:msgOf(req,s)})}
if(p==='share/confirm'){const n=Date.now();if(!s.pend)throw fail(400,'Start a share first');const dt=n-s.pend;if(dt<3000)throw fail(400,'Share not completed');s.pend=0;if(n-s.last<S.gapMs)throw fail(429,'Wait a few seconds between shares',{wait:Math.ceil((S.gapMs-(n-s.last))/1000)});
 s.last=n;s.sh++;db.stats.shares++;bump('s');save();return send(res,200,state(req,s))}
if(p==='verify'){if(s.sh<S.need)throw fail(400,'Finish sharing first');if(locked(req,s))throw fail(423,'This device is restricted for 24 hours');if(!rl('vf:'+ih,20,36e5))throw fail(429,'Too many attempts');
 if(eq(String(b.code||'').trim().toUpperCase(),S.code.toUpperCase())){s.ok=true;s.gens=S.gens;s.fails=0;db.stats.verified++;bump('o');log('verified');save();return send(res,200,state(req,s))}
 s.fails++;db.stats.badCodes++;if(s.fails>=3){s.lock=Date.now()+864e5;db.locks[ih]=s.lock;log('device restricted')}save();throw fail(s.fails>=3?423:400,s.fails>=3?'Too many wrong codes. This device is restricted for 24 hours.':'Wrong code. Attempts left: '+(3-s.fails),{left:Math.max(0,3-s.fails)})}
if(p==='generate'){const useAI=!!b.useAI;if(useAI){if(!S.ai.enabled||!AIK())throw fail(503,'AI generation is unavailable. Ask the site admin to enable the AI engine.');if(!rl('ai-gen:'+ih,5,600000))throw fail(429,'AI generation limit reached. Please wait before trying again.')}else if(!s.ok||s.gens<1)throw fail(403,'Verification required');const d=b.device||{},name=str(d.name,60);if(!name)throw fail(400,'Choose a device');
 const nr=ZX.normalize(name),facts=DEVICE_FACTS[nr.name]||{},catalogue=nr.known||{},ram=num(d.ram,0,64)||num(parseFloat(catalogue.ram),0,64)||num(facts.ramGB,0,64),cores=num(d.cores,0,64),gpu=str(d.gpu,120)||str(catalogue.gpu,120)||facts.gpu||'',cpu=str(d.cpu,120)||str(catalogue.cpu,120)||facts.cpu||'',processorClass=str(d.processorClass,20),classTier=({entry:1,mid:2,'upper-mid':2,flagship:3})[processorClass]||0,T=classTier||ZX.tier(nr,ram,cores,gpu),ps=ZX.PS[b.ps]?b.ps:'balanced',tune=ZX.TUNE.hasOwnProperty(String(b.tune))?String(b.tune):'0',profile=b.profile&&typeof b.profile==='object'?b.profile:{};
 const hz=num(d.hz,30,240)||nr.known&&nr.known.hz||0,size=num(d.size,3,9)||nr.known&&nr.known.sz||6.5,r=ZX.calc({tier:T,hz,size,dpr:num(d.dpr,1,5),ps,tune});
 let ai=false,note='',sources=[],searchSuggestions='',deviceResearch=null,fire=Math.max(1,Math.min(100,Math.round(48+(T===3?4:T===1?-3:0)+(hz>=90?3:hz>=60?1:0))));
 const info={
  name:nr.name,
  brand:nr.brand,
  modelKnown:!!nr.known,
  deviceCode:str(d.code,40)||null,
  detected:!!d.detected,
  os:str(d.os,30)||str(catalogue.os,30)||null,
  tier:['','entry','mid','flagship'][T],
  processorClass:processorClass||['','entry','mid','flagship'][T],
  tierEvidence:nr.known?'device catalogue':(ram||cores||gpu||cpu||d.resolution||d.ppi?'partial device hints':'generic default'),
  refreshHz:hz||null,
  refreshRateEvidence:d.hz?'visitor supplied or browser estimate':nr.known?'device catalogue estimate':'unknown',
  screenInches:num(d.size,3,9)||nr.known&&nr.known.sz||null,
  screenResolution:str(d.resolution,30)||facts.screenResolution||str(catalogue.resolution,30)||(num(d.w,1,10000)&&num(d.h,1,10000)?Math.round(d.w)+'x'+Math.round(d.h):null),
  screenPpi:num(d.ppi,100,1000)||facts.screenPpi||num(catalogue.ppi,100,1000)||null,
  displayDensityDpi:num(d.displayDpi,120,800)||num(catalogue.displayDpi,120,800)||null,
  smallestWidthDp:num(d.smallestWidthDp,240,1000)||num(catalogue.smallestWidthDp,240,1000)||null,
  pixelRatio:num(d.dpr,1,5)||null,
  androidVersion:str(d.osv,30)||str(catalogue.osv,30)||null,
  manufactureYear:num(d.manufactureYear,2005,2035)||num(catalogue.year,2005,2035)||null,
  usageMonths:num(d.usageMonths,0,240)||null,
  ramGB:ram||null,
  ramEvidence:d.ram?'visitor supplied or browser memory hint':(facts.ramGB||catalogue.ram)?'model specification catalogue':'unknown',
  logicalCpuThreadsHint:cores||null,
  cpu:cpu||null,
  gpu:gpu||null,
  modelFacts:Object.keys(facts).length?facts:(catalogue.cpu||catalogue.gpu||catalogue.ram||catalogue.resolution?{cpu:cpu||null,gpu:gpu||null,ramGB:ram||null,os:catalogue.os||null,osVersion:catalogue.osv||null,screenResolution:catalogue.resolution||null,screenPpi:catalogue.ppi||null,displayDensityDpi:catalogue.displayDpi||null,smallestWidthDp:catalogue.smallestWidthDp||null,refreshHz:catalogue.hz||null,screenInches:catalogue.sz||null,releaseYear:catalogue.year||null}:null),
  playStyle:r.style,
  playerProfile:{experience:str(profile.experience,40),fingerLayout:str(profile.fingerLayout,40),aimPreference:str(profile.aimPreference,50),movementPreference:str(profile.movementPreference,50),scopePreference:str(profile.scopePreference,50),gameMode:str(profile.gameMode,40),gyroUse:str(profile.gyroUse,40),engagementRange:str(profile.engagementRange,40),aimTechnique:str(profile.aimTechnique,40),performanceIssues:str(profile.performanceIssues,300)},
  tuning:TUNE_N[tune]
 };
 let recommendedDeviceSettings=deviceSettings(info);
 if(useAI){
  if(!AIK())throw fail(503,'Gemini API key is missing. Add it in Admin AI settings.');
  const cacheKey=crypto.createHash('sha256').update(JSON.stringify({version:5,model:S.ai.model,info})).digest('hex');
  try{
   let o=db.sensiProfiles[cacheKey];
   if(!o||!Array.isArray(o.vals)||o.vals.length!==6){
    o=await aiTune(info);
    db.sensiProfiles[cacheKey]={t:Date.now(),vals:o.vals,fire:o.fire,note:o.note,sources:o.sources||[],searchSuggestions:o.searchSuggestions||'',deviceResearch:o.deviceResearch||null,searchSuggestions:o.searchSuggestions||[],deviceSettings:o.deviceSettings};
    const entries=Object.entries(db.sensiProfiles);
    if(entries.length>1500){entries.sort((a,b)=>(a[1].t||0)-(b[1].t||0));for(const [key] of entries.slice(0,entries.length-1500))delete db.sensiProfiles[key];}
    save();
   }
   db.stats.ai.ok++;
   r.vals=r.vals.map((x,i)=>[x[0],o.vals[i]]);fire=o.fire;
   const aiDs=cleanAiDeviceSettings(o.deviceSettings,info);

   recommendedDeviceSettings=deviceSettings(info,aiDs);
   ai=true;note=o.note||'';sources=o.sources||[];searchSuggestions=o.searchSuggestions||'';deviceResearch=o.deviceResearch||null;
  }catch(e){
   db.stats.ai.fail++;
   log('ai generation failed',String(e.message).slice(0,100));
   throw fail(502,'Gemini generation failed: '+String(e.message).slice(0,280));
  }
 }
 r.fire=fire;r.vals.push(['Fire Button Size',fire]);
if(!useAI){s.gens--;s.gen++;if(!s.gens){s.ok=false;s.sh=0}}db.stats.generations++;bump('g');const dk=nr.name.slice(0,60);db.stats.styles[r.style]=(db.stats.styles[r.style]||0)+1;db.gens.push({t:Date.now(),d:dk,b:nr.brand,ps:r.style,g:r.vals[0][1],redDot:r.vals[1][1],scope2x:r.vals[2][1],scope4x:r.vals[3][1],sniper:r.vals[4][1],freeLook:r.vals[5][1],fire,ai,model:ai?S.ai.model:'built-in-engine',tuning:TUNE_N[tune],researchStatus:sources.length?'reported':'not_used',researchSources:sources,tier:T,hz:r.hz,confidence:nr.known?'catalogue':(ram||cores||d.gpu||cpu||d.resolution?'partial':'limited'),signals:{detected:!!d.detected,os:str(d.os,30)||'',ramGBHint:ram||null,cpuThreadsHint:cores||null,gpuHint:str(d.gpu,80)||'',refreshHzHint:num(d.hz,30,240)||null,screenInchesHint:num(d.size,4,9)||null,pixelRatioHint:num(d.dpr,1,5)||null}});if(db.gens.length>100)db.gens.shift();if(db.stats.devices[dk]||Object.keys(db.stats.devices).length<300)db.stats.devices[dk]=(db.stats.devices[dk]||0)+1;log('generation',dk);save();
 return send(res,200,{result:Object.assign(r,{ai,note,sources,searchSuggestions,deviceResearch,deviceSettings:recommendedDeviceSettings}),device:{name:nr.name,brand:nr.brand,known:!!nr.known},state:state(req,s)})}
throw fail(404,'Not found')}
const server=http.createServer(async(req,res)=>{hdrs(req,res);try{const u=new URL(req.url,'http://x');
 if(u.pathname.startsWith('/api/')){try{await api(req,res,u)}catch(e){if(!res.headersSent)send(res,e.code||500,Object.assign({error:e.code?e.message:'Server error'},e.data));if(!e.code)console.error(e)}return}
 if(u.pathname==='/'&&u.searchParams.has('ref')&&rl('ref:'+ihash(req),3,36e5)){db.stats.refVisits++;const rc=(u.searchParams.get('ref')||'').slice(0,8).replace(/[^A-Za-z0-9]/g,'');if(rc&&(db.stats.refs[rc]||Object.keys(db.stats.refs).length<200))db.stats.refs[rc]=(db.stats.refs[rc]||0)+1;save()}
 serve(req,res,u.pathname)}catch(e){if(!res.headersSent)send(res,400,{error:'Bad request'})}});
server.keepAliveTimeout=65000;
server.headersTimeout=66000;
async function bootstrap(){
 const required=['DATABASE_URL','AWS_ACCESS_KEY_ID','AWS_SECRET_ACCESS_KEY','AWS_ENDPOINT_URL_S3','AWS_REGION','S3_BUCKET'];
 const missing=required.filter(k=>!process.env[k]);
 if(missing.length)throw new Error('Missing required environment variables: '+missing.join(', '));
 await pool.query('SELECT 1');
 const q=await pool.query('SELECT payload FROM public.zerx_app_state WHERE id=$1',['main']);
 if(q.rows.length)db=normalizeDb(q.rows[0].payload);
 else db=normalizeDb(db);
 db.deviceSessions=db.deviceSessions||{};db.adminSessions=db.adminSessions||{};
 sess.clear();adm.clear();
 for(const [k,v] of Object.entries(db.deviceSessions))sess.set(k,v);
 for(const [k,v] of Object.entries(db.adminSessions))adm.set(k,v);
 if(db.settings.ai&&db.settings.ai.model==='gemini-2.5-flash')db.settings.ai.model='gemini-3.5-flash-lite';
 let migrated=false;
 if(!db.settings.codeMigration2027){db.settings.code='ZERX FOR 2027';db.settings.codeMigration2027=true;migrated=true}
 if(db.settings.adText===LEGACY_AD){db.settings.adText=DEFAULT_AD;migrated=true}
 if(migrated)save();
 await save();
 server.listen(PORT,'0.0.0.0',()=>console.log('ZERX XIT on :'+PORT+' (Neon Postgres + Object Storage)'));
}
async function shutdown(){
 try{await writeQueue}catch(e){console.error('Final database flush failed:',e.message)}
 try{await pool.end()}catch{}
 server.close(()=>process.exit(0));
 setTimeout(()=>process.exit(1),10000).unref();
}
process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
bootstrap().catch(async e=>{console.error('ZERX XIT startup failed:',e.message);try{await pool.end()}catch{}process.exit(1)});
