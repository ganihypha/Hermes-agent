/* Hermes Agent — memory dashboard (KV CRUD). */
(() => {
  const $ = (s) => document.querySelector(s);
  const getToken = () => localStorage.getItem('hermes-token') || 'dev-token';
  document.documentElement.setAttribute('data-theme', localStorage.getItem('hermes-theme') || 'hermes-official');

  const list = $('#mem-list'), count = $('#mem-count');
  const statusDot = $('#status-dot'), statusText = $('#status-text');
  const setStatus = (k,t)=>{ statusDot.className='status-dot status-'+k; statusText.textContent=t; };

  async function api(path, opts={}){
    return fetch(path,{ ...opts, headers:{ 'Content-Type':'application/json','Authorization':'Bearer '+getToken(), ...(opts.headers||{}) }});
  }
  function esc(s){ const d=document.createElement('div'); d.textContent=s; return d.innerHTML; }
  function fmt(ts){ try{ return new Date(ts).toLocaleString(); }catch{ return ''; } }

  async function load(){
    setStatus('busy','loading');
    try{
      const r = await api('/api/memory');
      if(r.status===401){ list.innerHTML='<div class="text-rose-400 text-sm text-center py-8">401 — set PROXY_TOKEN in Settings.</div>'; setStatus('err','unauthorized'); return; }
      const j = await r.json(); const mems = j.memories||[];
      count.textContent = mems.length + ' item' + (mems.length===1?'':'s');
      if(!mems.length){ list.innerHTML='<div class="theme-muted text-sm text-center py-8">No memories yet. Add one above, or say "ingat: …" in chat.</div>'; setStatus('ok','ready'); return; }
      list.innerHTML='';
      for(const m of mems){
        const el=document.createElement('div');
        el.className='theme-card border theme-border-subtle rounded-xl px-4 py-3 flex items-start gap-3';
        el.innerHTML =
          `<i class="fa-solid fa-circle-dot theme-accent-text mt-1 text-[10px]"></i>
           <div class="flex-1 min-w-0">
             <div class="text-[15px] leading-relaxed break-words">${esc(m.text)}</div>
             <div class="text-[11px] theme-muted mt-1">${fmt(m.ts)}${(m.tags&&m.tags.length)?' · '+m.tags.map(esc).join(', '):''}</div>
           </div>
           <button data-id="${esc(m.id)}" class="del theme-muted hover:text-rose-400 px-2"><i class="fa-solid fa-trash"></i></button>`;
        list.appendChild(el);
      }
      list.querySelectorAll('.del').forEach(b=>b.onclick=async()=>{
        b.innerHTML='<i class="fa-solid fa-spinner fa-spin"></i>';
        await api('/api/memory/'+b.getAttribute('data-id'),{method:'DELETE'}); load();
      });
      setStatus('ok','ready');
    }catch(e){ list.innerHTML='<div class="text-rose-400 text-sm text-center py-8">Connection error.</div>'; setStatus('err','offline'); }
  }

  async function add(){
    const input=$('#new-mem'); const text=input.value.trim(); if(!text) return;
    input.value='';
    await api('/api/memory',{method:'POST',body:JSON.stringify({text})});
    load();
  }

  $('#add-mem').onclick=add;
  $('#new-mem').addEventListener('keydown',e=>{ if(e.key==='Enter') add(); });
  $('#refresh-mem').onclick=load;

  // settings modal (shared)
  $('#settings-btn').onclick=()=>$('#settings-modal').classList.remove('hidden');
  $('#settings-close').onclick=()=>$('#settings-modal').classList.add('hidden');
  const tokenInput=$('#token-input'); tokenInput.value=getToken();
  $('#theme-select').value=localStorage.getItem('hermes-theme')||'hermes-official';
  $('#save-settings').onclick=()=>{
    localStorage.setItem('hermes-token',tokenInput.value.trim()||'dev-token');
    localStorage.setItem('hermes-theme',$('#theme-select').value);
    document.documentElement.setAttribute('data-theme',$('#theme-select').value);
    $('#settings-modal').classList.add('hidden'); load();
  };

  load();
})();
