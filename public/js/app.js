(()=>{'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(p,b){const r=await fetch('/api/'+p,{method:b===undefined?'GET':'POST',headers:b===undefined?{}:{'Content-Type':'application/json'},body:b===undefined?undefined:JSON.stringify(b),credentials:'same-origin'});let j={};try{j=await r.json()}catch{}if(!r.ok)throw Object.assign(new Error(j.error||'Request failed'),{data:j,status:r.status});return j}
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)};
const copy=(t,m)=>navigator.clipboard.writeText(t).then(()=>toast(m||'Copied'),()=>toast('Copy failed'));
let cfg={},st={},S={mode:'my',dev:null,ps:'balanced',tune:'0',step:1,res:null,det:null,specs:{},specTouched:{},questionnaire:{}};

const ld=$('#load'),hideL=()=>{if(!ld)return;ld.classList.add('off');setTimeout(()=>ld.remove(),600)};
if(document.readyState==='complete')setTimeout(hideL,400);else addEventListener('load',()=>setTimeout(hideL,400));
/* ---------- chrome & effects ---------- */
const fine=matchMedia('(pointer:fine) and (hover:hover)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mb=$('#burger'),mn=$('#menu'),mo=o=>{mn.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu')};
mb.onclick=e=>{e.stopPropagation();mo(!mn.classList.contains('open'));if(mn.classList.contains('open'))mn.querySelector('a').focus()};
mn.onclick=e=>{if(e.target.closest('a'))mo(false)};
mn.onkeydown=e=>{const a=[...mn.querySelectorAll('a')],i=a.indexOf(document.activeElement);if(e.key==='ArrowDown'){a[(i+1)%a.length].focus();e.preventDefault()}if(e.key==='ArrowUp'){a[(i-1+a.length)%a.length].focus();e.preventDefault()}if(e.key==='Escape'){mo(false);mb.focus()}};
document.addEventListener('click',e=>{if(!e.target.closest('.nw'))mo(false)});
$('#top').onclick=()=>scrollTo({top:0,behavior:calm?'auto':'smooth'});addEventListener('scroll',()=>$('#top').classList.toggle('on',scrollY>700),{passive:true});
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});$$('.rv').forEach(e=>io.observe(e));
/* red ascii spotlight, KYRO style: a faint dot/dash lattice, glyphs sampled per cell, a hot red core.
   Same recipe as the hero art: a character grid, tone picks the glyph (. - then > < / { } then # } %), red where it is hottest. Small radius. */
const sp=$('#spot');
if(calm||!sp.getContext)sp.remove();else{const g=sp.getContext('2d'),CW=9,CH=12,R=92,MID='></{}*+',HOT='#}%{#';let W=0,H=0,dpr=1,px=-999,py=-999,tx=-999,ty=-999,on=0,run=0,going=0;
const hs=(x,y,k)=>{const n=Math.sin(x*12.9898+y*78.233+k*37.719)*43758.5453;return n-Math.floor(n)};
const fit=()=>{dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;sp.width=W*dpr;sp.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);g.font='9.5px ui-monospace,Menlo,Consolas,monospace';g.textBaseline='top'};
const draw=t=>{g.clearRect(0,0,W,H);px+=(tx-px)*.3;py+=(ty-py)*.3;
const gl=g.createRadialGradient(px,py,0,px,py,R);gl.addColorStop(0,'rgba(229,38,45,'+(.10*on)+')');gl.addColorStop(1,'rgba(229,38,45,0)');g.fillStyle=gl;g.fillRect(px-R,py-R,R*2,R*2);
const c0=Math.max(0,Math.floor((px-R)/CW)),c1=Math.ceil((px+R)/CW),r0=Math.max(0,Math.floor((py-R)/CH)),r1=Math.ceil((py+R)/CH),k=Math.floor(t/180);
for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const x=c*CW,y=r*CH,d=Math.hypot(x+CW/2-px,y+CH/2-py);if(d>R)continue;
const f=Math.pow(1-d/R,1.25)*on,n=hs(c,r,0),fl=hs(c,r,k%9)>.93?.55:1;let ch,col,a;
if(f<.28){if(n<.45)continue;ch=n<.78?'.':'-';a=f*1.7*fl;col='rgba(190,70,74,'}
else if(f<.6){ch=MID[Math.floor(hs(c,r,1+(k+c*r)%4)*MID.length)];a=(.3+f*.8)*fl;col='rgba(229,38,45,'}
else{ch=HOT[Math.floor(hs(c,r,2+(k+c)%3)*HOT.length)];a=Math.min(.95,(.5+f*.6)*fl);col='rgba(255,64,70,'}
if(a<.05)continue;g.fillStyle=col+Math.min(a,.95)+')';g.fillText(ch,x,y)}};
let loopOn=0;const loop=t=>{on+=((run?1:0)-on)*.16;draw(t);if(run||on>.02)requestAnimationFrame(loop);else{g.clearRect(0,0,W,H);sp.classList.remove('on');loopOn=0}};
const kick=(x,y)=>{if(window.__nospot)return;if(x!==undefined){if(px<-900){px=x;py=y}tx=x;ty=y}run=1;sp.classList.add('on');if(!loopOn){loopOn=1;requestAnimationFrame(loop)}};
fit();addEventListener('resize',fit);
addEventListener('pointermove',e=>kick(e.clientX,e.clientY),{passive:true});document.addEventListener('pointerleave',()=>{run=0});
['touchstart','touchmove'].forEach(t=>addEventListener(t,e=>kick(e.touches[0].clientX,e.touches[0].clientY),{passive:true}));
['touchend','touchcancel'].forEach(t=>addEventListener(t,()=>{run=0},{passive:true}))}
let tc=null;const tset=(c,e)=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ry',x*8+'deg');c.style.setProperty('--rx',-y*8+'deg')},treset=c=>{if(c){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}};
if(!calm){addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.tilt');if(c!==tc){treset(tc);tc=c}if(c)tset(c,e)},{passive:true});
addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.tilt');if(c){tc=c;tset(c,e)}});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,()=>{treset(tc);tc=null}))}
if(fine&&!calm){const cd=$('.cd'),cr=$('.cr');addEventListener('pointermove',e=>{document.documentElement.classList.add('hc');cd.style.transform=cr.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;cr.classList.toggle('hov',!!e.target.closest('a,button,summary,.opt,.chip'))},{passive:true});
$$('.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.25}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')})}
/* ascii Z-mark. shape -> area coverage per cell -> soft blur -> tone -> glyph ramp.
   No random glyphs: tone alone picks the character, so the contour bands stay clean (same idea as the KYRO art). */
