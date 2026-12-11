/* MARFA — shared language + dashboard behaviour. No server, no network. */
'use strict';

var D1 = {
  /* header + hero */
  "تخطَّ إلى المحتوى":"Skip to content",
  "مرفأ — الصفحة الرئيسية":"MARFA — home",
  "أقسام الصفحة":"Page sections",
  "المميزات":"Features",
  "الدخول":"Sign in",
  "التكاملات":"Integrations",
  "اللغات":"Runtimes",
  "تسجيل الدخول":"Sign in",
  "ابدأ الآن":"Get started",
  "قريبًا":"Coming soon",
  "شوف إزاي بتشتغل":"See how it works",
  "مثال: أمر النشر":"Example deploy command",
  /* dashboard shell */
  "أقسام الخدمة":"Service sections",
  "أقسام الإعدادات":"Settings sections",
  "قائمة لوحة التحكم":"Dashboard navigation",
  "المشاريع":"Projects",
  "قواعد البيانات":"Databases",
  "مجموعات البيئة":"Environment groups",
  "الفوترة":"Billing",
  "الإعدادات":"Settings",
  "إعدادات api":"api settings",
  "م":"M",
  "8 أقسام":"8 sections",
  "دوّر على إعداد…":"Find a setting…",
  "دوّر على إعداد":"Find a setting",
  "مفيش نتايج":"No matches",
  "نتيجة":"match",
  "نتايج":"matches",
  /* tabs + views */
  "النشر":"Deploys",
  "الأحداث":"Events",
  "اللوجز":"Logs",
  "المتغيّرات":"Environment",
  "الحوسبة":"Compute",
  "لوج تجريبي، مش متصل بخدمة حقيقية.":"A sample log, not connected to a real service.",
  "دي أحداث تجريبية من خدمة وهمية — مفيش خدمة حقيقية بتشتغل هنا.":"Sample events from a placeholder service — nothing real runs here.",
  "القيم مخزّنة مشفّرة، والتعديل بيفتح الصف في تبويب الإعدادات.":"Values are stored encrypted; editing opens the row in the Settings tab.",
  "النسخ":"Instances",
  "الخطة":"Plan",
  "التوسّع التلقائي":"Autoscaling",
  /* settings cards */
  "عام":"General",
  "البناء والنشر":"Build & deploy",
  "الدومينات المخصّصة":"Custom domains",
  "فحوصات الحالة":"Health checks",
  "الإشعارات":"Notifications",
  "منطقة الخطر":"Danger zone",
  /* rows */
  "الاسم":"Name",
  "المنطقة":"Region",
  "الفرع":"Branch",
  "نوع الخدمة":"Service type",
  "أمر البناء":"Build command",
  "أمر ما قبل النشر":"Pre-deploy command",
  "أمر التشغيل":"Start command",
  "مجلد الجذر":"Root directory",
  "النشر التلقائي":"Auto-deploy",
  "معاينات pull request":"Pull request previews",
  "آخر نشر":"Last deploy",
  "دومين Render":"Render domain",
  "مسار الفحص":"Health check path",
  "هدف الإشعارات":"Notification target",
  "فشل النشر":"Deploy failed",
  "الخدمة مش سليمة":"Service unhealthy",
  "تعليق الخدمة":"Suspend service",
  "حذف الخدمة":"Delete service",
  "الخدمة بتقف مؤقتًا":"Stops the service temporarily",
  "مش ممكن الرجوع فيه":"Cannot be undone",
  "إشعار فشل النشر":"Notify on failed deploy",
  "إشعار إن الخدمة مش سليمة":"Notify when the service is unhealthy",
  /* chips + buttons */
  "تعديل":"Edit",
  "حذف":"Delete",
  "إنشاء":"Create",
  "عرض":"View",
  "إخفاء":"Hide",
  "تحقق":"Verify",
  "تعطيل":"Disable",
  "تفعيل":"Enable",
  "تعليق":"Suspend",
  "إلغاء":"Cancel",
  "تمام":"OK",
  "حفظ التغييرات":"Save changes",
  "+ إضافة دومين":"+ Add domain",
  "+ إضافة متغيّر":"+ Add variable",
  "متأكد؟":"Sure?",
  "أيوه، احذف":"Yes, delete",
  "لأ":"No",
  "جاري الفحص…":"Checking…",
  "الفحص محلي: الدومين مسجّل هنا، لكن DNS مش بيتفحص من المتصفح.":"Local check only: the domain is recorded here, but DNS is not checked from the browser.",
  "الفحص محلي والمسار مش صالح.":"Local check only, and the path does not look valid.",
  "اتشال":"Removed",
  "اتضاف":"Added",
  "اتحفظ":"Saved",
  "الرجوع":"Undo",
  "دومين جديد":"New domain",
  "متغيّر جديد":"New variable",
  "Deploy hook جديد":"New deploy hook",
  "المتغيّرات بتتعدل من تبويب الإعدادات.":"Environment variables are edited in the Settings tab.",
  "أوامر البناء والنشر":"Build and deploy commands",
  "منطقة الخطر":"Danger zone",
  "قائمة + New":"+ New menu",
  "خدمة جديدة":"New service",
  "قاعدة بيانات جديدة":"New database",
  "مجموعة بيئة جديدة":"New environment group",
  "إنشاء خدمة حقيقية محتاج سيرفر — مفيش سيرفر متوصل بالصفحة دي.":"Creating a real service needs a server, and this page has none connected.",
  "الموقع ده واجهة بس: مفيش سيرفر ولا نشر حقيقي ورا البانل.":"This site is a front end only: there is no server or real deploy behind the panel."
};
var D2 = {
  /* mini windows */
  "الفريق والصلاحيات":"Team & roles",
  "كمّل بـ GitHub":"Continue with GitHub",
  "كمّل بـ Google":"Continue with Google",
  "كمّل بالإيميل":"Continue with email",
  "أو":"or",
  "دعوة بالإيميل، وكل دور بيشوف اللي يخصه بس.":"Invite by email; each role sees only what it needs.",
  /* features */
  "اللي بيهم: ترفع وتشتغل.":"What matters: you ship, it runs.",
  "أي لغة، أي فريمورك":"Any language, any framework",
  "قاعدة بيانات جوه المشروع":"Database inside the project",
  "رجوع في ثانية":"Rollback in a second",
  /* how */
  "تلات خطوات. من الريبو للّينك.":"Three steps. From repo to link.",
  "مفيش إعدادات توزّعها على عشر شاشات. التلات خطوات دول هما كل اللي بينك وبين موقع شغال.":"No settings spread across ten screens. These three steps are all that stand between you and a live site.",
  "بنبني في حاوية معزولة":"We build in an isolated container",
  /* access */
  "الدخول والصلاحيات.":"Sign-in and permissions.",
  "تدخل بالحساب اللي بتستخدمه أصلاً، وتدعو فريقك بصلاحيات محددة لكل واحد — من غير باسورد جديد ولا حسابات زيادة.":"Sign in with the account you already use, and invite your team with a role for each — no new password, no extra accounts.",
  "أعضاء وصلاحيات":"Members and roles",
  "كل دور بيشوف اللي يخصه":"Each role sees what it needs",
  "تدعو أعضاء الفريق بالإيميل، وتحدد لكل واحد دوره: مالك، مطوّر، أو مشاهد.":"Invite teammates by email and give each one a role: owner, developer, or viewer.",
  "المشاهد بيشوف الحالة واللوجز من غير ما ينشر. المطوّر بينشر ويرجع نسخة قديمة، من غير ما يلمس إعدادات الفريق أو الفواتير.":"A viewer sees status and logs without deploying. A developer deploys and rolls back, without touching team settings or billing.",
  /* stacks */
  "بتشغّل اللي انت بتكتبه بيه.":"Runs whatever you write in.",
  "مش محتاجين نضيف دعم لكل لغة لوحدها — الحاوية بتشيل أي حاجة. دي أشهر اللي بتشتغل عليها.":"We do not add language support one by one — the container takes anything. These are the most common.",
  "عندك لغة مش في القايمة؟ لو بتشتغل في حاوية، فهي مدعومة.":"Your language not on the list? If it runs in a container, it is supported.",
  /* integrations */
  "بيتكامل مع اللي بتشتغل بيه.":"Works with what you already use.",
  "من الريبو لحد قاعدة البيانات والدومين، كله في مكان واحد — من غير ما تلف بين خمس أدوات.":"From the repo to the database and the domain, all in one place — no hopping between five tools.",
  "قاعدة بيانات جوه نفس المشروع، على شبكة داخلية مقفولة، ونسخ احتياطي يومي وأمر استرجاع.":"A database inside the same project, on a closed private network, with daily backups and a restore command.",
  "النشر والمراقبة":"Deploy & monitor",
  "كل فرع بياخد نسخة تجريبية بلينك خاص، وكل نشر بيتسجل ويقدر يترجع منه في ثانية.":"Every branch gets a preview with its own link, and every deploy is logged and can be rolled back in a second.",
  "دومين مخصص":"Custom domain",
  "دومين فرعي":"Subdomain",
  "تحويل لـ HTTPS":"Force HTTPS",
  /* CTA + footer */
  "جاهز ترفع أول مشروع؟":"Ready to ship your first project?",
  "إزاي بتشتغل":"How it works",
  "مرفأ لسه في مراحلها الأولى، والصفحة دي بتوصّف اللي بنبنيه.":"MARFA is early, and this page describes what we are building.",
  /* signup */
  "أنشئ حسابك في MARFA":"Create your MARFA account",
  "حساب واحد لكل المشاريع.":"One account for every project.",
  "البريد الإلكتروني":"Email address",
  "متابعة بالبريد":"Continue with email",
  "بالمتابعة أنت موافق على شروط الاستخدام وسياسة الخصوصية.":"By continuing you agree to the terms of use and the privacy policy.",
  "لديك حساب بالفعل؟":"Already have an account?",
  "تسجيل الدخول بالبريد مش مفعّل لسه.":"Email sign-in is not enabled yet.",
  "استخدم GitHub أو Google دلوقتي.":"Use GitHub or Google for now.",
  "رجوع":"Back",
  "اللغة":"Language"
  ,
  "لوحة تحكم مرفأ: صفحة إعدادات الخدمة":"MARFA dashboard: service settings",
  "لوحة تحكم مرفأ: صفحة إعدادات الخدمة. قائمة جانبية على اليمين فيها المشاريع وقواعد البيانات ومجموعات البيئة والفوترة والإعدادات، وتحتها إعدادات الخدمة بتسعة أقسام: عام، البناء والنشر، النشر، الدومينات المخصّصة، فحوصات الحالة، المتغيّرات، الإشعارات، منطقة الخطر. الجزء الرئيسي فيه كارت لكل قسم، وكل كارت فيه صفوف: اسم الإعداد وقيمته الحالية وزرار تعديل أو حذف أو سويتش، وبعض الصفوف بتفتح على حقل إدخال وزرار حفظ التغييرات.":"MARFA dashboard: the service settings page. A sidebar holds projects, databases, environment groups, billing and settings, with the service settings sections under it, and the main pane has one card per section with rows showing the setting name, its current value, and an edit, delete or switch control."
  ,
  "من غير كارت":"No card",
  "تبدأ من غير بيانات دفع. مفيش فيزا في الأول عشان تجرّب، ومفيش رسالة «أضف طريقة دفع» قبل ما تشوف حاجة شغالة.":"Start without payment details. No card to try it, and no \u201cadd a payment method\u201d wall before you see something running.",
  "كل نسخة منشورة بتفضل محفوظة. لو حاجة باظت، بترجع لآخر نسخة شغالة بأمر واحد، والموقع بيفضل شغال أثناء الرجوع.":"Every deploy is kept. If something breaks, one command takes you back to the last working version, and the site stays up while it rolls back.",
  "اختار الريبو والفرع. مرفأ بيقرأ المشروع ويقترح أمر البناء لوحده، وتقدر تعدّله قبل أول نشر.":"Pick the repo and the branch. MARFA reads the project and suggests a build command, and you can change it before the first deploy."
  ,
  "متابعة عبر GitHub":"Continue with GitHub",
  "متابعة عبر Google":"Continue with Google",
  "حساب جديد":"New account",
  "إنشاء الحساب":"Create account",
  "الاسم":"Name",
  "الاسم (اختياري)":"Name (optional)",
  "كلمة المرور":"Password",
  "8 حروف على الأقل.":"At least 8 characters.",
  "تسجيل الخروج":"Sign out"
};
var DICT={},k;
for(k in D1) DICT[k]=D1[k];
for(k in D2) DICT[k]=D2[k];

