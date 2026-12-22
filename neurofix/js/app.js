const $=(s,r=document)=>r.querySelector(s);const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S={role:'patient',view:'overview',user:''};
let meds=Store.load('meds',DEMO.meds),routine=Store.load('routine',DEMO.routine),track=Store.load('track',{on:false,pos:null,ts:null,err:''});
const NAV={patient:[['overview','🏠','#c2551b'],['meds','💊','#c23a67'],['gal','🖼️','#12806f'],['games','🧩','#6d3fd6'],['ai','🤖','#1f5fa8'],['routine','📅','#a86a00'],['emergency','🚨','#c42626'],['help','❓','#2f6fdb'],['settings','⚙️','#5b6472']],
 caregiver:[['overview','📊','#c2551b'],['meds','💊','#c23a67'],['routine','📅','#a86a00'],['upg','📤','#12806f'],['tracker','📍','#0e7c86'],['ai','🤖','#1f5fa8'],['help','❓','#2f6fdb'],['settings','⚙️','#5b6472']]};
let gallery=Store.load('gallery',[]);
function toast(m,err){const e=document.createElement('div');e.className='toast'+(err?' err':'');e.textContent=m;$('#toasts').append(e);setTimeout(()=>e.remove(),3200)}
function modal(html){$('#modalBody').innerHTML=html;$('#modal').hidden=false;const f=$('#modalBody input,#modalBody select,#modalBody button');f&&f.focus()}
function closeModal(){$('#modal').hidden=true}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
/* ---------- language ---------- */
function applyLang(){document.documentElement.lang=LANG;document.body.style.fontFamily=FONTS[LANG]+",Inter,sans-serif";
 document.querySelectorAll('[data-i18n]').forEach(n=>n.textContent=t(n.dataset.i18n));
 ['#langSel','#langSel2'].forEach(s=>{$(s).innerHTML=Object.entries(LANGS).map(([k,v])=>`<option value="${k}" ${k===LANG?'selected':''}>${v}</option>`).join('')});
 $('#showPw').textContent=t($('#pw').type==='password'?'show':'hide');
 if(!$('#app').hidden){renderNav();render();updateAlert()}}
function setLang(l){LANG=l;localStorage.setItem('nf_lang',l);applyLang()}
['#langSel','#langSel2'].forEach(s=>$(s).addEventListener('change',e=>setLang(e.target.value)));
/* ---------- login ---------- */
let role='patient';document.querySelectorAll('.role').forEach(b=>b.onclick=()=>{role=b.dataset.role;document.querySelectorAll('.role').forEach(x=>x.classList.toggle('on',x===b))});
$('#showPw').onclick=()=>{const p=$('#pw');p.type=p.type==='password'?'text':'password';applyLang()};
const validId=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)||/^[\w.-]{3,}$/.test(v);
$('#loginForm').onsubmit=async e=>{e.preventDefault();const m=$('#formMsg'),u=$('#em').value.trim(),p=$('#pw').value;
 if(!validId(u)){m.className='msg err';m.textContent=t('err_email');return $('#em').focus()}
 if(p.length<6){m.className='msg err';m.textContent=t('err_pass');return $('#pw').focus()}
 await NF_API.login(role,u,p);m.className='msg ok';m.textContent=t('ok_login');
 setTimeout(()=>{S.role=role;S.view='overview';S.user=u;S.at=new Date();$('#login').hidden=true;$('#app').hidden=false;m.textContent='';applyLang()},500)};
$('#regLink').onclick=e=>{e.preventDefault();modal(`<h2>${t('register')}</h2><form id="rf" novalidate><label>${t('email_reg')}<input id="re" type="email"></label><label>${t('pass')}<input id="rp2" type="password"></label><label>${t('role')}<select id="rr"><option value="patient">${t('l_patient')}</option><option value="caregiver">${t('l_care')}</option></select></label><p id="rm" class="msg err"></p><button class="btn">${t('register')}</button> <button type="button" class="btn ghost" onclick="closeModal()">${t('cancel')}</button></form>`);
 $('#rf').onsubmit=async ev=>{ev.preventDefault();if(!validId($('#re').value)||!$('#re').value.includes('@')){$('#rm').textContent=t('err_email');return}if($('#rp2').value.length<6){$('#rm').textContent=t('err_pass');return}await NF_API.register({});closeModal();toast(t('added'))}};
