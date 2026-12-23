/* =========================================================
   AURA · Interactions  (motion + synthesized sound)
   Runs after aura.js, which already wires tabs, segmented,
   accordion, pagination, modal, menu, switch, OTP, stars.
   ========================================================= */
(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- SOUND ---------------- */
  let AC=null, muted=false;
  try{ muted = localStorage.getItem('aura-muted')==='1'; }catch(e){}
  function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; } } if(AC && AC.state==='suspended') AC.resume(); return AC; }
  function tone(f,dur,type,gain,slideTo){
    if(muted) return; const c=ac(); if(!c) return;
    const o=c.createOscillator(), g=c.createGain(), t=c.currentTime;
    o.type=type||'sine'; o.frequency.setValueAtTime(f,t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
    g.gain.setValueAtTime(gain||.05,t);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t+dur+.02);
  }
  function noise(dur,gain,hp){
    if(muted) return; const c=ac(); if(!c) return;
    const n=Math.floor(c.sampleRate*dur), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
    const s=c.createBufferSource(); s.buffer=b;
    const g=c.createGain(); g.gain.value=gain||.04;
    const f=c.createBiquadFilter(); f.type='highpass'; f.frequency.value=hp||700;
    s.connect(f).connect(g).connect(c.destination); s.start();
  }
  const sfx={
    click(){ tone(430,.05,'triangle',.05); },
    tick(){ tone(880,.03,'square',.035); },
    pop(){ tone(520,.13,'sine',.07,900); },
    on(){ tone(480,.1,'sine',.06,780); },
    off(){ tone(520,.1,'sine',.06,300); },
    success(){ tone(620,.1,'sine',.06,940); setTimeout(()=>tone(940,.13,'sine',.05,1260),85); },
    error(){ tone(190,.2,'sawtooth',.05,120); },
    whoosh(){ noise(.26,.045,500); },
    thunk(){ tone(160,.14,'sine',.08,85); },
    type(){ tone(1150+Math.random()*350,.014,'square',.012); }
  };
  // resume audio on first gesture
  ['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,()=>ac(),{once:true}));
  // mute toggle
  $$('[data-sound-toggle]').forEach(btn=>{
    const sync=()=>btn.classList.toggle('muted',muted);
    sync();
    btn.addEventListener('click',()=>{ muted=!muted; try{localStorage.setItem('aura-muted',muted?'1':'0');}catch(e){} sync(); if(!muted) sfx.click(); });
  });

  /* ============ BUTTONS & ACTIONS ============ */
  // loading button
  $$('[data-ix-load]').forEach(b=>{
    const orig=b.textContent;
    b.addEventListener('click',()=>{
      if(b.dataset.busy) return; b.dataset.busy='1'; sfx.click();
      b.innerHTML='<span class="spinner"></span> Publishing…';
      setTimeout(()=>{ b.textContent='Published ✓'; sfx.success();
        setTimeout(()=>{ b.textContent=orig; delete b.dataset.busy; },1300); },1200);
    });
  });
  // hold to confirm
  $$('.hold').forEach(b=>{
    let raf,start,done=false; const dur=1100; const lbl=b.dataset.label||'Workspace deleted'; const idle=b.textContent;
    function step(t){ if(!start)start=t; const p=Math.min((t-start)/dur,1); b.style.setProperty('--p',p);
      if(Math.random()<.3) sfx.tick();
      if(p>=1){ finish(); } else raf=requestAnimationFrame(step); }
    function finish(){ done=true; b.classList.add('done'); b.textContent=lbl; sfx.success(); b.classList.remove('arm');
      setTimeout(()=>{ b.classList.remove('done'); b.style.setProperty('--p',0); b.textContent=idle; done=false; },1400); }
    function begin(e){ if(done)return; e.preventDefault(); b.classList.add('arm'); start=0; raf=requestAnimationFrame(step); }
    function cancel(){ if(done){return;} cancelAnimationFrame(raf); b.classList.remove('arm'); b.style.setProperty('--p',0); }
    b.addEventListener('pointerdown',begin); b.addEventListener('pointerup',cancel); b.addEventListener('pointerleave',cancel);
  });
  // like burst
  $$('.like').forEach(b=>{
    const count=$('.like__n',b); let n=parseInt(b.dataset.n||'128',10), liked=false;
    b.addEventListener('click',()=>{
      liked=!liked; b.classList.toggle('on',liked);
      if(liked){ b.classList.add('pulse'); sfx.pop(); burst(b); n++; } else { n--; sfx.off(); }
      setTimeout(()=>b.classList.remove('pulse'),430);
      if(count) count.textContent=n;
    });
    function burst(host){
      if(RM) return;
      for(let i=0;i<8;i++){ const s=document.createElement('span'); s.className='like__spark';
        host.appendChild(s); const ang=(Math.PI*2*i/8)+Math.random()*.5, dist=20+Math.random()*16;
        const x=Math.cos(ang)*dist, y=Math.sin(ang)*dist;
        s.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${x}px,${y}px) scale(0)`,opacity:0}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=()=>s.remove();
      }
    }
  });
  // ripple
  $$('.ripple').forEach(b=>b.addEventListener('pointerdown',e=>{
    sfx.click(); const r=b.getBoundingClientRect(), d=Math.max(r.width,r.height);
    const s=document.createElement('span'); s.className='ripple__r';
    s.style.width=s.style.height=d+'px'; s.style.left=(e.clientX-r.left-d/2)+'px'; s.style.top=(e.clientY-r.top-d/2)+'px';
    b.appendChild(s); setTimeout(()=>s.remove(),600);
  }));
  // icon morph
  $$('.morph').forEach(b=>b.addEventListener('click',()=>{ b.classList.toggle('on'); sfx.click(); }));
  // press depth
  $$('.press').forEach(b=>b.addEventListener('pointerdown',()=>sfx.thunk()));
  // reaction bar
  $$('.react').forEach(bar=>$$('button',bar).forEach(btn=>btn.addEventListener('click',()=>{
    const was=btn.classList.contains('sel');
    $$('button',bar).forEach(x=>x.classList.remove('sel'));
    if(!was){ btn.classList.add('sel','pop'); sfx.pop(); setTimeout(()=>btn.classList.remove('pop'),400); } else sfx.off();
  })));
  // status tag
  $$('.stag').forEach(t=>{
    const states=[['Draft',''],['In review',''],['Live','live']]; let i=0;
    const label=$('.stag__l',t)||t;
    t.addEventListener('click',()=>{ i=(i+1)%states.length; const[txt,cls]=states[i];
      t.classList.toggle('live',cls==='live'); if($('.stag__l',t))$('.stag__l',t).textContent=txt; sfx.tick(); });
  });

  /* ============ FORMS ============ */
  // floating label
  $$('.fl input').forEach(inp=>{ const sync=()=>inp.classList.toggle('filled',!!inp.value); inp.addEventListener('input',sync); sync(); });
  // inline validation
  $$('.iv').forEach(w=>{ const inp=$('input',w), msg=$('.iv__msg',w); let last='';
    inp.addEventListener('input',()=>{ const v=inp.value.trim();
      let state=''; if(v==='') state=''; else if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) state='ok'; else state='bad';
      w.classList.toggle('ok',state==='ok'); w.classList.toggle('bad',state==='bad');
      if(msg) msg.textContent= state==='ok'?'Looks good.' : state==='bad'?'Enter a valid email.' : '';
      if(state!==last && state){ state==='ok'?sfx.tick():sfx.error(); } last=state;
    }); });
  // password strength
  $$('.pw').forEach(w=>{ const inp=$('input',w), bars=$$('.pw__bars i',w), lbl=$('.pw__lbl',w);
    const names=['','Weak','Fair','Good','Strong'];
    inp.addEventListener('input',()=>{ const v=inp.value; let s=0;
      if(v.length>=6)s++; if(/[A-Z]/.test(v)&&/[a-z]/.test(v))s++; if(/\d/.test(v))s++; if(/[^A-Za-z0-9]/.test(v))s++;
      if(v==='')s=0; const prev=bars.filter(b=>b.classList.contains('on')).length;
      bars.forEach((b,i)=>b.classList.toggle('on',i<s)); if(lbl)lbl.textContent=names[s]||'';
      if(s>prev) sfx.tick();
    }); });
  // tag input
  $$('.tagin').forEach(w=>{ const inp=$('input',w);
    function add(v){ v=v.trim(); if(!v)return; const c=document.createElement('span'); c.className='chip';
      c.innerHTML=v.replace(/</g,'&lt;')+' <button aria-label="Remove">&times;</button>';
      c.querySelector('button').addEventListener('click',()=>{ c.remove(); sfx.off(); });
      w.insertBefore(c,inp); sfx.pop(); }
    inp.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===','){ e.preventDefault(); add(inp.value); inp.value=''; }
      else if(e.key==='Backspace'&&!inp.value){ const chips=$$('.chip',w); if(chips.length){ chips[chips.length-1].remove(); sfx.off(); } } });
    w.addEventListener('click',()=>inp.focus());
  });
  // expanding search
  $$('.exps').forEach(w=>{ const btn=$('button',w), inp=$('input',w);
    btn.addEventListener('click',()=>{ const open=w.classList.toggle('open'); sfx.click(); if(open) inp.focus(); });
    inp.addEventListener('blur',()=>{ if(!inp.value) w.classList.remove('open'); });
  });
  // spring switch sound (switch toggled by aura.js)
  $$('.spring .switch, .ix-sound-switch').forEach(sw=>sw.addEventListener('click',()=>{ setTimeout(()=>{ sw.getAttribute('aria-checked')==='true'?sfx.on():sfx.off(); },0); }));
  // number stepper
  $$('.step').forEach(w=>{ const v=$('.step__v b',w); const btns=$$('button',w); let n=parseInt(v.textContent,10)||0;
    function set(d){ n=Math.max(0,n+d); if(v){ const dir=d>0?-1:1;
      v.style.transition='none'; v.style.transform=`translateY(${-dir*14}px)`; v.style.opacity='0';
      requestAnimationFrame(()=>{ v.textContent=n; v.style.transition=''; v.style.transform=''; v.style.opacity='1'; }); }
      sfx.tick(); }
    btns[0].addEventListener('click',()=>set(-1)); btns[1].addEventListener('click',()=>set(1));
  });
  // shortcut keys
  $$('.keys').forEach(w=>{ const map={};$$('.kbd',w).forEach(k=>map[(k.dataset.key||k.textContent).toLowerCase()]=k);
    window.addEventListener('keydown',e=>{ const k=map[e.key.toLowerCase()]||map[({'Meta':'⌘','Control':'ctrl','Shift':'⇧','Alt':'⌥'})[e.key]]; });
    // visual: highlight on any keydown if focused inside the card
    const card=w.closest('.ix-card');
    card&&card.addEventListener('keydown',e=>{ const k=map[e.key.toLowerCase()]; if(k){ k.classList.add('down'); sfx.tick(); setTimeout(()=>k.classList.remove('down'),140);} });
    card&&card.setAttribute('tabindex','0');
  });

  /* ============ LOADING & FEEDBACK ============ */
  // skeleton swap
  $$('[data-ix-skel]').forEach(b=>b.addEventListener('click',()=>{ const w=$('#'+b.dataset.ixSkel); if(!w)return;
    w.classList.remove('loaded'); sfx.click(); setTimeout(()=>{ w.classList.add('loaded'); sfx.tick(); },1100); }));
  // progress bar
  $$('[data-ix-prog]').forEach(b=>{ const bar=$('#'+b.dataset.ixProg+' .progress__bar')||$('#'+b.dataset.ixProg);
    b.addEventListener('click',()=>{ if(b.dataset.busy)return; b.dataset.busy='1'; sfx.click();
      let p=0; bar.style.width='0%'; const iv=setInterval(()=>{ p+=4+Math.random()*7; if(p>=100){p=100;clearInterval(iv);sfx.success();delete b.dataset.busy;} bar.style.width=p+'%'; },90); }); });
  // load more
  $$('[data-ix-more]').forEach(b=>{ const list=$('#'+b.dataset.ixMore); let c=2;
    b.addEventListener('click',()=>{ sfx.click(); for(let i=0;i<3;i++){ const r=document.createElement('div'); r.className='row';
      r.style.animationDelay=(i*60)+'ms'; r.innerHTML='<span class="av"></span> Item '+(++c); list.insertBefore(r,b); }
      setTimeout(()=>sfx.tick(),200); if(c>=11){ b.disabled=true; b.textContent='All loaded'; } }); });
  // banner reset
  $$('[data-ix-banner-reset]').forEach(b=>b.addEventListener('click',()=>{ const bn=$('#'+b.dataset.ixBannerReset); if(bn){bn.classList.remove('hide'); sfx.pop();} }));
  // streaming text
  $$('[data-ix-stream]').forEach(b=>{ const box=$('#'+b.dataset.ixStream);
    const text=box.dataset.text||'The behaviour is finished. The style is yours.';
    b.addEventListener('click',()=>{ if(b.dataset.busy)return; b.dataset.busy='1'; sfx.click();
      box.innerHTML='<span class="run"></span><span class="car"></span>'; const run=$('.run',box); const words=text.split(' '); let i=0;
      const iv=setInterval(()=>{ run.textContent+=(i?' ':'')+words[i]; if(i%2===0)sfx.type(); i++; if(i>=words.length){clearInterval(iv); $('.car',box)&&$('.car',box).remove(); delete b.dataset.busy;} },110); }); });
  // task steps
  $$('[data-ix-tasks]').forEach(b=>{ const list=$('#'+b.dataset.ixTasks); const items=$$('.t',list);
    b.addEventListener('click',()=>{ if(b.dataset.busy)return; b.dataset.busy='1'; items.forEach(t=>t.classList.remove('done','active')); sfx.click();
      let i=0; (function next(){ if(i>=items.length){ sfx.success(); delete b.dataset.busy; return; }
        items[i].classList.add('active'); setTimeout(()=>{ items[i].classList.remove('active'); items[i].classList.add('done'); sfx.tick(); i++; next(); },620); })(); }); });
  // live activity island
  $$('[data-ix-island]').forEach(b=>{ const isl=$('#'+b.dataset.ixIsland); const ttl=$('.ttl',isl); const end=$('.end',isl);
    const states=[['Downloading…','42%'],['Installing…','88%'],['Done','✓']]; let i=0;
    b.addEventListener('click',()=>{ i=(i+1)%states.length; sfx.whoosh(); ttl.textContent=states[i][0]; end.textContent=states[i][1]; }); });
  // collapsible banner
  $$('[data-ix-banner]').forEach(x=>x.addEventListener('click',()=>{ const bn=x.closest('.banner'); bn.classList.add('hide'); sfx.whoosh(); }));
  // typing indicator toggle
  $$('[data-ix-typing]').forEach(w=>{ let typing=true; const bubble=$('.typing',w); const msg=$('.ix-msg',w);
    w.addEventListener('click',()=>{ typing=!typing; bubble.style.display=typing?'':'none'; if(msg)msg.style.display=typing?'none':''; typing?null:sfx.pop(); }); if(msg)msg.style.display='none'; });
  // new items pill
  $$('.newpill').forEach(p=>{ setTimeout(()=>p.classList.add('show'),1400);
    p.addEventListener('click',()=>{ p.classList.remove('show'); sfx.whoosh(); });
    const trg=document.querySelector('[data-ix-newpill="'+p.id+'"]'); trg&&trg.addEventListener('click',()=>{ p.classList.add('show'); sfx.pop(); });
  });
  // presence: join button
  $$('[data-ix-join]').forEach(b=>{ const row=$('#'+b.dataset.ixJoin); const names=['JS','KM','RA','TL','MO'];
    b.addEventListener('click',()=>{ const avs=$$('.av',row); if(avs.length>=5){ sfx.off(); avs[avs.length-1].remove(); return; }
      const a=document.createElement('div'); a.className='av'; a.innerHTML=names[avs.length]+'<span class="pdot"></span>';
      a.animate([{transform:'scale(0)'},{transform:'scale(1)'}],{duration:280,easing:'cubic-bezier(.5,1.6,.5,1)'}); row.appendChild(a); sfx.pop(); }); });

  /* ============ OVERLAYS ============ */
  // popover
  $$('.pop').forEach(p=>{ const t=$('[data-pop]',p); t.addEventListener('click',e=>{ e.stopPropagation(); p.classList.toggle('open'); sfx.click(); }); });
  document.addEventListener('click',e=>$$('.pop.open').forEach(p=>{ if(!p.contains(e.target)) p.classList.remove('open'); }));
  // command palette
  $$('.cmdk').forEach(c=>{ const inp=$('input',c); const items=$$('.cmdk__list a',c); let cur=0;
    function vis(){ return items.filter(a=>a.style.display!=='none'); }
    function setCur(n,scroll){ const v=vis(); if(!v.length)return; cur=(n+v.length)%v.length; items.forEach(a=>a.classList.remove('cur')); v[cur].classList.add('cur'); if(scroll) v[cur].scrollIntoView({block:'nearest'}); }
    inp.addEventListener('input',()=>{ const q=inp.value.toLowerCase(); items.forEach(a=>a.style.display=a.textContent.toLowerCase().includes(q)?'':'none'); cur=0; setCur(0); sfx.type(); });
    inp.addEventListener('keydown',e=>{ if(e.key==='ArrowDown'){e.preventDefault();setCur(cur+1,true);sfx.tick();} else if(e.key==='ArrowUp'){e.preventDefault();setCur(cur-1,true);sfx.tick();} else if(e.key==='Enter'){e.preventDefault();sfx.success();} });
    setCur(0);
  });
  // drawer
  $$('[data-ix-drawer]').forEach(b=>{ const wrap=b.closest('.ix-card__stage'); const dr=$('.drawer',wrap), sc=$('.drawer-scrim',wrap);
    b.addEventListener('click',()=>{ dr.classList.add('open'); sc.classList.add('open'); sfx.whoosh(); });
    const close=()=>{ dr.classList.remove('open'); sc.classList.remove('open'); sfx.whoosh(); };
    sc.addEventListener('click',close); $$('[data-drawer-close]',dr).forEach(x=>x.addEventListener('click',close));
  });
  // context menu
  $$('[data-ix-ctx]').forEach(area=>{ const menu=$('.ctx',area.closest('.ix-card__stage'));
    area.addEventListener('contextmenu',e=>{ e.preventDefault(); const r=area.getBoundingClientRect();
      menu.style.left=(e.clientX-r.left)+'px'; menu.style.top=(e.clientY-r.top)+'px'; menu.classList.add('open'); sfx.pop(); });
    document.addEventListener('click',()=>menu.classList.remove('open'));
    $$('a',menu).forEach(a=>a.addEventListener('click',e=>{e.preventDefault();sfx.click();}));
  });

  /* ============ NAVIGATION ============ */
  // wizard
  $$('.wiz').forEach(w=>{ const steps=$$('.wiz__bar .s',w), lines=$$('.wiz__bar .ln',w), body=$('.wiz__body',w);
    const copy=['Tell us about yourself.','Pick a plan that fits.','Review and confirm.','All set — welcome aboard.']; let i=0;
    const back=$('[data-wiz-back]',w), next=$('[data-wiz-next]',w);
    function render(){ steps.forEach((s,k)=>{ s.classList.toggle('done',k<i); s.classList.toggle('cur',k===i); });
      lines.forEach((l,k)=>l.classList.toggle('fill',k<i)); body.textContent=copy[i]; back.disabled=i===0; next.textContent=i>=steps.length-1?'Done':'Next'; }
    next.addEventListener('click',()=>{ if(i<steps.length-1){ i++; sfx.click(); } else { sfx.success(); } render(); });
    back.addEventListener('click',()=>{ if(i>0){ i--; sfx.click(); render(); } });
    render();
  });
  // tree view
  $$('.tree .br>.row').forEach(row=>row.addEventListener('click',()=>{ const br=row.parentElement; br.classList.toggle('open'); sfx.tick(); }));

  /* ============ SCROLL ============ */
  // sticky header
  $$('[data-ix-sticky]').forEach(box=>{ const h=$('.sticky-h',box); box.addEventListener('scroll',()=>h.classList.toggle('shrink',box.scrollTop>8)); });
  // reading progress
  $$('[data-ix-read]').forEach(box=>{ const bar=$('.read-bar',box); box.addEventListener('scroll',()=>{ const p=box.scrollTop/(box.scrollHeight-box.clientHeight); bar.style.width=(p*100)+'%'; }); });
  // scroll spy
  $$('[data-ix-spy]').forEach(box=>{ const secs=$$('[data-spy-sec]',box), dots=$$('.spy__dots a',box);
    box.addEventListener('scroll',()=>{ let act=0; secs.forEach((s,i)=>{ if(s.offsetTop-box.scrollTop<=box.clientHeight*.4) act=i; });
      dots.forEach((d,i)=>d.classList.toggle('active',i===act)); });
    dots.forEach((d,i)=>d.addEventListener('click',()=>{ box.scrollTo({top:secs[i].offsetTop-4,behavior:'smooth'}); sfx.tick(); }));
  });
  // hide on scroll
  $$('[data-ix-hos]').forEach(box=>{ const bar=$('.hos-bar',box); let last=0;
    box.addEventListener('scroll',()=>{ const y=box.scrollTop; bar.classList.toggle('up',y>last&&y>24); last=y; }); });
  // snap carousel
  $$('.carousel').forEach(c=>{ const track=$('.carousel__track',c), dots=$$('.carousel__dots i',c), slides=$$('.slide',track);
    track.addEventListener('scroll',()=>{ const i=Math.round(track.scrollLeft/track.clientWidth); dots.forEach((d,k)=>d.classList.toggle('on',k===i)); });
    dots.forEach((d,i)=>d.addEventListener('click',()=>{ track.scrollTo({left:i*track.clientWidth,behavior:'smooth'}); sfx.tick(); }));
  });

  /* ============ DATA ============ */
  // sortable table
  $$('.srt table').forEach(tb=>{ const ths=$$('th',tb), body=$('tbody',tb); const rows=[...body.rows];
    ths.forEach((th,ci)=>{ if(th.dataset.noSort!==undefined)return; let dir=1;
      th.addEventListener('click',()=>{ ths.forEach(x=>x.classList.remove('sort')); th.classList.add('sort'); dir*=-1;
        const num=th.dataset.num!==undefined;
        const sorted=[...body.rows].sort((a,b)=>{ let x=a.cells[ci].textContent.trim(), y=b.cells[ci].textContent.trim();
          if(num){ x=parseFloat(x.replace(/[^0-9.-]/g,''))||0; y=parseFloat(y.replace(/[^0-9.-]/g,''))||0; return (x-y)*dir; }
          return x.localeCompare(y)*dir; });
        const ar=$('.ar',th); if(ar) ar.textContent=dir>0?'↑':'↓';
        sorted.forEach(r=>body.appendChild(r)); sfx.tick(); });
    });
  });
  // filter grid
  $$('.filg').forEach(w=>{ const chips=$$('.filg__chips button',w), items=$$('.it',w);
    chips.forEach(c=>c.addEventListener('click',()=>{ chips.forEach(x=>x.classList.remove('on')); c.classList.add('on'); sfx.click();
      const f=c.dataset.f; items.forEach(it=>it.classList.toggle('out', f!=='all' && it.dataset.cat!==f)); }));
  });
  // value flash
  $$('.vflash-w').forEach(w=>{ const v=$('.vflash',w); let n=parseInt(v.textContent.replace(/[^0-9]/g,''),10)||0;
    $$('[data-vf]',w).forEach(b=>b.addEventListener('click',()=>{ n=Math.max(0,n+parseInt(b.dataset.vf,10)); v.textContent='$'+n.toLocaleString();
      v.classList.add('up'); sfx.tick(); setTimeout(()=>v.classList.remove('up'),260); })); });
  // poll
  $$('.poll').forEach(p=>{ const opts=$$('.opt2',p); const votes=[52,31,17];
    opts.forEach((o,i)=>o.addEventListener('click',()=>{ if(p.classList.contains('voted'))return; p.classList.add('voted');
      opts.forEach((x,k)=>{ x.style.setProperty('--v',(votes[k]/100)); const pc=$('.pct',x); if(pc)pc.textContent=votes[k]+'%'; });
      o.classList.add('pick'); sfx.success(); })); });
  // segment meter
  $$('[data-ix-meter]').forEach(w=>{ const segs=$$('.meter i',w); const btns=$$('[data-meter]',w); let v=parseInt(w.dataset.ixMeter||'6',10);
    function render(){ segs.forEach((s,i)=>s.classList.toggle('on',i<v)); }
    btns.forEach(b=>b.addEventListener('click',()=>{ v=Math.max(0,Math.min(segs.length,v+parseInt(b.dataset.meter,10))); render(); sfx.tick(); })); render(); });
  // spark bars
  $$('[data-ix-spark]').forEach(b=>{ const w=$('#'+b.dataset.ixSpark); const bars=$$('i',w);
    function rand(){ bars.forEach(bar=>bar.style.height=(18+Math.random()*52)+'px'); }
    b.addEventListener('click',()=>{ rand(); sfx.pop(); }); rand(); });
  // quota ring
  $$('.ring').forEach(r=>{ const circ=$('.ring__bar',r), txt=$('.ring__t',r); const C=2*Math.PI*42; circ.style.strokeDasharray=C;
    const btn=document.querySelector('[data-ix-ring="'+r.id+'"]'); let v=parseInt(r.dataset.v||'65',10);
    function set(){ circ.style.strokeDashoffset=C*(1-v/100); if(txt)txt.textContent=v+'%'; }
    set(); btn&&btn.addEventListener('click',()=>{ v=(v>=100?10:v+15); if(v>100)v=100; set(); sfx.tick(); });
  });
  // heat cells
  $$('[data-ix-heat]').forEach(b=>{ const w=$('#'+b.dataset.ixHeat); function fill(){ $$('i',w).forEach(c=>{ const lv=Math.random(); c.style.background=lv<.3?'var(--soft)':`color-mix(in srgb, var(--accent) ${Math.round(lv*100)}%, var(--soft))`; }); }
    b.addEventListener('click',()=>{ fill(); sfx.pop(); }); fill(); });

  /* ============ GESTURES & MEDIA ============ */
  // slider detents
  $$('.detent').forEach(w=>{ const inp=$('input',w), val=$('.detent__val',w); const labels=(w.dataset.labels||'0.5×,0.75×,1.00×,1.25×,1.5×,2×').split(',');
    let last=inp.value;
    function render(){ const i=parseInt(inp.value,10); if(val)val.textContent=labels[i]||inp.value; }
    inp.addEventListener('input',()=>{ if(inp.value!==last){ sfx.tick(); last=inp.value; } render(); }); render();
  });
  // swipe deck
  $$('.deck').forEach(deck=>{ let cards=$$('.sw',deck);
    function wire(card){ let sx=0,sy=0,dragging=false;
      card.addEventListener('pointerdown',e=>{ dragging=true; sx=e.clientX; sy=e.clientY; card.setPointerCapture(e.pointerId); card.style.transition='none'; });
      card.addEventListener('pointermove',e=>{ if(!dragging)return; const dx=e.clientX-sx, dy=e.clientY-sy; card.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/18}deg)`; });
      card.addEventListener('pointerup',e=>{ if(!dragging)return; dragging=false; const dx=e.clientX-sx; card.style.transition='';
        if(Math.abs(dx)>70){ fly(card,dx>0?1:-1); } else { card.style.transform=''; } });
    }
    function fly(card,dir){ card.classList.add('gone'); card.style.transform=`translate(${dir*320}px,${-20}px) rotate(${dir*22}deg)`; card.style.opacity='0'; sfx.whoosh();
      setTimeout(()=>{ card.remove(); if(!$$('.sw',deck).length) reset(deck); },480); }
    function reset(d){ d.innerHTML=orig; cards=$$('.sw',d); cards.forEach(wire); }
    const orig=deck.innerHTML; cards.forEach(wire);
    const skip=document.querySelector('[data-deck-skip="'+deck.id+'"]'), like=document.querySelector('[data-deck-like="'+deck.id+'"]');
    skip&&skip.addEventListener('click',()=>{ const c=$$('.sw',deck).pop(); if(c)fly(c,-1); });
    like&&like.addEventListener('click',()=>{ const c=$$('.sw',deck).pop(); if(c)fly(c,1); });
  });
  // reorder list
  $$('.reorder').forEach(list=>{ let dragEl=null;
    $$('li',list).forEach(li=>{ li.draggable=true;
      li.addEventListener('dragstart',()=>{ dragEl=li; li.classList.add('drag'); sfx.tick(); });
      li.addEventListener('dragend',()=>{ li.classList.remove('drag'); dragEl=null; sfx.pop(); });
      li.addEventListener('dragover',e=>{ e.preventDefault(); const r=li.getBoundingClientRect(); const after=e.clientY>r.top+r.height/2;
        if(dragEl&&dragEl!==li){ list.insertBefore(dragEl, after?li.nextSibling:li); } });
    });
  });
  // long press
  $$('.longp').forEach(w=>{ const fill=$('.longp__fill',w); let raf,start,done=false; const dur=700;
    function step(t){ if(!start)start=t; const p=Math.min((t-start)/dur,1); fill.style.transform=`scaleX(${p})`;
      if(p>=1){ done=true; w.classList.add('arm'); sfx.success(); setTimeout(()=>{ w.classList.remove('arm'); fill.style.transform='scaleX(0)'; done=false; },900); } else raf=requestAnimationFrame(step); }
    w.addEventListener('pointerdown',e=>{ e.preventDefault(); if(done)return; start=0; raf=requestAnimationFrame(step); });
    const cancel=()=>{ if(done)return; cancelAnimationFrame(raf); fill.style.transform='scaleX(0)'; start=0; };
    w.addEventListener('pointerup',cancel); w.addEventListener('pointerleave',cancel);
  });
  // lightbox
  $$('[data-ix-lb]').forEach(th=>{ const stage=th.closest('.ix-card__stage'); const big=$('.lb__big',stage), sc=$('.lb-scrim',stage);
    th.addEventListener('click',()=>{ big.style.background=getComputedStyle(th).background; big.classList.add('open'); sc.classList.add('open'); sfx.pop(); });
    const close=()=>{ big.classList.remove('open'); sc.classList.remove('open'); sfx.whoosh(); };
    sc.addEventListener('click',close); big.addEventListener('click',close);
  });
  // text reveal (words + IO)
  $$('.reveal-t').forEach(el=>{ const txt=el.dataset.text||el.textContent; el.innerHTML=txt.split(' ').map((w,i)=>`<span class="w" style="transition-delay:${i*55}ms">${w}</span>`).join(' ');
    const btn=document.querySelector('[data-ix-reveal="'+el.id+'"]');
    const run=()=>{ el.classList.remove('in'); requestAnimationFrame(()=>el.classList.add('in')); };
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ el.classList.add('in'); io.unobserve(el); } }),{threshold:.4}); io.observe(el);
    btn&&btn.addEventListener('click',()=>{ run(); sfx.whoosh(); });
  });
  // blur-up
  $$('.blur').forEach(b=>{ function load(){ b.classList.remove('loaded'); setTimeout(()=>{ b.classList.add('loaded'); sfx.tick(); },900); }
    b.addEventListener('click',load); setTimeout(load,300); });
  // show more
  $$('.showmore button').forEach(b=>b.addEventListener('click',()=>{ const w=b.closest('.showmore'); const open=w.classList.toggle('open');
    b.querySelector('span').textContent=open?'Show less':'Show more'; sfx.click(); }));
})();
