const fs = require("fs");
const http = require("http");
const path = require("path");

const PORT = Number(process.env.PORT || 8002);
const HOST = process.env.HOST || "0.0.0.0";
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, "il-chicco-articoli.json");
const ADMIN_SECRET = "Ilchicco";

const page = (title, body, scripts = "") => `<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>${css}</style>
</head>
<body>
${body}
${scripts}
</body>
</html>`;

const css = `
:root{--ink:#191919;--muted:#666;--paper:#fff;--line:#d1d1d1;--blue:#075184;--red:#9b1b30}
*{box-sizing:border-box}body{margin:0;color:var(--ink);background:var(--paper);font-family:Georgia,"Times New Roman",serif}
a{color:var(--blue);font-weight:700;text-decoration:none}a:hover{text-decoration:underline}button,a,input,select,textarea{font-family:Arial,Helvetica,sans-serif}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,[contenteditable]:focus-visible{outline:3px solid rgba(7,81,132,.28);outline-offset:3px}
.page-shell{width:min(1180px,calc(100% - 32px));margin:0 auto}.site-header{border-top:4px solid var(--ink);background:#fff}
.utility-bar{display:grid;grid-template-columns:auto 1fr auto auto auto;align-items:center;gap:24px;min-height:48px;color:#555;font:13px Arial,Helvetica,sans-serif}
.icon-button{min-width:58px;height:34px;border:0;border-radius:4px;color:var(--ink);font-weight:700;background:transparent;cursor:pointer}.icon-button:hover,.icon-button.is-active{background:#f1f1f1}
.social{justify-self:center}.login-link{color:var(--ink)}.masthead{padding:18px 0 12px;text-align:center}.masthead h1{margin:0;font-size:78px;line-height:.95;font-weight:900;font-style:italic}
.kicker,.anniversary{margin:0;color:var(--muted);font:12px Arial,Helvetica,sans-serif;text-transform:uppercase}.anniversary{color:var(--red);font-weight:800}
.main-nav{border-top:1px solid var(--line);border-bottom:1px solid var(--line);font-family:Arial,Helvetica,sans-serif}.main-nav.is-hidden{display:none}
.nav-inner{display:flex;align-items:center;gap:26px;min-height:56px;overflow-x:auto}.nav-inner a{flex:0 0 auto;color:#000;font-weight:700;border-radius:5px;padding:9px 0}.nav-inner a.active{color:var(--blue);box-shadow:inset 0 -3px 0 var(--blue)}
.subscribe,.primary{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:0;border-radius:6px;padding:0 18px;color:#fff!important;background:var(--blue);font-weight:800;cursor:pointer}.subscribe:hover,.primary:hover{background:#003f68;text-decoration:none}
.empty-page{display:block;min-height:520px;border-top:1px solid var(--line)}.empty-state{width:min(100%,620px);margin:90px auto 0;padding:34px;border:1px solid var(--line);border-radius:8px;text-align:center}.empty-state.is-hidden{display:none}
.empty-label{margin:0 0 8px;color:var(--blue);font:800 12px Arial,Helvetica,sans-serif;text-transform:uppercase}.empty-state h2{margin:0;font-size:38px}.empty-state p:last-child{margin:12px 0 0;color:var(--muted);font-family:Arial,Helvetica,sans-serif}
.article-list,.admin-articles{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:34px 0 70px}.article-list:empty{display:none}
.news-card,.admin-article-card{position:relative;min-height:220px;border:1px solid var(--line);border-radius:8px;padding:22px;background:#fff}.news-card h3,.admin-article-card h3{margin:0 0 10px;font-size:27px;line-height:1.08}.news-card p,.admin-article-card p{color:var(--muted);font-family:Arial,Helvetica,sans-serif;line-height:1.45}
.news-meta{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;color:var(--blue);font:800 12px Arial,Helvetica,sans-serif;text-transform:uppercase}.admin-page{padding-bottom:70px}.admin-toolbar{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:34px 0 20px;border-bottom:1px solid var(--line)}.admin-toolbar h2{margin:0;font-size:34px}
.admin-empty{margin:40px auto 0;width:min(100%,620px);border:1px solid var(--line);border-radius:8px;padding:30px;text-align:center}.admin-empty.is-hidden{display:none}.admin-empty h3{margin:0 0 10px;font-size:28px}.admin-empty p{margin:0;color:var(--muted);font-family:Arial,Helvetica,sans-serif}
.article-actions{display:flex;align-items:center;gap:8px;margin-top:20px}.card-action-button,.secondary{height:40px;border:1px solid var(--line);border-radius:6px;padding:0 12px;color:var(--blue);font-weight:800;background:#fff;cursor:pointer}.edit-article-button{width:40px;border-radius:50%;font-size:20px}.delete-article-button{color:var(--red)}.edit-article-button:hover{color:#fff;background:var(--blue)}.delete-article-button:hover{color:#fff;border-color:var(--red);background:var(--red)}
.modal{position:fixed;inset:0;z-index:10;display:grid;place-items:center;padding:20px;background:rgba(25,25,25,.58)}.modal.is-hidden{display:none}.modal-box{position:relative;width:min(100%,980px);max-height:min(92vh,860px);overflow:auto;border-radius:8px;background:#fff;box-shadow:0 24px 80px rgba(0,0,0,.22)}.small-box{width:min(100%,420px);padding:30px}.modal-header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:18px 24px;background:#fff}.modal-header h2,.small-box h2{margin:0;font-size:28px}.modal-close{position:absolute;top:12px;right:12px;width:34px;height:34px;border:0;border-radius:5px;color:var(--ink);font-weight:800;background:#eee;cursor:pointer}
.form{display:grid;gap:16px;padding:24px}.editor-grid{display:grid;grid-template-columns:1fr 220px 220px;gap:14px}.form label{display:grid;gap:8px;color:#333;font:800 14px Arial,Helvetica,sans-serif}.form input,.form select,.form textarea{width:100%;border:1px solid var(--line);border-radius:6px;padding:12px;color:var(--ink);font-size:16px}.word-toolbar{display:flex;flex-wrap:wrap;gap:6px;border:1px solid var(--line);border-radius:6px;padding:8px;background:#f7f7f7}.word-toolbar button{min-width:40px;height:38px;border:1px solid var(--line);border-radius:5px;color:var(--ink);font-weight:800;background:#fff;cursor:pointer}.word-editor{min-height:280px;border:1px solid var(--line);border-radius:6px;padding:24px;outline:none;font-size:18px;line-height:1.55}.actions{display:flex;justify-content:flex-end;gap:12px}
.auth-page{display:grid;min-height:100vh;place-items:center;padding:32px 16px;background:#f4f7fb}.auth-panel{width:min(100%,440px);padding:36px;border:1px solid #d7deea;border-radius:8px;background:#fff;box-shadow:0 24px 70px rgba(31,45,67,.16)}.auth-panel h1{margin:0 0 22px;font-size:28px}.auth-form{display:grid;gap:10px}.auth-form input{height:48px;border:1px solid #d7deea;border-radius:8px;padding:0 14px;font-size:16px}.mode-switch{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:22px;padding:4px;border:1px solid #d7deea;border-radius:8px;background:#eef2f8}.mode-switch button{height:42px;border:0;border-radius:6px;background:transparent;font-weight:800;cursor:pointer}.mode-switch button.active{background:#fff}.is-hidden{display:none!important}.message{min-height:22px;font:800 14px Arial,Helvetica,sans-serif}.error{color:#b42318}.success{color:#027a48}
@media(max-width:900px){.masthead h1{font-size:60px}.utility-bar{grid-template-columns:auto 1fr auto}.utility-bar span:nth-of-type(2),.utility-bar span:nth-of-type(3){display:none}.article-list,.admin-articles{grid-template-columns:repeat(2,1fr)}.editor-grid{grid-template-columns:1fr}}
@media(max-width:640px){.page-shell{width:min(100% - 20px,1180px)}.masthead h1{font-size:44px}.nav-inner{align-items:stretch;flex-direction:column;gap:18px;padding:14px 0}.main-nav{display:none}.main-nav.is-open{display:block}.nav-inner a{padding:12px 2px}.article-list,.admin-articles{grid-template-columns:1fr}.admin-toolbar{align-items:stretch;flex-direction:column}.empty-state{margin-top:52px;padding:24px 18px}.empty-state h2{font-size:30px}.actions{flex-direction:column-reverse}}
`;