$('#forgotLink').onclick=e=>{e.preventDefault();modal(`<h2>${t('forgot')}</h2><form id="ff"><label>${t('email')}<input id="fe"></label><p id="fm" class="msg err"></p><button class="btn">${t('save')}</button> <button type="button" class="btn ghost" onclick="closeModal()">${t('cancel')}</button></form>`);
 $('#ff').onsubmit=async ev=>{ev.preventDefault();if(!validId($('#fe').value)){$('#fm').textContent=t('err_email');return}await NF_API.resetPassword($('#fe').value);closeModal();toast(t('reset_sent'))}};
/* ---------- shell ---------- */
function renderNav(){$('#nav').innerHTML=NAV[S.role].map(([k,i,c])=>`<button style="--c:${c}" data-v="${k}" class="${S.view===k?'on':''}" aria-current="${S.view===k}"><span aria-hidden="true">${i}</span>${t(k==='tracker'?'tracker':k)}</button>`).join('');
 $('#nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.view=b.dataset.v;$('#side').classList.remove('open');renderNav();render()});
 $('#who').textContent=`${t(S.role==='patient'?'l_patient':'l_care').replace(/^.*?(?=\S+$)/,'')||''}`.trim()||S.user;$('#who').textContent=S.user}
$('#menuBtn').onclick=()=>$('#side').classList.toggle('open');
function logout(){updateAlertOff();$('#app').hidden=true;$('#login').hidden=false;$('#pw').value=''}
function render(){const v=VIEWS[S.view];$('#view').innerHTML=v?v():'';bind();bindExtra();$('#view').focus()}
const pct=a=>a.length?Math.round(a.filter(x=>x.taken||x.done).length/a.length*100):0;
const sorted=a=>[...a].sort((x,y)=>x.time.localeCompare(y.time));
const emptyBox=()=>`<div class="c">${t('empty')}</div>`;
/* ---------- views ---------- */
const VIEWS={
overview(){const next=sorted(meds).find(m=>!m.taken);const d=new Date().toLocaleDateString(LANG==='en'?'en-IN':LANG+'-IN',{weekday:'long',day:'numeric',month:'long'});
 const head=S.role==='patient'?`<div class="c hl"><div class="big">${t('hello')} 👋</div><div>${d}</div></div>`:`<div class="c hl"><div class="big">${t('care_sum')}</div><div>${d}</div></div>`;
 return `<h2>${t('overview')}</h2><div class="grid">${head}
 <div class="c"><b>💊 ${t('meds')}</b><div class="big">${pct(meds)}%</div><div class="bar"><i style="width:${pct(meds)}%"></i></div><p>${next?`${t('pending')}: <b>${esc(next.name)}</b> · ${next.time}`:t('completed')}</p></div>
 <div class="c"><b>📅 ${t('routine')}</b><div class="big">${pct(routine)}%</div><div class="bar"><i style="width:${pct(routine)}%"></i></div></div></div>
 ${S.role==='caregiver'?`<div class="c" style="margin-top:1rem"><div class="row"><b>${t('week')}</b><span class="tag soon">${t('sample')}</span></div><div class="week" style="margin-bottom:1.6rem">${DEMO.weekly.map((h,i)=>`<div style="height:${h}%"><span>${'MTWTFSS'[i]}</span></div>`).join('')}</div></div>`:''}
 <p class="note">${t('demo_note')}</p>`},
meds(){const list=sorted(meds);return `<div class="row"><h2>${t('meds')}</h2><button class="btn" id="addMed">+ ${t('addMed')}</button></div>
 ${list.length?list.map(m=>`<div class="item ${m.taken?'done':''}"><div><span class="t">${m.time} · ${esc(m.name)}</span><small>${esc(m.dose)} · ${t(m.freq)} · <span class="tag ${m.taken?'ok':''}">${t(m.taken?'completed':'pending')}</span></small></div>
 <div class="row">${S.role==='patient'?`<button class="btn sm" data-take="${m.id}">${m.taken?'↺':'✓ '+t('taken')}</button>`:''}<button class="btn sm ghost" data-editm="${m.id}">${t('edit')}</button><button class="btn sm red" data-delm="${m.id}">${t('del')}</button></div></div>`).join(''):emptyBox()}`},
routine(){const list=sorted(routine);return `<div class="row"><h2>${t('routine')}</h2><button class="btn" id="addAct">+ ${t('addAct')}</button></div>
 <div class="bar" style="margin-bottom:1rem"><i style="width:${pct(routine)}%"></i></div>
 ${list.length?list.map(r=>`<div class="item ${r.done?'done':''}"><div><span class="t">${r.time} · ${esc(r.name)}</span></div><div class="row"><button class="btn sm" data-done="${r.id}">${r.done?'↺':'✓'}</button><button class="btn sm ghost" data-edita="${r.id}">${t('edit')}</button><button class="btn sm red" data-dela="${r.id}">${t('del')}</button></div></div>`).join(''):emptyBox()}`},
games(){const g=['👪','🖼️','🎂','🎞️'];return `<h2>${t('games_h')}</h2><div class="c teal" style="margin-bottom:1rem">${t('games_p')}</div><div class="grid">${g.map(i=>`<div class="c"><div class="big">${i}</div><span class="tag soon">${t('soon')}</span></div>`).join('')}</div>`},
emergency(){return emergencyView()},
help(){return `<h2>${t('h_title')}</h2>${['💊 h1','📅 h2','🚨 h3'].map(x=>{const[i,k]=x.split(' ');return `<div class="c" style="margin-bottom:.8rem;font-size:1.1rem">${i} ${t(k)}</div>`}).join('')}<p class="note">${t('next')}</p>`},
tracker(){const on=track.on;return `<h2>${t('track_title')}</h2><div class="c"><div class="row"><b><span class="dot ${on?'on':''}"></span>${t(on?'track_on':'track_off')}</b><button class="btn ${on?'red':''}" id="trkBtn">${t(on?'disable':'enable')}</button></div>
 <p>${t('consent')}</p>${track.err?`<p class="msg err">${esc(track.err)}</p>`:''}
 ${track.pos?`<iframe class="map" title="map" src="https://www.openstreetmap.org/export/embed.html?bbox=${track.pos.lng-.01}%2C${track.pos.lat-.01}%2C${track.pos.lng+.01}%2C${track.pos.lat+.01}&marker=${track.pos.lat}%2C${track.pos.lng}"></iframe><p>${t('coord')}: ${track.pos.lat.toFixed(5)}, ${track.pos.lng.toFixed(5)}<br>${t('last')}: ${new Date(track.ts).toLocaleString()}</p>`:`<div class="mapx">${t('noloc')}<br>${t('lastnone')}</div>`}</div>`},
settings(){return `<h2>${t('settings')}</h2><div class="c"><label>${t('lang_set')}<select id="langSel3">${Object.entries(LANGS).map(([k,v])=>`<option value="${k}" ${k===LANG?'selected':''}>${v}</option>`).join('')}</select></label><label>${t('fontsize')}<input type="range" id="fs" min="14" max="26" value="${parseInt(getComputedStyle(document.documentElement).fontSize)}"></label>${themeCtl()}<button class="btn alt" id="lo">${t('logout')}</button></div>${liCard()}`}
};

VIEWS.ai=()=>`<h2>🤖 ${t('ai')}</h2><div class="c teal"><span class="tag soon">${t('soon')}</span><p style="font-size:1.1rem">${t('ai_p')}</p></div><div class="c" style="margin-top:1rem"><div class="row"><input disabled placeholder="${t('soon')}" aria-label="${t('ai')}" style="flex:1"><button class="btn" disabled style="opacity:.5">➤</button></div></div>`;
const liCard=()=>`<div class="c" style="margin-top:1rem"><h3>🪪 ${t('li')}</h3><p><b>${t('li_user')}:</b> ${esc(S.user)}</p><p><b>${t('role')}:</b> <span class="tag ok">${t(S.role==='patient'?'r_patient':'r_care')}</span></p><p><b>${t('li_time')}:</b> ${S.at?S.at.toLocaleString():''}</p><p><b>${t('lang_set')}:</b> ${LANGS[LANG]}</p><p class="note">${t('li_note')}</p></div>`;
VIEWS.gal=VIEWS.upg=()=>`<h2>${t(S.role==='patient'?'gal':'upg')}</h2><p>${t('gal_p')}</p>
<div class="c" style="margin-bottom:1rem"><label>${t('ttl')}<input id="gt"></label><button class="btn" id="upBtn">📤 ${t('up')}</button><input type="file" id="fileIn" accept="image/*,video/*" multiple hidden></div>
<div class="gal">${gallery.length?gallery.map(g=>`<figure class="gi"><button class="gv" data-view="${g.id}" aria-label="${esc(g.title)}">${g.type==='video'?`<video src="${g.src}" muted preload="metadata"></video><span class="play">▶</span>`:`<img src="${g.src}" alt="${esc(g.title)}">`}</button><figcaption><span>${esc(g.title)}</span><button class="btn sm red" data-delg="${g.id}">${t('del')}</button></figcaption></figure>`).join(''):emptyBox()}</div>`;
function addFile(f,title){const type=f.type.startsWith('video/')?'video':f.type.startsWith('image/')?'image':null;
 if(!type)return toast(t('badtype'),1);if(f.size>2*1024*1024)return toast(t('big'),1);
 const r=new FileReader();r.onload=()=>{const it={id:Date.now()+Math.random(),type,src:r.result,title:title||f.name.replace(/\.[^.]+$/,'')};gallery.push(it);
  try{Store.save('gallery',gallery)}catch(e){gallery.pop();return toast(t('storefull'),1)}toast(t('added'));render()};r.readAsDataURL(f)}
function bindExtra(){
 document.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{localStorage.setItem('nf_theme',b.dataset.th);document.documentElement.dataset.theme=b.dataset.th;render()});
 $('#sosBtn')&&($('#sosBtn').onclick=()=>{modal(`<h2>🚨 ${t('sos')}</h2><p>${t('sos_q')}</p><button class="btn red" id="sosYes">${t('sos_yes')}</button> <button class="btn ghost" onclick="closeModal()">${t('cancel')}</button>`);
  $('#sosYes').onclick=()=>{const al={id:Date.now(),ts:Date.now(),ack:false};Store.save('alert',al);NF_API.sendEmergencyAlert(al);closeModal();toast(t('sos_sent'));render()}});
 $('#cxBtn')&&($('#cxBtn').onclick=()=>{Store.save('alert',null);render()});
const u=$('#upBtn');if(u){u.onclick=()=>$('#fileIn').click();$('#fileIn').onchange=e=>{const ti=$('#gt').value.trim();[...e.target.files].forEach(f=>addFile(f,ti))}}
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const g=gallery.find(x=>x.id==b.dataset.view);modal(`<h2>${esc(g.title)}</h2>${g.type==='video'?`<video src="${g.src}" controls style="width:100%;border-radius:14px"></video>`:`<img src="${g.src}" alt="${esc(g.title)}" style="width:100%;border-radius:14px">`}<p><button class="btn" onclick="closeModal()">${t('close')}</button></p>`)});
 document.querySelectorAll('[data-delg]').forEach(b=>b.onclick=()=>{gallery=gallery.filter(x=>x.id!=b.dataset.delg);Store.save('gallery',gallery);toast(t('removed'));render()})}

