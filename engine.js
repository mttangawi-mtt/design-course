/* ==========================================================================
   التصميم v3 — script.js
   ملاحظات للبشر والذكاء الاصطناعي:
   - المحتوى التعليمي الأصلي في DATA أسفل هذا التعليق (يُدمج من content/*.json
     وقت البناء؛ عدّل الدرس ببحث id مثل "basics-1").
   - مفاتيح localStorage لا تتغير أبدًا حتى لا يضيع تقدم المستخدمين:
       arabic-design-course-prefs / arabic-design-course-progress
     (نفس مفاتيح v2). التقدم بالإكمال فقط، لا XP.
   - كل درس مقسّم إلى ٦ مراحل تُعرض واحدة في كل مرة (لا صفحة واحدة طويلة):
     ١ الهدف والمفهوم (+لماذا يهم)، ٢ مثال بصري (شاشتا هاتف قبل/بعد أو جدول
     حقيقي أو تدفق أو مخطط Figma موسوم كمخطط لا لقطة)، ٣ كيف تطبّقه،
     ٤ انتبه، ٥ مهمة صغيرة داخل الموقع، ٦ اختبار سيناريو — والمهمة والاختبار
     بخيار «عرض الإجابة». تنقّل «السابق/التالي» وشريط «المرحلة x من ٦» أعلى
     الدرس، وزر الإنهاء في المرحلة الأخيرة فقط يعلّم الإكمال وينقل للدرس التالي.
   - Vanilla JS فقط، بلا مكتبات.
   ========================================================================== */
"use strict";
const DATA = /*__DATA__*/null;
const PREF_KEY = "arabic-design-course-prefs";
const LS_KEY = "arabic-design-course-progress";
const LS_KEY_LEGACY = "arabic-design-course-v1";
const I18N = {
  ar:{brand:"التصميم",search:"ابحث عن درس…",heroT:"تعلّم التصميم بأمثلة تراها بعينك",
    heroP:"ستة كورسات من أساسيات التصميم إلى التطبيق العملي. كل درس مقسّم إلى مراحل قصيرة: مفهوم، مثال بصري قبل/بعد، تطبيق، مهمة صغيرة، واختبار قصير.",
    lessons:"درس",mins:"دقيقة",lessonsBtn:"☰ الدروس",theme:"تبديل المظهر",title:"التصميم — تعلّم UI/UX بالعربية",goal:"بعد هذا الدرس سوف تستطيع أن",concept:"المفهوم",why:"لماذا يهم؟",
    how:"كيف تطبّقه",limits:"انتبه",example:"مثال",
    task:"مهمة صغيرة",quiz:"اختبر فهمك",show:"عرض الإجابة",check:"تحقق",
    correct:"صحيح. ",wrong:"ليست الإجابة الأقوى. ",model:"إجابة نموذجية: ",
    done:"أنهيت الدرس ✓ — التالي",markDone:"أنهيت الدرس — التالي",prev:"الدرس السابق",next:"الدرس التالي",
    home:"الرئيسية",progress:"تقدمك الكلي",cert:"شهادة إكمال",certReady:"أكملت كل دروس هذا الكورس",
    writePh:"اكتب إجابتك بجملة أو جملتين…",noResults:"لا نتائج مطابقة.",before:"قبل",after:"بعد",
    stage:"المرحلة",of:"من",stagePrev:"المرحلة السابقة",stageNext:"المرحلة التالية",
    stages:["الهدف والمفهوم","مثال بصري","كيف تطبّقه","انتبه","مهمة صغيرة","اختبر فهمك"]},
  en:{brand:"Design",search:"Search a lesson…",heroT:"Learn design with examples you can see",
    heroP:"Six courses from design basics to practical UI. Every lesson is split into short stages: concept, before/after visual, application, one small task, and a short quiz.",
    lessons:"lessons",mins:"min",lessonsBtn:"☰ Lessons",theme:"Toggle theme",title:"Design — Learn UI/UX in Arabic & English",goal:"After this lesson you can",concept:"The concept",why:"Why it matters",
    how:"How to apply it",limits:"Watch out",example:"Example",
    task:"Small task",quiz:"Check your understanding",show:"Show answer",check:"Check",
    correct:"Correct. ",wrong:"Not the strongest answer. ",model:"Model answer: ",
    done:"Done ✓ — next lesson",markDone:"Done — next lesson",prev:"Previous lesson",next:"Next lesson",
    home:"Home",progress:"Your overall progress",cert:"Certificate of completion",certReady:"You completed every lesson in this course",
    writePh:"Write your answer in a sentence or two…",noResults:"No matching results.",before:"Before",after:"After",
    stage:"Stage",of:"of",stagePrev:"Previous stage",stageNext:"Next stage",
    stages:["Goal & concept","Visual example","How to apply it","Watch out","Small task","Check your understanding"]}
};
let prefs={lang:"ar",theme:"dark"};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(PREF_KEY))||{});}catch(e){}
let state={done:{},answers:{}};
try{Object.assign(state,JSON.parse(localStorage.getItem(LS_KEY)||localStorage.getItem(LS_KEY_LEGACY))||{});}catch(e){}
if(!state.done)state.done={}; if(!state.answers)state.answers={};
const savePrefs=()=>localStorage.setItem(PREF_KEY,JSON.stringify(prefs));
const saveState=()=>localStorage.setItem(LS_KEY,JSON.stringify(state));
const t=()=>I18N[prefs.lang];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const allLessons=()=>DATA.courses.flatMap(c=>c.lessons.map(l=>({...l,course:c})));
const findLesson=id=>allLessons().find(l=>l.id===id);
let view={kind:"home",id:null,stage:0};

