# v3 lesson schema (strict)
Each course file: JSON array of lessons in order, ids/titles exactly as v2 (see titles.txt / v2 script.js).
Lesson object:
{
 "id":"basics-1","title":"...","enTitle":"...","unit":"...","mins":10,
 "goal":"جملة واحدة: ماذا سيقدر الطالب أن يفعل بعد الدرس",
 "concept":["فقرة تعليم حقيقية 60-110 كلمة","فقرة ثانية: كيف يُطبق خطوة بخطوة"],
 "why":"لماذا يهم عمليًا بمثال محدد (2-3 جمل)",
 "how":["خطوة عملية محددة 1","2","3","4"],
 "limits":"حدود/خطأ شائع محدد وكيف تتجنبه",
 "visual":{ ... one of types below, MUST directly teach the concept ... },
 "task":{"prompt":"مهمة صغيرة واحدة محددة بتطبيق/شاشة مسماة، تُحل داخل الموقع باختيار أو كتابة قصيرة","kind":"choice|write","options":["..."],"answer":0,"feedback":"شرح لماذا","model":"إجابة نموذجية قصيرة لعرض الإجابة"},
 "quiz":{"q":"سؤال سيناريو","options":[4],"answer":n,"why":"شرح"},
 "en":{"goal":"...","concept":["...","..."],"why":"...","how":[...],"limits":"...","visualCaption":"...","task":"...","quizQ":"...","quizOptions":[...],"quizWhy":"..."}
}
Visual types:
1. {"type":"ab","caption":"...","a":{"label":"قبل/أ","app":"اسم التطبيق/الشاشة","elements":[{"k":"title|text|btn|btnGhost|input|row|chip|img|nav|alert|price","t":"نص","note":"تعليق قصير اختياري"}]},"b":{same},"verdict":"لماذا يقرر المستخدم X هنا وY هناك"}
   Elements render inside a phone frame. 4-7 elements per phone. Make A genuinely flawed per concept, B fixed. Annotations via note.
2. {"type":"table","caption":"...","head":["...","...","..."],"rows":[["..."]],"verdict":"..."} real table, 3-5 rows.
3. {"type":"flow","caption":"...","steps":[{"t":"خطوة","d":"وصف قصير"}],"verdict":"..."} horizontal/vertical flow diagram.
4. {"type":"figma","caption":"مخطط توضيحي لواجهة Figma — ليس لقطة شاشة","panels":{"left":["طبقة/صفحة",...],"canvas":"وصف ما في القماش","right":["خاصية: قيمة",...]},"verdict":"..."} FIGMA COURSE ONLY, honest diagram.
5. {"type":"chart","caption":"...","bars":[{"label":"...","value":n}],"verdict":"..."}
Mix types appropriately; ab is default for UI/UX decision lessons. Research lessons: table/flow/ab as fits. AI lessons: ab/table/flow.
Quality bar: no generic filler, no repeated task patterns verbatim, numbers/specifics where relevant, Arabic natural professional. Every visual's verdict explains user decision. Tasks: ONE small named-app task, in-site, not "choose three things", no submission.
Validate JSON with python json.load before finishing. Report lesson count + any lesson you could not make strong.

## Title = content (Mohammad 2026-12-26)
Lesson title must truly be its content. «التصميم في الحياة اليومية» = design we pass daily: door handle push/pull, perfume sprayer mist vs pour, physical power button why not on-screen, etc. — many real examples, each explained why designed that way. Audit title/content mismatch in every lesson.

## Not Kodree imitation (Mohammad 2026-12-26)
Do not imitate Kodree structure/content. Curriculum from learning outcomes; restructure if it teaches better. Goal: learner exits with genuinely useful knowledge at a real level.

## Drawn realistic visuals (Mohammad 2026-12-26)
Examples must look like the real object/app (shape, layout, labels,
proportions), not abstract boxes with text describing them. New types:
remote (two drawn remotes), states (drawn component-state buttons);
figma panels.canvasKind renders a drawn canvas; ab element kinds
cover/progress/controls/bars/signBad/handBad/scene/img are drawn;
side.variant messy|grid (spacing) and flat|hierarchy (type) render visibly.
Sidebar is collapsible, closed by default (toggle «☰ الدروس»).

## EN completeness (2026-12-26)
`en` must also carry `visual` (deep-translated mirror of `visual`), `unit`,
`taskOptions`, `taskFeedback`, `taskModel`. Goal is a present-tense verb after
«سوف تستطيع أن». Rebuild with `python3 build.py` after editing content.

## Stepped lesson flow (2026-12-26)
A lesson renders as 6 stages, one at a time (engine.js `openLesson(id, stage)`):
1 goal+concept+why, 2 visual, 3 how, 4 limits, 5 task, 6 quiz.
Progress «المرحلة x من ٦» + bar + numbered dots; prev/next stage buttons;
the complete button appears only on stage 6 and marks done + opens next lesson.
No content change needed in content/*.json — stages map onto existing fields.