const header = (area, rightLink) => `
<header class="site-header">
  <div class="utility-bar page-shell">
    <button class="icon-button" id="menu-toggle" type="button" aria-controls="site-menu" aria-expanded="true">Menu</button>
    <span class="social">${area}</span>
    <span>Martedi 5 maggio 2026 - Aggiornato alle 17:53</span>
    <span>15 C - Milano</span>
    ${rightLink}
  </div>
  <div class="masthead page-shell">
    <p class="kicker">quotidiano indipendente</p>
    <h1>IL CHICCO</h1>
    <p class="anniversary">${area}</p>
  </div>
  <nav class="main-nav" id="site-menu" aria-label="Sezioni">
    <div class="page-shell nav-inner">
      ${sections.map((section) => `<a href="#${slug(section)}" data-section="${section}">${section}</a>`).join("")}
    </div>
  </nav>
</header>`;

const sections = ["Politica", "Esteri", "Opinioni", "Cronache", "Economia", "Cultura", "Sport", "Tech", "Milano"];
const slug = (value) => value.toLowerCase().replaceAll(" ", "-");

const loginPage = page("Login - Il Chicco", `
<main class="auth-page">
  <section class="auth-panel">
    <h1 id="auth-title">Accedi a Il Chicco</h1>
    <div class="mode-switch">
      <button class="active" type="button" data-mode="login">Accedi</button>
      <button type="button" data-mode="register">Registrati</button>
    </div>
    <form id="login-form" class="auth-form">
      <label>Email<input id="login-email" type="email" required></label>
      <label>Password<input id="login-password" type="password" minlength="6" required></label>
      <p id="login-message" class="message" aria-live="polite"></p>
      <button class="primary" type="submit">Entra</button>
    </form>
    <form id="register-form" class="auth-form is-hidden">
      <label>Nome<input id="register-name" type="text" required></label>
      <label>Email<input id="register-email" type="email" required></label>
      <label>Password<input id="register-password" type="password" minlength="6" required></label>
      <label>Conferma password<input id="confirm-password" type="password" minlength="6" required></label>
      <p id="register-message" class="message" aria-live="polite"></p>
      <button class="primary" type="submit">Crea account</button>
    </form>
  </section>
  <div class="modal is-hidden" id="secret-modal">
    <div class="modal-box small-box">
      <button class="modal-close" id="close-secret" type="button">X</button>
      <h2>Parola d'ordine</h2>
      <form id="secret-form" class="auth-form">
        <label>Inserisci la parola d'ordine<input id="secret-word" type="password" required></label>
        <button class="primary" type="submit">Continua</button>
      </form>
    </div>
  </div>
</main>`, `<script>
const key="loginDemoAccounts", sessionKey="signedIn";
const qs=(s)=>document.querySelector(s), qsa=(s)=>document.querySelectorAll(s);
const accounts=()=>JSON.parse(localStorage.getItem(key)||"[]");
const save=(list)=>localStorage.setItem(key,JSON.stringify(list));
const show=(mode)=>{qs("#login-form").classList.toggle("is-hidden",mode!=="login");qs("#register-form").classList.toggle("is-hidden",mode==="login");qsa("[data-mode]").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));};
qsa("[data-mode]").forEach(b=>b.onclick=()=>show(b.dataset.mode));
qs("#login-form").onsubmit=(e)=>{e.preventDefault();const email=qs("#login-email").value.trim().toLowerCase();const pass=qs("#login-password").value;const found=accounts().find(a=>a.email===email&&a.password===pass);if(!found){qs("#login-message").textContent="Account non trovato o password errata.";qs("#login-message").className="message error";return;}sessionStorage.setItem(sessionKey,"true");qs("#secret-modal").classList.remove("is-hidden");qs("#secret-word").focus();};
qs("#register-form").onsubmit=(e)=>{e.preventDefault();const name=qs("#register-name").value.trim(),email=qs("#register-email").value.trim().toLowerCase(),pass=qs("#register-password").value,confirm=qs("#confirm-password").value;if(pass!==confirm){qs("#register-message").textContent="Le password non coincidono.";qs("#register-message").className="message error";return;}const list=accounts();if(list.some(a=>a.email===email)){qs("#register-message").textContent="Esiste gia un account con questa email.";qs("#register-message").className="message error";return;}list.push({name,email,password:pass});save(list);show("login");qs("#login-email").value=email;qs("#login-message").textContent="Account creato. Ora puoi accedere.";qs("#login-message").className="message success";};
qs("#secret-form").onsubmit=(e)=>{e.preventDefault();location.href=qs("#secret-word").value.trim()==="${ADMIN_SECRET}"?"/admin.html":"/cliente.html";};
qs("#close-secret").onclick=()=>location.href="/cliente.html";
</script>`);

