{
const $=i=>document.getElementById(i), body=document.body;
const KEY='banditore';
const cfg={gap:2,voice:true,beep:true,vname:'',rate:1.1,pitch2:1};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}

// Campo: il cerchio di centrocampo è anche l'indicatore del tempo
const draw=()=>{
  const w=innerWidth,h=innerHeight,x=w/2,y=h/2,r=Math.min(w*.42,h*.31),aw=Math.min(w*.56,420),ah=h*.11;
  $('pitch').setAttribute('viewBox',`0 0 ${w} ${h}`);
  $('pitch').innerHTML=`<g class="lines"><path d="M0 ${y}H${x-r}M${x+r} ${y}H${w}"/><circle cx="${x}" cy="${y}" r="${r}"/>
  <rect x="${x-aw/2}" y="-4" width="${aw}" height="${ah}"/><rect x="${x-aw/2}" y="${h-ah+4}" width="${aw}" height="${ah}"/></g>
  <circle id="ring" cx="${x}" cy="${y}" r="${r}" pathLength="1" transform="rotate(-90 ${x} ${y})"/>`;
};
draw(); addEventListener('resize',draw);

// Suono e voce
let ac;
const unlock=()=>{
  try{ac??=new (window.AudioContext||window.webkitAudioContext)(); if(ac.state!=='running')ac.resume()}catch{}
};
let primed=false;
const prime=()=>{ // alcuni telefoni parlano solo dopo un primo avvio dal tocco
  if(primed||!window.speechSynthesis)return; primed=true;
  if(body.dataset.s==='1'&&!speechSynthesis.speaking&&!speechSynthesis.pending)speak('Uno');
};
const tone=(f,d)=>{
  if(!cfg.beep||!ac)return;
  try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}
};
const hush=()=>{try{window.speechSynthesis?.cancel()}catch{}};
// Voci italiane del dispositivo, prima quelle più naturali; "Google italiano" è esclusa per scelta
const good=v=>/natural|premium|enhanced|neural|siri|online/i.test(v.name)?1:0;
const voices=()=>{try{return speechSynthesis.getVoices().filter(v=>/^it/i.test(v.lang)&&!/google italiano/i.test(v.name)).sort((a,b)=>good(b)-good(a))}catch{return[]}};
const speak=(t,force)=>{
  if(!(cfg.voice||force)||!window.speechSynthesis)return;
  try{hush();const u=new SpeechSynthesisUtterance(t);u.lang='it-IT';u.rate=cfg.rate;u.pitch=cfg.pitch2;
    const l=voices(),v=l.find(v=>v.voiceURI===cfg.vname)||l[0];if(v)u.voice=v;speechSynthesis.speak(u)}catch{}
};

// Schermo acceso durante l'asta, dove il browser lo permette
let lock;
const awake=async()=>{try{if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}catch{}};

// Conteggio
let timer,anim,soldAt=0;
const show=(s,big,hint)=>{body.dataset.s=s;$('big').textContent=big;$('hint').textContent=hint;$('stop').disabled=s==='idle'||s==='sold'};
const ring=sec=>{anim?.cancel();
  if(sec&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
    anim=$('ring').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:sec*1000,fill:'forwards'})};
const AGAIN='Tocca a ogni rilancio';
const steps=[
  ()=>{show('1','1',AGAIN);tone(520,.25);speak('Uno')},
  ()=>{show('2','2',AGAIN);tone(620,.25);speak('Due')},
  ()=>{show('3','3',AGAIN);tone(740,.25);speak('Tre')},
  ()=>{soldAt=Date.now();show('sold','Assegnato!','Tocca alla prossima offerta');tone(260,.9);speak('Assegnato!');navigator.vibrate?.(300)}
];
const next=(i,sec)=>{ring(sec);timer=setTimeout(()=>{steps[i]();i<3?next(i+1,cfg.gap):ring(0)},sec*1000)};
const bid=()=>{
  if(body.dataset.s==='sold'&&Date.now()-soldAt<1200)return; // un tocco in ritardo non riapre l'asta
  clearTimeout(timer);hush();unlock();awake();
  steps[0]();next(1,cfg.gap); // ogni offerta riparte subito da 1
};
const stop=()=>{clearTimeout(timer);hush();ring(0);show('idle','Via all’asta','Tocca alla prima offerta')};

$('tap').addEventListener('pointerdown',e=>{if(e.button===0)bid()});
$('tap').addEventListener('click',e=>{unlock();prime();if(e.detail===0)bid()});
$('stop').addEventListener('click',stop);
addEventListener('keydown',e=>{
  if($('dlg').open||e.repeat||e.target.closest?.('button,input'))return;
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();bid()}
});

// Impostazioni
const sec=n=>n.toLocaleString('it-IT')+' s';
const fill=()=>{for(const k of['gap']){$(k).value=cfg[k];$(k+'O').textContent=sec(+cfg[k])}
  for(const k of['rate','pitch2']){$(k).value=cfg[k];$(k+'O').textContent=(+cfg[k]).toLocaleString('it-IT')+'×'}
  for(const k of['voice','beep'])$(k).checked=cfg[k];
  $('vbox').hidden=!cfg.voice};
const list=()=>{const l=voices(),s=$('vname');
  s.replaceChildren(...(l.length?l.map(v=>new Option(v.name,v.voiceURI)):[new Option('Voce predefinita del dispositivo','')]));
  if(l.some(v=>v.voiceURI===cfg.vname))s.value=cfg.vname};
fill();list();
window.speechSynthesis?.addEventListener?.('voiceschanged',list);
const sample=()=>speak('Uno. Due. Tre. Assegnato!',true);
$('try').addEventListener('click',sample);
for(const k of['vname','rate','pitch2'])$(k).addEventListener('change',sample);
for(const k in cfg)$(k)?.addEventListener('input',e=>{
  cfg[k]=e.target.type==='checkbox'?e.target.checked:k==='vname'?e.target.value:+e.target.value;fill();
  try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch{}
});
$('open').addEventListener('click',()=>{stop();list();$('dlg').showModal()});
$('close').addEventListener('click',()=>$('dlg').close());
$('dlg').addEventListener('close',hush);
}
