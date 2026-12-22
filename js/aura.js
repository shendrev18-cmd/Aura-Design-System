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

  /* ---------- Mobile sidebar ---------- */
  const sidebar = $('#sidebar'), menuBtn = $('#menuBtn');
  if(menuBtn) menuBtn.addEventListener('click',()=>sidebar.classList.toggle('open'));
  $$('#sidebar a').forEach(a=>a.addEventListener('click',()=>sidebar.classList.remove('open')));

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
      const comp = btn.closest('.comp');
      const codeEl = comp && comp.querySelector('code');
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

  /* ---------- Scrollspy for sidebar ---------- */
  const links = $$('#sidebar a[href^="#"]');
  const map = new Map();
  links.forEach(a=>{ const id=a.getAttribute('href').slice(1); const sec=document.getElementById(id); if(sec) map.set(sec,a); });
  if(map.size){
    const spy = new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting){ links.forEach(l=>l.classList.remove('active')); const a=map.get(en.target); if(a)a.classList.add('active'); } });
    },{rootMargin:'-20% 0px -70% 0px'});
    map.forEach((a,sec)=>spy.observe(sec));
  }

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{threshold:.08});
  $$('.rv').forEach(el=>io.observe(el));
})();