(()=>{const el=$('#ascii');if(!el)return;const W=56,H=32,SX=8,SY=13,cv=document.createElement('canvas');cv.width=W*SX;cv.height=H*SY;const x=cv.getContext('2d',{willReadFrequently:true});if(!x)return;
const poly=pts=>{x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0]*SX,p[1]*SY));x.closePath();x.fill()};
const grid=draw=>{x.clearRect(0,0,cv.width,cv.height);x.fillStyle=x.strokeStyle='#fff';draw();const p=x.getImageData(0,0,cv.width,cv.height).data,g=new Float32Array(W*H);
for(let r=0;r<H;r++)for(let c=0;c<W;c++){let a=0;for(let y=0;y<SY;y++)for(let q=0;q<SX;q++)a+=p[((r*SY+y)*cv.width+c*SX+q)*4+3];g[r*W+c]=a/(255*SX*SY)}return g};
const blur=g=>{const o=new Float32Array(W*H);for(let r=0;r<H;r++)for(let c=0;c<W;c++){let s=0,w=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const rr=r+dy,cc=c+dx;if(rr<0||cc<0||rr>=H||cc>=W)continue;const k=(dx?1:2)*(dy?1:2);s+=g[rr*W+cc]*k;w+=k}o[r*W+c]=s/w}return o};
const GR=grid(()=>{x.globalAlpha=1;poly([[11,5],[42,5],[45,8],[45,10.6],[11,10.6]]);poly([[11,21.4],[45,21.4],[45,27],[14,27],[11,24]]);x.globalAlpha=.5;x.lineWidth=1.7*SX;x.beginPath();x.moveTo(14*SX,9*SY);x.lineTo(42*SX,23*SY);x.stroke();x.globalAlpha=1}),
RD=grid(()=>poly([[30,10.4],[45,10.4],[26,21.6],[11,21.6]]));
const G=blur(blur(GR)),R=blur(RD),GL='.-+*<>/{}#',RL='.-}{#%',E=s=>s==='<'?'&lt;':s==='>'?'&gt;':s;
const frame=ph=>{let out='';for(let r=0;r<H;r++){let cur='',buf='';const put=(cl,ch)=>{if(cl!==cur){if(buf)out+=cur?'<span class="'+cur+'">'+buf+'</span>':buf;buf='';cur=cl}buf+=E(ch)};
for(let c=0;c<W;c++){const i=r*W+c,w=.1*Math.sin(c*.42+r*.31-ph),gr=R[i],gg=G[i];
if(gr>.1&&gr>=gg*.5){const t=Math.min(.999,gr+w),n=Math.floor(Math.max(0,t)*RL.length);put(n<2?'r1':n<4?'r2':'r3',RL[n])}
else if(gg>.07){const t=Math.min(.999,gg*(1.08-.18*(c/W+r/H)/2)+w),n=Math.floor(Math.max(0,t)*GL.length);put(n<3?'g1':n<7?'g2':'g3',GL[n])}
else if(gg>.012)put('dm','-');else if(!(c%2)&&!(r%2))put('dm','.');else put('',' ')}
put('','');out+='\n'}el.innerHTML=out};
frame(0);let ph=0;if(!calm)setInterval(()=>{if(window.__noart||document.hidden)return;ph+=.32;frame(ph)},120)})();