const sharedClientJs = String.raw`
const menuToggle=document.querySelector("#menu-toggle");
const siteMenu=document.querySelector("#site-menu");
const sectionLinks=document.querySelectorAll("[data-section]");
const sectionTitle=document.querySelector("#section-title");
const sectionMessage=document.querySelector("#section-message");
const emptyState=document.querySelector(".empty-state");
const articleList=document.querySelector("#article-list");
let currentSection="Home";
const isSmallScreen=()=>window.matchMedia("(max-width: 640px)").matches;
const setMenuOpen=(isOpen)=>{
  menuToggle.classList.toggle("is-active",isOpen);
  menuToggle.setAttribute("aria-expanded",String(isOpen));
  if(isSmallScreen()){
    siteMenu.classList.toggle("is-open",isOpen);
    siteMenu.classList.remove("is-hidden");
    return;
  }
  siteMenu.classList.toggle("is-hidden",!isOpen);
  siteMenu.classList.remove("is-open");
};
const getArticles=async()=>{
  try{
    const response=await fetch("/api/articles",{cache:"no-store"});
    if(!response.ok) throw new Error("API");
    const articles=await response.json();
    return Array.isArray(articles)?articles:[];
  }catch(error){return [];}
};
const stripHtml=(html)=>{
  const element=document.createElement("div");
  element.innerHTML=html;
  return element.textContent||"";
};
const renderArticles=async()=>{
  const articles=(await getArticles()).filter((article)=>currentSection==="Home"||article.section===currentSection);
  articleList.innerHTML="";
  emptyState.classList.toggle("is-hidden",articles.length>0);
  articles.forEach((article)=>{
    const card=document.createElement("article");
    card.className="news-card";
    const meta=document.createElement("div");
    meta.className="news-meta";
    meta.textContent=article.section+" - "+article.author;
    const title=document.createElement("h3");
    title.textContent=article.title;
    const summary=document.createElement("p");
    summary.textContent=article.summary||stripHtml(article.body).slice(0,150);
    card.append(meta,title,summary);
    articleList.append(card);
  });
};
const setSection=(name)=>{
  currentSection=name;
  sectionTitle.textContent=name;
  sectionMessage.textContent="La sezione "+name+" e pronta, ma non contiene ancora articoli.";
  sectionLinks.forEach((link)=>link.classList.toggle("active",link.dataset.section===name));
  renderArticles();
};
menuToggle.addEventListener("click",()=>{
  const isOpen=isSmallScreen()?siteMenu.classList.contains("is-open"):!siteMenu.classList.contains("is-hidden");
  setMenuOpen(!isOpen);
});
sectionLinks.forEach((link)=>{
  link.addEventListener("click",(event)=>{
    event.preventDefault();
    setSection(link.dataset.section);
    window.location.hash=link.getAttribute("href");
    if(isSmallScreen()) setMenuOpen(false);
  });
});
window.addEventListener("resize",()=>setMenuOpen(!isSmallScreen()));
const sectionFromHash=Array.from(sectionLinks).find((link)=>link.getAttribute("href")===window.location.hash);
setMenuOpen(!isSmallScreen());
if(sectionFromHash){setSection(sectionFromHash.dataset.section);}else{renderArticles();}
`;