function applyPrefs(){
  document.documentElement.lang=prefs.lang;
  document.documentElement.dir=prefs.lang==="ar"?"rtl":"ltr";
  document.documentElement.dataset.theme=prefs.theme;
  document.getElementById("brandName").textContent=t().brand;
  document.getElementById("search").placeholder=t().search;
  document.getElementById("langBtn").textContent=prefs.lang==="ar"?"EN":"عربي";
  const sb2=document.getElementById("sideBtn"); if(sb2)sb2.textContent=t().lessonsBtn;
  document.getElementById("themeBtn").setAttribute("aria-label",t().theme);
  document.getElementById("search").setAttribute("aria-label",t().search);
  document.title=t().title;
}
function courseProgress(c){
  const done=c.lessons.filter(l=>state.done[l.id]).length;
  return{done,total:c.lessons.length,pct:c.lessons.length?Math.round(done/c.lessons.length*100):0};
}
function renderSidebar(){
  const sb=document.getElementById("sidebar");
  sb.innerHTML=DATA.courses.map(c=>{
    const p=courseProgress(c);
    return `<div class="sideCourse"><button data-course="${c.id}"><span>${esc(prefs.lang==="ar"?c.title:c.en)}</span><span class="meta">${p.done}/${p.total}</span></button>`+
      c.lessons.map(l=>`<button class="sideLesson ${view.id===l.id?"active":""}" data-lesson="${l.id}"><span class="done">${state.done[l.id]?"✓":"·"}</span><span>${esc(prefs.lang==="ar"?l.title:l.enTitle)}</span></button>`).join("")+
      `</div>`;
  }).join("");
  sb.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>openLesson(b.dataset.lesson));
  sb.querySelectorAll("[data-course]").forEach(b=>b.onclick=()=>openCourse(b.dataset.course));
}
function renderHome(){
  view={kind:"home",id:null,stage:0};
  const all=allLessons(),done=all.filter(l=>state.done[l.id]).length;
  document.getElementById("main").innerHTML=`
   <div class="hero"><h1>${t().heroT}</h1><p>${t().heroP}</p>
   <p class="meta">${t().progress}: ${done}/${all.length}</p>
   <div class="bar"><i style="width:${all.length?done/all.length*100:0}%"></i></div></div>
   <div class="courseGrid">${DATA.courses.map(c=>{const p=courseProgress(c);return `
     <button class="courseCard" data-course="${c.id}"><h3>${esc(prefs.lang==="ar"?c.title:c.en)}</h3>
     <p>${esc(prefs.lang==="ar"?c.desc:c.enDesc||c.desc)}</p>
     <div class="bar"><i style="width:${p.pct}%"></i></div>
     <span class="meta">${p.done}/${p.total} ${t().lessons} · ${p.pct}%</span></button>`;}).join("")}
   </div>`;
  document.querySelectorAll("[data-course]").forEach(b=>b.onclick=()=>openCourse(b.dataset.course));
  renderSidebar();window.scrollTo(0,0);
}
function openCourse(id){
  const c=DATA.courses.find(x=>x.id===id);if(!c)return renderHome();
  const first=c.lessons.find(l=>!state.done[l.id])||c.lessons[0];
  openLesson(first.id);
}
/* ---------- المثال البصري ---------- */
function drawnEl(e){
  if(e.k==="img"&&e.variant==="headphones")return `<div class="el-img headphones" role="img" aria-label="${esc(e.t)}"><span class="hpBand"></span><span class="hpCup c1"></span><span class="hpCup c2"></span></div>`;
  if(e.k==="img")return `<div class="el-img" role="img" aria-label="${esc(e.t)}"><span class="imgSun"></span><span class="imgHill h1"></span><span class="imgHill h2"></span></div>`;
  if(e.k==="cover")return `<div class="cover ${e.variant||""}" role="img" aria-label="${prefs.lang==="en"?"Episode cover":"غلاف الحلقة"}"><span class="coverMic">🎙</span><span class="coverWave"><i></i><i></i><i></i><i></i><i></i></span></div>`;
  if(e.k==="progress"){const[t1,t2]=e.t.split(/\s*─+●─+\s*/);return `<div class="progress"><span>${esc(t1||"")}</span><span class="track"><i></i></span><span>${esc(t2||"")}</span></div>`;}
  if(e.k==="controls")return `<div class="controls ${e.variant||""}"><span class="ctl">⏮</span><span class="ctl play">▶</span><span class="ctl">⏭</span>${e.variant==="small"?'<span class="ctl">♡</span><span class="ctl">⤴</span>':""}</div>`;
  if(e.k==="bars"){const vals=[38,44,41,50]; /* نفس البيانات في الحالتين؛ القطع وحده يضخّم */
    const hs=e.variant==="truncated"?vals.map(v=>Math.round((v-30)/20*100)):vals.map(v=>v*2);
    return `<div class="miniBars ${e.variant||""}" role="img" aria-label="${esc(e.t)}">${hs.map(v=>`<span style="height:${v}%"></span>`).join("")}</div><div class="barsCap">${esc(e.t)}</div>`;}
  if(e.k==="signBad")return `<div class="signBad" role="img" aria-label="${esc(e.t)}"><span>قهـوةٌ مختصّـة</span><span class="signGib">٭ـا لـقـهـوـة ٭</span></div>`;
  if(e.k==="handBad")return `<div class="handBad" role="img" aria-label="${esc(e.t)}"><span class="finger f1"></span><span class="finger f2"></span><span class="finger f3"></span><span class="finger f4"></span><span class="palm"></span></div>`;
  if(e.k==="scene")return `<div class="scene" role="img" aria-label="${esc(e.t)}"><span class="cup"><i></i></span><span class="steam s1"></span><span class="steam s2"></span></div>`;
  return null;
}
function phoneHTML(side,kind){
  const els=(side.elements||[]).map(e=>{
    const drawn=drawnEl(e);
    if(drawn!==null)return drawn+(e.note?`<div class="note">${esc(e.note)}</div>`:"");
    const cls={title:"el-title",text:"el-text",btn:"el-btn",btnGhost:"el-btnGhost",btnSmall:"el-btnSmall",
      input:"el-input",row:"el-row",chip:"el-chip",nav:"el-nav",alert:"el-alert",price:"el-price"}[e.k]||"el-text";
    let inner=esc(e.t);
    if(e.k==="row"&&e.t.includes("|"))inner=e.t.split("|").map(x=>`<span>${esc(x.trim())}</span>`).join("");
    if(e.k==="nav")inner=e.t.split("|").map((x,i)=>i===0?`<b>${esc(x.trim())}</b>`:`<span>${esc(x.trim())}</span>`).join("");
    return `<div class="${cls}">${inner}</div>`+(e.note?`<div class="note">${esc(e.note)}</div>`:"");
  }).join("");
  return `<div class="phoneCol ${kind}"><div class="phoneLabel ${kind}">${esc(side.label||"")}</div>
    <div class="phone"><div class="phoneBar"><span>${esc(side.app||"")}</span><span>9:41</span></div>
    <div class="phoneBody ${side.variant||""}">${els}</div></div></div>`;
}
/* ريموت مرسوم كشيء حقيقي: جسم طويل، نافذة أشعة، تشغيل أحمر، قرص اتجاهات */
function remoteHTML(v){
  const en=prefs.lang==="en";
  const R=en?{src:"Source",menu:"Menu",back:"Back",mute:"Mute 🔇",guide:"Guide",vol:"Volume",ch:"Channels",ok:"OK",
    ariaA:"Remote with forty equal buttons",ariaB:"Remote ordered by frequency of use"}
   :{src:"مصدر",menu:"القائمة",back:"رجوع",mute:"كتم 🔇",guide:"دليل",vol:"الصوت",ch:"القنوات",ok:"موافق",
    ariaA:"ريموت بأربعين زرًا متساوية",ariaB:"ريموت مرتب حسب تكرار الاستخدام"};
  const smallEn=["⏻","Source","Menu","Exit","Vol+","Vol−","Ch+","Ch−","Mute","Guide","1","2","3","4","5","6","7","8","9","Subs","0","Back","Record","Play","Stop","FF","Rew","Picture","Sleep","Red","Green","Yellow","Blue","Text","Radio","USB","Settings","Info","Fav","Search"];
  const small=["⏻","مصدر","قائمة","خروج","صوت+","صوت−","قناة+","قناة−","كتم","دليل","1","2","3","4","5","6","7","8","9","ترجمة","0","رجوع","تسجيل","تشغيل","إيقاف","تقديم","ترجيع","صورة","نوم","أحمر","أخضر","أصفر","أزرق","نص","راديو","USB","إعدادات","معلومات","مفضل","بحث"];
  const cluttered=`<div class="remote cluttered" role="img" aria-label="${R.ariaA}">
    <span class="irWindow"></span><div class="remoteGrid">${(en?smallEn:small).map(x=>`<span class="rBtn">${x}</span>`).join("")}</div>
    <span class="remoteBrand">TV</span></div>`;
  const organized=`<div class="remote organized" role="img" aria-label="${R.ariaB}">
    <span class="irWindow"></span>
    <div class="remoteTop"><span class="rPower">⏻</span><span class="rBtn wide">${R.src}</span></div>
    <div class="rockers"><span class="rocker"><b>+</b><small>${R.vol}</small><b>−</b></span>
      <span class="dpad"><i class="dUp">▲</i><i class="dOk">${R.ok}</i><i class="dDown">▼</i></span>
      <span class="rocker"><b>+</b><small>${R.ch}</small><b>−</b></span></div>
    <div class="remoteRow"><span class="rBtn wide">${R.menu}</span><span class="rBtn wide">${R.back}</span></div>
    <div class="remoteRow"><span class="rBtn wide">${R.mute}</span><span class="rBtn wide">${R.guide}</span></div>
    <span class="remoteBrand">TV</span></div>`;
  const col=(side,kind,body)=>`<div class="phoneCol ${kind}"><div class="phoneLabel ${kind}">${esc(side.label)}</div>${body}<div class="note remoteNote">${esc(side.note)}</div></div>`;
  return `<div class="abWrap">${col(v.a,"bad",cluttered)}${col(v.b,"good",organized)}</div>`;
}
/* قماش Figma مرسوم: إطار محدد بمقابض، لا وصف نصي */
function figmaCanvas(kind){
  const en=prefs.lang==="en";
  const T=en?{pay:"Checkout",confirm:"Confirm · SAR 240",head:"Big news headline",hp:"Wireless headphones",price:"SAR 149",add:"Add to cart",
    perfume:"Oud perfume",pprice:"SAR 320",coffee:"Coffee roasted weekly",order:"Order now",btn:"Confirm",
    flow:["Search","Results","Details","Success ✓"],payScr:"Checkout screen",newB:"New",home:"Home",act:"Action",
    products:"Products",cart:"Cart · 2 items — Checkout"}
   :{pay:"إتمام الدفع",confirm:"تأكيد · ٢٤٠ ر.س",head:"عنوان الخبر الكبير",hp:"سماعات لاسلكية",price:"١٤٩ ر.س",add:"أضف إلى السلة",
    perfume:"عطر العود",pprice:"٣٢٠ ر.س",coffee:"قهوة تُحمّص أسبوعيًا",order:"اطلب الآن",btn:"تأكيد",
    flow:["بحث","نتائج","تفاصيل","نجاح ✓"],payScr:"شاشة الدفع",newB:"جديد",home:"الرئيسية",act:"إجراء",
    products:"المنتجات",cart:"السلة · ٢ منتج — إتمام الشراء"};
  const frame=(inner,cls="")=>`<div class="fdFrame ${cls}"><span class="fdHandle tl"></span><span class="fdHandle tr"></span><span class="fdHandle bl"></span><span class="fdHandle br"></span>${inner}</div>`;
  const bar=(w,c="")=>`<span class="skBar ${c}" style="width:${w}%"></span>`;
  const M={
   phone:frame(`<div class="fdPhone"><b>${T.pay}</b>${bar(80)}${bar(60)}<span class="fdBtn">${T.confirm}</span></div>`),
   constraints:`<div class="fdPair">${frame(`<div class="fdPhone small">${bar(70)}<span class="fdBottomBar"></span></div>`)}<span class="fdArrow">⇤⇥</span>${frame(`<div class="fdPhone wide">${bar(55)}<span class="fdBottomBar"></span></div>`)}</div>`,
   textcard:frame(`<div class="fdCard"><b class="fdH">${T.head}</b>${bar(92)}${bar(85)}${bar(64)}</div>`),
   autolayout:frame(`<div class="fdCard product"><span class="fdImg"></span><b>${T.hp}</b><span class="fdPrice">${T.price}</span><span class="fdBtn">${T.add}</span></div>`),
   imagecard:frame(`<div class="fdCard product shadow"><span class="fdImg photo"></span><b>${T.perfume}</b><span class="fdPrice">${T.pprice}</span></div>`),
   mask:frame(`<div class="fdHero"><b>${T.coffee}</b><span class="fdBtn light">${T.order}</span></div>`),
   variants:`<div class="fdVariants">${[T.btn,T.btn,T.btn,T.btn,T.btn,T.btn].map((x,i)=>`<span class="fdBtn v${i}">${x}</span>`).join("")}</div>`,
   protoflow:`<div class="fdFlow">${T.flow.map(x=>`<span class="fdMini">${x}</span>`).join(`<span class="fdArrow">${en?"→":"←"}</span>`)}</div>`,
   share:frame(`<div class="fdPhone"><b>${T.payScr}</b>${bar(75)}<span class="fdBtn">${T.btn}</span><span class="fdReady">● Ready for dev</span></div>`),
   boolean:`<div class="fdBool"><span class="fdLock">🔒</span><span class="fdCard mini">${bar(70)}<span class="fdBadge">${T.newB}</span></span></div>`,
   variables:`<div class="fdPair"><div class="fdPhone lightMode"><b>${T.home}</b>${bar(70)}<span class="fdBtn">${T.act}</span></div><div class="fdPhone darkMode"><b>${T.home}</b>${bar(70)}<span class="fdBtn">${T.act}</span></div></div>`,
   cart:frame(`<div class="fdPhone"><b>${T.products} <span class="fdCount">2</span></b>${bar(85)}${bar(85)}<span class="fdSheet">${T.cart}</span></div>`),
   toggle:`<div class="fdToggles"><span class="fdToggle off"><i></i></span><span class="fdArrow">←</span><span class="fdToggle on"><i></i></span></div>`
  };
  return M[kind]||frame(`<div class="fdPhone">${bar(70)}${bar(50)}</div>`);
}
function visualHTML(v){
  if(!v)return"";
  let inner="";
  if(v.type==="ab")inner=`<div class="abWrap">${phoneHTML(v.a,"bad")}${phoneHTML(v.b,"good")}</div>`;
  else if(v.type==="remote")inner=remoteHTML(v);
  else if(v.type==="states")inner=`<div class="statesGrid">${v.states.map(x=>`<div class="stateCell"><span class="stateBtn ${x.cls}">${x.cls==="st-loading"?'<span class="spinner"></span>':""}${esc(x.t)}</span><b>${esc(x.label)}</b><small>${esc(x.d)}</small></div>`).join("")}</div>`;
  else if(v.type==="table")inner=`<div class="tableScroll"><table class="real"><thead><tr>${v.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${v.rows.map(r=>`<tr>${r.map(c=>{const hex=String(c).match(/#[0-9A-Fa-f]{6}/);return `<td>${hex?`<span class="swatch" style="background:${hex[0]}"></span>`:""}${esc(c)}</td>`;}).join("")}</tr>`).join("")}</tbody></table></div>`;
  else if(v.type==="flow")inner=`<div class="flow">${v.steps.map((s,i)=>
    `${i?`<span class="flowArrow">${prefs.lang==="ar"?"←":"→"}</span>`:""}<div class="flowStep"><b>${esc(s.t)}</b><span>${esc(s.d||"")}</span></div>`).join("")}</div>`;
  else if(v.type==="figma")inner=`<div class="figmaDiagram" dir="ltr"><div class="fdHead">${esc(v.caption||"")}</div><div class="fdGrid">
    <div class="fdCol"><h4>${prefs.lang==="ar"?"الطبقات / الصفحات":"Layers / Pages"}</h4><ul>${(v.panels.left||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
    <div class="fdCanvas">${figmaCanvas(v.panels.canvasKind)}</div>
    <div class="fdCol"><h4>${prefs.lang==="ar"?"الخصائص":"Properties"}</h4><ul>${(v.panels.right||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div></div>`;
  else if(v.type==="chart"){const max=Math.max(...v.bars.map(b=>b.value),1);
    inner=`<div class="chart">${v.bars.map(b=>`<div class="chartCol"><div class="chartBar" style="height:${Math.round(b.value/max*130)}px"></div><div class="chartLab">${esc(b.label)}<br>${esc(b.value)}%</div></div>`).join("")}</div>`;}
  return `${v.type==="figma"?"":`<p>${esc(v.caption||"")}</p>`}${inner}${v.verdict?`<div class="verdict">${esc(v.verdict)}</div>`:""}`;
}
/* ---------- الدرس ---------- */
function choiceHTML(key,q,options,answer,why){
  const picked=state.answers[key];
  return `<p><b>${esc(q)}</b></p>`+options.map((o,i)=>{
    let cls="opt";if(picked!==undefined&&i===answer)cls+=" correct";else if(picked===i)cls+=" wrong";
    return `<button class="${cls}" data-choice="${key}" data-i="${i}" aria-pressed="${picked===i}">${esc(o)}</button>`;}).join("")+
    (picked!==undefined?`<div class="feedback">${picked===answer?t().correct:t().wrong}${esc(why||"")}</div>`:"")+
    `<p><button class="ghostBtn" data-show="${key}">${t().show}</button></p><div id="show-${key}"></div>`;
}
/* ---------- الدرس: ٦ مراحل، واحدة في كل مرة ----------
   المراحل: ٠ الهدف والمفهوم، ١ مثال بصري، ٢ كيف تطبّقه، ٣ انتبه،
   ٤ مهمة صغيرة، ٥ اختبار. المحتوى نفسه المختصر المدقّق، موزّعًا فقط.
   الإجابة على المهمة/الاختبار تعيد رسم المرحلة نفسها لا الدرس من أوله. */
const STAGE_COUNT=6;
function openLesson(id,stage=0){
  const l=findLesson(id);if(!l)return renderHome();
  stage=Math.max(0,Math.min(STAGE_COUNT-1,stage|0));
  view={kind:"lesson",id,stage};
  const ar=prefs.lang==="ar", en=l.en||{};
  const concept=ar?l.concept:(en.concept||l.concept), how=ar?l.how:(en.how||l.how);
  const all=allLessons(),idx=all.findIndex(x=>x.id===id);
  const prev=all[idx-1],next=all[idx+1];
  const p=courseProgress(l.course);
  const last=stage===STAGE_COUNT-1;
  /* جسم المرحلة الحالية فقط */
  const bodies=[
   `<div class="goal"><b>${t().goal}:</b> ${esc(ar?String(l.goal).replace(/^أن\s+/,""):(en.goal||l.goal))}</div>
    ${concept.map(x=>`<p>${esc(x)}</p>`).join("")}
    <h3>${t().why}</h3><p>${esc(ar?l.why:(en.why||l.why))}</p>`,
   `${visualHTML(ar?l.visual:(en.visual||l.visual))}`,
   `<ol class="how">${how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>`,
   `<p>${esc(ar?l.limits:(en.limits||l.limits))}</p>`,
   `${l.task.kind==="choice"
       ?choiceHTML(l.id+"-task",ar?l.task.prompt:(en.task||l.task.prompt),ar?l.task.options:(en.taskOptions||l.task.options),l.task.answer,ar?l.task.feedback:(en.taskFeedback||l.task.feedback))
       :`<p><b>${esc(ar?l.task.prompt:(en.task||l.task.prompt))}</b></p>
         <textarea class="write" id="write-${l.id}" placeholder="${t().writePh}">${esc(state.answers[l.id+"-write"]||"")}</textarea>
         <p><button class="primaryBtn" id="checkWrite">${t().check}</button>
         <button class="ghostBtn" data-show="${l.id}-task">${t().show}</button></p>
         <div id="writeFb"></div><div id="show-${l.id}-task"></div>`}`,
   `${choiceHTML(l.id+"-quiz",ar?l.quiz.q:(en.quizQ||l.quiz.q),ar?l.quiz.options:(en.quizOptions||l.quiz.options),l.quiz.answer,ar?l.quiz.why:(en.quizWhy||l.quiz.why))}
    ${p.done===p.total&&l.course.lessons[l.course.lessons.length-1].id===l.id?`<div class="cert"><h2>${t().cert}</h2><p>${esc(ar?l.course.title:l.course.en)}</p><p class="meta">${t().certReady}</p></div>`:""}`
  ];
  document.getElementById("main").innerHTML=`
   <div class="lessonHead"><span class="meta">${esc(ar?l.course.title:l.course.en)} · ${esc(ar?(l.unit||""):(en.unit||l.unit||""))} · ${l.mins} ${t().mins}</span>
   <h1>${esc(ar?l.title:l.enTitle)}</h1></div>
   <div class="stageProgress" aria-label="${t().stage} ${stage+1} ${t().of} ${STAGE_COUNT}: ${esc(t().stages[stage])}">
     <div class="stageMeta"><b>${t().stage} ${stage+1} ${t().of} ${STAGE_COUNT}</b><span>${esc(t().stages[stage])}</span></div>
     <div class="bar stageBar" role="progressbar" aria-valuemin="1" aria-valuemax="${STAGE_COUNT}" aria-valuenow="${stage+1}"><i style="width:${(stage+1)/STAGE_COUNT*100}%"></i></div>
     <div class="stageDots">${t().stages.map((name,i)=>`<button type="button" class="stageDot${i===stage?" active":i<stage?" passed":""}" data-stage="${i}" aria-label="${t().stage} ${i+1}: ${esc(name)}" aria-current="${i===stage?"step":"false"}">${i+1}</button>`).join("")}</div>
   </div>
   <section class="block stageBlock${stage===3?" limits":""}"><h2>${esc(t().stages[stage])}</h2>${bodies[stage]}</section>
   <div class="stageNav">
     <button class="ghostBtn" id="stagePrev" ${stage===0?"disabled":""}>${ar?"→":"←"} ${t().stagePrev}</button>
     ${last
       ?`<button class="primaryBtn" id="doneBtn">${state.done[l.id]?t().done:t().markDone} ${ar?"←":"→"}</button>`
       :`<button class="primaryBtn" id="stageNext">${t().stageNext} ${ar?"←":"→"}</button>`}
   </div>
   <div class="lessonNav">
     ${prev?`<button class="ghostBtn small" id="prevBtn">${ar?"→":"←"} ${t().prev}</button>`:"<span></span>"}
     ${next?`<button class="ghostBtn small" id="nextBtn">${t().next} ${ar?"←":"→"}</button>`:"<span></span>"}
   </div>`;
  /* تنقّل المراحل: السابق/التالي والنقاط المرقّمة */
  const go=n=>openLesson(id,n);
  const sp=document.getElementById("stagePrev"),sn=document.getElementById("stageNext");
  if(sp)sp.onclick=()=>go(stage-1);
  if(sn)sn.onclick=()=>go(stage+1);
  document.querySelectorAll("[data-stage]").forEach(b=>b.onclick=()=>go(+b.dataset.stage));
  /* إجابات المهمة/الاختبار: تبقى في المرحلة نفسها */
  document.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>{
    state.answers[b.dataset.choice]=+b.dataset.i;saveState();openLesson(id,stage);});
  document.querySelectorAll("[data-show]").forEach(b=>b.onclick=()=>{
    const key=b.dataset.show,box=document.getElementById("show-"+key);if(!box)return;
    if(key.endsWith("-task")){state.answers[key]=l.task.answer;saveState();
      box.innerHTML=`<div class="feedback">${t().model}${esc(ar?(l.task.model||l.task.feedback||""):(en.taskModel||en.taskFeedback||l.task.model||""))}</div>`;
      if(l.task.kind==="choice")openLesson(id,stage);}
    else{state.answers[key]=l.quiz.answer;saveState();openLesson(id,stage);}});
  const cw=document.getElementById("checkWrite");
  if(cw)cw.onclick=()=>{const v=document.getElementById("write-"+l.id).value.trim();
    state.answers[l.id+"-write"]=v;saveState();
    document.getElementById("writeFb").innerHTML=`<div class="feedback">${v.length>=15?esc(ar?l.task.feedback:(en.taskFeedback||l.task.feedback||"")):esc(ar?"اكتب جملة كاملة على الأقل ثم قارنها بالإجابة النموذجية.":"Write at least one full sentence, then compare with the model answer.")}</div>`;};
  /* زر الإنهاء (المرحلة الأخيرة فقط): يعلّم الإكمال وينقل للدرس التالي */
  const db=document.getElementById("doneBtn");
  if(db)db.onclick=()=>{
    const wasDone=!!state.done[l.id];
    state.done[l.id]=true;saveState();
    const cp=courseProgress(l.course);
    if(!wasDone&&cp.done===cp.total&&l.course.lessons[l.course.lessons.length-1].id===l.id)openLesson(l.id,stage); /* أظهر الشهادة أولًا */
    else if(next)openLesson(next.id);else renderHome();};
  const pb=document.getElementById("prevBtn"),nb=document.getElementById("nextBtn");
  if(pb)pb.onclick=()=>openLesson(prev.id); if(nb)nb.onclick=()=>openLesson(next.id);
  renderSidebar();window.scrollTo(0,0);
}
/* ---------- بحث وأزرار ---------- */
document.getElementById("brandBtn").onclick=renderHome;
const sideBtn=document.getElementById("sideBtn");
if(sideBtn)sideBtn.onclick=()=>{const sb=document.getElementById("sidebar"),lay=document.getElementById("layout");
  const open=sb.hidden;sb.hidden=!open;lay.classList.toggle("sideClosed",!open);
  sideBtn.setAttribute("aria-expanded",String(open));};
document.getElementById("langBtn").onclick=()=>{prefs.lang=prefs.lang==="ar"?"en":"ar";savePrefs();applyPrefs();
  view.kind==="lesson"?openLesson(view.id,view.stage||0):renderHome();};
document.getElementById("themeBtn").onclick=()=>{prefs.theme=prefs.theme==="light"?"dark":"light";savePrefs();applyPrefs();};
document.getElementById("search").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase();if(!q)return renderHome();
  const hits=allLessons().filter(l=>(l.title+" "+l.enTitle+" "+(l.goal||"")+" "+((l.en||{}).goal||"")).toLowerCase().includes(q));
  document.getElementById("main").innerHTML=hits.length
    ?hits.map(l=>`<p><button class="opt" data-lesson="${l.id}">${esc(prefs.lang==="ar"?l.title:l.enTitle)} <span class="meta">· ${esc(prefs.lang==="ar"?l.course.title:l.course.en)}</span></button></p>`).join("")
    :`<p>${t().noResults}</p>`;
  document.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>openLesson(b.dataset.lesson));
});
applyPrefs();
const _q=new URLSearchParams(location.search).get("lesson");
if(_q&&findLesson(_q))openLesson(_q);else renderHome();