/* ---------- device detection ---------- */
const gpuName=()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl')||c.getContext('experimental-webgl'),x=g.getExtension('WEBGL_debug_renderer_info');return x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)||''):''}catch{return''}};
/* real refresh rate: median frame gap over ~45 frames, snapped to a standard panel rate. 0 = could not measure */
const hzNow=()=>Promise.race([new Promise(ok=>{const ts=[],f=t=>{ts.push(t);if(ts.length<46)requestAnimationFrame(f);else{const d=[];for(let i=2;i<ts.length;i++)d.push(ts[i]-ts[i-1]);d.sort((a,b)=>a-b);const h=1000/d[d.length>>1],L=[30,48,50,60,72,75,90,100,120,144,165,240];ok(L.reduce((a,b)=>Math.abs(b-h)<Math.abs(a-h)?b:a))}};requestAnimationFrame(f)}),new Promise(ok=>setTimeout(()=>ok(0),2500))]);
const IOS={'667x375@2':['iPhone SE (2nd/3rd gen)','iPhone 8','iPhone 7','iPhone 6s'],'736x414@3':['iPhone 8 Plus','iPhone 7 Plus','iPhone 6s Plus'],'812x375@3':['iPhone 13 mini','iPhone 12 mini','iPhone 11 Pro','iPhone XS','iPhone X'],'896x414@2':['iPhone 11','iPhone XR'],'896x414@3':['iPhone 11 Pro Max','iPhone XS Max'],'844x390@3':['iPhone 14','iPhone 13','iPhone 13 Pro','iPhone 12','iPhone 12 Pro'],'926x428@3':['iPhone 14 Plus','iPhone 13 Pro Max','iPhone 12 Pro Max'],'852x393@3':['iPhone 15','iPhone 15 Pro','iPhone 16','iPhone 14 Pro'],'932x430@3':['iPhone 15 Plus','iPhone 15 Pro Max','iPhone 16 Plus','iPhone 14 Pro Max'],'874x402@3':['iPhone 16 Pro','iPhone 17','iPhone 17 Pro'],'956x440@3':['iPhone 16 Pro Max','iPhone 17 Pro Max']};
function browserOf(u){const m=r=>(u.match(r)||[])[1]||'';let name='Browser',v='';
const set=(n,r)=>{name=n;v=m(r).split('.')[0]};
if(/SamsungBrowser\//.test(u))set('Samsung Internet',/SamsungBrowser\/([\d.]+)/);else if(/EdgA?\/|EdgiOS\//.test(u))set('Edge',/Edg(?:A|iOS)?\/([\d.]+)/);else if(/OPR\/|OPiOS\//.test(u))set('Opera',/(?:OPR|OPiOS)\/([\d.]+)/);else if(/Firefox\/|FxiOS\//.test(u))set('Firefox',/(?:Firefox|FxiOS)\/([\d.]+)/);else if(/UCBrowser\//.test(u))set('UC Browser',/UCBrowser\/([\d.]+)/);else if(/CriOS\/|Chrome\//.test(u))set('Chrome',/(?:CriOS|Chrome)\/([\d.]+)/);else if(/Safari\//.test(u))set('Safari',/Version\/([\d.]+)/);
let kind='';const app=u.match(/FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|MicroMessenger|Telegram|Line\//);
if(app)kind=({FBAN:'Facebook app',FBAV:'Facebook app',Instagram:'Instagram app',Snapchat:'Snapchat app',TikTok:'TikTok app',musical_ly:'TikTok app',MicroMessenger:'WeChat','Telegram':'Telegram','Line/':'LINE app'})[app[0]];
else if(/; wv\)/.test(u)||(/Android/.test(u)&&/Version\/4\.0/.test(u)&&/Chrome\//.test(u))||(/iPhone|iPad/.test(u)&&!/Safari\//.test(u)))kind='In-app WebView';
return{name,v,kind}}
async function detect(){const n=navigator,u=n.userAgent,ud=n.userAgentData;let hi={};
if(ud&&ud.getHighEntropyValues){try{hi=await ud.getHighEntropyValues(['model','platform','platformVersion','fullVersionList'])}catch{}}
const iPad=/Macintosh/.test(u)&&n.maxTouchPoints>1,os=/Android/.test(u)?'Android':/iPhone/.test(u)?'iOS':iPad||/iPad/.test(u)?'iPadOS':/Windows/.test(u)?'Windows':/Mac/.test(u)?'macOS':/CrOS/.test(u)?'ChromeOS':/Linux/.test(u)?'Linux':'Other';
let osv='';if(os==='Android'){const pv=(hi.platformVersion||'').split('.')[0];osv=pv&&+pv>0?pv:(/; K\)/.test(u)?'':(u.match(/Android ([\d.]+)/)||[])[1]||'')}
else if(os==='iOS'||os==='iPadOS')osv=((u.match(/OS (\d+[_\d]*) like/)||[])[1]||'').replace(/_/g,'.').replace(/\.0$/,'');
else if(os==='Windows'){const pv=+(hi.platformVersion||'').split('.')[0];osv=pv>=13?'11':pv>0?'10':''}
let model=(hi.model||'').trim();if(!model&&os==='Android'){const m=u.match(/;\s*([^;)]+?)\s+Build/)||u.match(/Android\s[\d.]+;\s*([^;)]+)\)/);if(m)model=m[1].trim()}
if(/^K$/i.test(model)||/^(Android|Linux|Mobile|wv)$/i.test(model))model='';
const dpr=+(devicePixelRatio||1).toFixed(2),cw=screen.width,ch=screen.height,mx=Math.max(cw,ch),mn=Math.min(cw,ch),bro=browserOf(u);
let cands=null;if(os==='iOS'){cands=IOS[mx+'x'+mn+'@'+Math.round(dpr)]||null}
let nr=window.ZX&&model?ZX.normalize(model):{name:model,brand:'Other',known:null},brand=os==='iOS'?'Apple':nr.brand,name=nr.known?nr.name:model?(brand!=='Other'&&!new RegExp('^'+brand,'i').test(model)?brand+' '+model:model):'';
let note='';if(os==='iOS'){if(cands){name=cands[0];nr={name,brand:'Apple',known:ZX.LIST.find(e=>e.n===name)||null};note='Apple hides the exact model. This screen matches: '+cands.slice(0,4).join(', ')}else{name='iPhone'}}
const pm=/Mobi|Android|iPhone/.test(u)||(ud&&ud.mobile);
const d={name:name||(pm?'Unidentified phone':os+' computer'),code:model,brand,known:!!nr.known,approx:note,os,osv,br:bro.name+(bro.v?' '+bro.v:''),kind:bro.kind,cw,ch,w:Math.round(cw*dpr),h:Math.round(ch*dpr),dpr,ram:n.deviceMemory||0,cores:n.hardwareConcurrency||0,gpu:gpuName(),hz:await hzNow(),touch:n.maxTouchPoints||0,mobile:!!pm,framed:self!==top,detected:true};
S.det=d;return d}
function specValue(k){const el=$('#specGrid [data-spec="'+k+'"]');return el?el.value.trim():''}
function setSpec(k,v,source){const el=$('#specGrid [data-spec="'+k+'"]');if(!el||S.specTouched[k]||v===undefined||v===null||v==='')return;if(k==='processorClass'){const t=String(v).toLowerCase();v=t.includes('flag')?'flagship':t.includes('entry')?'entry-level':t.includes('mid')?'mid-range':''}if(v==='')return;el.value=String(v);S.specs[k]=String(v);el.dataset.source=source||'catalogue';const tag=$('#specGrid [data-source-for="'+k+'"]');if(tag)tag.textContent=(source||'catalogue').replace(/-/g,' ')}
function applySpecData(data,source){if(!data)return;const map={processorClass:data.processorClass,cpu:data.cpu,gpu:data.gpu,ram:data.ramGB??data.ram,size:data.screenInches??data.size,resolution:data.screenResolution??data.resolution,ppi:data.screenPpi??data.ppi,dpi:data.currentDpi??data.dpi,hz:data.refreshHz??data.hz,os:data.os};for(const [k,v] of Object.entries(map))setSpec(k,v,source);$('#specNote').textContent='Prefilled values may be catalogue data or estimates. Confirm them against your phone settings; browser readings cannot reveal every hardware detail.'}
async function lookupSpecs(){const d=S.mode==='my'?S.det:S.dev;if(!d)return toast('Choose a phone first');const b=$('#specLookup');b.disabled=true;b.textContent='Looking up…';$('#specNote').textContent='Looking up model details. Verify all returned values before generating.';try{const r=await api('device-specs',{name:d.name,brand:d.brand||'',os:d.os||'',code:d.code||''});applySpecData(r.specs,r.source||'lookup');$('#specNote').textContent=r.note||'Lookup complete. Review every value before generating.';toast(r.ai?'AI device lookup complete':'Catalogue lookup complete')}catch(e){$('#specNote').textContent='Lookup unavailable: '+e.message+'. You can still enter specifications manually.';toast('Device lookup unavailable')}finally{b.disabled=false;b.textContent='Look up specs'}}
function bindSpecUi(){const g=$('#specGrid');if(g&&!g.dataset.bound){g.dataset.bound='1';const markEdited=e=>{const k=e.target.dataset.spec;if(!k)return;S.specTouched[k]=true;S.specs[k]=e.target.value;e.target.dataset.source='user-entered';const tag=$('#specGrid [data-source-for="'+k+'"]');if(tag)tag.textContent='entered by you'};g.addEventListener('input',markEdited);g.addEventListener('change',markEdited);}const q=$('#pn2');if(q&&!q.dataset.bound){q.dataset.bound='1';q.querySelectorAll('[data-question]').forEach(el=>S.questionnaire[el.dataset.question]=el.value);q.addEventListener('change',e=>{const k=e.target.dataset.question;if(k)S.questionnaire[k]=e.target.value})}}
$('#specLookup').onclick=lookupSpecs;
function drawDetect(d){bindSpecUi();const known=window.ZX&&d.name?ZX.normalize(d.name).known:null;applySpecData({processorClass:known?['','entry-level','mid-range','flagship'][known.t]:'',screenInches:known&&known.sz,refreshHz:d.hz||(known&&known.hz),ramGB:d.ram||null,screenResolution:d.w&&d.h?d.w+'x'+d.h:null,os:d.os},'browser/catalogue');const t1=$('.tg.t1');if(t1)t1.textContent=d.brand&&d.brand!=='Other'?'Device detected · '+d.brand:'Device detected';
const no='Blocked by browser',T=[['Detected device',d.name,1,d.approx||(d.code?(d.known?'Recognized · '+d.code:'Model code '+d.code):'The browser did not share the model')],
['Brand',d.brand&&d.brand!=='Other'?d.brand:'',0],['System',d.os+(d.osv?' '+d.osv:''),0],
['Browser',d.br,0,d.kind],['Screen',d.w+' × '+d.h,0,d.cw+' × '+d.ch+' css px'],
['Pixel ratio',d.dpr+'x',0],['Refresh rate',d.hz?d.hz+' Hz':'',0,d.hz?'Browser frame-rate estimate; verify on the phone':''],['RAM',d.ram?'≥ '+d.ram+' GB':'',0,d.ram?'Browsers cap this at 8 GB':''],
['CPU threads',d.cores||'',0],['Touch points',d.touch||'',0],['Graphics (GPU)',d.gpu,1]];
const have=T.slice(1).filter(t=>t[1]).length+(d.code||d.approx?1:0),tot=T.length;
$('#dgrid').innerHTML=T.map(([k,v,w,s])=>`<div class="tile${w?' wide':''}"><i>${k}</i>${v?`<b>${esc(v)}</b>`:`<b class="dim">${no}</b>`}${s?`<span class="sub">${esc(s)}</span>`:''}</div>`).join('')+`<div class="conf wide"><div class="cb"><span style="width:${Math.round(have/tot*100)}%"></span></div><small>${have} of ${tot} signals read from this device</small><button type="button" id="rescan">Rescan</button></div>`;
$('#rescan').onclick=async()=>{$('#dgrid').innerHTML='<div class="tile wide"><i>Detected device</i><b>Scanning…</b></div>';drawDetect(await detect())};
$('#dnote').textContent=d.framed&&(!d.code||!d.gpu)?'This embedded preview may hide the model or graphics renderer. Even on live HTTPS, browsers cannot reliably expose the exact chipset, physical RAM, panel PPI or current Android DPI; verify those fields manually.':d.kind?'You are inside an in-app browser ('+d.kind+'). Open the site in Chrome or Safari for the most accurate reading.':d.mobile?(d.known?'Matched in the device database.':d.code?'Model code read. Search your phone name under Another Device to tighten the match.':'Your browser hides the exact model. Search your phone under Another Device for a tighter match.'):'This looks like a computer. Use Another Device to pick your phone.';if(known)lookupSpecs()}

