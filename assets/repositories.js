(() => {
  'use strict';
  const owner = 'enricotomasi';
  const list = document.getElementById('repo-list');
  const search = document.getElementById('repo-search');
  const status = document.getElementById('repo-status');
  const play = {'insert-chaos':'./insertchaos/','raccattamonitorgame':'./RaccattaMonitor/v1.1.0/','scraporithm':'https://scraporithm.enricotomasi.it/'};
  const gameDescriptions = {'insert-chaos':'Arcade 2D ispirato ai classici del retrogaming, con 10 quadri in un’unica partita.', 'scraporithm':'Duelli di robot programmabili in Python: allenamento, multiplayer, diretta e replay.'};
  const valid = repo => repo && repo.private === false && repo.owner?.login?.toLowerCase() === owner && /^[\w.-]+$/.test(repo.name) && (!repo.visibility || repo.visibility === 'public');
  function filter() {
    const q=search.value.trim().toLocaleLowerCase('it');
    const cards=[...list.querySelectorAll('.repo-card')];
    let visible=0;
    for (const card of cards) { card.hidden=!!q&&!card.textContent.toLocaleLowerCase('it').includes(q); if(!card.hidden)visible++; }
    status.textContent=`${visible} di ${cards.length} repository pubblici${list.dataset.live==='true'?' · Aggiornati da GitHub':' · Ultimo elenco disponibile'}`;
  }
  function makeCard(repo) {
    const article=document.createElement('article');article.className='repo-card';
    const h=document.createElement('h3'), a=document.createElement('a');
    a.href=`https://github.com/${owner}/${encodeURIComponent(repo.name)}`;a.textContent=repo.name;h.append(a);article.append(h);
    const p=document.createElement('p');p.textContent=gameDescriptions[repo.name.toLowerCase()] || repo.description || 'Nessuna descrizione.';article.append(p);
    const path=play[repo.name.toLowerCase()];if(path){const link=document.createElement('a');link.className='repo-play';link.href=path;link.textContent='▶ Gioca';article.append(link);}
    const meta=document.createElement('div');meta.className='repo-meta';meta.textContent=[repo.language,repo.archived?'Archiviato':null,repo.fork?'Fork':null].filter(Boolean).join(' · ') || 'Repository GitHub';article.append(meta);
    return article;
  }
  async function update(){
    const found=new Map();const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),12000);
    try {
      for(let page=1;page<=100;page++){
        const response=await fetch(`https://api.github.com/users/${owner}/repos?type=owner&sort=updated&per_page=100&page=${page}`,{signal:controller.signal,headers:{Accept:'application/vnd.github+json'}});
        if(!response.ok)throw new Error(`GitHub ${response.status}`);
        const repos=await response.json();if(!Array.isArray(repos))throw new Error('Dati GitHub non validi');
        for(const repo of repos)if(valid(repo))found.set(repo.name.toLowerCase(),repo);
        if(repos.length<100)break;
      }
      if(!found.size)throw new Error('Elenco vuoto');
      list.replaceChildren(...[...found.values()].sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at))).map(makeCard));list.dataset.live='true';
    } catch { /* Il catalogo statico resta disponibile anche offline o con API limitata. */ }
    finally {clearTimeout(timer);filter();}
  }
  search.addEventListener('input',filter);filter();update();
})();