const adminJs = String.raw`
const menuToggle=document.querySelector("#menu-toggle");
const siteMenu=document.querySelector("#site-menu");
const sectionLinks=document.querySelectorAll("[data-section]");
const adminSectionTitle=document.querySelector("#admin-section-title");
const addArticleButton=document.querySelector("#add-article");
const adminEmpty=document.querySelector("#admin-empty");
const adminArticles=document.querySelector("#admin-articles");
const editorModal=document.querySelector("#editor-modal");
const editorTitle=document.querySelector("#editor-title");
const closeEditor=document.querySelector("#close-editor");
const cancelEditor=document.querySelector("#cancel-editor");
const articleForm=document.querySelector("#article-form");
const articleTitle=document.querySelector("#article-title");
const articleSection=document.querySelector("#article-section");
const articleAuthor=document.querySelector("#article-author");
const articleSummary=document.querySelector("#article-summary");
const articleBody=document.querySelector("#article-body");
const toolbarButtons=document.querySelectorAll("[data-command], [data-format]");
let currentSection="Tutte le sezioni";
let editingId=null;
const isSmallScreen=()=>window.matchMedia("(max-width: 640px)").matches;
const setMenuOpen=(isOpen)=>{
  menuToggle.classList.toggle("is-active",isOpen);
  menuToggle.setAttribute("aria-expanded",String(isOpen));
  if(isSmallScreen()){
    siteMenu.classList.toggle("is-open",isOpen);
    siteMenu.classList.remove("is-hidden");
    return;
  }
  siteMenu.classList.toggle("is-hidden",!isOpen);
  siteMenu.classList.remove("is-open");
};
const getArticles=async()=>{
  const response=await fetch("/api/articles",{cache:"no-store"});
  if(!response.ok) return [];
  const articles=await response.json();
  return Array.isArray(articles)?articles:[];
};
const saveArticles=async(articles)=>{
  await fetch("/api/articles",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(articles)});
};
const stripHtml=(html)=>{
  const element=document.createElement("div");
  element.innerHTML=html;
  return element.textContent||"";
};
const visibleArticles=async()=>{
  const articles=await getArticles();
  if(currentSection==="Tutte le sezioni") return articles;
  return articles.filter((article)=>article.section===currentSection);
};
const deleteArticle=async(article)=>{
  if(!window.confirm('Vuoi eliminare "'+article.title+'"?')) return;
  const articles=await getArticles();
  await saveArticles(articles.filter((item)=>item.id!==article.id));
  renderArticles();
};
const renderArticles=async()=>{
  const articles=await visibleArticles();
  adminArticles.innerHTML="";
  adminEmpty.classList.toggle("is-hidden",articles.length>0);
  articles.forEach((article)=>{
    const card=document.createElement("article");
    card.className="admin-article-card";
    const meta=document.createElement("div");
    meta.className="news-meta";
    meta.textContent=article.section+" - "+article.author;
    const title=document.createElement("h3");
    title.textContent=article.title;
    const summary=document.createElement("p");
    summary.textContent=article.summary||stripHtml(article.body).slice(0,150);
    const actions=document.createElement("div");
    actions.className="article-actions";
    const editButton=document.createElement("button");
    editButton.className="card-action-button edit-article-button";
    editButton.type="button";
    editButton.innerHTML="&#9998;";
    editButton.setAttribute("aria-label","Modifica "+article.title);
    editButton.onclick=()=>openEditor(article);
    const deleteButton=document.createElement("button");
    deleteButton.className="card-action-button delete-article-button";
    deleteButton.type="button";
    deleteButton.textContent="Elimina";
    deleteButton.setAttribute("aria-label","Elimina "+article.title);
    deleteButton.onclick=()=>deleteArticle(article);
    actions.append(editButton,deleteButton);
    card.append(meta,title,summary,actions);
    adminArticles.append(card);
  });
};
const setSection=(name)=>{
  currentSection=name;
  adminSectionTitle.textContent=name;
  sectionLinks.forEach((link)=>link.classList.toggle("active",link.dataset.section===name));
  renderArticles();
};
const openEditor=(article=null)=>{
  editingId=article?article.id:null;
  editorTitle.textContent=article?"Modifica articolo":"Nuovo articolo";
  articleTitle.value=article?article.title:"";
  articleSection.value=article?article.section:"Politica";
  articleAuthor.value=article?article.author:"";
  articleSummary.value=article?article.summary:"";
  articleBody.innerHTML=article?article.body:"";
  editorModal.classList.remove("is-hidden");
  articleTitle.focus();
};
const closeEditorModal=()=>{
  editorModal.classList.add("is-hidden");
  editingId=null;
  articleForm.reset();
  articleBody.innerHTML="";
  addArticleButton.focus();
};
menuToggle.addEventListener("click",()=>{
  const isOpen=isSmallScreen()?siteMenu.classList.contains("is-open"):!siteMenu.classList.contains("is-hidden");
  setMenuOpen(!isOpen);
});
sectionLinks.forEach((link)=>{
  link.addEventListener("click",(event)=>{
    event.preventDefault();
    setSection(link.dataset.section);
    window.location.hash=link.getAttribute("href");
    if(isSmallScreen()) setMenuOpen(false);
  });
});
addArticleButton.onclick=()=>openEditor();
closeEditor.onclick=closeEditorModal;
cancelEditor.onclick=closeEditorModal;
toolbarButtons.forEach((button)=>{
  button.addEventListener("click",()=>{
    articleBody.focus();
    if(button.dataset.command){document.execCommand(button.dataset.command,false,null);return;}
    document.execCommand("formatBlock",false,button.dataset.format);
  });
});
articleForm.addEventListener("submit",async(event)=>{
  event.preventDefault();
  if(!articleTitle.value.trim()||!articleAuthor.value.trim()||!stripHtml(articleBody.innerHTML).trim()) return;
  const articles=await getArticles();
  const nextArticle={id:editingId||String(Date.now()),title:articleTitle.value.trim(),section:articleSection.value,author:articleAuthor.value.trim(),summary:articleSummary.value.trim(),body:articleBody.innerHTML,updatedAt:new Date().toISOString()};
  const nextArticles=editingId?articles.map((article)=>article.id===editingId?nextArticle:article):[nextArticle,...articles];
  await saveArticles(nextArticles);
  closeEditorModal();
  renderArticles();
});
document.addEventListener("keydown",(event)=>{
  if(event.key==="Escape"&&!editorModal.classList.contains("is-hidden")) closeEditorModal();
});
window.addEventListener("resize",()=>setMenuOpen(!isSmallScreen()));
const sectionFromHash=Array.from(sectionLinks).find((link)=>link.getAttribute("href")===window.location.hash);
setMenuOpen(!isSmallScreen());
if(sectionFromHash){setSection(sectionFromHash.dataset.section);}else{renderArticles();}
`;