var TITLES={
  index:{ar:"مرفأ — استضافة للتطبيقات من غير كارت",en:"MARFA — hosting for apps, no card"},
  signup:{ar:"أنشئ حسابك — مرفأ",en:"Create your account — MARFA"}
};
var PAGE=document.body.getAttribute("data-page")||"index";
var LSKEY="marfa.state.v1";
var state={};
try{ state=JSON.parse(localStorage.getItem(LSKEY)||"{}")||{}; }catch(e){ state={}; }
function saveState(){ try{ localStorage.setItem(LSKEY,JSON.stringify(state)); }catch(e){} }
function t(ar){ return state.lang==="en" ? (DICT[ar]||ar) : ar; }

var textNodes=[], htmlNodes=[], attrNodes=[];

function collect(){
  var skip=".lang-sw,.brand-name,.top-brand,script,style,noscript";
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null,false), n;
  while((n=w.nextNode())){
    var p=n.parentNode;
    if(!p||!p.closest||p.closest(skip)) continue;
    var raw=n.nodeValue, tr=raw.trim();
    if(tr&&DICT[tr]!==undefined) textNodes.push([n,raw,tr]);
  }
  var els=document.body.querySelectorAll("[data-en],[data-en-html]");
  for(var i=0;i<els.length;i++){
    var el=els[i];
    if(el.hasAttribute("data-en-html")) htmlNodes.push([el,"html",el.innerHTML,el.getAttribute("data-en-html")]);
    else htmlNodes.push([el,"text",el.textContent,el.getAttribute("data-en")]);
  }
  var attrs=["placeholder","aria-label","title","alt"];
  var all=document.body.querySelectorAll("[placeholder],[aria-label],[title],[alt]");
  for(var j=0;j<all.length;j++){
    for(var a=0;a<attrs.length;a++){
      var v=all[j].getAttribute(attrs[a]);
      if(v&&DICT[v.trim()]!==undefined) attrNodes.push([all[j],attrs[a],v,v.trim()]);
    }
  }
}

