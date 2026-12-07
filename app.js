
const PIN='OSSPEGADING2026';
const $=(s)=>document.querySelector(s);
function toggleMenu(){document.querySelector('.links')?.classList.toggle('open')}
document.querySelector('.menu')?.addEventListener('click',toggleMenu);
const navPage=location.pathname.split('/').pop()||'index.html';
document.querySelectorAll('.links a').forEach(a=>{if(a.getAttribute('href')===navPage)a.classList.add('active')});
function readData(key){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function saveData(key,val){localStorage.setItem(key,JSON.stringify(val))}
function renderList(key,target,emptyText){const el=document.querySelector(target);if(!el)return;const data=readData(key);el.innerHTML=data.length?data.map((x,i)=>`<article class="card"><span class="pill">${x.tag||'INFORMASI'}</span><h3>${escapeHTML(x.title)}</h3><p>${escapeHTML(x.body)}</p><p style="margin-top:12px;font-size:11px">${escapeHTML(x.date||'')}</p></article>`).join(''):`<p class="empty">${emptyText}</p>`}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
renderList('osis_news','#news-list','Belum ada pengumuman.');renderList('osis_events','#event-list','Belum ada kegiatan yang ditampilkan.');
function login(){const pin=$('#pin')?.value||'';if(pin===PIN){$('#login-panel').style.display='none';$('#dashboard').style.display='block';loadAdmin()}else{$('#login-error').textContent='PIN yang kamu masukkan salah.'}}
function logout(){ $('#dashboard').style.display='none';$('#login-panel').style.display='block';$('#pin').value=''}
function loadAdmin(){['osis_news','osis_events'].forEach(key=>{const target=key==='osis_news'?'#admin-news':'#admin-events';const el=$(target);if(!el)return;const data=readData(key);el.innerHTML=data.length?data.map((x,i)=>`<div class="item-row"><div><b>${escapeHTML(x.title)}</b><div class="muted" style="font-size:11px">${escapeHTML(x.date||'')}</div></div><button class="btn mini danger" onclick="removeItem('${key}',${i})">Hapus</button></div>`).join(''):'<p class="empty">Belum ada data.</p>'})}
function addItem(key){const title=$('#new-title').value.trim(),body=$('#new-body').value.trim(),tag=$('#new-tag').value.trim()||'INFORMASI';if(!title||!body){alert('Isi judul dan keterangan terlebih dahulu.');return}const data=readData(key);data.unshift({title,body,tag,date:new Date().toLocaleDateString('id-ID')});saveData(key,data);$('#new-title').value='';$('#new-body').value='';loadAdmin();alert('Berhasil ditambahkan di browser ini.')}
function removeItem(key,i){const data=readData(key);data.splice(i,1);saveData(key,data);loadAdmin()}
function exportBackup(){const payload={news:readData('osis_news'),events:readData('osis_events')};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='backup-osis.json';a.click();URL.revokeObjectURL(a.href)}
function importBackup(input){const f=input.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);saveData('osis_news',d.news||[]);saveData('osis_events',d.events||[]);loadAdmin();alert('Backup berhasil dipulihkan.')}catch{alert('File backup tidak valid.')}};r.readAsText(f)}
window.login=login;window.logout=logout;window.addItem=addItem;window.removeItem=removeItem;window.exportBackup=exportBackup;window.importBackup=importBackup;
