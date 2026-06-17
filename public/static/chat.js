/* Hermes Agent — chat frontend (vanilla JS, edge-friendly). */
(() => {
  const $ = (s) => document.querySelector(s);
  const msgList = $('#message-list');
  const composer = $('#composer');
  const sendBtn = $('#send-btn');
  const statusDot = $('#status-dot');
  const statusText = $('#status-text');
  const emptyState = $('#empty-state');
  const modelSel = $('#model-select');

  // ---- token + theme ----
  const getToken = () => localStorage.getItem('hermes-token') || 'dev-token';
  const setStatus = (kind, text) => {
    statusDot.className = 'status-dot status-' + kind;
    statusText.textContent = text;
  };
  document.documentElement.setAttribute('data-theme', localStorage.getItem('hermes-theme') || 'hermes-official');

  let history = []; // {role, content}

  function escapeHtml(s){ const d=document.createElement('div'); d.textContent=s; return d.innerHTML; }
  function renderMarkdown(text){
    if (window.marked) {
      const html = window.marked.parse(text);
      return html;
    }
    return escapeHtml(text).replace(/\n/g,'<br>');
  }

  function addBubble(role, html){
    if (emptyState) emptyState.style.display='none';
    const wrap = document.createElement('div');
    wrap.className = 'flex ' + (role==='user' ? 'justify-end' : 'justify-start');
    const b = document.createElement('div');
    b.className = (role==='user'?'bubble-user':'bubble-ai') + ' max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed';
    b.innerHTML = html;
    wrap.appendChild(b);
    msgList.appendChild(wrap);
    msgList.scrollTop = msgList.scrollHeight;
    return b;
  }

  function addCard(innerHtml){
    if (emptyState) emptyState.style.display='none';
    const wrap = document.createElement('div');
    wrap.className='flex justify-start';
    const c = document.createElement('div');
    c.className='theme-card2 border theme-accent-border rounded-xl px-4 py-3 max-w-[90%] w-full text-sm';
    c.innerHTML = innerHtml;
    wrap.appendChild(c); msgList.appendChild(wrap);
    msgList.scrollTop = msgList.scrollHeight;
    return c;
  }

  // ---- approval card (HITL) ----
  function approvalCard(actionLabel){
    return new Promise((resolve)=>{
      const c = addCard(
        `<div class="flex items-center gap-2 mb-2"><i class="fa-solid fa-lock theme-accent-text"></i>
         <span class="font-medium">Agent wants to: ${escapeHtml(actionLabel)}</span></div>
         <div class="theme-muted mb-3 text-[13px]">Confirm to proceed (HITL — no auto actions).</div>
         <div class="flex gap-2">
           <button class="approve theme-accent-bg text-white rounded-lg px-3 py-1.5 text-sm glow">Allow</button>
           <button class="reject chip px-3 py-1.5 text-sm theme-muted">Reject</button>
         </div>`);
      c.querySelector('.approve').onclick=()=>{ c.querySelector('.flex.gap-2').innerHTML='<span class="text-emerald-400 text-sm">✓ Approved</span>'; resolve(true); };
      c.querySelector('.reject').onclick=()=>{ c.querySelector('.flex.gap-2').innerHTML='<span class="text-rose-400 text-sm">✗ Rejected</span>'; resolve(false); };
    });
  }

  // ---- API helpers ----
  async function api(path, opts={}){
    const r = await fetch(path, {
      ...opts,
      headers: { 'Content-Type':'application/json', 'Authorization':'Bearer '+getToken(), ...(opts.headers||{}) }
    });
    return r;
  }

  async function saveMemory(text){
    const ok = await approvalCard('save to memory: "'+text.slice(0,60)+'"');
    if(!ok) return;
    const r = await api('/api/memory',{method:'POST',body:JSON.stringify({text})});
    if(r.ok) addCard('<i class="fa-solid fa-brain theme-accent-text"></i> Saved to memory.');
    else addCard('<span class="text-rose-400">Failed to save memory.</span>');
  }

  async function crawl(url){
    const card = addCard(`<div class="flex items-center gap-2"><i class="fa-solid fa-spinner fa-spin theme-accent-text"></i> Crawling <span class="mono break-all">${escapeHtml(url)}</span>…</div>`);
    setStatus('busy','crawling');
    try{
      const r = await api('/api/tools/crawl',{method:'POST',body:JSON.stringify({url})});
      const j = await r.json();
      if(j.ok){
        card.innerHTML =
          `<div class="flex items-center gap-2 mb-2"><i class="fa-solid fa-globe theme-accent-text"></i>
            <span class="font-medium">Research result</span>
            <span class="chip px-2 py-0.5 text-[11px] theme-muted ml-auto">via ${j.via}</span></div>
           <div class="bubble-ai !bg-transparent !border-0 !p-0 mb-2">${renderMarkdown(j.summary)}</div>
           <div class="text-[12px] theme-muted break-all mb-2">Source: <a class="theme-accent-text underline" href="${escapeHtml(j.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(j.sourceUrl)}</a></div>
           <button class="save-research theme-accent-bg text-white rounded-lg px-3 py-1.5 text-xs glow">💾 Save to memory</button>`;
        card.querySelector('.save-research').onclick=()=>saveMemory('[web '+j.sourceUrl+'] '+j.summary.slice(0,300));
      } else {
        card.innerHTML = `<span class="text-rose-400">⚠️ ${escapeHtml(j.error||'crawl failed')}</span>`;
      }
    }catch(e){ card.innerHTML='<span class="text-rose-400">⚠️ crawl error</span>'; }
    setStatus('ok','ready');
  }

  // ---- streaming chat ----
  async function streamChat(userText){
    history.push({role:'user',content:userText});
    const aiBubble = addBubble('assistant','<span class="theme-muted">…</span>');
    setStatus('busy','thinking');
    let acc='';
    try{
      const r = await api('/v1/chat/completions',{method:'POST',body:JSON.stringify({
        model: modelSel.value, messages: history, stream:true
      })});
      if(r.status===401){ aiBubble.innerHTML='<span class="text-rose-400">401 — check your PROXY_TOKEN in Settings.</span>'; setStatus('err','unauthorized'); return; }
      const reader=r.body.getReader(); const dec=new TextDecoder(); let buf='';
      while(true){
        const {done,value}=await reader.read(); if(done) break;
        buf += dec.decode(value,{stream:true});
        const lines = buf.split('\n'); buf = lines.pop();
        for(const line of lines){
          const t=line.trim(); if(!t.startsWith('data:')) continue;
          const p=t.slice(5).trim(); if(p==='[DONE]') continue;
          try{ const o=JSON.parse(p); const d=o.choices?.[0]?.delta?.content||''; if(d){ acc+=d; aiBubble.innerHTML=renderMarkdown(acc); msgList.scrollTop=msgList.scrollHeight; } }catch{}
        }
      }
      history.push({role:'assistant',content:acc});
      setStatus('ok','ready');
    }catch(e){ aiBubble.innerHTML='<span class="text-rose-400">⚠️ connection error</span>'; setStatus('err','error'); }
  }

  // ---- intent routing (memory / crawl / chat) ----
  function handleSend(){
    const text=composer.value.trim(); if(!text) return;
    composer.value=''; autoGrow();
    addBubble('user', escapeHtml(text));

    const remember = text.match(/^(ingat|remember)\s*[:：]\s*(.+)/i);
    if(remember){ saveMemory(remember[2].trim()); return; }

    const urlMatch = text.match(/(ringkas|summarize|crawl|buka)\b.*?(https?:\/\/\S+)/i) || text.match(/^(https?:\/\/\S+)$/i);
    if(urlMatch){ const url=urlMatch[2]||urlMatch[1]; crawl(url); return; }

    streamChat(text);
  }

  // ---- composer behavior ----
  function autoGrow(){ composer.style.height='auto'; composer.style.height=Math.min(composer.scrollHeight,160)+'px'; }
  composer.addEventListener('input',autoGrow);
  composer.addEventListener('keydown',(e)=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); handleSend(); } });
  sendBtn.addEventListener('click',handleSend);

  // suggestion chips
  document.querySelectorAll('[data-suggest]').forEach(el=>{
    el.addEventListener('click',()=>{ composer.value=el.getAttribute('data-suggest'); autoGrow(); composer.focus(); });
  });

  // ---- settings ----
  $('#settings-btn').onclick=()=>$('#settings-modal').classList.remove('hidden');
  $('#settings-close').onclick=()=>$('#settings-modal').classList.add('hidden');
  const tokenInput=$('#token-input'); tokenInput.value=getToken();
  $('#save-settings').onclick=async ()=>{
    localStorage.setItem('hermes-token',tokenInput.value.trim()||'dev-token');
    localStorage.setItem('hermes-theme',$('#theme-select').value);
    document.documentElement.setAttribute('data-theme',$('#theme-select').value);
    $('#settings-modal').classList.add('hidden');
    testConnection();
  };
  $('#theme-select').value=localStorage.getItem('hermes-theme')||'hermes-official';

  // ---- connection test ----
  async function testConnection(){
    setStatus('busy','connecting');
    try{ const r=await api('/v1/models'); setStatus(r.ok?'ok':'err', r.ok?'ready':'check token'); }
    catch{ setStatus('err','offline'); }
  }

  // ---- keyboard-aware mobile ----
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',()=>{
      document.documentElement.style.setProperty('--vvh', window.visualViewport.height+'px');
    });
  }

  testConnection();
})();
