{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const at=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)},add=(k,n)=>{const d=at(k);d.setDate(d.getDate()+n);return key(d)};
const today=()=>key(new Date()),mon=k=>add(k,-((at(k).getDay()+6)%7)),fmt=(k,o)=>at(k).toLocaleDateString('en-GB',o);
const KEY='consistency-challenge-v1',isDate=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(at(k))===k;
const IDEAS=[['🚶','Walking'],['🏃','Running'],['🏊','Swimming'],['🎵','Music'],['📚','Reading'],['✍️','Writing'],['🎨','Drawing'],['💬','Language'],['🍳','Cooking'],['😴','Early night']];
// What a new, empty log starts with.
const START={"sax": {"name": "Sax", "emoji": "🎷", "order": 1, "hidden": false}, "piano": {"name": "Piano", "emoji": "🎹", "order": 2, "hidden": false}, "flute": {"name": "Flute", "emoji": "🪈", "order": 3, "hidden": false}, "dj": {"name": "DJing", "emoji": "🎧", "order": 4, "hidden": false}, "stretch": {"name": "Stretching", "emoji": "🧘‍♀️", "order": 5, "hidden": false}, "gym": {"name": "Gym", "emoji": "🏋🏻‍♀️", "order": 6, "hidden": false}, "spanish": {"name": "Spanish", "emoji": "🇪🇸", "order": 7, "hidden": false}};
const PREFS={streak:true,backup:'',snooze:'',dirty:false},S={activities:{},days:{},weeks:{},prefs:{...PREFS}};
let sel=today(),month=sel.slice(0,7),filt='',last=today(),undoFn=null,tt=0,okStore=true;
const MAXT=14,AHEAD=60; // most times a week, and how many days ahead a rest day can be planned
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},okId=i=>/^[a-z0-9]{1,40}$/.test(i);
// Everything read from storage or a backup file goes through here.
function clean(x){const o={activities:{},days:{},weeks:{},prefs:{...PREFS}};x=obj(x);
  Object.entries(obj(x.activities)).forEach(([i,a],n)=>{a=obj(a);const name=str(a.name,24).trim();if(okId(i)&&name)o.activities[i]={name,emoji:str(a.emoji,16)||'⭐',order:Number.isFinite(a.order)?a.order:n+1,hidden:!!a.hidden}});
  for(const[k,d]of Object.entries(obj(x.days)))if(isDate(k)){const log={},notes={};for(const[i,n]of Object.entries(obj(obj(d).log)))if(o.activities[i]&&n>0)log[i]=Math.min(9,Math.floor(n)||1);for(const[i,t]of Object.entries(obj(obj(d).notes)))if(log[i]&&str(t,120))notes[i]=str(t,120);o.days[k]={log,notes,note:str(obj(d).note,300),rest:obj(d).rest===true}}
  for(const[k,w]of Object.entries(obj(x.weeks)))if(isDate(k)){const f=obj(w).focus,focus=Array.isArray(f)?[...new Set(f)].filter(i=>o.activities[i]):[],targets={};for(const i of focus){const n=Math.floor(obj(obj(w).targets)[i]);if(n>0)targets[i]=Math.min(MAXT,n)}o.weeks[k]={focus,targets,note:str(obj(w).note,300)}}
  const p=obj(x.prefs);o.prefs={streak:p.streak!==false,backup:isDate(str(p.backup,10))?p.backup:'',snooze:isDate(str(p.snooze,10))?p.snooze:'',dirty:p.dirty===true};
  return o}
function load(){try{const t=localStorage.getItem(KEY);if(t){try{Object.assign(S,clean(JSON.parse(t)))}catch{localStorage.setItem(KEY+'-damaged',t);S.activities=clean({activities:START}).activities}}else S.activities=clean({activities:START}).activities}catch{okStore=false;S.activities=clean({activities:START}).activities}}
function store(){try{localStorage.setItem(KEY,JSON.stringify(S));okStore=true}catch{okStore=false}
  $('msg').textContent=okStore?'':'This browser isn’t letting the app save. Turn off private browsing or free up some space.'}