const clientePage = page("Il Chicco", `
${header("redazione cliente", '<a class="login-link" href="/index.html">Accedi</a>')}
<main class="page-shell empty-page">
  <section class="empty-state" aria-live="polite">
    <p class="empty-label">Sezione selezionata</p>
    <h2 id="section-title">Home</h2>
    <p id="section-message">Nessun articolo pubblicato in questa pagina.</p>
  </section>
  <section class="article-list" id="article-list" aria-label="Articoli pubblicati"></section>
</main>`, `<script>${sharedClientJs}</script>`);

const adminPage = page("Admin - Il Chicco", `
${header("area admin", '<a class="login-link" href="/cliente.html">Cliente</a>')}
<main class="page-shell admin-page">
  <section class="admin-toolbar">
    <div><p class="empty-label">Gestione articoli</p><h2 id="admin-section-title">Tutte le sezioni</h2></div>
    <button class="primary" id="add-article" type="button">+ Aggiungi articolo</button>
  </section>
  <section class="admin-empty" id="admin-empty" aria-live="polite">
    <h3>Nessun articolo pubblicato.</h3>
    <p>Usa il pulsante Aggiungi articolo per creare il primo pezzo.</p>
  </section>
  <section class="admin-articles" id="admin-articles"></section>
</main>
<div class="modal is-hidden" id="editor-modal">
  <div class="modal-box">
    <header class="modal-header"><h2 id="editor-title">Nuovo articolo</h2><button class="modal-close" id="close-editor" type="button">X</button></header>
    <form id="article-form" class="form">
      <div class="editor-grid">
        <label>Titolo<input id="article-title" type="text" required></label>
        <label>Sezione<select id="article-section">${sections.map((section) => `<option>${section}</option>`).join("")}</select></label>
        <label>Autore<input id="article-author" type="text" required></label>
      </div>
      <label>Sommario<textarea id="article-summary" rows="3"></textarea></label>
      <div class="word-toolbar">
        <button type="button" data-command="bold">B</button><button type="button" data-command="italic">I</button><button type="button" data-command="underline">U</button><button type="button" data-command="insertUnorderedList">UL</button><button type="button" data-command="insertOrderedList">OL</button><button type="button" data-format="h2">H2</button><button type="button" data-format="p">P</button>
      </div>
      <div class="word-editor" id="article-body" contenteditable="true" role="textbox" aria-label="Testo articolo"></div>
      <div class="actions"><button class="secondary" id="cancel-editor" type="button">Annulla</button><button class="primary" type="submit">Salva articolo</button></div>
    </form>
  </div>
</div>`, `<script>${adminJs}</script>`);