/* ---------- theme ---------- */
function themeCtl(){const th=document.documentElement.dataset.theme;const b=(k,i)=>`<button class="btn ${th===k?'':'alt'}" data-th="${k}" aria-pressed="${th===k}">${i} ${t(k)}</button>`;
 return `<div style="margin-bottom:1rem"><b>${t('theme')}</b><div class="row" style="justify-content:flex-start;margin-top:.4rem" role="group">${b('light','☀️')}${b('dark','🌙')}</div></div>`}
/* ---------- emergency alert (demo: stored in this browser; backend must deliver real alerts) ---------- */
const getAlert=()=>Store.load('alert',null);let alertTimer=null;
function beep(){try{const c=beep.c||(beep.c=new(window.AudioContext||window.webkitAudioContext)());const o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=880;g.gain.value=.12;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.25)}catch(e){}}
function updateAlertOff(){clearInterval(alertTimer);$('#alertBar').hidden=true}
function updateAlert(){const bar=$('#alertBar'),a=getAlert();updateAlertOff();
 if($('#app').hidden||S.role!=='caregiver'||!a||a.ack)return;
 bar.hidden=false;bar.innerHTML=`<span>🚨 <b>${t('al_title')}</b> · ${t('al_time')}: ${new Date(a.ts).toLocaleTimeString()}</span><button class="btn sm alt" id="ackBtn">${t('al_ack')}</button>`;
 $('#ackBtn').onclick=()=>{a.ack=true;Store.save('alert',a);updateAlert()};beep();alertTimer=setInterval(beep,1200)}