/* ---------- steps ---------- */
function go(n){S.step=n;$$('.pn').forEach((p,i)=>p.hidden=i+1!==n);$$('#tabs button').forEach(b=>b.setAttribute('aria-selected',+b.dataset.s===n));
$('#back').hidden=n===1||n===4;$('#next').hidden=n===4;$('#next').textContent=n===3?'Generate my sensitivity':'Next';$('#gfoot').hidden=n===4;$('#gnote').hidden=n!==3}
$('#tabs').onclick=e=>{const s=+e.target.dataset.s;if(!s||(s===4&&!S.res))return;if(s>1&&!devOk())return toast('Choose a device first');go(s)};
const devOk=()=>S.mode==='my'?!!S.det:!!S.dev;
$('#back').onclick=()=>go(S.step-1);
$('#next').onclick=()=>{if(S.step===1&&!devOk())return toast('Choose a device first');if(S.step<3)go(S.step+1);else startGenerate()};
$('.opt').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;S.specTouched={};S.specs={};$$('#specGrid [data-spec]').forEach(el=>{el.value='';delete el.dataset.source;const tag=$('#specGrid [data-source-for="'+el.dataset.spec+'"]');if(tag)tag.textContent='awaiting details'});$('.opt').forEach(x=>x.classList.toggle('on',x===b));$('#myBox').hidden=S.mode!=='my';$('#otBox').hidden=S.mode==='my';if(S.mode!=='my')runSearch();else if(S.det)drawDetect(S.det)});
$('#tc').onclick=e=>{const t=e.target.dataset.t;if(t===undefined)return;S.tune=t;$$('#tc .chip').forEach(c=>c.classList.toggle('on',c.dataset.t===t))};
function drawStyles(){$('#psc').innerHTML=Object.entries(cfg.styles).map(([k,v])=>`<button class="chip${k===S.ps?' on':''}" data-k="${k}">${esc(v.n)}</button>`).join('');$('#psd').textContent=cfg.styles[S.ps].d}
$('#psc').onclick=e=>{const k=e.target.dataset.k;if(!k)return;S.ps=k;drawStyles()};