function applyLang(lang){
  state.lang=(lang==="en")?"en":"ar";
  saveState();
  var en=state.lang==="en";
  var root=document.documentElement;
  root.setAttribute("lang",en?"en":"ar");
  root.setAttribute("dir",en?"ltr":"rtl");
  root.setAttribute("data-lang",en?"en":"ar");
  var i;
  for(i=0;i<textNodes.length;i++){
    var tn=textNodes[i], raw=tn[1], tr=tn[2];
    tn[0].nodeValue = en ? raw.replace(tr,DICT[tr]) : raw;
  }
  for(i=0;i<htmlNodes.length;i++){
    var hn=htmlNodes[i];
    if(hn[1]==="html"){ hn[0].innerHTML = en?hn[3]:hn[2]; }
    else { hn[0].textContent = en?hn[3]:hn[2]; }
  }
  for(i=0;i<attrNodes.length;i++){
    var an=attrNodes[i];
    an[0].setAttribute(an[1], en?DICT[an[3]]:an[2]);
  }
  if(TITLES[PAGE]) document.title=TITLES[PAGE][en?"en":"ar"];
  var sws=document.querySelectorAll(".lang-sw [data-lang]");
  for(i=0;i<sws.length;i++){
    var on=sws[i].getAttribute("data-lang")===state.lang;
    sws[i].classList.toggle("on",on);
    sws[i].setAttribute("aria-pressed",on?"true":"false");
  }
  if(window.MARFA_render) window.MARFA_render();
}

