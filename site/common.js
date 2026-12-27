import {sheets} from './sheets.js';

const host='https://themethodeducation.com.au';
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store='tm.common.saved.v1';
const filters=['All','Study','Life','Unwind','Saved'];
const initial=()=>({q:'',minutes:30,group:'All',limit:7});
let state=initial();
export function mount(root,ctx){
  let saved=new Set();
  try{saved=new Set(JSON.parse(localStorage.getItem(store)||'[]'))}catch{}
  const q=s=>root.querySelector(s);
  const link=(path,name)=>`<a href="${host}${path}" rel="noopener" target="_blank" class="btn alt">${name} ↗</a>`;
  const lesson=ctx.course==='pe'?'PE': 'HHD';
  root.innerHTML=`<style>
  .cr .pagehead h1{font-size:clamp(2.12rem,9vw,3.6rem)}.cr .pagehead{align-items:center}.cr .link{flex:none}
  .cr .chips{display:flex;gap:6px;flex-wrap:wrap}.cr .chips button{font-size:.88rem;min-height:40px;padding:8px 11px;background:white;border:1px solid var(--line);border-radius:9px;font-weight:650}
  .cr .chips [aria-pressed=true]{background:var(--ink);color:white;border-color:var(--ink)}
  .cr .result{padding:16px}.cr .result+.result{border-top:1px solid var(--line)}.cr .result .note{margin:6px 0 11px}
  .cr .result .row{align-items:center}.cr .actions{display:flex;gap:20px;flex-wrap:wrap;align-items:center}.cr .actions .link{font-size:.91rem;min-height:35px;display:flex;align-items:center}
  .cr .filters{display:grid;gap:8px;grid-template-columns:minmax(0,1fr) 115px}.cr .filters select{padding-right:24px;background-position:right 9px center;background-size:10px}
  .cr .banner{background:#151714;color:white;padding:20px;border-radius:16px;position:relative;overflow:hidden}.cr .banner h2{font-family:Anton,sans-serif;font-weight:400;font-size:1.85rem;line-height:1.12;text-transform:uppercase;letter-spacing:0}
  .cr .banner p{color:#dbded8;font-size:.95rem}.cr .banner button{width:fit-content;min-height:43px;border:0}
  .cr .banner:before{content:'';width:76px;height:9px;position:absolute;top:0;right:19px;transform:skew(-18deg);background:var(--punch)}
  .cr .bundle .btn{padding:12px 8px;font-size:.92rem}
  </style>
  <div class="cr">
    <div class="pagehead"><h1>Common Room<span>.</span></h1><button class="link" data-go="study">Study</button></div>
    <div class="split"><div class="stack">
      <section class="banner stack"><h2>Find a study block.</h2><p>Pick a sheet below, set your timer and come back for a break.</p><button class="btn alt" data-act="focus">${ctx.focusing?'Return to timer':'Open focus timer'}</button></section>
      <div class="row"><h2>Free sheets</h2><span class="note" id="cr-count" aria-live="polite"></span></div>
      <div class="filters"><input type="search" id="cr-search" aria-label="Search sheets" value="${esc(state.q)}" placeholder="Search sheets"><select aria-label="Time available" id="cr-time">${[30,5,10,15,20].map(n=>`<option value="${n}" ${state.minutes===n?'selected':''}>${n===30?'Any time':'≤ '+n+' min'}</option>`).join('')}</select></div>
      <div class="chips" aria-label="Filter sheets">${filters.map(name=>`<button data-group="${name}">${name}</button>`).join('')}</div>
      <div class="list" id="cr-list"></div>
      <button class="btn alt" id="moreSheets" data-more>Show more</button>
      <p class="note">Bookmarks stay on this device. Open PDFs online to save a copy for later.</p>
    </div>
    <div class="bundle">
      <div class="row section"><h2>Study together</h2></div>
      <div class="stack">${link('/study-together','Study Together')}<div class="duo">${link('/class-cup','Class Cup')}${link('/radio#study','Method Radio')}</div>${link('/after-school#takeaway','After School')} </div>
      <div class="row section"><h2>${lesson} resources</h2></div>
      <div class="stack">${link('/vce-'+ctx.course+'-practice','Free '+lesson+' practice')}
       ${ctx.course==='pe'?link('/common-room-files/pe-recipe-book.pdf','PE Recipe Book · PDF')+link('/common-room-files/pe-cheat-sheet.pdf','PE Cheat Sheet · PDF'):'<button class="btn alt" data-go="hhd">HHD cases, data & recall</button>'}
       ${link('/year-12-survival-kit','Year 12 Survival Kit')}${link('/common-room','Full Common Room')}</div>
    </div></div></div>`;
  function results(append=false){
    if(!append)state.limit=7;
    const matches=sheets.filter(x=>(state.group==='All'||(state.group==='Saved'?saved.has(x.id):x.group===state.group))&&x.minutes<=state.minutes&&[x.title,x.desc,x.keywords].join(' ').toLowerCase().includes(state.q.trim().toLowerCase()));
    q('#cr-count').textContent=matches.length+' of '+sheets.length;
    root.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===state.group));
    q('#moreSheets').hidden=matches.length<=state.limit;
    q('#cr-list').innerHTML=matches.slice(0,state.limit).map(x=>`<article class="result"><div class="row"><span class="eyebrow">${x.group} · ${x.minutes} min</span><button class="link" data-bookmark="${x.id}" aria-label="Bookmark ${esc(x.title)}" aria-pressed="${saved.has(x.id)}">${saved.has(x.id)?'★ Saved':'☆ Save'}</button></div>
      <h3>${esc(x.title)}</h3><p class="note">${esc(x.desc)}</p><div class="actions"><a class="link" href="${host+esc(x.url)}" target="_blank" rel="noopener">Open PDF ↗</a>
      ${x.solution?`<a class="link" href="${host+esc(x.solution)}" target="_blank" rel="noopener">Solution ↗</a>`:''}<button class="link" data-block="${x.minutes}">${x.minutes} min timer</button></div></article>`).join('')||
      `<div class="padded stack"><p>${state.group==='Saved'&&!saved.size?'Save a sheet to find it here.':'No sheets found for this search.'}</p><button data-reset class="btn alt">Browse all sheets</button></div>`
  }
  function click(e){
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.group){state.group=b.dataset.group;results()}
    if(b.hasAttribute('data-more')){state.limit+=10;results(true)}
    if(b.hasAttribute('data-reset')){state=initial();q('#cr-time').value=30;q('#cr-search').value='';results()}
    if(b.dataset.block)ctx.block(+b.dataset.block);
    if(b.dataset.bookmark){
      const id=Number(b.dataset.bookmark);
      if(saved.has(id))saved.delete(id);else saved.add(id);
      try{localStorage.setItem(store,JSON.stringify([...saved]))}catch{ctx.toast('Storage unavailable. Your bookmark is temporary.')}
      results(true);q('[data-bookmark="'+id+'"]')?.focus({preventScroll:true});
    }
  }
  q('#cr-search').oninput=e=>{state.q=e.target.value;results()};
  q('#cr-time').onchange=e=>{state.minutes=Number(e.target.value);results()};
  root.addEventListener('click',click);results(true);
  return ()=>root.removeEventListener('click',click)
}
