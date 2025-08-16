
function isLogged(){ return localStorage.getItem('admin_logged')==='true' }
function requireLogin(){ if(!isLogged()) location.href='./login.html' }
function logout(){ localStorage.removeItem('admin_logged'); location.href='./login.html' }

function loadEditor(key, id){ const v = localStorage.getItem(key)||''; document.getElementById(id).value=v; }
function saveEditor(key, id){ const v = document.getElementById(id).value; localStorage.setItem(key, v); alert('Saved ✔'); }

// students
function getStudents(){ try{return JSON.parse(localStorage.getItem('students'))||[]}catch(e){return[]} }
function setStudents(a){ localStorage.setItem('students', JSON.stringify(a)) }

// gallery
function handleGalleryFiles(input, previewSel){
  const files = Array.from(input.files||[]);
  const list = JSON.parse(localStorage.getItem('gallery_images')||'[]');
  if(!files.length) return;
  let left = files.length;
  files.forEach(file=>{
    const r = new FileReader();
    r.onload = e=>{ list.push(e.target.result); left--; if(left===0){ localStorage.setItem('gallery_images', JSON.stringify(list)); alert('Uploaded ✔'); const wrap=document.querySelector(previewSel); if(wrap){ wrap.innerHTML=list.map(src=>`<img src="${src}" style="width:100%;height:160px;object-fit:cover;border-radius:.5rem;margin:6px 0;">`).join('') } } };
    r.readAsDataURL(file);
  });
}

// facilities
function initFacilities(){
  const items = JSON.parse(localStorage.getItem('facilities_items')||'{}');
  const sel = document.getElementById('facKey');
  sel.innerHTML = Object.keys(items).map(k=>`<option value="${k}">${items[k].title}</option>`).join('');
  sel.dispatchEvent(new Event('change'));
}
function onFacilitySelect(){
  const k = document.getElementById('facKey').value;
  const items = JSON.parse(localStorage.getItem('facilities_items')||'{}');
  const it = items[k]||{title:'',img:'',desc:''};
  document.getElementById('facTitle').value = it.title||'';
  document.getElementById('facImg').value = it.img||'';
  document.getElementById('facDesc').value = it.desc||'';
}
function saveFacility(){
  const k = document.getElementById('facKey').value.trim();
  const title = document.getElementById('facTitle').value.trim();
  const img = document.getElementById('facImg').value.trim();
  const desc = document.getElementById('facDesc').value.trim();
  const items = JSON.parse(localStorage.getItem('facilities_items')||'{}');
  items[k] = { title, img, desc };
  localStorage.setItem('facilities_items', JSON.stringify(items));
  alert('Facility saved ✔');
}

// backup
function collectExport(){
  const data = {meta:{app:'HMInstitution-Final-AutoLoad',version:'1.0',ts:new Date().toISOString()}, storage:{}};
  const keys = ['students','gallery_images','facilities_items'];
  keys.forEach(k=>{ data.storage[k]=JSON.parse(localStorage.getItem(k)||'null'); });
  for(let i=0;i<localStorage.length;i++){
    const k = localStorage.key(i);
    if(k.startsWith('content_')) data.storage[k]=localStorage.getItem(k);
  }
  return data;
}
function exportData(){
  const blob = new Blob([JSON.stringify(collectExport(),null,2)],{type:'application/json'});
  const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='HMInstitution-backup.json'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function importData(file, cb){
  const r = new FileReader();
  r.onload = e=>{
    try{
      const d = JSON.parse(e.target.result);
      if(!d.storage) throw new Error('Invalid file');
      Object.entries(d.storage).forEach(([k,v])=>{
        if(typeof v === 'string' && k.startsWith('content_')) localStorage.setItem(k, v);
        else localStorage.setItem(k, JSON.stringify(v));
      });
      cb && cb(null);
    }catch(err){ cb && cb(err); }
  };
  r.readAsText(file);
}