window.addEventListener('storage',e=>{if(e.key==='nf_alert'){updateAlert();if(S.view==='emergency'&&S.role==='patient'&&!$('#app').hidden)render()}});
function emergencyView(){const a=getAlert();
 return `<h2>${t('emergency')}</h2><div class="c" style="border:3px solid var(--rose)"><p>${t('emerg_p')}</p><div class="row" style="justify-content:flex-start"><button class="btn red" id="sosBtn" style="font-size:1.15rem;padding:1rem 1.6rem">🚨 ${t('sos')}</button><a class="btn" href="tel:112" style="text-decoration:none">📞 ${t('callnow')}</a></div></div>
 ${a?`<div class="c" style="margin-top:1rem"><b>${t('sos_sent')}</b> · ${new Date(a.ts).toLocaleTimeString()}<p><span class="tag ${a.ack?'ok':'soon'}">${t(a.ack?'sos_ack':'sos_wait')}</span></p>${a.ack?'':`<button class="btn ghost" id="cxBtn">${t('sos_cancel')}</button>`}</div>`:''}<p class="note">${t('sos_demo')}</p>`}
/* ---------- interactions ---------- */
const persist=()=>{Store.save('meds',meds);Store.save('routine',routine);NF_API.saveMedications(meds);NF_API.saveRoutine(routine)};
function form(title,fields,vals,onSave){modal(`<h2>${title}</h2><form id="mf" novalidate>${fields.map(f=>f.sel?`<label>${f.l}<select name="${f.n}">${f.sel.map(o=>`<option value="${o}" ${vals[f.n]===o?'selected':''}>${t(o)}</option>`).join('')}</select></label>`:`<label>${f.l}<input name="${f.n}" type="${f.type||'text'}" value="${esc(vals[f.n]||'')}"></label>`).join('')}<p class="msg err" id="mm"></p><button class="btn">${t('save')}</button> <button type="button" class="btn ghost" onclick="closeModal()">${t('cancel')}</button></form>`);
 $('#mf').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(Object.values(d).some(v=>!String(v).trim())){$('#mm').textContent=t('required');return}onSave(d);persist();closeModal();toast(t('added'));render()}}
