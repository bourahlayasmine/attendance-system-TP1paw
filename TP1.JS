(function(){
  const SESSIONS = 6;
  const PARTS = 6;

  let autoId = 01;

  const initialNames = [
    "Bourahla Yasmine",
    "Boudjema Chaimaa",
    "Touati Salma",
    "Hamidi Sara",
    "Cherfaoui Ahmed"
  ];

  let students = [];

  /* DOM */
  const tableBody = document.getElementById("tableBody");
  const reportSection = document.getElementById("reportSection");

  const statTotal = document.getElementById("statTotal");
  const statPresent = document.getElementById("statPresent");
  const statParticipated = document.getElementById("statParticipated");

  const addForm = document.getElementById("addStudentForm");
  const confirmMsg = document.getElementById("confirmMsg");

  const inputs = {
    id: document.getElementById("studentId"),
    last: document.getElementById("lastName"),
    first: document.getElementById("firstName"),
    email: document.getElementById("email")
  };

  const errs = {
    id: document.getElementById("err-id"),
    last: document.getElementById("err-last"),
    first: document.getElementById("err-first"),
    email: document.getElementById("err-email")
  };

  const searchInput = document.getElementById("tableSearch");

  /* VALIDATION HELPERS */
  const isDigits = s => /^\d+$/.test(s);
  const isLetters = s => /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/.test(s);
  const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

  /* CREATE STUDENT */
  function createStudent(full){
    const parts = full.split(" ");
    const first = parts.pop();
    const last = parts.join(" ");
    return {
      id: String(autoId++),
      lastName: last,
      firstName: first,
      course: "Web Programming",
      sessions: Array(SESSIONS).fill(null),
      parts: Array(PARTS).fill(false)
    };
  }

  /* INITIAL SETUP */
  function init(){
    students = initialNames.map(n => createStudent(n));
    renderTable();
  }

  /* TABLE RENDER */
  function renderTable(filterText){
    tableBody.innerHTML = "";

    const needle = filterText ? filterText.trim().toLowerCase() : null;

    students.forEach(st => {
      // filter
      if(needle){
        const hay = (st.id + " " + st.lastName + " " + st.firstName).toLowerCase();
        if(!hay.includes(needle)) return;
      }

      const tr = document.createElement("tr");
      tr.dataset.sid = st.id;

      tr.appendChild(td(st.id));
      tr.appendChild(td(st.lastName));
      tr.appendChild(td(st.firstName));
      tr.appendChild(td(st.course));

      /* SESSIONS */
      for(let i=0;i<SESSIONS;i++){
        const cell=document.createElement("td"); cell.className="narrow";
        const btn=document.createElement("button");
        btn.className="session-btn";
        btn.dataset.sid=st.id;
        btn.dataset.session=i;
        updateSessionBtn(btn, st.sessions[i]);
        btn.onclick = onSessionClick;
        cell.appendChild(btn);
        tr.appendChild(cell);
      }

      /* PARTICIPATIONS */
      for(let i=0;i<PARTS;i++){
        const cell=document.createElement("td"); cell.className="narrow";
        const btn=document.createElement("button");
        btn.className="part-btn";
        btn.dataset.sid=st.id;
        btn.dataset.part=i;
        updatePartBtn(btn, st.parts[i]);
        btn.onclick = onPartClick;
        cell.appendChild(btn);
        tr.appendChild(cell);
      }

      tr.appendChild(td(countAbs(st),"counter-pill"));
      tr.appendChild(td(countParts(st),"counter-pill"));
      tr.appendChild(td(makeMessage(st)));

      const rmTD=document.createElement("td");
      const rmBtn=document.createElement("button");
      rmBtn.textContent="Remove";
      rmBtn.className="btn small";
      rmBtn.onclick = ()=>{
        students=students.filter(x=>x.id!==st.id);
        renderTable(searchInput.value);
        updateReport();
      };
      rmTD.appendChild(rmBtn);
      tr.appendChild(rmTD);

      applyRowColor(tr, st);

      /* jQuery hover + click */
      $(tr)
        .on("mouseenter",()=>$(tr).addClass("row-hover"))
        .on("mouseleave",()=>$(tr).removeClass("row-hover"))
        .on("click",(e)=>{
          if($(e.target).is("button")) return;
          alert(`${st.lastName} ${st.firstName}\nAbsences: ${countAbs(st)}\nParticipations: ${countParts(st)}`);
        });

      tableBody.appendChild(tr);
    });
  }

  function td(text,cls){
    const x=document.createElement("td");
    if(cls) x.className=cls;
    x.textContent=text;
    return x;
  }

  /* SESSION BUTTON UPDATE */
  function updateSessionBtn(btn,val){
    btn.classList.remove("session-present","session-absent");
    if(val==="present"){
      btn.classList.add("session-present");
      btn.textContent="P";
    } else if(val==="absent"){
      btn.classList.add("session-absent");
      btn.textContent="A";
    } else btn.textContent="-";
  }

  /* PART BUTTON UPDATE */
  function updatePartBtn(btn,val){
    btn.classList.toggle("part-active",val);
    btn.textContent = val ? "✓" : "-";
  }

  /* CLICK HANDLERS */
  function onSessionClick(e){
    const btn=e.currentTarget;
    const st = students.find(x=>x.id===btn.dataset.sid);
    const i = +btn.dataset.session;

    const cur = st.sessions[i];
    st.sessions[i] = cur===null ? "present" : cur==="present" ? "absent" : null;

    updateSessionBtn(btn, st.sessions[i]);
    refreshRow(btn.closest("tr"), st);
    updateReport();
  }

  function onPartClick(e){
    const btn=e.currentTarget;
    const st = students.find(x=>x.id===btn.dataset.sid);
    const i = +btn.dataset.part;

    st.parts[i] = !st.parts[i];
    updatePartBtn(btn, st.parts[i]);
    refreshRow(btn.closest("tr"), st);
    updateReport();
  }

  /* REFRESH ONE ROW */
  function refreshRow(row,st){
    const cells=row.querySelectorAll("td");
    const abs=countAbs(st);
    const parts=countParts(st);

    const absIndex = 4+SESSIONS+PARTS;
    const partsIndex = absIndex+1;
    const msgIndex = partsIndex+1;

    if(cells.length > msgIndex){
      cells[absIndex].textContent=abs;
      cells[partsIndex].textContent=parts;
      cells[msgIndex].textContent = makeMessage(st);
    }

    applyRowColor(row,st);
  }

  /* COUNT */
  const countAbs = st => st.sessions.filter(x=>x==="absent").length;
  const countParts = st => st.parts.filter(Boolean).length;

  /* MESSAGE LOGIC */
  function makeMessage(st){
    const a=countAbs(st);
    const p=countParts(st);

    if(a>=5) return "Excluded - too many absences";
    if(a>=3) return "Warning - attendance low";
    if(p>=4) return "Good attendance - Excellent participation";
    return "Good attendance";
  }

  /* COLOR ACCORDING TO ABSENCES */
  function applyRowColor(row,st){
    const a=countAbs(st);
    row.classList.remove("abs-few","abs-mid","abs-many");

    if(a < 3) row.classList.add("abs-few");
    else if(a <= 4) row.classList.add("abs-mid");
    else row.classList.add("abs-many");
  }

  /* ADD STUDENT FORM */
  addForm.addEventListener("submit",function(e){
    e.preventDefault();

    Object.values(errs).forEach(e=>e.textContent="");

    let ok=true;

    if(!isDigits(inputs.id.value.trim())){ errs.id.textContent="Invalid ID"; ok=false; }
    if(!isLetters(inputs.last.value.trim())){ errs.last.textContent="Letters only"; ok=false; }
    if(!isLetters(inputs.first.value.trim())){ errs.first.textContent="Letters only"; ok=false; }
    if(!isEmail(inputs.email.value.trim())){ errs.email.textContent="Invalid email"; ok=false; }

    if(!ok) return;

    let newID=inputs.id.value.trim();
    while(students.some(s=>s.id===newID)) newID+="x";

    const st={
      id:newID,
      lastName:inputs.last.value.trim(),
      firstName:inputs.first.value.trim(),
      course:"Web Programming",
      sessions:Array(SESSIONS).fill(null),
      parts:Array(PARTS).fill(false)
    };

    students.push(st);
    addForm.reset();
    confirmMsg.textContent="Student added successfully.";
    setTimeout(()=>confirmMsg.textContent="",2000);

    renderTable(searchInput.value);
    updateReport();
  });

  /* REPORT SECTION */
  const ctx=document.getElementById("reportChart").getContext("2d");
  let chartInstance=null;

  function renderChart(){
    if(chartInstance) chartInstance.destroy();

    chartInstance=new Chart(ctx,{
      type:"bar",
      data:{
        labels:students.map(s=>s.lastName+" "+s.firstName),
        datasets:[{
          label:"Absences",
          data:students.map(s=>countAbs(s)),
          backgroundColor:"rgba(43,124,255,0.9)"
        }]
      },
      options:{
        responsive:true,
        maintainAspectRatio:false,
        plugins:{legend:{display:false}},
        scales:{y:{beginAtZero:true,ticks:{precision:0}}}
      }
    });
  }

  function updateReport(){
    statTotal.textContent=students.length;
    statPresent.textContent=students.filter(s=>s.sessions.some(x=>x==="present")).length;
    statParticipated.textContent=students.filter(s=>s.parts.some(Boolean)).length;

    if(reportSection.style.display!=="none") renderChart();
  }

  document.getElementById("showReport").onclick=()=>{
    reportSection.style.display="block";
    updateReport();
  };

  /* ⭐ NEW HIGHLIGHT: CSS Animation */
  document.getElementById("highlightExcellent").onclick = ()=>{

    $("#tableBody tr").each(function(){
      const sid = $(this).data("sid");
      const st = students.find(s=>s.id===String(sid));
      const a = countAbs(st);

      $(this).removeClass("flash-green flash-yellow flash-red");

      if(a < 3) $(this).addClass("flash-green");
      else if(a <= 4) $(this).addClass("flash-yellow");
      else $(this).addClass("flash-red");
    });

  };

  /* ⭐ RESET COLORS FIXED */
  document.getElementById("resetColors").onclick = ()=>{

    $("#tableBody tr")
      .stop(true,true)
      .css("background-color","")
      .removeClass("flash-green flash-yellow flash-red");

    $("#tableBody tr").each(function(){
      const sid=$(this).data("sid");
      const st=students.find(s=>s.id===String(sid));
      if(st) applyRowColor(this,st);
    });
  };

  /* RESET ALL */
  document.getElementById("resetAll").onclick=()=>{
    if(!confirm("Reset all attendance?")) return;

    students.forEach(s=>{
      s.sessions=Array(SESSIONS).fill(null);
      s.parts=Array(PARTS).fill(false);
    });

    renderTable(searchInput.value);
    updateReport();
  };

  /* NAVBAR SCROLL */
  $(".nav-link").on("click",function(){
    const target=$(this).data("target");
    const el=document.getElementById(target);
    if(el){
      window.scrollTo({top:el.offsetTop - 80, behavior:"smooth"});
    }
  });

  /* SEARCH */
  searchInput.addEventListener("input",function(){
    renderTable(this.value);
  });

  init();
})();