/* ---------- device search: instant, runs in the browser (engine.js), prefix match on brand and model ---------- */
let selB='';
const mono=n=>String(n).replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase()||'?',TN=['','Entry-level','Mid-range','Flagship'];
const hl=(t,q)=>{q=q.trim();const i=q?t.toLowerCase().indexOf(q.toLowerCase()):-1;return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length))};
const meter=t=>`<span class="mt" title="${TN[t]||''}">${[1,2,3].map(i=>`<i class="${i<=t?'on':''}"></i>`).join('')}</span>`;
const pick=(name,brand,sub)=>{S.dev={name,brand,detected:false};S.specTouched={};S.specs={};$$('#specGrid [data-spec]').forEach(el=>{el.value='';delete el.dataset.source;const tag=$('#specGrid [data-source-for="'+el.dataset.spec+'"]');if(tag)tag.textContent='awaiting details'});$('#picked').hidden=false;$('#pkm').textContent=mono(brand||name);$('#pkn').textContent=name;$('#pks').textContent=sub||'Estimated from the brand and model family';['#sres','#bchips'].forEach(s=>$(s).hidden=true);$('#q').closest('.sbox').hidden=true;$('#q').value=name;bindSpecUi();lookupSpecs()};
const chips=(list,sel)=>{$('#bchips').hidden=!list.length;$('#bchips').innerHTML=list.map(b=>`<button type="button" data-b="${esc(b)}" class="${b===sel?'on':''}">${esc(b)}</button>`).join('')};
let searchTimer=0,lastSearchKey=null;
function runSearch(){if(!window.ZX)return;const q=$('#q').value.trim(),key=q+'\\u0000'+selB;if(key===lastSearchKey)return;lastSearchKey=key;const all=ZX.BRANDS.slice().sort((a,b)=>a.localeCompare(b)),box=$('#sres');$('#qx').hidden=!q;$('#sres').hidden=false;$('#q').setAttribute('aria-expanded','true');
if(!q&&!selB){chips(all,'');box.innerHTML=`<div class="empty"><b>Search ${ZX.LIST.length.toLocaleString('en-US')} phones</b><small>Type a brand or model, or tap a brand above.</small></div>`;return}
const r=ZX.search(q,selB);chips(selB?all:r.brands,selB);
const head=selB||(r.brands.length&&r.brands.length<4?r.brands.join(' · '):'Results'),cnt=r.items.length+(r.items.length===1?' phone':' phones');
box.innerHTML=`<div class="hd"><span>${esc(head)}</span><em>${cnt}</em></div>`+(r.items.length?r.items.map(i=>`<button type="button" class="row" role="option" data-n="${esc(i.name)}" data-b="${esc(i.brand)}" data-s="${esc(i.sub)}"><span class="mono2">${esc(mono(i.brand))}</span><span class="rt"><b>${hl(i.name,q)}</b><small>${esc(i.sub)}</small></span>${meter(i.t)}</button>`).join(''):`<div class="empty"><b>No phone matches “${esc(q)}”</b><small>Check the spelling, or use it as typed below.</small></div>`)+(q?`<button type="button" class="row alt" data-n="${esc(q)}" data-b=""><span class="mono2">+</span><span class="rt"><b>Use “${esc(q)}” as typed</b><small>Not listed. Values are estimated from the brand and model family.</small></span></button>`:'')}
$('#q').oninput=()=>{selB='';S.dev=null;clearTimeout(searchTimer);searchTimer=setTimeout(runSearch,110)};
$('#q').onfocus=runSearch;
$('#q').onkeydown=e=>{if(e.key==='Enter'&&$('#q').value.trim()){e.preventDefault();clearTimeout(searchTimer);runSearch();const f=$('#sres .row');f?pick(f.dataset.n,f.dataset.b,f.dataset.s):pick($('#q').value.trim(),'')}if(e.key==='Escape')$('#sres').hidden=true};
$('#qx').onclick=()=>{$('#q').value='';selB='';S.dev=null;runSearch();$('#q').focus()};
$('#bchips').onclick=e=>{const b=e.target.closest('button');if(!b)return;selB=selB===b.dataset.b?'':b.dataset.b;S.dev=null;runSearch();if(selB)$('#sres').scrollIntoView({block:'nearest'})};
$('#sres').onclick=e=>{const b=e.target.closest('.row');if(b)pick(b.dataset.n,b.dataset.b,b.dataset.s)};
$('#pchg').onclick=()=>{S.dev=null;$('#picked').hidden=true;$('#q').closest('.sbox').hidden=false;$('#q').value='';selB='';runSearch();$('#q').focus()};