function noticeFor(el){
  var v=el.closest?el.closest(".view"):null;
  var box=v?v.querySelector("[data-notice]"):document.querySelector("[data-notice]");
  return box;
}
function showNotice(el,msg){
  var box=noticeFor(el);
  if(!box) return;
  box.hidden=false;
  box.textContent=msg;
  box.classList.add("on");
}

function initLang(){
  collect();
  var sws=document.querySelectorAll(".lang-sw [data-lang]");
  for(var i=0;i<sws.length;i++){
    sws[i].addEventListener("click",function(e){
      e.preventDefault();
      applyLang(this.getAttribute("data-lang"));
    });
  }
  applyLang(state.lang==="en"?"en":"ar");
}
window.MARFA_T=t;
window.MARFA_notice=showNotice;
window.MARFA_state=state;
window.MARFA_save=saveState;
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initLang);
else initLang();
(function(){
var D3={
  "قيمة جديدة":"New value",
  "اتحفظ":"Saved",
  "اتشال":"Removed",
  "اتضاف":"Added",
  "الفحص محلي: الدومين مسجّل هنا، لكن DNS مش بيتفحص من المتصفح.":"Local check only: the domain is recorded here, but DNS is not checked from the browser.",
  "الفحص محلي: المسار متسجّل، لكن مفيش سيرفر بيتفحص.":"Local check only: the path is recorded, but no server is being probed.",
  "قيمة الإعداد":"Setting value",
  "مفيش نتايج":"No matches"
};
function tt(ar){
  var en=window.MARFA_state&&window.MARFA_state.lang==="en";
  if(!en) return ar;
  return D3[ar]||window.MARFA_T(ar);
}
var state=window.MARFA_state, save=window.MARFA_save;

var panel=document.querySelector(".win-main");
/* The sidebar, the search box and the + New button live outside .win-main,
   inside the .win shell. Scope those lookups to the shell so they actually
   get their handlers attached. */
var shell=document.querySelector(".win")||document;
if(!panel){ initSignup(); return; }

function q(s,c){ return (c||panel).querySelector(s); }
function qa(s,c){ return Array.prototype.slice.call((c||panel).querySelectorAll(s)); }
function rowById(id){ return panel.querySelector('[data-row="'+id+'"]'); }

/* ---------- views ---------- */
var views=qa(".view");
function showView(name){
  views.forEach(function(v){ v.hidden=v.getAttribute("data-view")!==name; });
  qa(".tab").forEach(function(b){
    var on=b.getAttribute("data-tab")===name;
    b.classList.toggle("on",on);
    b.setAttribute("aria-selected",on?"true":"false");
  });
  var nav=q(".set-nav-m");
  if(nav) nav.classList.toggle("hide",name!=="settings");
  if(name==="settings") setActive(currentCard());
}
qa(".tab").forEach(function(b){
  b.addEventListener("click",function(){ showView(this.getAttribute("data-tab")); });
});

/* ---------- settings sub-nav ---------- */
var cards=qa("[data-card]");
function setActive(id){
  qa("[data-goto]",shell).forEach(function(b){ b.classList.toggle("on",b.getAttribute("data-goto")===id); });
}
function currentCard(){
  var best=cards.length?cards[0].getAttribute("data-card"):null, top=1e9;
  cards.forEach(function(c){
    var r=c.getBoundingClientRect();
    if(r.top<190 && r.top>-1e6){ if(190-r.top<top){ top=190-r.top; best=c.getAttribute("data-card"); } }
  });
  return best;
}
qa("[data-goto]",shell).forEach(function(b){
  b.addEventListener("click",function(){
    var id=this.getAttribute("data-goto");
    showView("settings");
    var card=document.getElementById("card-"+id);
    if(card) card.scrollIntoView({behavior:"smooth",block:"start"});
    setActive(id);
  });
});
var ticking=false;
window.addEventListener("scroll",function(){
  if(ticking) return;
  ticking=true;
  requestAnimationFrame(function(){
    ticking=false;
    var sv=q('.view[data-view="settings"]');
    if(sv && !sv.hidden) setActive(currentCard());
  });
},{passive:true});

/* ---------- row values ---------- */
function dots(){ return "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"; }
function paint(row,val){
  row.setAttribute("data-val",val);
  var el=row.querySelector("[data-val-el]");
  if(!el) return;
  el.textContent=row.getAttribute("data-mask")?dots():val;
}
function closeEditor(row){
  var ed=row.querySelector(".sedit");
  if(ed) ed.remove();
  row.classList.remove("editing");
}
function openEdit(row){
  if(!row||row.querySelector(".sedit")) return;
  var id=row.getAttribute("data-row");
  var cur=state.values&&state.values[id]!==undefined?state.values[id]:row.getAttribute("data-val")||"";
  var masked=row.getAttribute("data-mask");
  var hint=row.getAttribute("data-hint");
  var box=document.createElement("div");
  box.className="sedit";
  var html="";
  if(hint) html+='<span class="sedit-f">'+tt(hint)+"</span>";
  html+='<input type="text" value="'+(masked?"":cur.replace(/"/g,"&quot;"))+'" placeholder="'+tt(masked?"قيمة جديدة":"قيمة الإعداد")+'" aria-label="'+tt(row.querySelector(".srow-n").textContent.trim())+'">';
  html+='<div class="sedit-b"><button class="sbtn mute" type="button" data-act="cancel">'+tt("إلغاء")+'</button><button class="sbtn save" type="button" data-act="save">'+tt("حفظ التغييرات")+"</button></div>";
  box.innerHTML=html;
  row.appendChild(box);
  row.classList.add("editing");
  var inp=box.querySelector("input");
  if(inp){ inp.focus(); inp.select&&inp.select(); }
}
function flash(row,msg){
  var f=document.createElement("span");
  f.className="flash";
  f.textContent=msg;
  row.appendChild(f);
  setTimeout(function(){ f.remove(); },1400);
}

/* ---------- delete with inline confirm ---------- */
function askDelete(row){
  var a=row.querySelector(".srow-a");
  if(!a||a.querySelector(".cmsg")) return;
  a.setAttribute("data-saved",a.innerHTML);
  a.innerHTML='<span class="cmsg">'+tt("متأكد؟")+'</span><button class="sbtn danger" type="button" data-act="del-yes">'+tt("أيوه، احذف")+'</button><button class="sbtn mute" type="button" data-act="del-no">'+tt("لأ")+"</button>";
  a.classList.add("confirm");
}
function doDelete(row){
  var id=row.getAttribute("data-row");
  if(row.hasAttribute("data-added")){
    state.added=(state.added||[]).filter(function(a){ return a.id!==id; });
  }else{
    state.deleted=state.deleted||[];
    if(state.deleted.indexOf(id)<0) state.deleted.push(id);
  }
  save();
  row.hidden=true;
}
function undoDelete(row){
  var a=row.querySelector(".srow-a");
  if(a&&a.getAttribute("data-saved")!==null){
    a.innerHTML=a.getAttribute("data-saved");
    a.removeAttribute("data-saved");
    a.classList.remove("confirm");
  }
}

/* ---------- verify ---------- */
function runVerify(row,btn){
  var id=row.getAttribute("data-row");
  var old=row.querySelector(".vres");
  if(old) old.remove();
  var val=row.getAttribute("data-check")||(state.values&&state.values[id])||row.getAttribute("data-val")||"";
  btn.disabled=true;
  btn.textContent=tt("جاري الفحص…");
  var res=document.createElement("div");
  res.className="vres checking";
  res.textContent=tt("جاري الفحص…");
  row.appendChild(res);
  setTimeout(function(){
    btn.disabled=false;
    btn.textContent=tt("تحقق");
    res.classList.remove("checking");
    var ok=/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(val.trim());
    res.classList.add(ok?"ok":"bad");
    res.textContent=tt(ok?"الفحص محلي: الدومين مسجّل هنا، لكن DNS مش بيتفحص من المتصفح.":"الفحص محلي والمسار مش صالح.");
  },900);
}

/* ---------- create rows ---------- */
var seq=Date.now()%1000;
function makeRow(kind,id,label,val,masked){
  var row=document.createElement("div");
  row.className="srow";
  row.setAttribute("data-row",id);
  row.setAttribute("data-added","1");
  row.setAttribute("data-val",val);
  if(masked) row.setAttribute("data-mask","1");
  row.innerHTML='<span class="srow-l"><span class="srow-n"></span><span class="srow-v" data-val-el></span></span><span class="srow-a"><button class="sbtn mute" type="button" data-act="reveal">'+tt("عرض")+'</button><button class="sbtn mute" type="button" data-act="del">'+tt("حذف")+"</button></span>";
  row.querySelector(".srow-n").textContent=tt(label);
  var el=row.querySelector("[data-val-el]");
  el.textContent=masked?dots():val;
  return row;
}
function addRow(addable){
  var kind=addable.getAttribute("data-addable");
  var card=addable.closest(".scard")||addable.parentNode;
  seq+=1;
  var id=kind+"-"+seq;
  var label,val,masked=false;
  if(kind==="domain"){ label="دومين جديد"; val="new"+seq+".example.com"; }
  else if(kind==="variable"){ label="متغيّر جديد"; val="NEW_VAR_"+seq; masked=true; }
  else { label="Deploy hook جديد"; val="https://api.onmarfa.app/deploy/"+seq.toString(36)+"x7"; }
  state.added=state.added||[];
  state.added.push({id:id,kind:kind,label:label,val:val,masked:masked,card:(card.getAttribute("data-card")||"")});
  save();
  var row=makeRow(kind,id,label,val,masked);
  card.insertBefore(row,addable);
  flash(row,tt("اتضاف"));
}
/* The "+ Add domain / variable / hook" buttons had no listener at all. */
qa("[data-addable]").forEach(function(b){
  b.addEventListener("click",function(){ addRow(this); });
});

/* ---------- reveal ---------- */
function reveal(row,btn){
  var more=row.querySelector(".row-more");
  if(more){ more.remove(); btn.textContent=tt("عرض"); return; }
  var id=row.getAttribute("data-row");
  var val=(state.values&&state.values[id])||row.getAttribute("data-val")||"";
  var d=document.createElement("div");
  d.className="row-more";
  if(row.hasAttribute("data-mask")) d.textContent=dots()+"  "+val;
  else if(row.getAttribute("data-row")==="lastdeploy") d.textContent="7eb0b8e \u00b7 main \u00b7 build 38s \u00b7 health check ok \u00b7 live";
  else d.textContent=val;
  row.appendChild(d);
  btn.textContent=tt("إخفاء");
}

/* ---------- workspace nav ---------- */
qa("[data-nav]",shell).forEach(function(b){
  b.addEventListener("click",function(){
    window.MARFA_notice(b,tt("الموقع ده واجهة بس: مفيش سيرفر ولا نشر حقيقي ورا البانل."));
  });
});

/* ---------- one click handler ---------- */
panel.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("[data-act]"):null;
  if(!btn) return;
  var row=btn.closest(".srow");
  var act=btn.getAttribute("data-act");
  if(act==="edit") openEdit(row);
  else if(act==="cancel") closeEditor(row);
  else if(act==="save"){
    var inp=row.querySelector(".sedit input");
    var id=row.getAttribute("data-row");
    if(inp){
      state.values=state.values||{};
      state.values[id]=inp.value;
      save();
      paint(row,inp.value);
    }
    closeEditor(row);
    flash(row,tt("اتحفظ"));
  }
  else if(act==="del") askDelete(row);
  else if(act==="del-no") undoDelete(row);
  else if(act==="del-yes") doDelete(row);
  else if(act==="verify") runVerify(row,btn);
  else if(act==="reveal") reveal(row,btn);
  else if(act==="toggle-off"){
    var rid=row.getAttribute("data-row");
    var el=row.querySelector("[data-val-el]");
    var off=el.textContent.trim()!=="disabled";
    state.values=state.values||{};
    state.values[rid]=off?"disabled":"api.onmarfa.app";
    save();
    el.textContent=off?"disabled":"api.onmarfa.app";
    el.classList.toggle("ok",!off);
    btn.textContent=tt(off?"تفعيل":"تعطيل");
  }
  else if(act==="suspend"||act==="destroy"){
    window.MARFA_notice(btn,tt("الموقع ده واجهة بس: مفيش سيرفر ولا نشر حقيقي ورا البانل."));
  }
});

/* ---------- switches ---------- */
panel.addEventListener("change",function(e){
  var sw=e.target.closest?e.target.closest("[data-switch]"):null;
  if(!sw) return;
  var id=sw.getAttribute("data-switch");
  state.switches=state.switches||{};
  state.switches[id]=sw.checked;
  save();
  var row=sw.closest(".srow");
  if(row){ var el=row.querySelector("[data-val-el]"); if(el) el.textContent=sw.checked?"on":"off"; }
});
/* ---------- persisted state ---------- */
function render(){
  var i;
  (state.deleted||[]).forEach(function(id){
    var r=rowById(id);
    if(r) r.hidden=true;
  });
  Object.keys(state.values||{}).forEach(function(id){
    var r=rowById(id);
    if(r&&!r.hasAttribute("data-added")) paint(r,state.values[id]);
  });
  Object.keys(state.switches||{}).forEach(function(id){
    var s=panel.querySelector('[data-switch="'+id+'"]');
    if(!s) return;
    s.checked=!!state.switches[id];
    var row=s.closest(".srow");
    if(row){ var el=row.querySelector("[data-val-el]"); if(el) el.textContent=s.checked?"on":"off"; }
  });
  qa("[data-added]").forEach(function(r){ r.remove(); });
  (state.added||[]).forEach(function(a){
    var card=document.querySelector('[data-card="'+a.card+'"]');
    if(!card) return;
    var add=card.querySelector("[data-addable]");
    var row=makeRow(a.kind,a.id,a.label,a.val,a.masked);
    if(add) card.insertBefore(row,add); else card.appendChild(row);
  });
  var offBtn=panel.querySelector('[data-row="domain-onsite"] [data-act="toggle-off"]');
  if(offBtn){
    var v=(state.values&&state.values["domain-onsite"])||"api.onmarfa.app";
    offBtn.textContent=tt(v==="disabled"?"تفعيل":"تعطيل");
  }
  relabelDynamic();
}
/* Labels built at click time by tt() keep the old language after a switch.
   Rebuild the dynamic bits so they follow the new language. */
function relabelDynamic(){
  qa(".flash").forEach(function(f){ f.remove(); });
  qa(".vres").forEach(function(v){
    var row=v.closest(".srow"); v.remove();
    var b=row&&row.querySelector('[data-act="verify"]');
    if(b){ b.disabled=false; b.textContent=tt("تحقق"); }
  });
  qa(".srow-a.confirm").forEach(function(a){
    var row=a.closest(".srow");
    if(row){ undoDelete(row); askDelete(row); }
  });
  qa(".row-more").forEach(function(m){
    var row=m.closest(".srow"); m.remove();
    var b=row&&row.querySelector('[data-act="reveal"]');
    if(b) reveal(row,b);
  });
  qa(".sedit").forEach(function(ed){
    var row=ed.closest(".srow"); if(!row) return;
    var inp=ed.querySelector("input"); var val=inp?inp.value:"";
    closeEditor(row); openEdit(row);
    var n=row.querySelector(".sedit input");
    if(n&&val) n.value=val;
  });
}
window.MARFA_render=render;

/* ---------- search ---------- */
var sInput=shell.querySelector("[data-search]");
function emptyEl(){
  var e=panel.querySelector(".search-empty");
  if(!e){
    e=document.createElement("p");
    e.className="vnote search-empty";
    var cardsEl=panel.querySelector(".scards");
    if(cardsEl) cardsEl.parentNode.insertBefore(e,cardsEl);
  }
  return e;
}
function filterRows(qs){
  showView("settings");
  var low=qs.toLowerCase();
  var any=false;
  qa('.view[data-view="settings"] .scard').forEach(function(card){
    var shown=0;
    qa(".srow",card).forEach(function(row){
      if(row.hasAttribute("data-addable")) return;
      var hit=!low||row.textContent.toLowerCase().indexOf(low)>=0;
      row.classList.toggle("filt",!hit);
      if(hit) shown++;
    });
    card.classList.toggle("filt",shown===0);
    if(shown>0) any=true;
  });
  var e=emptyEl();
  e.hidden=!!any||!low;
  if(!any&&low) e.textContent=tt("مفيش نتايج");
}
if(sInput){
  sInput.addEventListener("input",function(){ filterRows(this.value.trim()); });
  document.addEventListener("keydown",function(e){
    if((e.metaKey||e.ctrlKey)&&(e.key==="k"||e.key==="K")){
      e.preventDefault();
      sInput.focus();
    }
  });
}

/* ---------- + New menu ---------- */
var newBtn=shell.querySelector("[data-new]");
var newMenu=shell.querySelector("[data-newmenu]");
if(newBtn&&newMenu){
  newBtn.addEventListener("click",function(e){
    e.stopPropagation();
    newMenu.hidden=!newMenu.hidden;
  });
  document.addEventListener("click",function(){ newMenu.hidden=true; });
  qa("[data-newitem]",newMenu).forEach(function(b){
    b.addEventListener("click",function(e){
      e.stopPropagation();
      newMenu.hidden=true;
      window.MARFA_notice(newBtn,tt("إنشاء خدمة حقيقية محتاج سيرفر — مفيش سيرفر متوصل بالصفحة دي."));
    });
  });
}

/* ---------- signup page: email + password ---------- */
function initSignup(){
  var form=document.getElementById("email-form");
  if(!form) return;

  var mode="signup", busy=false;
  var err=document.getElementById("form-err");
  var submit=document.getElementById("email-submit");
  var nameField=document.getElementById("name-field");
  var nameInput=document.getElementById("name");
  var mail=document.getElementById("mail");
  var pw=document.getElementById("pw");
  var hint=document.getElementById("pw-hint");
  var altText=document.getElementById("alt-text");
  var altSwitch=document.getElementById("alt-switch");
  var h1=document.querySelector(".card h1");
  var sub=document.querySelector(".card .sub");
  var tabs=[document.getElementById("mode-signup"),document.getElementById("mode-signin")];

  var COPY={
    signup:{
      ar:{h1:"أنشئ حسابك في MARFA",sub:"حساب واحد لكل المشاريع.",submit:"إنشاء الحساب",altText:"لديك حساب بالفعل؟",altSwitch:"تسجيل الدخول",ac:"new-password",working:"بنعمل الحساب…"},
      en:{h1:"Create your MARFA account",sub:"One account for every project.",submit:"Create account",altText:"Already have an account?",altSwitch:"Sign in",ac:"new-password",working:"Creating account…"}
    },
    signin:{
      ar:{h1:"تسجيل الدخول إلى MARFA",sub:"أهلاً بيك تاني.",submit:"تسجيل الدخول",altText:"معندكش حساب؟",altSwitch:"اعمل حساب جديد",ac:"current-password",working:"بندخّلك…"},
      en:{h1:"Sign in to MARFA",sub:"Welcome back.",submit:"Sign in",altText:"No account yet?",altSwitch:"Create one",ac:"current-password",working:"Signing in…"}
    }
  };

  var MSG={
    invalid_email:{ar:"الإيميل مش صحيح. اكتبه بالشكل name@example.com.",en:"That email doesn't look right. Write it as name@example.com."},
    weak_password:{ar:"كلمة المرور لازم 8 حروف على الأقل.",en:"The password needs at least 8 characters."},
    invalid_password:{ar:"كلمة المرور طويلة أوي.",en:"That password is too long."},
    invalid_input:{ar:"اكتب الإيميل وكلمة المرور.",en:"Enter the email and the password."},
    invalid_credentials:{ar:"البريد أو كلمة المرور غير صحيحة.",en:"Wrong email or password."},
    email_taken:{ar:"في حساب بالإيميل ده بالفعل. بدّل لتسجيل الدخول.",en:"That email already has an account. Switch to sign in."},
    too_many_attempts:{ar:"محاولات كتير. استنى ربع ساعة وجرب تاني.",en:"Too many attempts. Wait 15 minutes and try again."},
    storage_failed:{ar:"مش قادرين نحفظ الحساب دلوقتي. جرب تاني.",en:"We couldn't save the account just now. Try again."},
    invalid_body:{ar:"مش قادرين نقرا البيانات. جرب تاني.",en:"We couldn't read that. Try again."},
    network:{ar:"الاتصال قطع. جرب تاني.",en:"The connection dropped. Try again."}
  };

  function lang(){ return (window.MARFA_state&&window.MARFA_state.lang==="en")?"en":"ar"; }
  function copy(){ return COPY[mode][lang()]; }
  function message(code,data){
    if(code==="use_oauth"){
      var names=((data&&data.providers)||[]).map(function(p){ return p==="google"?"Google":p==="github"?"GitHub":p; });
      var who=names.length?names.join(" / "):"GitHub / Google";
      return lang()==="en"
        ? "That email signs in with "+who+". Use the "+who+" button above."
        : "الإيميل ده مسجّل بـ "+who+". استخدم الزرار اللي فوق.";
    }
    var m=MSG[code]||MSG.invalid_body;
    return m[lang()]||m.ar;
  }
  function showError(text){ err.textContent=text; err.hidden=false; }
  function clearError(){ err.hidden=true; err.textContent=""; }

  function paint(){
    var c=copy();
    if(h1) h1.textContent=c.h1;
    if(sub) sub.textContent=c.sub;
    submit.textContent=c.submit;
    altText.textContent=c.altText;
    altSwitch.textContent=c.altSwitch;
    pw.setAttribute("autocomplete",c.ac);
    nameField.hidden = mode!=="signup";
    hint.hidden = mode!=="signup";
    for(var i=0;i<tabs.length;i++){
      var b=tabs[i];
      if(!b) continue;
      var on=b.getAttribute("data-mode")===mode;
      b.classList.toggle("on",on);
      b.setAttribute("aria-selected",on?"true":"false");
    }
  }

  function setMode(next){
    if(next===mode) return;
    mode=next;
    pw.value="";
    clearError();
    paint();
    if(mail&&mail.value&&pw.focus) pw.focus();
  }

  for(var i=0;i<tabs.length;i++){
    (function(b){
      if(!b) return;
      b.addEventListener("click",function(e){ e.preventDefault(); setMode(b.getAttribute("data-mode")); });
    })(tabs[i]);
  }
  if(altSwitch) altSwitch.addEventListener("click",function(e){
    e.preventDefault();
    setMode(mode==="signup"?"signin":"signup");
  });

  form.addEventListener("submit",function(e){
    e.preventDefault();
    if(busy) return;
    clearError();
    var email=(mail.value||"").trim();
    var pass=pw.value||"";
    var nm=(nameInput&&nameInput.value||"").trim();
    if(!email||email.indexOf("@")<1||email.indexOf(".")<0) return showError(message("invalid_email"));
    if(mode==="signup"&&pass.length<8) return showError(message("weak_password"));
    if(!pass) return showError(message("invalid_input"));

    busy=true;
    submit.disabled=true;
    submit.textContent=copy().working;
    var payload = mode==="signup" ? {name:nm,email:email,password:pass} : {email:email,password:pass};
    fetch(mode==="signup"?"/api/signup":"/api/signin",{
      method:"POST",
      credentials:"same-origin",
      headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify(payload)
    }).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){ return {ok:r.ok,data:d||{}}; });
    }).then(function(out){
      if(out.ok){ window.location.href="/app.html"; return; }
      busy=false; submit.disabled=false; submit.textContent=copy().submit;
      showError(message(out.data.error,out.data));
    }).catch(function(){
      busy=false; submit.disabled=false; submit.textContent=copy().submit;
      showError(message("network"));
    });
  });

  window.MARFA_render=paint;
  paint();
}


