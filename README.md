# مرفأ — MARFA

لاندنج بيدج لمنصّة استضافة: نشر مع كل push، HTTPS أوتوماتيك، وأي لغة في حاوية.

الموقع: https://marfa.onrender.com/

## الملفات

- `server.js` — سيرفر Node من غير أي اعتماديات: بيسيرف `public/`، ومسارات الدخول.
- `public/index.html` — صفحة الدخول/إنشاء الحساب.
- `public/app.html` + `public/app.js` — لوحة التحكم، وتبديل اللغة.
- `index.html` — تحويلة قديمة على GitHub Pages بتوّدي على الدومين.

## الدخول

تلات طرق، وكلها بتعمل نفس الجلسة (كوكي `marfa_session`، HttpOnly، SameSite=Lax، 7 أيام):

- **GitHub** — `/auth/github`
- **Google** — `/auth/google`
- **إيميل وباسورد** — `/api/signup` و `/api/signin`

`/api/me` بيرجّع `{provider, name, email}`، و `/logout` بيقفل الجلسة.

### حسابات الإيميل

- الباسورد بيتخزن `scrypt` (N=16384, r=8, p=1) بملح عشوائي لكل حساب. الباسورد نفسه مش بيتكتب ومش بيتلوج في أي مكان.
- الحسابات في ملف JSON: `data/accounts.json` (أو المسار اللي في `ACCOUNTS_FILE`)، بصلاحيات 0600.
- اللي دخل بـ GitHub أو Google بيتسجل هو كمان، عشان فورم الباسورد يعرف يقول «الإيميل ده بيدخل بـ Google» بدل ما يعمل حساب تاني بنفس الإيميل.
- **مهم:** الملف ده على قرص مؤقت. أي نشر جديد (أو spin-down على الخطة المجانية) بيمسح الحسابات. لو عايز الحسابات تفضل، محتاج تخزين دايم — Render Disk مدفوع، أو قاعدة بيانات مستضافة.

## متغيّرات البيئة

| المتغيّر | إلزامي | الوظيفة |
| --- | --- | --- |
| `BASE_URL` | أيوه | أصل الموقع، مثل `https://marfa.onrender.com` |
| `SESSION_SECRET` | أيوه | توقيع الكوكي |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | للـ GitHub | OAuth app |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | للـ Google | OAuth client |
| `ACCOUNTS_FILE` | لا | مسار ملف الحسابات (الافتراضي `data/accounts.json`) |
| `PORT` | لا | Render بيظبطه لوحده |