/* ---------- state, downloads, generate ---------- */
const sz=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.round(n/1024)+' KB';
function drawDl(){const f=st.files||{},can=st.canDownload,card=(k,t,d)=>{const x=f[k];if(!x)return`<div class="card tilt"><h3>${t}</h3><p class="muted">No release published yet.</p><button class="btn" disabled>Unavailable</button></div>`;
return`<div class="card tilt"><h3>${esc(x.name)}</h3><p class="muted">${d}</p><div><span class="tag on">v${esc(x.version)}</span><span class="tag">${sz(x.size)}</span><span class="tag">${new Date(x.updated).toLocaleDateString()}</span></div>${x.notes?`<p class="muted">${esc(x.notes)}</p>`:''}<div class="hash">SHA-256 ${esc(x.sha256)}</div>${can?`<a class="btn light" href="/api/download/${k}">Download</a>`:`<a class="btn" href="#generator">Generate to unlock</a>`}</div>`};
$('#dl').innerHTML=card('app','ZERX Nebula','Android companion package for setup and device guidance.')+card('drag','Drag files','Practice files for the drag technique.')}
async function refresh(){try{st=await api('state');$('#maint').hidden=!st.maintenance;drawDl()}catch{}}
function showRes(r){S.res=r;const x=r.result;$('#rows').innerHTML=x.vals.map(([n,v],i)=>i===6?`<div class="r" style="flex-wrap:wrap"><span>${n}</span><span class="v" id="fireValue">${v}</span><input id="fireSlider" type="range" min="1" max="100" value="${v}" style="width:100%;max-width:220px;accent-color:var(--accent)" aria-label="Adjust Fire Button Size"></div>`:`<div class="r"><span>${n}</span><span class="v">${v}</span><button class="copy" data-v="${v}" aria-label="Copy ${n}">Copy</button></div>`).join('');
$('#meta').innerHTML=`<p><span class="tag on">${esc(r.device.name)}</span><span class="tag ${r.device.known?'on':''}">${r.device.known?'Recognized model':'Estimated specs'}</span><span class="tag">${esc(x.style)}</span><span class="tag">${x.hz} Hz</span><span class="tag">Server calculated</span>${x.ai?'<span class="tag on">AI sensi + settings</span>':''}</p>`;
const why=$('#why');
why.textContent='Your personalized sensitivity starting profile, calculated from '+(['','entry-level','mid-range','flagship'][x.tier])+' hardware, '+x.hz+' Hz and the '+x.style+' style. Fine-tune each value in training mode. Not a guaranteed result.'+(x.ai?' Refined by Gemini AI'+(x.note?': '+x.note:'.'):(x.note?' '+x.note:''));
if(x.ai&&Array.isArray(x.sources)&&x.sources.length){
 why.append(document.createTextNode(' Research sources: '));
 let added=0;
 for(const src of x.sources){
  try{
   const u=new URL(src.url);
   if(u.protocol!=='https:')continue;
   if(added++)why.append(document.createTextNode(' · '));
   const a=document.createElement('a');
   a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';
   a.textContent=String(src.title||'Source').slice(0,120);
   why.append(a);
  }catch{}
 }
}
const ds=x.deviceSettings||{},list=$('#deviceSettingsList');
if(list){list.innerHTML=(ds.items||[]).map(item=>`<article class="ds-item"><div><b>${esc(item.title)}</b><strong>${esc(item.value)}</strong><p>${esc(item.detail)}</p></div></article>`).join('');}
const dsNote=$('#deviceSettingsNote');if(dsNote)dsNote.textContent=ds.note||'Use these as cautious starting recommendations; keep unsupported options unchanged.';
go(4)}
$('#rows').onclick=e=>{const v=e.target.dataset.v;if(v)copy(v,'Copied '+v)};
$('#rows').oninput=e=>{if(e.target.id==='fireSlider'){const v=Number(e.target.value);S.res.result.fire=v;S.res.result.vals[6][1]=v;$('#fireValue').textContent=v}};
$('#cpall').onclick=()=>{const x=S.res.result,ds=x.deviceSettings||{};const settings=(ds.items||[]).map(v=>v.title+': '+v.value+'\n'+v.detail).join('\n');copy(S.res.device.name+' · '+x.style+'\n'+x.vals.map(v=>v[0]+': '+v[1]).join('\n')+'\n\nRECOMMENDED DEVICE SETTINGS\n'+settings+'\n\n'+(ds.note||''),'Full profile and device settings copied')};
$('#again').onclick=()=>go(1);
async function startGenerate(){await refresh();if(st.maintenance)return toast('Generation is paused for maintenance');st.verified?doGenerate():openV()}
async function doGenerate(){const nx=$('#next');nx.disabled=true;nx.textContent='Calculating…';$('#aiStatus').textContent='';try{const base=S.mode==='my'?S.det:S.dev,dev=Object.assign({},base,{cpu:specValue('cpu'),gpu:specValue('gpu')||base.gpu||'',ram:specValue('ram')||base.ram||'',cores:base.cores||0,size:specValue('size'),hz:specValue('hz')||base.hz||'',w:base.w||0,h:base.h||0,dpr:base.dpr||1,processorClass:specValue('processorClass'),resolution:specValue('resolution'),ppi:specValue('ppi'),dpi:specValue('dpi'),os:specValue('os')});const r=await api('generate',{device:dev,ps:S.ps,tune:S.tune,useAI:!!$('#useAI').checked,questionnaire:S.questionnaire});st=r.state;showRes(r);drawDl();toast(r.result.ai?'AI profile ready':'Profile ready');$('#aiStatus').textContent=r.result.ai?'AI generation succeeded.':(r.result.note||'Built-in generation used.')}catch(e){if(e.status===403){openV()}else{$('#aiStatus').textContent='Generation failed: '+e.message;toast(e.message)}}finally{nx.disabled=false;nx.textContent='Generate my sensitivity'}}