function loadArticles() {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveArticles(articles) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(Array.isArray(articles) ? articles : [], null, 2), "utf8");
}

function send(res, status, body, type = "text/html; charset=utf-8") {
  res.writeHead(status, {"Content-Type": type, "Cache-Control": "no-store"});
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/articles") {
    if (req.method === "GET") {
      send(res, 200, JSON.stringify(loadArticles()), "application/json; charset=utf-8");
      return;
    }

    if (req.method === "POST") {
      let body = "";
      req.on("data", (chunk) => body += chunk);
      req.on("end", () => {
        try {
          saveArticles(JSON.parse(body || "[]"));
          send(res, 200, JSON.stringify({ok: true}), "application/json; charset=utf-8");
        } catch {
          send(res, 400, JSON.stringify({ok: false}), "application/json; charset=utf-8");
        }
      });
      return;
    }

    send(res, 405, "Metodo non consentito", "text/plain; charset=utf-8");
    return;
  }

  if (url.pathname === "/" || url.pathname === "/index.html") send(res, 200, loginPage);
  else if (url.pathname === "/cliente.html") send(res, 200, clientePage);
  else if (url.pathname === "/admin.html") send(res, 200, adminPage);
  else send(res, 404, "Pagina non trovata", "text/plain; charset=utf-8");
});

server.listen(PORT, HOST, () => console.log(`Il Chicco unico: http://${HOST}:${PORT}`));
