const SUPABASE_URL = "https://givlcrikzcjwtrjljtpi.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_hPA-lr3apkzmBJHQhqbepA_InPS5vJi";

window. supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
const STORAGE_KEY = "aiEmpireWorkspace_v1";
const departments = [
  {name:"AI CEO",icon:"🧠",short:"Central coordinator",desc:"Turns your goals into proposed work, assigns requests to specialist departments and prepares management summaries.",detail:"The AI CEO is the central coordinator for your business group. In the connected version, it will interpret your instructions, prepare a plan, identify which department should handle each task and ask for your approval before every action."},
  {name:"Finance",icon:"💰",short:"Budgets and records",desc:"Organizes budgets, income, expenses and financial reporting.",detail:"Finance will organize budgets, track income and expenses, prepare cash-flow summaries and flag unusual spending. It will never initiate a payment or transfer."},
  {name:"Marketing",icon:"📣",short:"Brand and growth",desc:"Plans campaigns, content, customer acquisition and brand activity.",detail:"Marketing will research audiences, draft content and prepare campaign plans. Publishing, spending or contacting customers will require your approval."},
  {name:"Human Resources",icon:"👥",short:"People and roles",desc:"Organizes hiring plans, responsibilities and team records.",detail:"HR will prepare role descriptions, interview questions, onboarding checklists and team records. Hiring decisions remain yours."},
  {name:"Customer Support",icon:"🎧",short:"Customer experience",desc:"Drafts replies, organizes support requests and tracks issues.",detail:"Customer Support will categorize requests and draft helpful replies. Sending messages or changing customer records in connected systems will require your approval."},
  {name:"Operations",icon:"⚙️",short:"Daily execution",desc:"Coordinates projects, task lists, processes and deadlines.",detail:"Operations will organize work, identify dependencies, prepare checklists and report progress. It will not make external changes without your approval."}
];
let state = loadState();
function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{requests:[],businesses:[]}}catch(e){return {requests:[],businesses:[]}}}
function saveState(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));renderAll()}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(message){const el=document.getElementById("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function navigate(view){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));const titles={overview:"Overview",departments:"AI Departments",approvals:"Approval Center",businesses:"Businesses",tasks:"Tasks",reports:"Reports",settings:"Settings"};document.getElementById("pageTitle").textContent=titles[view]||"Overview";document.getElementById("sidebar").classList.remove("open");}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
function addRequest(text,department){if(!text.trim())return toast("Please enter a request first.");state.requests.push({id:Date.now(),text:text.trim(),department,status:"Pending approval",createdAt:new Date().toISOString()});saveState();toast("Request saved for your review.");}
document.getElementById("sendQuickRequest").addEventListener("click",()=>{const input=document.getElementById("quickRequest");addRequest(input.value,document.getElementById("quickDepartment").value);input.value="";});
function renderDepartments(){document.getElementById("overviewDepartments").innerHTML=departments.map(d=>`<div class="mini-dept"><span>${d.icon}</span><strong>${escapeHtml(d.name)}</strong><small>${escapeHtml(d.short)}</small></div>`).join("");document.getElementById("departmentGrid").innerHTML=departments.map((d,i)=>`<article class="department-card ${i===0?"selected":""}" data-dept-index="${i}"><div class="dept-icon">${d.icon}</div><h3>${escapeHtml(d.name)}</h3><p>${escapeHtml(d.desc)}</p></article>`).join("");document.querySelectorAll("[data-dept-index]").forEach(card=>card.addEventListener("click",()=>{document.querySelectorAll("[data-dept-index]").forEach(c=>c.classList.remove("selected"));card.classList.add("selected");const d=departments[Number(card.dataset.deptIndex)];document.getElementById("departmentDetail").innerHTML=`<div class="eyebrow">DEPARTMENT BRIEF</div><h3>${d.icon} ${escapeHtml(d.name)}</h3><p>${escapeHtml(d.detail)}</p>`;}));}
function requestCard(r, actions) {
  const statusClass =
    r.status === "Approved" || r.status === "Completed"
      ? "approved"
      : r.status === "Declined"
      ? "rejected"
      : "";

  return `
    <article class="request-card">
      <div class="request-head">
        <strong>${escapeHtml(r.department)} · Request ${escapeHtml(String(r.id))}</strong>
        <span class="tag ${statusClass}">
          ${escapeHtml(r.status)}
        </span>
      </div>

      <p>${escapeHtml(r.text)}</p>

      <div class="helper">
        Priority: ${escapeHtml(r.priority || "Normal")}
      </div>

      <div class="helper">
        Task ID: ${escapeHtml(String(r.id))}
      </div>

      <div class="helper">
        Created: ${new Date(r.createdAt).toLocaleString()}
      </div>

      ${actions ? `
        <div class="card-actions" style="margin-top:11px">
          <button class="secondary-button" data-action="approve" data-id="${r.id}">Approve record</button>
          <button class="secondary-button" data-action="complete" data-id="${r.id}">Mark Completed</button>
          <button class="danger-button" data-action="decline" data-id="${r.id}">Decline</button>
        </div>
      ` : ""}
    </article>
  `;
}
function bindRequestActions(){document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>{const r=state.requests.find(x=>x.id===Number(b.dataset.id));if(!r)return;r.status =
  b.dataset.action === "approve" ? "Approved" :
  b.dataset.action === "complete" ? "Completed" :
  "Declined";;saveState();toast(`Request marked ${r.status.toLowerCase()}. No external action was performed.`)}))}
