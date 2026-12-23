/* =========================================================
   AURA · interactions
   ========================================================= */
(function(){
  'use strict';
  document.documentElement.classList.add('js'); /* enables reveal-on-scroll; without JS all content stays visible */
  const $  = (s,r=document)=>r.querySelector(s);
  const $$ = (s,r=document)=>[...r.querySelectorAll(s)];

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  function applyTheme(t){ root.setAttribute('data-theme', t); try{localStorage.setItem('aura-theme',t)}catch(e){} }
  (function initTheme(){
    let t;
    try{ t = localStorage.getItem('aura-theme'); }catch(e){}
    if(!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
  })();
  $$('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>{
    applyTheme(root.getAttribute('data-theme')==='light' ? 'dark' : 'light');
  }));

  /* ---------- Mobile top-nav menu ---------- */
  const nav = $('#nav'), burger = $('#burger');
  if(nav && burger){
    burger.addEventListener('click', e=>{ e.stopPropagation(); nav.classList.toggle('open'); });
    $$('.nav__menu a', nav).forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
    document.addEventListener('click', e=>{ if(!nav.contains(e.target)) nav.classList.remove('open'); });
    document.addEventListener('keydown', e=>{ if(e.key==='Escape') nav.classList.remove('open'); });
  }

  /* ---------- Preview / Code viewer ---------- */
  $$('[data-viewer]').forEach(v=>{
    const tabs = $('.v-tabs', v); if(!tabs) return;
    const pill = $('.v-tabs__pill', tabs);
    const btns = $$('button', tabs);
    function move(b){ if(pill && b){ pill.style.left=b.offsetLeft+'px'; pill.style.width=b.offsetWidth+'px'; } }
    function sel(b){ btns.forEach(x=>x.setAttribute('aria-selected','false')); b.setAttribute('aria-selected','true'); v.dataset.view=b.dataset.vtab; move(b); }
    btns.forEach(b=>b.addEventListener('click',()=>sel(b)));
    const start = tabs.querySelector('[aria-selected="true"]') || btns[0];
    if(start){ v.dataset.view = start.dataset.vtab || 'preview'; requestAnimationFrame(()=>move(start)); }
    addEventListener('resize', ()=>move(tabs.querySelector('[aria-selected="true"]')||btns[0]));
  });

  /* ---------- Toast ---------- */
  const toast = $('#toast'), toastTxt = $('#toastTxt'); let toastTO;
  function showToast(msg){
    if(!toast) return;
    toastTxt.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTO);
    toastTO = setTimeout(()=>toast.classList.remove('show'), 1700);
  }

  /* ---------- Copy code ---------- */
  async function copyText(txt){
    try{ await navigator.clipboard.writeText(txt); return true; }
    catch(e){
      const ta=document.createElement('textarea'); ta.value=txt;
      ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta);
      ta.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(_){}
      ta.remove(); return ok;
    }
  }
  $$('[data-copy]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const host = btn.closest('.comp, .viewer');
      const codeEl = host && host.querySelector('code');
      const txt = btn.dataset.copy || (codeEl ? codeEl.textContent : '');
      if(!txt) return;
      const ok = await copyText(txt);
      const label = btn.querySelector('.label');
      const old = label ? label.textContent : '';
      btn.classList.add('ok');
      if(label) label.textContent = ok ? 'Copied' : 'Press ⌘C';
      showToast(ok ? 'Code copied to clipboard' : 'Copy blocked — select and press ⌘C');
      setTimeout(()=>{ btn.classList.remove('ok'); if(label) label.textContent = old; }, 1500);
    });
  });

  /* ---------- Show / hide code ---------- */
  $$('[data-code-toggle]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const comp = btn.closest('.comp');
      const open = comp.classList.toggle('open');
      const label = btn.querySelector('.label');
      if(label) label.textContent = open ? 'Hide' : 'Code';
    });
  });

  /* ---------- Button group (toolbar toggles) ---------- */
  $$('[data-btngroup] button').forEach(b=>b.addEventListener('click',()=>{
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed')!=='true');
  }));

  /* ---------- Loading button ---------- */
  $$('[data-loading-btn]').forEach(btn=>{
    const original = btn.innerHTML;
    btn.addEventListener('click',()=>{
      if(btn.dataset.busy) return;
      btn.dataset.busy = '1';
      btn.innerHTML = '<span class="spinner"></span> Saving…';
      setTimeout(()=>{
        btn.innerHTML = 'Saved';
        setTimeout(()=>{ btn.innerHTML = original; delete btn.dataset.busy; }, 1200);
      }, 1100);
    });
  });

  /* ---------- Checkbox / radio / switch ---------- */
  $$('[role="checkbox"], [role="switch"]').forEach(el=>{
    const toggle = ()=> el.setAttribute('aria-checked', el.getAttribute('aria-checked')!=='true');
    el.addEventListener('click', toggle);
    el.setAttribute('tabindex', el.getAttribute('tabindex') || '0');
    el.addEventListener('keydown', e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); toggle(); } });
  });
  $$('[data-radio-group]').forEach(group=>{
    const opts = $$('[role="radio"]', group);
    opts.forEach(o=>{
      o.setAttribute('tabindex','0');
      const pick = ()=>{ opts.forEach(x=>x.setAttribute('aria-checked','false')); o.setAttribute('aria-checked','true'); };
      o.addEventListener('click', pick);
      o.addEventListener('keydown', e=>{ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); pick(); } });
    });
  });

  /* ---------- Tabs ---------- */
  $$('[data-tabs]').forEach(tabs=>{
    const btns = $$('.tabs__list button', tabs);
    const ink  = $('.tabs__ink', tabs);
    const panels = $$('.tabs__panel', tabs);
    function sel(i){
      btns.forEach((b,k)=>b.setAttribute('aria-selected', k===i));
      panels.forEach((p,k)=>p.hidden = k!==i);
      const b = btns[i];
      if(ink){ ink.style.left = b.offsetLeft+'px'; ink.style.width = b.offsetWidth+'px'; }
    }
    btns.forEach((b,i)=>b.addEventListener('click',()=>sel(i)));
    requestAnimationFrame(()=>sel(0));
    addEventListener('resize', ()=>{ const i = btns.findIndex(b=>b.getAttribute('aria-selected')==='true'); sel(i<0?0:i); });
  });

  /* ---------- Segmented ---------- */
  $$('[data-seg]').forEach(seg=>{
    const pill = $('.seg__pill', seg);
    const btns = $$('button', seg);
    function move(b){ pill.style.left=b.offsetLeft+'px'; pill.style.width=b.offsetWidth+'px'; }
    btns.forEach(b=>b.addEventListener('click',()=>{
      btns.forEach(x=>x.setAttribute('aria-selected','false'));
      b.setAttribute('aria-selected','true'); move(b);
    }));
    const start = seg.querySelector('[aria-selected="true"]') || btns[0];
    requestAnimationFrame(()=>move(start));
    addEventListener('resize', ()=>move(seg.querySelector('[aria-selected="true"]')||btns[0]));
  });

  /* ---------- Pagination ---------- */
  $$('[data-pager]').forEach(p=>{
    $$('button[data-page]', p).forEach(b=>b.addEventListener('click',()=>{
      $$('button[data-page]', p).forEach(x=>x.setAttribute('aria-current','false'));
      b.setAttribute('aria-current','true');
    }));
  });

  /* ---------- Accordion ---------- */
  $$('[data-acc]').forEach(acc=>{
    $$('.acc__item', acc).forEach(item=>{
      const q = $('.acc__q', item), a = $('.acc__a', item);
      if(item.classList.contains('open')) a.style.maxHeight = a.scrollHeight+'px';
      q.addEventListener('click',()=>{
        const isOpen = item.classList.contains('open');
        $$('.acc__item', acc).forEach(o=>{ o.classList.remove('open'); $('.acc__a',o).style.maxHeight='0'; });
        if(!isOpen){ item.classList.add('open'); a.style.maxHeight = a.scrollHeight+'px'; }
      });
    });
  });

  /* ---------- Dropdown menu ---------- */
  $$('[data-menu]').forEach(menu=>{
    const trig = $('[data-menu-trigger]', menu);
    trig.addEventListener('click', e=>{ e.stopPropagation(); menu.classList.toggle('open'); });
    $$('.menu__panel a', menu).forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); menu.classList.remove('open'); }));
  });
  document.addEventListener('click', e=>{
    $$('[data-menu].open').forEach(m=>{ if(!m.contains(e.target)) m.classList.remove('open'); });
  });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') $$('[data-menu].open').forEach(m=>m.classList.remove('open')); });

  /* ---------- Modal ---------- */
  $$('[data-modal-open]').forEach(btn=>{
    btn.addEventListener('click',()=>{ const m = $('#'+btn.dataset.modalOpen); if(m) m.classList.add('open'); });
  });
  $$('.modal__scrim').forEach(scrim=>{
    scrim.addEventListener('click', e=>{ if(e.target===scrim || e.target.hasAttribute('data-modal-close')) scrim.classList.remove('open'); });
  });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') $$('.modal__scrim.open').forEach(m=>m.classList.remove('open')); });

  /* ---------- Alert dismiss ---------- */
  $$('[data-alert-close]').forEach(x=>x.addEventListener('click',()=>{
    const a = x.closest('.alert'); a.style.transition='opacity .2s'; a.style.opacity='0';
    setTimeout(()=>{ a.style.display='none'; }, 200);
  }));

  /* ---------- Toast demo ---------- */
  $$('[data-toast]').forEach(b=>b.addEventListener('click',()=>showToast(b.dataset.toast||'Done')));

  /* ---------- Library search filter ---------- */
  const search = $('#libSearch');
  if(search){
    const items = $$('[data-filter]');
    const empty = $('#libEmpty');
    search.addEventListener('input',()=>{
      const q = search.value.trim().toLowerCase();
      items.forEach(it=>{ const hit = !q || (it.dataset.name||'').toLowerCase().includes(q); it.style.display = hit ? '' : 'none'; });
      let shown = 0;
      $$('.v-sec').forEach(sec=>{ const any = $$('[data-filter]',sec).some(x=>x.style.display!=='none'); sec.style.display = any ? '' : 'none'; if(any) shown++; });
      if(empty) empty.classList.toggle('show', shown===0);
    });
    document.addEventListener('keydown', e=>{
      if((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); search.focus(); }
    });
  }

  /* ---------- Scrollspy for library sidebar anchors ---------- */
  const links = $$('.lib-group.onpage a[href^="#"]');
  const map = new Map();
  links.forEach(a=>{ const id=a.getAttribute('href').slice(1); const sec=document.getElementById(id); if(sec) map.set(sec,a); });
  if(map.size){
    const spy = new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting){ links.forEach(l=>l.classList.remove('active')); const a=map.get(en.target); if(a)a.classList.add('active'); } });
    },{rootMargin:'-15% 0px -75% 0px'});
    map.forEach((a,sec)=>spy.observe(sec));
  }

  /* ---------- Thermostat dial ---------- */
  $$('[data-dial]').forEach(dial=>{
    const MIN=15, MAX=30, N=44, START=-130, SWEEP=260;
    let value = parseFloat(dial.dataset.value) || 22;
    const temp = $('.temp', dial);
    const NS='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 170 150'); svg.setAttribute('width','170'); svg.setAttribute('height','150');
    svg.style.position='absolute'; svg.style.inset='0';
    dial.insertBefore(svg, dial.firstChild);
    const ticks=[];
    for(let i=0;i<N;i++){
      const a=(START + SWEEP*(i/(N-1)))*Math.PI/180, cx=85, cy=78, r1=58, r2=70;
      const ln=document.createElementNS(NS,'line');
      ln.setAttribute('x1', cx+Math.cos(a)*r1); ln.setAttribute('y1', cy+Math.sin(a)*r1);
      ln.setAttribute('x2', cx+Math.cos(a)*r2); ln.setAttribute('y2', cy+Math.sin(a)*r2);
      ln.setAttribute('stroke-width','3'); ln.setAttribute('stroke-linecap','round');
      svg.appendChild(ln); ticks.push(ln);
    }
    const css=getComputedStyle(document.documentElement);
    function paint(){
      const frac=(value-MIN)/(MAX-MIN);
      const on=Math.round(frac*(N-1));
      const ink=css.getPropertyValue('--accent').trim()||'#000';
      const off=css.getPropertyValue('--border-2').trim()||'#ddd';
      ticks.forEach((t,i)=>t.setAttribute('stroke', i<=on?ink:off));
      temp.textContent=Math.round(value)+'°';
    }
    paint();
    const tile=dial.closest('.tile');
    if(tile){
      const btns=$$('.ctl button', tile);
      if(btns[0]) btns[0].addEventListener('click',()=>{ value=Math.max(MIN,value-1); paint(); });
      if(btns[1]) btns[1].addEventListener('click',()=>{ value=Math.min(MAX,value+1); paint(); });
    }
    // repaint on theme change
    new MutationObserver(()=>{ const c=getComputedStyle(document.documentElement);
      const ink=c.getPropertyValue('--accent').trim(), off=c.getPropertyValue('--border-2').trim();
      const on=Math.round(((value-MIN)/(MAX-MIN))*(N-1));
      ticks.forEach((t,i)=>t.setAttribute('stroke', i<=on?ink:off));
    }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  });

  /* ---------- Audio waveform ---------- */
  $$('[data-wave]').forEach(w=>{
    const N=48, played=0.42;
    for(let i=0;i<N;i++){
      const bar=document.createElement('i');
      const h=6+Math.abs(Math.sin(i*0.7))*22+Math.random()*6;
      bar.style.height=Math.min(h,30)+'px';
      if(i/N>played) bar.classList.add('q');
      w.appendChild(bar);
    }
  });

  /* ---------- Star rating ---------- */
  $$('[data-stars]').forEach(group=>{
    const stars=$$('svg', group); let rating=4;
    function paint(n){ stars.forEach((s,i)=>s.classList.toggle('on', i<n)); }
    stars.forEach((s,i)=>{
      s.addEventListener('mouseenter',()=>paint(i+1));
      s.addEventListener('click',()=>{ rating=i+1; paint(rating); });
    });
    group.addEventListener('mouseleave',()=>paint(rating));
    paint(rating);
  });

  /* ---------- Product swatches ---------- */
  $$('[data-swatches]').forEach(g=>{
    const sw=$$('.swatch', g);
    sw.forEach(s=>s.addEventListener('click',()=>{ sw.forEach(x=>x.classList.remove('sel')); s.classList.add('sel'); }));
  });

  /* ---------- OTP auto-advance ---------- */
  $$('[data-otp]').forEach(row=>{
    const ins=$$('input', row);
    ins.forEach((inp,i)=>{
      inp.addEventListener('input',()=>{ inp.value=inp.value.replace(/\D/g,'').slice(0,1); if(inp.value && ins[i+1]) ins[i+1].focus(); });
      inp.addEventListener('keydown',e=>{ if(e.key==='Backspace' && !inp.value && ins[i-1]) ins[i-1].focus(); });
    });
  });

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{threshold:.08});
  $$('.rv').forEach(el=>io.observe(el));
})();
