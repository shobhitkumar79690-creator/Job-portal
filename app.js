document.addEventListener('DOMContentLoaded', () => {
  const jobs = [
    {id:1,title:'Frontend Engineer',company:'Acme Labs',location:'Remote',type:'Full-time',salary:'$90k - $120k',tags:['React','JavaScript','CSS'],desc:'Build beautiful UI components and work with product teams.'},
    {id:2,title:'Backend Engineer',company:'DataCore',location:'San Francisco',type:'Full-time',salary:'$110k - $150k',tags:['Node.js','APIs','SQL'],desc:'Design and implement scalable backend services.'},
    {id:3,title:'Product Designer',company:'Spark Studio',location:'New York',type:'Contract',salary:'$60/hr',tags:['Figma','UX','Prototyping'],desc:'Design workflows and high-fidelity prototypes.'},
    {id:4,title:'Part-time QA Engineer',company:'QualityWorks',location:'London',type:'Part-time',salary:'$30/hr',tags:['Testing','Automation'],desc:'Help build testing suites and manual test plans.'},
    {id:5,title:'DevOps Engineer',company:'CloudWave',location:'Remote',type:'Full-time',salary:'$120k - $140k',tags:['AWS','Docker','Kubernetes'],desc:'Improve CI/CD pipelines and infrastructure reliability.'},
    {id:6,title:'Data Scientist',company:'InsightAI',location:'San Francisco',type:'Full-time',salary:'$130k - $160k',tags:['Python','Machine Learning','Pandas'],desc:'Build models and derive insights from large datasets.'},
    {id:7,title:'Mobile Developer',company:'AppNest',location:'New York',type:'Contract',salary:'$80k - $110k',tags:['iOS','Swift','Android'],desc:'Develop and maintain native mobile applications.'},
    {id:8,title:'Marketing Manager',company:'GrowCo',location:'London',type:'Full-time',salary:'$70k - $95k',tags:['SEO','Content','Analytics'],desc:'Lead demand generation and content strategy.'},
    {id:9,title:'Customer Success',company:'HelpHub',location:'Remote',type:'Part-time',salary:'$25/hr',tags:['Support','CRM','Communication'],desc:'Assist customers and help them get value from the product.'}
  ];

  // load saved/applied from localStorage
  const savedJobs = new Set(JSON.parse(localStorage.getItem('savedJobs')||'[]'));
  const appliedJobs = new Set(JSON.parse(localStorage.getItem('appliedJobs')||'[]'));

  const jobsList = document.getElementById('jobsList');
  const resultsCount = document.getElementById('resultsCount');
  const searchInput = document.getElementById('searchInput');
  const locationFilter = document.getElementById('locationFilter');
  const typeFilter = document.getElementById('typeFilter');
  const searchBtn = document.getElementById('searchBtn');

  function renderJobs(list){
    jobsList.innerHTML = '';
    resultsCount.textContent = `Showing ${list.length} job${list.length===1?'':'s'}`;
    if(list.length===0){
      jobsList.innerHTML = '<p>No jobs found. Try different filters.</p>';
      return;
    }
    list.forEach(job => {
      const isSaved = savedJobs.has(job.id);
      const isApplied = appliedJobs.has(job.id);
      const card = document.createElement('article');
      card.className = 'job-card';
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between">
          <h3>${job.title}</h3>
          <div>
            ${isApplied?'<span class="status-badge applied-badge">Applied</span>':''}
          </div>
        </div>
        <div class="meta">${job.company} • ${job.location} • ${job.type}</div>
        <p>${job.desc}</p>
        <div class="tags">${job.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
        <div style="margin-top:12px;display:flex;gap:8px;justify-content:flex-end">
          <button class="apply-btn" data-id="${job.id}">View & Apply</button>
          <button class="save-btn" data-id="${job.id}">${isSaved?'Saved':'Save'}</button>
        </div>
      `;
      jobsList.appendChild(card);
    });
  }

  function filterJobs(){
    const q = searchInput.value.trim().toLowerCase();
    const loc = locationFilter.value;
    const type = typeFilter.value;
    const filtered = jobs.filter(j => {
      const matchQ = q === '' || (j.title + ' ' + j.company + ' ' + j.tags.join(' ') + ' ' + j.desc).toLowerCase().includes(q);
      const matchLoc = !loc || j.location === loc;
      const matchType = !type || j.type === type;
      return matchQ && matchLoc && matchType;
    });
    renderJobs(filtered);
  }

  jobsList.addEventListener('click', e=>{
    const applyBtn = e.target.closest('.apply-btn');
    const saveBtn = e.target.closest('.save-btn');
    if(applyBtn){
      const id = Number(applyBtn.dataset.id);
      openModal(id);
      return;
    }
    if(saveBtn){
      const id = Number(saveBtn.dataset.id);
      toggleSave(id, saveBtn);
      return;
    }
  });

  searchBtn.addEventListener('click', filterJobs);
  searchInput.addEventListener('keyup', e => { if(e.key === 'Enter') filterJobs(); });
  locationFilter.addEventListener('change', filterJobs);
  typeFilter.addEventListener('change', filterJobs);

  // Modal
  const modal = document.getElementById('jobModal');
  const jobDetails = document.getElementById('jobDetails');
  const closeModalBtn = document.getElementById('closeModal');

  function openModal(id){
    const job = jobs.find(j=>j.id===id);
    if(!job) return;
    jobDetails.innerHTML = `
      <h2>${job.title}</h2>
      <p class="meta">${job.company} • ${job.location} • ${job.type} • <strong>${job.salary}</strong></p>
      <p>${job.desc}</p>
      <div class="tags">${job.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
    `;
    modal.classList.remove('hidden');
    // remember current job id on the form
    applyForm.setAttribute('data-jobid', id);
  }

  function closeModal(){ modal.classList.add('hidden'); }
  closeModalBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e=>{ if(e.target === modal) closeModal(); });

  // Apply form (frontend-only)
  const applyForm = document.getElementById('applyForm');
  applyForm.addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('appName').value.trim();
    const email = document.getElementById('appEmail').value.trim();
    const message = document.getElementById('appMessage').value.trim();
    if(!name || !email){ alert('Please enter name and email.'); return; }
    // Simulate sending
    const jobId = Number(applyForm.getAttribute('data-jobid')||0);
    if(jobId){
      appliedJobs.add(jobId);
      localStorage.setItem('appliedJobs', JSON.stringify(Array.from(appliedJobs)));
    }
    alert('Application sent — this is a frontend demo. Your application is saved locally.');
    applyForm.reset();
    closeModal();
    renderJobs(jobs);
  });

  // Save toggle
  const savedBtn = document.getElementById('savedBtn');
  const savedModal = document.getElementById('savedModal');
  const savedContent = document.getElementById('savedContent');
  const closeSaved = document.getElementById('closeSaved');

  // About & Contact elements
  const aboutBtn = document.getElementById('aboutBtn');
  const aboutModal = document.getElementById('aboutModal');
  const closeAbout = document.getElementById('closeAbout');
  const contactBtn = document.getElementById('contactBtn');
  const contactModal = document.getElementById('contactModal');
  const closeContact = document.getElementById('closeContact');
  const contactForm = document.getElementById('contactForm');

  function toggleSave(id, btn){
    if(savedJobs.has(id)){
      savedJobs.delete(id);
      btn.textContent = 'Save';
    } else {
      savedJobs.add(id);
      btn.textContent = 'Saved';
    }
    localStorage.setItem('savedJobs', JSON.stringify(Array.from(savedJobs)));
    updateSavedCount();
  }

  function updateSavedCount(){
    savedBtn.textContent = `Saved (${savedJobs.size})`;
  }

  savedBtn.addEventListener('click', ()=>{
    renderSavedModal();
    savedModal.classList.remove('hidden');
  });
  closeSaved.addEventListener('click', ()=> savedModal.classList.add('hidden'));
  savedModal.addEventListener('click', e=>{ if(e.target===savedModal) savedModal.classList.add('hidden'); });

  function renderSavedModal(){
    const savedArr = Array.from(savedJobs);
    const appliedArr = Array.from(appliedJobs);
    let html = '';
    if(savedArr.length===0 && appliedArr.length===0){
      html = '<p>No saved or applied jobs yet.</p>';
    } else {
      if(savedArr.length){
        html += '<h3>Saved Jobs</h3><div class="saved-list">';
        savedArr.forEach(id=>{
          const j = jobs.find(x=>x.id===id);
          if(!j) return;
          html += `<div class="saved-item"><div><strong>${j.title}</strong><div class="meta">${j.company} • ${j.location}</div></div><div><button class="small-btn" data-id="${id}" data-action="remove">Remove</button></div></div>`;
        });
        html += '</div>';
      }
      if(appliedArr.length){
        html += '<h3 style="margin-top:12px">Applied Jobs</h3><div class="saved-list">';
        appliedArr.forEach(id=>{
          const j = jobs.find(x=>x.id===id);
          if(!j) return;
          html += `<div class="saved-item"><div><strong>${j.title}</strong><div class="meta">${j.company} • ${j.location}</div></div><div><button class="small-btn" data-id="${id}" data-action="view">View</button></div></div>`;
        });
        html += '</div>';
      }
    }
    savedContent.innerHTML = html;
  }

  // handle remove/view inside saved modal
  savedContent.addEventListener('click', e=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    if(action==='remove'){
      savedJobs.delete(id);
      localStorage.setItem('savedJobs', JSON.stringify(Array.from(savedJobs)));
      renderSavedModal();
      renderJobs(jobs);
      updateSavedCount();
    } else if(action==='view'){
      savedModal.classList.add('hidden');
      openModal(id);
    }
  });

  updateSavedCount();

  // About & Contact handlers
  aboutBtn.addEventListener('click', ()=> aboutModal.classList.remove('hidden'));
  closeAbout.addEventListener('click', ()=> aboutModal.classList.add('hidden'));
  aboutModal.addEventListener('click', e=>{ if(e.target===aboutModal) aboutModal.classList.add('hidden'); });

  contactBtn.addEventListener('click', ()=> contactModal.classList.remove('hidden'));
  closeContact.addEventListener('click', ()=> contactModal.classList.add('hidden'));
  contactModal.addEventListener('click', e=>{ if(e.target===contactModal) contactModal.classList.add('hidden'); });

  contactForm.addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('contactName').value.trim();
    const email = document.getElementById('contactEmail').value.trim();
    const msg = document.getElementById('contactMessage').value.trim();
    if(!name || !email || !msg){ alert('Please complete the form.'); return; }
    const contacts = JSON.parse(localStorage.getItem('contacts')||'[]');
    contacts.push({name,email,msg,ts:new Date().toISOString()});
    localStorage.setItem('contacts', JSON.stringify(contacts));
    alert('Thanks — your message was saved locally (demo).');
    contactForm.reset();
    contactModal.classList.add('hidden');
  });

  // initial render
  renderJobs(jobs);
});