const get=(c,id)=>S[c][id];
const all=c=>S[c];
const day=k=>{const d=get('days',k)||{};return{log:{...d.log},notes:{...d.notes},note:d.note||'',rest:!!d.rest}};
const week=k=>{const w=get('weeks',k)||{};return{focus:Array.isArray(w.focus)?[...w.focus]:[],targets:{...w.targets},note:w.note||''}};
const acts=()=>Object.entries(all('activities')).map(([id,a])=>({id,...a})).sort((a,b)=>a.order-b.order);
const cnt=(d,id)=>Math.max(0,Math.min(9,+d.log[id]||0)),any=d=>Object.keys(d.log).some(i=>cnt(d,i)>0);
const ready=()=>true;
// Patch in place, so a redraw between press and release never swallows a tap.
const morph=(a,b)=>{const x=[...a.childNodes],y=[...b.childNodes];y.forEach((n,i)=>{const o=x[i];if(!o)a.append(n);else if(o.nodeName!==n.nodeName||(o.id||'')!==(n.id||''))o.replaceWith(n);else if(n.nodeType===3){if(o.data!==n.data)o.data=n.data}else{for(const t of [...o.attributes])if(!n.hasAttribute(t.name))o.removeAttribute(t.name);for(const t of n.attributes)if(o.getAttribute(t.name)!==t.value)o.setAttribute(t.name,t.value);morph(o,n)}});x.slice(y.length).forEach(n=>n.remove())};
const put=(el,h)=>{if(el._h===h)return;el._h=h;const f=document.activeElement?.id,t=document.createElement('template');t.innerHTML=h;morph(el,t.content);if(f&&document.activeElement?.id!==f&&$(f)&&el.contains($(f)))$(f).focus()};
const val=(el,v)=>{if(document.activeElement!==el&&el.value!==v)el.value=v};

function toast(t,b,f){$('toastT').textContent=t;$('toastB').textContent=b||'OK';undoFn=f;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,6000)}
$('toastB').onclick=()=>{$('toast').hidden=true;undoFn?.()};
function save(c,id,v){S[c][id]=JSON.parse(JSON.stringify(v));S.prefs.dirty=true;store();draw()}
const pref=o=>{Object.assign(S.prefs,o);store();draw()};
const ago=k=>{const n=Math.round((at(today())-at(k))/864e5);return n<=0?'today':n===1?'yesterday':n+' days ago'};
const times=n=>n===1?'once':n+' times',tally=(W,i)=>{let n=0;for(let j=0;j<7;j++)n+=cnt(day(add(W,j)),i);return n};
const act=id=>acts().find(a=>a.id===id);
function change(k,f,msg){const was=day(k),d=day(k);f(d);save('days',k,d);if(msg)toast(msg,'Undo',()=>save('days',k,was))}

