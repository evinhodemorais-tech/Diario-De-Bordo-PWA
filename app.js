
const KEY = 'diario_entries_v1';

const titleEl = document.getElementById('title');
const descEl = document.getElementById('description');
const dateEl = document.getElementById('date');
const saveBtn = document.getElementById('saveBtn');
const clearBtn = document.getElementById('clearBtn');
const entriesList = document.getElementById('entriesList');
const searchEl = document.getElementById('search');
const clearAllBtn = document.getElementById('clearAll');
const installBtn = document.getElementById('btnInstall');

function loadEntries(){
  return JSON.parse(localStorage.getItem(KEY) || '[]');
}
function saveEntries(entries){
  localStorage.setItem(KEY, JSON.stringify(entries));
}
function renderEntries(filter=''){
  const entries = loadEntries().slice().sort((a,b)=> b.createdAt - a.createdAt);
  const filtered = entries.filter(e => e.title.toLowerCase().includes(filter.toLowerCase()));
  entriesList.innerHTML = '';
  if(filtered.length === 0){
    entriesList.innerHTML = '<div style="color:var(--muted);padding:10px;">Nenhuma entrada encontrada.</div>';
    return;
  }
  filtered.forEach(e => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="entry-head">
        <div>
          <div class="title">${escapeHtml(e.title)}</div>
          <div class="meta">${formatDate(e.date || e.createdAt)}</div>
        </div>
        <div class="meta">${timeAgo(e.createdAt)}</div>
      </div>
      <div class="desc">${escapeHtml(e.description)}</div>
      <div class="actions">
        <button class="delete-btn" data-id="${e.id}">Remover</button>
      </div>
    `;
    entriesList.appendChild(li);
  });

  entriesList.querySelectorAll('.delete-btn').forEach(b => {
    b.addEventListener('click', () => removeEntry(b.dataset.id));
  });
}

function addEntry(title, description, date){
  const entries = loadEntries();
  const entry = {
    id: String(Date.now()) + '-' + Math.random().toString(36).slice(2,6),
    title, description, date: date || null, createdAt: Date.now()
  };
  entries.push(entry);
  saveEntries(entries);
  renderEntries(searchEl.value);
}

function removeEntry(id){
  const entries = loadEntries().filter(e => e.id !== id);
  saveEntries(entries);
  renderEntries(searchEl.value);
}

function clearAll(){
  if(!confirm('Remover todas as entradas?')) return;
  localStorage.removeItem(KEY);
  renderEntries();
}

function formatDate(d){
  if(!d) return '';
  const dt = typeof d === 'number' ? new Date(d) : new Date(d + 'T00:00:00');
  return dt.toLocaleDateString();
}
function timeAgo(ts){
  const s = Math.floor((Date.now()-ts)/1000);
  if(s < 60) return s + 's';
  const m = Math.floor(s/60);
  if(m < 60) return m + 'm';
  const h = Math.floor(m/60);
  if(h < 24) return h + 'h';
  return Math.floor(h/24) + 'd';
}
function escapeHtml(s){ return (s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'); }


saveBtn.addEventListener('click', () => {
  const title = titleEl.value.trim();
  const desc = descEl.value.trim();
  const date = dateEl.value || null;
  if(!title || !desc){ alert('Preencha título e descrição.'); return; }
  addEntry(title, desc, date);
  titleEl.value = descEl.value = dateEl.value = '';
});
clearBtn.addEventListener('click', () => { titleEl.value = descEl.value = dateEl.value = ''; });
searchEl.addEventListener('input', () => renderEntries(searchEl.value));
clearAllBtn.addEventListener('click', clearAll);

renderEntries();


let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});
installBtn.addEventListener('click', async () => {
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
  console.log('A2HS result:', choice.outcome);
});
window.addEventListener('appinstalled', () => {
  installBtn.classList.add('hidden');
  deferredPrompt = null;
});