/* ---------- verification modal ---------- */
const vm=$('#vm');let pend=0,pendAt=0,err='',msg='';
const requiredChannels=()=>Array.isArray(cfg.channels)&&cfg.channels.length?cfg.channels:[{id:'wa',label:'WhatsApp Channel',url:cfg.wa},{id:'tg',label:'Telegram Community',url:cfg.tg}];const vstep=()=>!requiredChannels().every(c=>st.opened&&st.opened[c.id])?1:st.shares<st.need?2:3;
function openV(){vm.hidden=false;vr()}function closeV(){vm.hidden=true}
function vr(){if(st.locked){$('#vbody').innerHTML='<p class="err">This device is restricted for 24 hours after too many wrong codes.</p><div class="stack"><button class="btn" data-a="close">Close</button></div>';return}
const n=vstep(),o=st.opened||{};$('#vbar').style.width=(n===1?18:n===2?55:90)+'%';let h='';
if(n===1){const channels=requiredChannels();h='<p class="muted"><b>Step 1.</b> Join every required channel. Tap each link, then return here. Check the channel instructions for the current verification code.</p>'+channels.map(c=>`<a class="vrow${o[c.id]?' done':''}" data-ch="${esc(c.id)}" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.label)}<span class="ck">${o[c.id]?'✓':''}</span></a>`).join('')+`<div class="stack"><button class="btn light" data-a="to2" ${channels.every(c=>o[c.id])?'':'disabled'}>Continue</button><button class="btn" data-a="close">Cancel</button></div>`}
else if(n===2)h=`<p class="muted"><b>Step 2.</b> Share the invite on WhatsApp ${st.need} times with friends or groups.</p><div class="cnt">${st.shares} / ${st.need}</div><p class="err">${esc(err)}</p><div class="stack"><button class="btn light" data-a="share">Share on WhatsApp</button><button class="btn" data-a="close">Cancel</button></div><p class="muted small">Each share counts when you return from WhatsApp, at most once every few seconds. The site can’t see who received it.</p>`;
else h=`<p class="muted"><b>Step 3.</b> Check the ZERX XIT WhatsApp channel for the latest verification code, then enter it below.</p><label for="vc">Verification code</label><input id="vc" autocomplete="off" maxlength="40" placeholder="Enter verification code">${cfg.hint?`<p class="muted small">${esc(cfg.hint)}</p>`:''}<p class="muted small">You have three attempts. After the third wrong code this device is restricted.</p><p class="err">${esc(err)}</p><div class="stack"><button class="btn light" data-a="ver">Verify &amp; Continue</button><button class="btn" data-a="close">Cancel</button></div>`;
$('#vbody').innerHTML=h;const c=$('#vc');if(c)c.focus()}
vm.onclick=async e=>{if(e.target===vm)return closeV();const ch=e.target.closest('[data-ch]');if(ch){try{st=await api('open',{ch:ch.dataset.ch});vr()}catch(x){toast(x.message)}return}
const a=e.target.dataset.a;if(!a)return;err='';
try{if(a==='close')closeV();else if(a==='to2')vr();
else if(a==='share'){const r=await api('share/start',{});msg=r.message;pend=1;pendAt=Date.now();vr();location.href='whatsapp://send?text='+encodeURIComponent(msg)}
else if(a==='ver'){try{st=await api('verify',{code:$('#vc').value});closeV();doGenerate()}catch(x){err=x.message;if(x.status===423)st.locked=true;vr()}}}catch(x){err=x.message;vr()}};
vm.onkeydown=e=>{if(e.key==='Escape')closeV();if(e.key==='Enter'&&e.target.id==='vc')vm.querySelector('[data-a=ver]').click()};
async function confirmShare(){if(!pend||vm.hidden)return;if(Date.now()-pendAt<3000){err='Come back after you finish sharing';vr();return}pend=0;try{st=await api('share/confirm',{});err=''}catch(x){err=x.data&&x.data.wait?'Wait '+x.data.wait+'s before the next share':x.message}vr()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)confirmShare()});