function draw(){
  const T=today(),ok=ready(),A=acts(),D=all('days'),d=day(sel);
  const keys=Object.keys(D).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=T&&any(day(k))).sort(),has=new Set(keys),first=keys[0];
  const rest=k=>!has.has(k)&&!!D[k]?.rest;
  let cur=0,k=has.has(T)||rest(T)?T:add(T,-1);while(has.has(k)||rest(k)){cur+=has.has(k);k=add(k,-1)}
  let best=0,run=0,off7=0,on7=0,rests=0;if(first)for(let x=first;x<=T;x=add(x,1)){if(has.has(x))best=Math.max(best,++run);else if(rest(x))rests++;else if(x<T)run=0}
  // Today only counts once something is logged, so an unfinished day never looks like a miss.
  const end=has.has(T)||rest(T)?T:add(T,-1),span=first&&first<=end?Math.round((at(end)-at(first))/864e5)+1:0,win=Math.min(7,span);
  for(let i=0;i<win;i++){const x=add(end,-i);on7+=has.has(x);off7+=rest(x)}
  const box=(b,t)=>`<div><span class="big">${b}</span>${t}</div>`;
  put($('nums'),first?box(win>off7?on7+' of '+(win-off7):'Resting',(win<7?'days so far':'last 7 days')+(off7?', '+off7+(off7===1?' rest day':' rest days'):''))+(S.prefs.streak?(cur?box(cur,'day streak'):'')+box(best,'longest streak'):'')+box(keys.length,`days logged since ${fmt(first,{day:'numeric',month:'short'})}`):A.length?'<p>Been sent your log as a file? Load it here and your days will appear. Or tap an activity below to start today.</p><button class="main" id="loadB" style="background:var(--gold);color:#3d0a18">Load my days</button>':'<p>Pick what you want to keep up, then tap to log it each day.</p>');
  $('streaks').textContent=S.prefs.streak?'Hide streaks':'Show streaks';$('streaks').hidden=!first;
  // backup
  const B=S.prefs.backup,due=S.prefs.dirty||!B;
  $('sBack').hidden=!(due&&(B?add(B,7)<=T:keys.length>=7)&&!(S.prefs.snooze>T));
  $('bkT').textContent=B?'Last backup: '+ago(B):'No backup saved yet';
  $('bkS').textContent=B?'Last backup: '+ago(B)+(S.prefs.dirty?'.':'. Nothing has changed since.'):'No backup saved yet.';
  const vis=A.filter(a=>!a.hidden||cnt(d,a.id)),fut=sel>T,off=ok&&!fut?'':' disabled';
  $('dayT').textContent=(sel===T?'Today, ':sel===add(T,-1)?'Yesterday, ':sel===add(T,1)?'Tomorrow, ':'')+fmt(sel,sel>=add(T,-1)&&sel<=add(T,1)?{day:'numeric',month:'long'}:{weekday:'long',day:'numeric',month:'long'});
  $('next').disabled=sel>=add(T,AHEAD);$('goToday').hidden=sel===T;$('edit').disabled=!ok;$('dayNote').disabled=$('wkNote').disabled=!ok;$('dayNote').disabled||=fut;
  $('rest').hidden=any(d);$('rest').setAttribute('aria-pressed',d.rest);$('dayH').textContent=any(d)?'':fut?(d.rest?'Rest day planned.':'You can plan a rest day now, and log activities when the day comes.'):d.rest?'Rest days never count as missed.':'';
  put($('tiles'),vis.map(a=>`<button id="t-${esc(a.id)}" data-t="${esc(a.id)}" aria-pressed="${cnt(d,a.id)>0}"${off}><span aria-hidden="true">${esc(a.emoji)}</span>${esc(a.name)}</button>`).join('')||(ok?'<button class="main" id="pick" style="grid-column:1/-1;background:var(--on);font-size:17px;min-height:64px">Choose your activities</button>':''));
  const L=vis.filter(a=>cnt(d,a.id));
  put($('logged'),L.map(a=>{const i=esc(a.id),n=esc(a.name);return`<div class="row"><b>${esc(a.emoji)} ${n}</b><div class="step"><button class="ic" id="m-${i}" data-m="${i}" aria-label="One fewer ${n} session">−</button><output aria-label="${n} sessions">${cnt(d,a.id)}</output><button class="ic" id="p-${i}" data-p="${i}" aria-label="One more ${n} session">+</button></div><div class="note"><input id="n-${i}" data-n="${i}" aria-label="${n} note" placeholder="Note" maxlength="120"><button class="pill" data-q="Lesson" data-i="${i}">Lesson</button><button class="pill" data-q="Class" data-i="${i}">Class</button></div></div>`}).join(''));
  L.forEach(a=>val($('n-'+a.id),d.notes[a.id]||''));val($('dayNote'),d.note);
  // calendar
  const m0=month+'-01',s=mon(m0),nd=new Date(+month.slice(0,4),+month.slice(5),0).getDate();
  $('calT').textContent=fmt(m0,{month:'long',year:'numeric'});$('mNext').disabled=month>=add(T,AHEAD).slice(0,7);
  let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<i>${x}</i>`).join('')+'<i></i>'.repeat(Math.round((at(m0)-at(s))/864e5));
  for(let i=1;i<=nd;i++){const x=month+'-'+p2(i),y=day(x),on=A.filter(a=>cnt(y,a.id)),nt=[y.note,...on.map(a=>y.notes[a.id]&&a.name+': '+y.notes[a.id])].filter(Boolean);
    h+=`<button id="c-${x}" data-c="${x}" class="${on.length?'has':y.rest?'rest':''} ${x===T?'now':''} ${x>T?'fut':''}" aria-pressed="${x===sel}"${x>add(T,AHEAD)?' disabled':''} title="${esc(nt.join('\n'))}" aria-label="${esc(fmt(x,{weekday:'long',day:'numeric',month:'long'})+': '+(on.map(a=>a.name+(cnt(y,a.id)>1?' ×'+cnt(y,a.id):'')).join(', ')||(y.rest?'rest day':x>T?'to come':'nothing logged'))+(nt.length?'. '+nt.join('. '):''))}"><span class="n">${i}</span><span class="e">${on.map(a=>`<span class="${filt&&filt!==a.id?'dim':''}">${esc(a.emoji).repeat(cnt(y,a.id))}</span>`).join('<wbr>')||(y.rest?'Rest':'')}</span>${nt.length?'<span class="t">✎</span>':''}</button>`}
  put($('cal'),h);
  $('calH').textContent=(filt&&act(filt)?'Showing '+act(filt).name+'. ':'')+'Tap a day to see or change it. ✎ marks a note.';
  // week
  const W=mon(sel),w=week(W),lw=add(W,-7),lwk=week(lw);
  $('wkT').textContent=W===mon(T)?'This week’s targets':'Targets, week of '+fmt(W,{day:'numeric',month:'short'});
  put($('focus'),A.filter(a=>!a.hidden||w.focus.includes(a.id)).map(a=>`<button id="f-${esc(a.id)}" data-f="${esc(a.id)}" aria-pressed="${w.focus.includes(a.id)}"${ok?'':' disabled'}>${esc(a.emoji)} ${esc(a.name)}</button>`).join(''));
  const P=A.filter(a=>w.focus.includes(a.id)).map(a=>({a,n:tally(W,a.id),t:w.targets[a.id]||0}));
  put($('prog'),P.map(({a,n,t})=>{const i=esc(a.id),q=esc(a.name);return`<div class="pg"><b>${esc(a.emoji)} ${q}</b><div class="step"><button class="ic" id="wm-${i}" data-w="${i}" data-by="-1" aria-label="Lower ${q} target"${t>1?'':' disabled'}>−</button><button class="ic" id="wp-${i}" data-w="${i}" data-by="1" aria-label="Raise ${q} target"${t<MAXT?'':' disabled'}>+</button></div><span class="segs" aria-hidden="true">${Array.from({length:t},(_,j)=>`<s class="${j<n?'y':''}"></s>`).join('')}</span><small>${!t?'Done '+times(n)+'. Tap + to set a target.':n<t?n+' of '+t:n===t?n+' of '+t+', done':'Done '+times(n)+', target was '+t}</small></div>`}).join(''));
  const left=P.filter(p=>p.n<p.t),set=P.some(p=>p.t);
  $('left').textContent=W!==mon(T)||!set?'':left.length?'Still to come: '+left.map(p=>p.a.name+' '+times(p.t-p.n)).join(', ')+'.':'All of this week’s targets are done.';
  val($('wkNote'),w.note);$('same').hidden=!ok||!!(w.focus.length||w.note)||!(lwk.focus.length||lwk.note);
  // stats
  const tw=mon(T),n=Math.min(10,first?Math.round((at(tw)-at(mon(first)))/6048e5)+1:1),weeks=Array.from({length:n},(_,i)=>add(tw,-7*(n-1-i)));
  const rows=A.map(a=>({a,tot:keys.reduce((t,x)=>t+cnt(day(x),a.id),0),w:weeks.map(q=>{let t=0;for(let i=0;i<7;i++){const x=add(q,i);if(x<=T)t+=cnt(day(x),a.id)}return t}),l:keys.filter(x=>cnt(day(x),a.id)).pop()})).filter(r=>!r.a.hidden||r.tot);
  const mx=Math.max(1,...rows.flatMap(r=>r.w));
  $('stH').textContent='Bars are sessions per week from '+fmt(weeks[0],{day:'numeric',month:'short'})+'. Tap one to find it on the calendar.';
  put($('stats'),rows.map(({a,tot,w,l})=>{const g=l?Math.round((at(T)-at(l))/864e5):-1;return`<button id="s-${esc(a.id)}" data-s="${esc(a.id)}" aria-pressed="${filt===a.id}"><span class="em" aria-hidden="true">${esc(a.emoji)}</span><span><b>${esc(a.name)}</b><small>${g<0?'Not yet':g===0?'Last: today':g===1?'Last: yesterday':'Last: '+g+' days ago'}</small></span><span class="wk" role="img" aria-label="Sessions per week: ${w.join(', ')}">${w.map(x=>`<s class="${x?'':'z'}" style="height:${x/mx*100}%"></s>`).join('')}</span><span class="big">${tot}<small>${tot===1?'session':'sessions'}</small></span></button>`}).join(''));
  $('copy').disabled=!first;$('sStats').hidden=$('sWeek').hidden=!A.length;
  put($('sug'),IDEAS.filter(([,n])=>!A.some(a=>a.name===n)).map(([e,n])=>`<button type="button" data-n="${n}" data-e="${e}">${e} ${n}</button>`).join(''));
  put($('eds'),A.map((a,i)=>{const x=esc(a.id),q=esc(a.name);return`<div class="ed"><input id="ee-${x}" data-e="${x}" data-k="emoji" aria-label="${q} emoji" maxlength="16"><input id="en-${x}" data-e="${x}" data-k="name" aria-label="${q} name" maxlength="24"><button class="ic" id="eu-${x}" data-u="${x}" aria-label="Move ${q} up"${i?'':' disabled'}>↑</button><button class="pill" id="eh-${x}" data-h="${x}">${a.hidden?'Show':'Hide'}</button></div>`}).join(''));
  A.forEach(a=>{val($('ee-'+a.id),a.emoji);val($('en-'+a.id),a.name)});
}
const commit=()=>{const e=document.activeElement;if(e?.matches?.('input'))e.blur()};
const go=k=>{commit();if(k>add(today(),AHEAD))return;sel=k;month=k.slice(0,7);draw()};
$('prev').onclick=()=>go(add(sel,-1));$('next').onclick=()=>go(add(sel,1));$('goToday').onclick=()=>go(today());
const mv=n=>{const d=at(month+'-01');d.setMonth(d.getMonth()+n);month=key(d).slice(0,7);draw()};$('mPrev').onclick=()=>mv(-1);$('mNext').onclick=()=>mv(1);
$('cal').onclick=e=>{const b=e.target.closest('[data-c]');if(b)go(b.dataset.c)};
$('tiles').onclick=e=>{if(e.target.closest('#pick'))return $('dlg').showModal();const i=e.target.closest('[data-t]')?.dataset.t;if(!i)return;commit();const on=cnt(day(sel),i)>0;change(sel,d=>{if(on){delete d.log[i];delete d.notes[i]}else d.log[i]=1},on&&act(i).name+' removed')};
$('logged').onclick=e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset;commit();
  if(x.p)change(sel,d=>d.log[x.p]=Math.min(9,cnt(d,x.p)+1));
  if(x.m){const gone=cnt(day(sel),x.m)===1;change(sel,d=>{if(gone){delete d.log[x.m];delete d.notes[x.m]}else d.log[x.m]=cnt(d,x.m)-1},gone&&act(x.m).name+' removed')}
  if(x.q)change(sel,d=>{const n=d.notes[x.i]||'';if(n===x.q)delete d.notes[x.i];else if(!n)d.notes[x.i]=x.q;else if(!n.includes(x.q))d.notes[x.i]=(x.q+', '+n).slice(0,120)})};
// Text saves on a pause in typing and on leaving the field, always to the day it was typed for.
const typed=(root,f)=>{let t=0,job=null;const run=()=>{clearTimeout(t);const j=job;job=null;j?.()};
  root.addEventListener('input',e=>{const el=e.target,k=sel;clearTimeout(t);job=()=>f(el,k);t=setTimeout(run,700)});root.addEventListener('focusout',run);addEventListener('pagehide',run)};
typed($('logged'),(el,k)=>{const i=el.dataset.n,v=el.value.trim();if(cnt(day(k),i)&&v!==(day(k).notes[i]||''))change(k,d=>{if(v)d.notes[i]=v;else delete d.notes[i]})});
typed($('dayNote'),(el,k)=>{const v=el.value.trim();if(v!==day(k).note)change(k,d=>d.note=v)});
typed($('wkNote'),(el,k)=>{const q=mon(k),w=week(q),v=el.value.trim();if(v!==w.note)save('weeks',q,{...w,note:v})});
$('focus').onclick=e=>{const i=e.target.closest('[data-f]')?.dataset.f;if(!i)return;commit();const q=mon(sel),w=week(q),p=add(q,-7);
  if(w.focus.includes(i)){w.focus=w.focus.filter(x=>x!==i);delete w.targets[i]}else{w.focus.push(i);w.targets[i]=week(p).targets[i]||Math.min(MAXT,Math.max(1,tally(p,i)))}
  save('weeks',q,w)};
$('prog').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;commit();const q=mon(sel),w=week(q),i=b.dataset.w;w.targets[i]=Math.max(1,Math.min(MAXT,(w.targets[i]||0)+ +b.dataset.by));save('weeks',q,w)};
$('rest').onclick=()=>{commit();change(sel,d=>d.rest=!d.rest)};
$('streaks').onclick=()=>pref({streak:!S.prefs.streak});
$('same').onclick=()=>save('weeks',mon(sel),week(add(mon(sel),-7)));
$('stats').onclick=e=>{const i=e.target.closest('[data-s]')?.dataset.s;if(i){filt=filt===i?'':i;draw()}};
$('edit').onclick=()=>$('dlg').showModal();$('done').onclick=()=>{commit();$('dlg').close()};
const raw=id=>({...get('activities',id)});
$('eds').addEventListener('change',e=>{const{e:i,k}=e.target.dataset,v=e.target.value.trim();if(v)save('activities',i,{...raw(i),[k]:v});else e.target.value=raw(i)[k]});
$('eds').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{u,h}=b.dataset;
  if(h)save('activities',h,{...raw(h),hidden:!raw(h).hidden});
  if(u){const A=acts(),j=A.findIndex(a=>a.id===u);if(j>0){const x=A[j-1],o=x.order,o2=A[j].order;save('activities',u,{...raw(u),order:o});save('activities',x.id,{...raw(x.id),order:o2})}}};
const addAct=(name,emoji)=>save('activities','a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),{name,emoji,order:Math.max(0,...acts().map(a=>a.order))+1,hidden:false});
$('sug').onclick=e=>{const b=e.target.closest('button');if(b)addAct(b.dataset.n,b.dataset.e)};
$('add').onsubmit=e=>{e.preventDefault();const name=$('nN').value.trim();if(!name||!ready())return;addAct(name,$('nE').value.trim()||'⭐');e.target.reset();$('nE').focus()};
$('copy').onclick=async()=>{const A=acts(),ks=Object.keys(all('days')).filter(k=>any(day(k))||day(k).note||day(k).rest).sort();if(!ks.length)return;let o='Consistency challenge 💗✨🍁',m='';
  for(let k=ks[0];k<=ks[ks.length-1];k=add(k,1)){const q=fmt(k,{month:'long',year:'numeric'}),d=day(k);if(q!==m)o+='\n\n'+(m=q);
    if(at(k).getDay()===1){const w=week(k);if(w.note||w.focus.length)o+='\n(Goal this week: '+[w.focus.map(i=>act(i)&&act(i).name+(w.targets[i]?' '+times(w.targets[i]):'')).filter(Boolean).join(', '),w.note].filter(Boolean).join('. ')+')'}
    o+='\n'+fmt(k,{weekday:'short',day:'numeric'})+' '+A.filter(a=>cnt(d,a.id)).map(a=>a.emoji.repeat(cnt(d,a.id))+(d.notes[a.id]?' ('+d.notes[a.id]+')':'')).join('')+(d.rest&&!any(d)?'Rest day':'')+(d.note?' '+d.note:'')}
  try{await navigator.clipboard.writeText(o);toast('Copied. Paste it into your notes.')}catch{toast('Copying was blocked here.')}};
const tick=()=>{const T=today();if(T!==last){if(sel===last){commit();sel=T;month=T.slice(0,7)}last=T;draw()}};setInterval(tick,30000);document.addEventListener('visibilitychange',tick);

// Backup and restore
const backedUp=()=>pref({backup:today(),snooze:'',dirty:false});
$('bkLater').onclick=()=>pref({snooze:add(today(),3)});
$('backup').onclick=$('bkNow').onclick=async()=>{commit();const n='consistency-backup-'+today()+'.json',f=new File([JSON.stringify({app:KEY,...S,prefs:{...S.prefs,backup:today(),snooze:'',dirty:false}},null,1)],n,{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});backedUp();toast('Backup saved.');return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);backedUp();toast('Backup saved to your downloads.')};
$('restore').onclick=()=>$('file').click();$('nums').onclick=e=>{if(e.target.closest('#loadB'))$('file').click()};
$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const x=JSON.parse(await f.text());if(x?.app!==KEY)throw 0;const was=JSON.parse(JSON.stringify(S));Object.assign(S,clean(x));if(!x.prefs)S.prefs.streak=was.prefs.streak;Object.assign(S.prefs,{backup:today(),snooze:'',dirty:false});store();draw();toast('Your days are loaded.','Undo',()=>{Object.assign(S,was);store();draw()})}catch{toast('That isn’t a backup from this app. Nothing changed.')}};
addEventListener('storage',e=>{if(e.key===KEY){Object.assign(S,{activities:{},days:{},weeks:{},prefs:{...PREFS}});load();draw()}});
const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
$('safeT').textContent='Your log is saved only on this device, in this '+(app?'app':'browser')+'. A backup lets you get it back if you change or lose it.'+(app?'':' On a phone, add this page to your home screen before you start: on iPhone tap Share, then Add to Home Screen. The home screen app may keep its own separate log.');
load();if(!okStore)store();draw();navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
