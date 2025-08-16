
function getLS(k,fb){try{const v=localStorage.getItem(k);return v?JSON.parse(v):fb}catch(e){return fb}}
function setLS(k,v){localStorage.setItem(k,JSON.stringify(v))}
function loadHTMLKey(key, elId, fallback="<div class='text-muted'>No content yet. Use Admin Panel.</div>"){
  const html = localStorage.getItem(key);
  const el = document.getElementById(elId);
  if(el) el.innerHTML = (html && html.trim()) ? html : fallback;
}

// seed demo once
(function seed(){
  if(!localStorage.getItem('seed_final_v1')){
    localStorage.setItem('content_about','<p>H.M.Institution is committed to quality education in Wazirpur, Barishal.</p>');
    localStorage.setItem('content_academic','<ul><li>Class Routine</li><li>Exam Routine</li><li>Notice Board</li></ul>');
    localStorage.setItem('content_admission','<p>Admission Circular 2025 published. Apply online.</p>');
    setLS('students',[
      {roll:'101', class:'6', year:'2025', exam:'Half-Yearly', name:'Rahim Uddin', marks:{Bangla:80,English:75,Math:90,Science:85,ICT:88}},
      {roll:'102', class:'7', year:'2025', exam:'Annual', name:'Karim Ali', marks:{Bangla:65,English:70,Math:60,Science:72,ICT:69}}
    ]);
    setLS('gallery_images', []);
    setLS('facilities_items', {
      classrooms:{title:'Classrooms', img:'', desc:'Multimedia classrooms for better learning.'},
      lab:{title:'Laboratories', img:'', desc:'Science & Computer labs.'},
      library:{title:'Library', img:'', desc:'Rich collection of books.'},
      transport:{title:'Transport', img:'', desc:'Safe daily transport.'},
      auditorium:{title:'Auditorium', img:'', desc:'Seminars & cultural programs.'},
      playground:{title:'Playground', img:'', desc:'Spacious playground for sports.'}
    });
    localStorage.setItem('seed_final_v1','1');
  }
})();

function renderGallery(sel){
  const wrap = document.querySelector(sel);
  const items = getLS('gallery_images', []);
  wrap.innerHTML = items.length? '<div class="gallery-grid">'+items.map(s=>`<img src="${s}">`).join('')+'</div>' : '<div class="alert alert-info">No images yet.</div>';
}

// facilities
function qp(name){
  name = name.replace(/[\[\]]/g,'\\$&');
  const m = new RegExp('[?&]'+name+'(=([^&#]*)|&|#|$)').exec(location.href);
  if(!m) return null; if(!m[2]) return ''; return decodeURIComponent(m[2].replace(/\+/g,' '));
}
function renderFacilityDetail(){
  const key = qp('facility') || 'classrooms';
  const items = getLS('facilities_items', {});
  const it = items[key];
  if(!it){ document.getElementById('facTitle').textContent='Not found'; return; }
  document.getElementById('facTitle').textContent = it.title;
  document.getElementById('facImg').src = it.img || 'https://picsum.photos/960/420?random=10';
  document.getElementById('facDesc').textContent = it.desc || '';
  const vKey='views_'+key, v=(+localStorage.getItem(vKey)||0)+1; localStorage.setItem(vKey, v);
  document.getElementById('facViews').textContent='Views: '+v;
}
function renderFacilityList(ulSel){
  const items = getLS('facilities_items', {});
  const ul = document.querySelector(ulSel);
  ul.innerHTML = Object.keys(items).map(k=>`<li class="list-group-item"><a href="facilities.html?facility=${k}" class="text-decoration-none">${items[k].title}</a></li>`).join('');
}

// results
function resultSearch(formId, outId){
  const form = document.getElementById(formId);
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const {exam, cls, year, roll} = Object.fromEntries(new FormData(form).entries());
    const arr = getLS('students', []);
    const s = arr.find(x=>x.exam===exam && x.class===cls && x.year===year && x.roll===roll) ||
              arr.find(x=>x.class===cls && x.year===year && x.roll===roll);
    const out = document.getElementById(outId);
    if(!s){ out.innerHTML = '<div class="alert alert-warning">No record found.</div>'; return; }
    const subs=Object.keys(s.marks), total=subs.reduce((t,k)=>t+(s.marks[k]||0),0), gpa=(total/subs.length/20).toFixed(2);
    out.innerHTML = `
    <div class="card card-shadow">
      <div class="card-body">
        <div class="d-flex justify-content-between"><h5>Marksheet</h5><button class="btn btn-outline-secondary btn-sm" onclick="window.print()">Print</button></div>
        <div class="row g-2">
          <div class="col-md-3"><strong>Name:</strong> ${s.name}</div>
          <div class="col-md-2"><strong>Roll:</strong> ${s.roll}</div>
          <div class="col-md-2"><strong>Class:</strong> ${s.class}</div>
          <div class="col-md-2"><strong>Year:</strong> ${s.year}</div>
          <div class="col-md-3"><strong>Exam:</strong> ${s.exam}</div>
        </div>
        <table class="table table-bordered mt-3">
          <thead><tr><th>Subject</th><th>Marks</th></tr></thead>
          <tbody>${subs.map(k=>`<tr><td>${k}</td><td>${s.marks[k]}</td></tr>`).join('')}</tbody>
          <tfoot><tr><th>Total / GPA</th><th>${total} / ${gpa}</th></tr></tfoot>
        </table>
      </div>
    </div>`;
  });
}