/* ---------- boot ---------- */
(async()=>{try{cfg=await api('config')}catch{toast('Server unreachable');return}
const joinChannels=Array.isArray(cfg.channels)&&cfg.channels.length?cfg.channels:[{label:'WhatsApp Channel',url:cfg.wa},{label:'Telegram Community',url:cfg.tg}];$('#cwa').href=joinChannels[0].url;$('#cwa').textContent='Join '+joinChannels[0].label;$('#ctg').href=(joinChannels[1]||joinChannels[0]).url;$('#ctg').textContent='Join '+(joinChannels[1]||joinChannels[0]).label;$('#ftg').href=(joinChannels[1]||joinChannels[0]).url;$('#fwa').href=joinChannels[0].url;if(cfg.yt)$('#fyt').href=cfg.yt;const comm=$('.comm');if(comm&&joinChannels.length>2)joinChannels.slice(2).forEach(c=>{const card=document.createElement('div');card.className='card tilt rv';const h=document.createElement('h3');h.textContent=c.label;const p=document.createElement('p');p.className='muted';p.textContent='Required community channel.';const a=document.createElement('a');a.className='btn light mag';a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Join channel';card.append(h,p,a);comm.append(card)});
if(!window.ZXP&&cfg.maxim){const m=$('#maxim');m.onload=()=>{m.hidden=false;$('#sil').setAttribute('display','none')};m.src='/api/brand/maxim'}if(window.ZX&&cfg.custom&&cfg.custom.length)ZX.setCustom(cfg.custom);if(window.ZX){$('#nphones').textContent=ZX.LIST.length.toLocaleString('en-US');$('#nbrands').textContent=ZX.BRANDS.length}
bindSpecUi();if(cfg.fx){if(cfg.fx.spot===false){window.__nospot=1;const s=$('#spot');if(s)s.remove()}if(cfg.fx.art===false)window.__noart=1}
{const nb=$('#notice'),n=(cfg.notices||[])[0];if(n&&sessionStorage.getItem('zx_n')!==n.id){nb.hidden=false;nb.innerHTML='<span>'+esc(n.text)+'</span>'+(n.link?'<a href="'+esc(n.link)+'" target="_blank" rel="noopener noreferrer">Open</a>':'')+'<button type="button" aria-label="Dismiss">×</button>';nb.querySelector('button').onclick=()=>{nb.hidden=true;try{sessionStorage.setItem('zx_n',n.id)}catch{}}}}
$('#nps').textContent=Object.keys(cfg.styles).length;drawStyles();bindSpecUi();go(1);await refresh();
const d=await detect();drawDetect(d)})();
})();