function renderRequests(){const pending=state.requests.filter(r=>r.status==="Pending approval");document.getElementById("approvalList").innerHTML=pending.length?pending.map(r=>requestCard(r,true)).join():'<div class="empty-state">There are no requests waiting for review.</div>';document.getElementById("taskList").innerHTML=state.requests.length?state.requests.slice().reverse().map(r=>requestCard(r,false)).join():'<div class="empty-state">No tasks have been submitted yet.</div>';const recent=state.requests.slice(-3).reverse();document.getElementById("recentRequests").className=recent.length?"stack-list":"empty-state";document.getElementById("recentRequests").innerHTML=recent.length?recent.map(r=>requestCard(r,false)).join():"No requests yet. Your activity will appear here.";bindRequestActions();}
function renderBusinesses(){document.getElementById("businessList").className=state.businesses.length?"business-grid":"business-grid empty-state";document.getElementById("businessList").innerHTML=state.businesses.length?state.businesses.map(b=>`<article class="business-card"><div class="eyebrow">BUSINESS UNIT</div><h3>${escapeHtml(b.name)}</h3><span class="tag">${escapeHtml(b.type||"Uncategorized")}</span><p>${escapeHtml(b.notes||"No notes added.")}</p><small class="helper">Added ${new Date(b.createdAt).toLocaleDateString()}</small></article>`).join():"No businesses added yet.";}
function renderMetrics(){const pending=state.requests.filter(r=>r.status==="Pending approval").length;document.getElementById("metricBusinesses").textContent=state.businesses.length;document.getElementById("metricApprovals").textContent=pending;document.getElementById("metricTasks").textContent=state.requests.length;document.getElementById("navPending").textContent=pending;document.getElementById("reportRequests").textContent=state.requests.length;document.getElementById("reportApproved").textContent=state.requests.filter(r=>r.status==="Approved").length;document.getElementById("reportBusinesses").textContent=state.businesses.length;document.getElementById("reportReviewed").textContent=state.requests.filter(r=>r.status!=="Pending approval").length;}
function renderAll(){renderMetrics();renderRequests();renderBusinesses();}
document.getElementById("businessForm").addEventListener("submit",e=>{e.preventDefault();const name=document.getElementById("businessName").value.trim();if(!name)return;state.businesses.push({id:Date.now(),name,type:document.getElementById("businessType").value.trim(),notes:document.getElementById("businessNotes").value.trim(),createdAt:new Date().toISOString()});e.target.reset();saveState();toast("Business record added.");});
document.getElementById("taskForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const department = document.getElementById("taskDepartment").value;
  const priority = document.getElementById("taskPriority").value;

  if (!title) {
    toast("Please enter a task title.");
    return;
  }

  state.requests.push({
    id: Date.now(),
    text: title + (description ? "\n" + description : ""),
    department: department,
    priority: priority,
    status: "Pending approval",
    createdAt: new Date().toISOString()
  });

  e.target.reset();
  saveState();
  toast("Task saved for your approval.");
});
function exportBackup(){const blob=new Blob([JSON.stringify({product:"AI Empire Headquarters",version:"1.0",exportedAt:new Date().toISOString(),...state},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ai-empire-backup.json";a.click();URL.revokeObjectURL(url);toast("Backup downloaded.");}
document.getElementById("exportData").addEventListener("click",exportBackup);document.getElementById("exportSettings").addEventListener("click",exportBackup);
document.getElementById("clearData").addEventListener("click",()=>{if(confirm("Delete all AI Empire data stored in this browser? Download a backup first if you need it.")){state={requests:[],businesses:[]};saveState();toast("Local workspace data cleared.");}});
renderDepartments();renderAll();
// AI EMPIRE - Supabase Login Gate
(async function initOwnerLogin() {
  const client = window.supabaseClient;

  if (!client) {
    alert("Supabase connection is not available.");
    return;
  }

  const overlay = document.createElement("div");
  overlay.id = "aiEmpireLogin";
  overlay.style.cssText = `
    position:fixed; inset:0; z-index:99999;
    background:#0b1020; color:white;
    display:flex; align-items:center; justify-content:center;
    padding:20px; font-family:Arial,sans-serif;
  `;

  overlay.innerHTML = `
    <form id="ownerLoginForm" style="
      width:100%; max-width:390px; padding:30px;
      background:#172033; border:1px solid #334155;
      border-radius:16px; box-sizing:border-box;">
      <h1 style="margin-top:0">AI EMPIRE</h1>
      <p style="color:#cbd5e1">Founder Login</p>
      <label>Email address</label>
      <input id="ownerEmail" type="email" required
        autocomplete="username"
        style="width:100%;padding:13px;margin:8px 0 18px;
        box-sizing:border-box;border-radius:8px;">
      <label>Password</label>
      <input id="ownerPassword" type="password" required
        autocomplete="current-password"
        style="width:100%;padding:13px;margin:8px 0 18px;
        box-sizing:border-box;border-radius:8px;">
      <button type="submit" style="
        width:100%;padding:14px;background:#2563eb;
        color:white;border:0;border-radius:8px;
        font-weight:bold;cursor:pointer;">LOGIN</button>
      <p id="loginMessage" style="color:#fbbf24"></p>
    </form>
  `;

  document.body.appendChild(overlay);

  const form = document.getElementById("ownerLoginForm");
  const message = document.getElementById("loginMessage");

  async function loadDepartments() {
  const client = window.supabaseClient;
  const { data, error } = await client
    .from("departments")
    .select("name, description")
    .order("name");

  if (error) {
    console.error("Departments loading error:", error.message);
    return;
  }

  console.log("AI EMPIRE Departments:", data);
}

  form.addEventListener("submit", async function(event) {
    event.preventDefault();
    message.textContent = "Signing in...";

    const email = document.getElementById("ownerEmail").value.trim();
    const password = document.getElementById("ownerPassword").value;

    const { error } = await client.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      message.textContent = error.message;
      return;
    }

    overlay.remove();
     await loadDepartments();
  });
 
  
  const { data } = await client.auth.getSession();

  if (data.session) {
    overlay.remove();
  }
 
})();
// AI EMPIRE - AI CEO Chat
function createAICEOChat() {
  if (document.getElementById("aiCEOChat")) return;

  const chat = document.createElement("section");
  chat.id = "aiCEOChat";

  chat.style.cssText =
    "max-width:850px;margin:30px auto;padding:24px;" +
    "background:#172033;color:white;border-radius:16px;";

  chat.innerHTML = `
    <h2>🧠 AI CEO Headquarters</h2>
    <p>Your Central AI Management Assistant</p>

    <div id="aiCEOResponses"
      style="background:#0b1020;padding:16px;border-radius:10px;">
      <p><strong>AI CEO:</strong> Welcome, Founder!</p>
      <p>How can I assist you today?</p>
    </div>

    <textarea id="aiCEOMessage"
      placeholder="Message your AI CEO..."
      style="width:100%;height:75px;margin-top:15px;padding:12px;box-sizing:border-box;"></textarea>

    <button id="aiCEOSend"
      style="padding:12px 22px;margin-top:10px;background:#2563eb;color:white;border:0;border-radius:8px;">
      Send Message
    </button>
  `;

  document.body.appendChild(chat);

  document.getElementById("aiCEOSend").onclick = async function() {
    const input = document.getElementById("aiCEOMessage");
    const responses = document.getElementById("aiCEOResponses");
    const button = document.getElementById("aiCEOSend");

    const message = input.value.trim();
    if (!message) return;

    const userMessage = document.createElement("p");
    userMessage.textContent = "Founder: " + message;
    responses.appendChild(userMessage);

    input.value = "";
    button.disabled = true;
    button.textContent = "Sending...";

    try {
      const response = await fetch("/api/ai-ceo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      });

      const data = await response.json();

      const reply = document.createElement("p");
      reply.textContent = response.ok
        ? "AI CEO: " + data.reply
        : "AI CEO: " + (data.message || "Request failed.");

      responses.appendChild(reply);

    } catch (error) {
      const reply = document.createElement("p");
      reply.textContent = "AI CEO: Backend connection failed.";
      responses.appendChild(reply);
    } finally {
      button.disabled = false;
      button.textContent = "Send Message";
    }
  };
}

createAICEOChat();
const DEPARTMENT_WORKFLOW = {
  "AI CEO": {
    tasks: ["Prepare company work plan", "Review department progress"]
  },
  "Finance": {
    tasks: ["Prepare budget plan", "Review income and expenses"]
  },
  "Marketing": {
    tasks: ["Research target audience", "Prepare marketing campaign"]
  },
  "Human Resources": {
    tasks: ["Prepare hiring plan", "Create onboarding checklist"]
  },
  "Customer Support": {
    tasks: ["Organize customer requests", "Prepare support replies"]
  },
  "Operations": {
    tasks: ["Prepare operations checklist", "Review task progress"]
  }
};

function getDepartmentWorkPlan(department) {
  const work = DEPARTMENT_WORKFLOW[department];

  if (!work) {
    return [];
  }

  return work.tasks.map((task, index) => ({
    id: Date.now() + index,
    department: department,
    title: task,
    priority: "Normal",
    status: "Pending approval",
    founderApprovalRequired: true,
    externalActionPerformed: false,
    createdAt: new Date().toISOString()
  }));
}
function createDepartmentTasks(department) {
  const plans = getDepartmentWorkPlan(department);

  if (!Array.isArray(plans) || plans.length === 0) {
    toast("No work plan found for this department.");
    return;
  }

  plans.forEach(task => {
    state.requests.push({
      id: task.id,
      text: task.title,
      department: task.department,
      priority: task.priority,
      status: "Pending approval",
      createdAt: task.createdAt
    });
  });

  saveState();
  toast("Department tasks added for Founder approval.");
}
function generateCEOWorkSummary() {
  const summary = {};

  Object.keys(DEPARTMENT_WORKFLOW).forEach(department => {
    summary[department] = {
      plannedTasks: DEPARTMENT_WORKFLOW[department].tasks.length,
      tasks: DEPARTMENT_WORKFLOW[department].tasks,
      approvalRequired: true
    };
  });

  return {
    company: "AI EMPIRE",
    generatedAt: new Date().toISOString(),
    departments: summary,
    message: "All department work requires Founder approval."
  };
}
function validateFounderApproval(task) {
  if (!task || typeof task !== "object") {
    return false;
  }

  if (!task.department || !task.title) {
    return false;
  }

  return task.status === "Approved";
}

function prepareTaskForReview(task) {
  return {
    ...task,
    status: "Pending approval",
    founderApprovalRequired: true,
    externalActionPerformed: false
  };
}