/* ---------- signed-in chip (server truth, never localStorage) ---------- */
function initSession(){
  var box=document.getElementById("session");
  if(!box) return;
  fetch("/api/me",{credentials:"same-origin",headers:{"Accept":"application/json"}}).then(function(r){
    return r.ok? r.json(): null;
  }).then(function(d){
    if(!d||!d.email&&!d.name) return;
    var name=d.name||d.email||"", mail=d.email||"";
    var av=document.getElementById("s-av");
    if(av){
      av.textContent=(name.trim().charAt(0)||"?").toUpperCase();
      av.title=(d.provider==="google")?"Google":(d.provider==="email")?"Email":"GitHub";
      av.setAttribute("data-provider",d.provider||"");
    }
    var n=document.getElementById("s-name"); if(n){ n.textContent=name; n.title=name; }
    var m=document.getElementById("s-mail"); if(m){ m.textContent=mail; m.title=mail; }
    box.hidden=false; box.classList.add("on");
    // Signed in, the two header buttons (sign in / start now) are noise.
    var acts=document.querySelectorAll(".bar-actions > a.btn");
    for(var i=0;i<acts.length;i++) acts[i].style.display="none";
  }).catch(function(){});
}

/* ---------- boot ---------- */
function boot(){
  render();
  showView("settings");
  setActive("general");
}
initSession();
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot);
else boot();
})();
