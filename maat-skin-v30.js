/* ===== maat-skin-v30.js — non-destructive skin for /Магазин/ ===== */
(function(){
  if (window.__maatSkinV30) return; window.__maatSkinV30 = true;
  try { if (!decodeURIComponent(location.pathname).includes('/Магазин/')) return; } catch(e){}

  const L = s => (s||'').replace(/\u00A0/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  const q = (sel,root=document)=> root.querySelector(sel);
  const qa= (sel,root=document)=> Array.prototype.slice.call(root.querySelectorAll(sel));

  function findH3Contains(txt){
    const t=L(txt); return qa('h3').find(h => L(h.textContent||'').includes(t)) || null;
  }

  function applySkin(){
    if (document.body.dataset.uSkinApplied === '1') return true;

    // 1) Намери маркерите
    let start = findH3Contains('описание на продукта');
    let end   = findH3Contains('подобни продукти');

    // fallback: ако липсва „Описание на продукта“, вземи първото h3 след „Свържете се с нас“
    if (!start){
      const contact = qa('a,button').find(el => /свържете се с нас/i.test(L(el.textContent||'')));
      if (contact){
        start = qa('h3').find(h => (h.compareDocumentPosition(contact) & Node.DOCUMENT_POSITION_FOLLOWING));
      }
    }
    if (!start || !end) return false;
    if (start.compareDocumentPosition(end) & Node.DOCUMENT_POSITION_PRECEDING) return false;

    // 2) Обвивка между двете h3 (само визуално)
    if (q('.u-scope-wrap')) { document.body.dataset.uSkinApplied = '1'; return true; }
    const wrap = document.createElement('div'); wrap.className='u-scope-wrap u-scope';
    let cur=start.nextSibling, guard=0, hasContent=false;
    while(cur && cur!==end && guard<2000){
      const next=cur.nextSibling; guard++; hasContent=true; wrap.appendChild(cur); cur=next;
    }
    if (!hasContent) return false;
    start.parentNode.insertBefore(wrap, end);

    // 3) Маркирай вътрешните секции (само класове)
    const heads = qa('h4,h5', wrap);

    // Описание
    const hDesc = heads.find(h=> /^(описание|описание на продукта)\b/i.test(L(h.textContent||'')));
    if (hDesc){
      let n=hDesc.nextSibling, hops=0;
      while(n && !(n.nodeType===1 && /^h[1-6]$/i.test(n.tagName)) && hops<800){
        if (n.nodeType===1 && !n.querySelector('table,iframe,video')) n.classList.add('u-card');
        n=n.nextSibling; hops++;
      }
    }

    // Основни характеристики/предимства
    const hFeat = heads.find(h=> /^(основни характеристики|основни предимства)\b/i.test(L(h.textContent||'')));
    if (hFeat){
      let n=hFeat.nextSibling, hops=0;
      while(n && !(n.nodeType===1 && /^h[1-6]$/i.test(n.tagName)) && hops<800){
        if (n.nodeType===1 && !n.querySelector('table,iframe,video')) n.classList.add('u-card');
        n=n.nextSibling; hops++;
      }
    }

    // Технически данни/характеристики
    const hTech = heads.find(h=> /^(технически данни|технически характеристики)\b/i.test(L(h.textContent||'')));
    if (hTech){
      let sawTable=false, firstBlock=null, n=hTech.nextSibling, hops=0;
      while(n && !(n.nodeType===1 && /^h[1-6]$/i.test(n.tagName)) && hops<900){
        if (!firstBlock && n.nodeType===1) firstBlock=n;
        if (n.nodeType===1 && n.tagName && n.tagName.toLowerCase()==='table'){ sawTable=true; }
        n=n.nextSibling; hops++;
      }
      if (!sawTable && firstBlock){
        firstBlock.classList.add('u-tech-card');
        const cap=document.createElement('div'); cap.className='u-tech-cap'; cap.textContent=hTech.textContent.trim();
        firstBlock.parentNode.insertBefore(cap, firstBlock);
      }else{
        const table = wrap.querySelector('table'); // първата таблица в секцията
        if (table && table.parentElement){
          table.parentElement.classList.add('u-tech-card');
          const cap=document.createElement('div'); cap.className='u-tech-cap'; cap.textContent=hTech.textContent.trim();
          table.parentElement.insertBefore(cap, table);
        }
      }
    }

    document.body.dataset.uSkinApplied='1';
    return true;
  }

  function boot(){
    if (applySkin()) return;
    let tries=0, max=24;
    const iv=setInterval(()=>{ tries++; if (applySkin() || tries>=max) clearInterval(iv); }, 450);
    const mo=new MutationObserver(()=>{ applySkin(); });
    mo.observe(document.body,{childList:true,subtree:true});
    setTimeout(()=>mo.disconnect(), 12000);
  }

  (document.readyState!=='loading') ? boot() : document.addEventListener('DOMContentLoaded', boot);
})();