const medFields=()=>[{n:'name',l:t('name')},{n:'dose',l:t('dosage')},{n:'time',l:t('time'),type:'time'},{n:'freq',l:t('freq'),sel:['daily','twice','weekly']}];
const actFields=()=>[{n:'name',l:t('act')},{n:'time',l:t('time'),type:'time'}];
function bind(){const q=s=>document.querySelectorAll(s);
 $('#addMed')&&($('#addMed').onclick=()=>form(t('addMed'),medFields(),{freq:'daily'},d=>meds.push({id:Date.now(),taken:false,...d})));
 q('[data-take]').forEach(b=>b.onclick=()=>{const m=meds.find(x=>x.id==b.dataset.take);m.taken=!m.taken;persist();render()});
 q('[data-editm]').forEach(b=>b.onclick=()=>{const m=meds.find(x=>x.id==b.dataset.editm);form(t('edit'),medFields(),m,d=>Object.assign(m,d))});
 q('[data-delm]').forEach(b=>b.onclick=()=>{meds=meds.filter(x=>x.id!=b.dataset.delm);persist();toast(t('removed'));render()});
 $('#addAct')&&($('#addAct').onclick=()=>form(t('addAct'),actFields(),{},d=>routine.push({id:Date.now(),done:false,...d})));
 q('[data-done]').forEach(b=>b.onclick=()=>{const r=routine.find(x=>x.id==b.dataset.done);r.done=!r.done;persist();render()});
 q('[data-edita]').forEach(b=>b.onclick=()=>{const r=routine.find(x=>x.id==b.dataset.edita);form(t('edit'),actFields(),r,d=>Object.assign(r,d))});
 q('[data-dela]').forEach(b=>b.onclick=()=>{routine=routine.filter(x=>x.id!=b.dataset.dela);persist();toast(t('removed'));render()});
 $('#langSel3')&&($('#langSel3').onchange=e=>setLang(e.target.value));
 $('#fs')&&($('#fs').oninput=e=>document.documentElement.style.setProperty('--fs',e.target.value+'px'));
 $('#lo')&&($('#lo').onclick=logout);
 $('#trkBtn')&&($('#trkBtn').onclick=toggleTrack)}
function toggleTrack(){if(track.on){track={on:false,pos:null,ts:null,err:''};Store.save('track',track);return render()}
 modal(`<h2>📍 ${t('track_title')}</h2><p>${t('consent')}</p><button class="btn" id="okT">${t('enable')}</button> <button class="btn ghost" onclick="closeModal()">${t('cancel')}</button>`);
 $('#okT').onclick=()=>{closeModal();if(!navigator.geolocation){track.err=t('noloc');return render()}
  navigator.geolocation.getCurrentPosition(p=>{track={on:true,pos:{lat:p.coords.latitude,lng:p.coords.longitude},ts:Date.now(),err:''};Store.save('track',track);NF_API.shareLocation(track.pos);render()},
  err=>{track={on:false,pos:null,ts:null,err:err.code===1?t('denied'):t('noloc')};Store.save('track',track);render()})}}
applyLang();
