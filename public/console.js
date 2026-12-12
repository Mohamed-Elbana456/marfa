/* MARFA console: real projects, deploys, domains and settings from /api/platform.
   No mock data, no placeholder rows. Arabic first, English on the same page. */
'use strict';

var LANG_KEY = 'marfa.lang';
var STR = {
  overview: ['نظرة عامة', 'Overview'],
  projects: ['المشاريع', 'Projects'],
  deployments: ['النشر', 'Deployments'],
  domains: ['الدومينات', 'Domains'],
  storage: ['التخزين', 'Storage'],
  analytics: ['التحليلات', 'Analytics'],
  settings: ['الإعدادات', 'Settings'],
  logs: ['السجلات', 'Logs'],
  integrations: ['التكاملات', 'Integrations'],
  docs: ['الدليل', 'Docs'],
  status: ['الحالة', 'Status'],
  profile: ['الحساب', 'Profile'],
  tokens: ['مفاتيح الـ API', 'API tokens'],
  notifications: ['الإشعارات', 'Notifications'],
  noNotifications: ['مفيش إشعارات لسه.', 'No notifications yet.'],
  feedback: ['اقتراح أو مشكلة', 'Feedback'],
  feedbackHint: ['اكتب اللي عايز تقوله عن مرفأ. بيوصل لينا مباشرة.', 'Tell us anything about MARFA. It comes straight to us.'],
  feedbackSend: ['ابعت', 'Send'],
  feedbackSent: ['وصلنا. شكراً.', 'Got it, thank you.'],
  filterAll: ['الكل', 'All'],
  filterLive: ['شغال', 'Live'],
  filterBuilding: ['بيتبني', 'Building'],
  filterFailed: ['فشل', 'Failed'],
  sortNewest: ['الأحدث', 'Newest'],
  sortOldest: ['الأقدم', 'Oldest'],
  sortName: ['الاسم', 'Name'],
  palette: ['ابحث في المشاريع والدومينات', 'Search projects and domains'],
  paletteEmpty: ['اكتب اسم مشروع أو دومين.', 'Type a project or domain name.'],
  logsTitle: ['السجلات', 'Logs'],
  logsSub: ['سجلات النشر والمهام في مكان واحد.', 'Deploy and job logs in one place.'],
  logsSearch: ['ابحث في السجلات', 'Search logs'],
  intTitle: ['التكاملات', 'Integrations'],
  intSub: ['اللي متوصل فعلاً بحسابك.', 'What is actually connected to your account.'],
  intGithub: ['GitHub', 'GitHub'],
  intGoogle: ['Google', 'Google'],
  intEmail: ['إيميل وكلمة مرور', 'Email and password'],
  intToken: ['مفتاح GitHub للسيرفر', 'GitHub token for the server'],
  intConnected: ['متوصل', 'Connected'],
  intNot: ['مش متوصل', 'Not connected'],
  docTitle: ['الدليل', 'Docs'],
  docSub: ['كل خطوة في مرفأ مكتوبة هنا.', 'Every step in MARFA, written down.'],
  statusTitle: ['الحالة', 'Status'],
  statusSub: ['حالة السيرفر ومشاريعك دلوقتي.', 'The server and your projects, right now.'],
  statusUp: ['شغال', 'Operational'],
  statusStore: ['التخزين', 'Store'],
  tokensTitle: ['مفاتيح الـ API', 'API tokens'],
  tokensSub: ['مفتاح واحد بينشر مشروع من الترمنال أو من CI.', 'One key deploys a project from a terminal or CI.'],
  tokenNew: ['مفتاح جديد', 'New token'],
  tokenName: ['اسم المفتاح', 'Token name'],
  tokenOnce: ['المفتاح ده بيظهر مرة واحدة. انسخه دلوقتي.', 'This key is shown once. Copy it now.'],
  tokenRevoke: ['الغي', 'Revoke'],
  tokenNone: ['مفيش مفاتيح.', 'No tokens.'],
  tokenHint: ['الاستخدام: curl -X POST -H "Authorization: Bearer <key>" https://{h}/api/hooks/deploy', 'Use: curl -X POST -H "Authorization: Bearer <key>" https://{h}/api/hooks/deploy'],
  newProject: ['مشروع جديد', 'New Project'],
  tmplTitle: ['أو ابدأ من قالب', 'Or start from a template'],
  tmplSub: ['قالب حقيقي من GitHub، بيتفتح كريبو كامل وتقدر تعدّل فيه.', 'A real GitHub template: it deploys as a full project you can edit.'],
  tmplStatic: ['موقع HTML', 'HTML site'],
  tmplVite: ['React + Vite', 'React + Vite'],
  tmplNode: ['Node / Express', 'Node / Express'],
  tmplPython: ['Python / Flask', 'Python / Flask'],
  tmplDeploy: ['انشر', 'Deploy'],
  ghTitle: ['من GitHub', 'From GitHub'],
  ghDesc: ['اختار ريبو وفرع، وانشر.', 'Pick a repo and a branch, then deploy.'],
  ghConnectTitle: ['١. حساب GitHub', '1. GitHub account'],
  ghConnectBody: ['الريبوهات العامة بتشتغل على طول من غير توصيل. الريبوهات الخاصة وقايمة ريبوهاتك محتاجة تطبيق GitHub OAuth على حسابك (مجاني، وتفويض واحد): GitHub ← Settings ← Developer settings ← OAuth Apps ← New OAuth App، وبعدها GITHUB_CLIENT_ID و GITHUB_CLIENT_SECRET في متغيرات البيئة.', 'Public repos deploy right away, no connection needed. Your own repo list and private repos need a GitHub OAuth app on your account (free, one authorization): GitHub -> Settings -> Developer settings -> OAuth Apps -> New OAuth App, then set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in the environment.'],
  ghConnectGo: ['وصّل GitHub', 'Connect GitHub'],
  ghRepo: ['الريبو', 'Repository'],
  ghRepoHint: ['اللينك الكامل أو owner/repo', 'Full link or owner/repo'],
  ghCheck: ['هات الفروع', 'Read branches'],
  ghChecking: ['بنجيب الفروع…', 'Reading branches…'],
  ghDeploy: ['انشر الريبو ده', 'Deploy this repo'],
  ghPrivate: ['خاص', 'private'],
  ghPublic: ['عام', 'public'],
  ghBranches: ['الفروع', 'Branches'],
  ghDisconnect: ['افصل الحساب', 'Disconnect'],
  ghDisconnected: ['فصلنا حساب GitHub عن الحساب ده.', 'GitHub is disconnected from this account.'],
  ghConnectedAs: ['متوصل بـ', 'Connected as'],
  ghSearch: ['ابحث في ريبوهاتك', 'Search your repos'],
  ghNoRepos: ['مفيش ريبوهات بالاسم ده.', 'No repos match that.'],
  ghPickHint: ['دوس على ريبو، وهنجيب فروعه.', 'Pick a repo and we read its branches.'],
  chooseType: ['تعمل إيه؟', 'What are you creating?'],
  chooseTypeSub: ['اختار النوع، وبعدها باقي التفاصيل.', 'Pick a type, then the rest of the details.'],
  search: ['ابحث في المشاريع', 'Search projects'],
  signOut: ['تسجيل الخروج', 'Sign out'],
  loading: ['بنحمّل…', 'Loading…'],

  ovTitle: ['نظرة عامة', 'Overview'],
  ovSub: ['كل حاجة شغالة على حسابك، من غير ما تلف بين صفحات.', 'Everything on your account, in one place.'],
  kProjects: ['المشاريع', 'Projects'],
  kLive: ['شغال دلوقتي', 'Live now'],
  kDeploys: ['عمليات النشر', 'Deploys'],
  kFailed: ['نشر فشل', 'Failed deploys'],
  recent: ['آخر عمليات النشر', 'Recent deployments'],
  system: ['السيرفر', 'Server'],
  noDeploys: ['مفيش عمليات نشر لسه.', 'No deployments yet.'],
  storeWhere: ['مكان التخزين', 'Store'],
  uptime: ['مدة التشغيل', 'Uptime'],
  nodeVer: ['إصدار Node', 'Node'],
  appsRunning: ['تطبيقات شغالة', 'Running apps'],
  diskFree: ['مساحة فاضية', 'Free disk'],

  prTitle: ['المشاريع', 'Projects'],
  prSub: ['كل مشروع مربوط بريبو، وكل نشر له سجل.', 'Every project is a repo, and every deploy is logged.'],
  colName: ['المشروع', 'Project'],
  colDomain: ['الدومين', 'Domain'],
  colStatus: ['الحالة', 'Status'],
  colUpdated: ['آخر تحديث', 'Last updated'],
  colActions: ['', ''],
  colProject: ['المشروع', 'Project'],
  colCommit: ['الكوميت', 'Commit'],
  colReason: ['السبب', 'Reason'],
  colStarted: ['بدأ', 'Started'],
  colDuration: ['المدة', 'Duration'],
  colLog: ['السجل', 'Log'],

  emptyTitle: ['لسه مفيش مشاريع', 'No projects yet'],
  emptyBody: ['اربط ريبو GitHub وأول نشر بيبدأ في نفس اللحظة. لينك شغال على طول.', 'Connect a GitHub repo and the first deploy starts right away. You get a working link.'],
  emptyCta: ['اعمل أول مشروع', 'Create your first project'],
  ws: ['Web Service', 'Web Service'],
  wsDesc: ['سيرفر Node أو أي أمر تشغيل، شغال دايمًا.', 'A Node server or any start command, always running.'],
  ss: ['Static Site', 'Static Site'],
  ssDesc: ['HTML و CSS و JS من غير سيرفر.', 'HTML, CSS and JS with no server.'],
  db: ['Database', 'Database'],
  dbDesc: ['قاعدة بيانات جوه المشروع.', 'A database inside the project.'],
  cron: ['Cron Job', 'Cron Job'],
  cronDesc: ['مهمة مجدولة بتشتغل في وقتها.', 'A scheduled task that runs on time.'],
  soonTitle: ['لسه مش متاح', 'Not available yet'],
  soonBody: ['{x} لسه مش متاح في مرفأ. اللي متاح دلوقتي: Web Service و Static Site — الاتنين بينشروا من ريبو GitHub على طول.', '{x} is not available in MARFA yet. What works today: Web Service and Static Site, both deploying straight from a GitHub repo.'],
  soonCta: ['كمّل بـ Web Service', 'Continue with Web Service'],

  redeploy: ['انشر تاني', 'Redeploy'],
  openSite: ['افتح الموقع', 'Open site'],
  del: ['امسح المشروع', 'Delete project'],
  delTitle: ['مسح {x}؟', 'Delete {x}?'],
  delBody: ['المشروع وكل سجلات النشر بتاعته بيتمسحوا من الحساب. الخطوة دي مالهاش رجوع.', 'The project and its deploy history are removed from the account. This cannot be undone.'],
  cancel: ['إلغاء', 'Cancel'],
  confirmDel: ['امسح', 'Delete'],
  deleted: ['المشروع اتمسح.', 'Project deleted.'],
  deployAlreadyRunning: ['فيه بناء شغال بالفعل — فتحتلك اللوج بتاعه.', 'A build is already running for this project; opening its log.'],
  redeployStarted: ['النشر بدأ. السجل بيتحمّل…', 'Deploy started. Loading the log…'],

  createTitle: ['مشروع جديد', 'New project'],
  repo: ['ريبو GitHub', 'GitHub repo'],
  repoHint: ['اللينك الكامل، مثال: https://github.com/owner/repo', 'The full link, e.g. https://github.com/owner/repo'],
  name: ['اسم المشروع', 'Project name'],
  nameHint: ['اختياري. لو سايبه فاضي بياخد اسم الريبو.', 'Optional. Empty uses the repo name.'],
  branch: ['البرانش', 'Branch'],
  kind: ['النوع', 'Type'],
  kindAuto: ['تلقائي', 'Auto'],
  kindNode: ['سيرفر Node', 'Node server'],
  kindStatic: ['موقع ثابت', 'Static site'],
  advanced: ['إعدادات البناء (اختياري)', 'Build settings (optional)'],
  buildCmd: ['أمر البناء', 'Build command'],
  startCmd: ['أمر التشغيل', 'Start command'],
  runFile: ['ملف التشغيل (باينري)', 'Run file (binary)'],
  runFileHint: ['مسار باينري مبني مسبقاً جوه الملفات، زي app. مرفأ بيعمله executable وبيشغّله وياديه PORT. مفيش Go على السيرفر، فمشروع Go لازم ترفع باينري متبني للينكس amd64.', 'Path to a prebuilt binary inside the files, like app. MARFA makes it executable, runs it and hands it PORT. There is no Go toolchain on this instance, so a Go project has to upload a binary compiled for linux/amd64.'],
  preDeployCmd: ['أمر قبل النشر', 'Pre-deploy command'],
  workerCmd: ['أمر العامل الخلفي (اختياري)', 'Worker command (optional)'],
  hookTitle: ['لينك النشر (Hook)', 'Deploy hook'],
  hookHint: ['أي حد عنده اللينك ده يقدر يشغّل نشر للمشروع بـ POST، من غير تسجيل دخول.', 'Anyone with this URL can trigger a deploy with a POST, without signing in.'],
  hookNew: ['لينك جديد', 'New URL'],
  prevTitle: ['نسخ المعاينة (Preview)', 'Preview deployments'],
  prevHint: ['نسخة لكل Pull Request، بلينك خاص بيها، وبتتشال لوحدها لما الـ PR يتقفل.', 'One per pull request with its own URL, removed automatically when the PR closes.'],
  prevEmpty: ['مفيش نسخ معاينة.', 'No previews yet.'],
  prevDelete: ['احذف', 'Delete'],
  copy: ['انسخ', 'Copy'],
  outDir: ['مجلد المخرجات', 'Output directory'],
  create: ['انشر', 'Deploy'],
  creating: ['بننشر…', 'Deploying…'],
  createOk: ['المشروع اتعمل والنشر بدأ.', 'Project created and the deploy started.'],
  badRepo: ['اكتب لينك ريبو GitHub كامل.', 'Enter a full GitHub repo link.'],

  stLive: ['شغال', 'Live'],
  stBuilding: ['بيتبني', 'Building'],
  stFailed: ['فشل', 'Failed'],
  stIdle: ['واقف', 'Stopped'],
  stAsleep: ['نايم', 'Asleep'],
  stQueued: ['في الطابور', 'Queued'],
  stCloning: ['بينسخ الريبو', 'Cloning'],
  stStarting: ['بيبدأ', 'Starting'],
  stRestarting: ['بيعيد التشغيل', 'Restarting'],
  stStopped: ['متوقف', 'Stopped'],
  stCrashed: ['وقع', 'Crashed'],
  stSuperseded: ['اتسبق', 'Superseded'],

  dmTitle: ['الدومينات', 'Domains'],
  dmSub: ['كل مشروع بياخد لينك شغال على طول.', 'Every project gets a working link immediately.'],
  dmColUrl: ['اللينك', 'URL'],
  dmCopy: ['انسخ', 'Copy'],
  dmCopied: ['اتنسخ.', 'Copied.'],
  dmNote: ['عايز دومين مخصص؟ ضيفه من إعدادات المشروع، واعمل CNAME على نفس الهوست، وبعدها اضغط فحص.', 'Want a custom domain? Add it in project settings, point a CNAME at this host, then press Check.'],
  dmCustom: ['دومين مخصص', 'Custom domain'],
  dmAdd: ['أضف دومين', 'Add domain'],
  dmAddHint: ['اكتب الدومين من غير https، مثال: app.mydomain.com. بعدين اعمل CNAME لـ {t}.', 'Enter the domain without https, e.g. app.mydomain.com. Then point a CNAME at {t}.'],
  dmCheck: ['افحص', 'Check'],
  dmDelete: ['امسح', 'Remove'],
  dmPending: ['مستني DNS', 'Waiting for DNS'],
  dmActive: ['شغال', 'Active'],
  dmTarget: ['وجّه الدومين على', 'Point it at'],
  dmNone: ['مفيش دومين مخصص على المشروع ده.', 'No custom domain on this project.'],
  dmAdded: ['الدومين اتضاف. اعمل CNAME وبعدين اضغط فحص.', 'Domain added. Add the CNAME, then press Check.'],
  dmCheckOk: ['الدومين بقى شغال.', 'Domain is live.'],
  dmCheckNo: ['لسه مش موجه على مرفأ.', 'It does not point at MARFA yet.'],

  stTitle: ['التخزين', 'Storage'],
  stSub: ['مساحة السيرفر اللي الملفات والبناءات بتتخزن عليها.', 'The server disk that holds files and builds.'],
  stUsed: ['مستخدم', 'Used'],
  stFree: ['فاضي', 'Free'],
  stTotal: ['الإجمالي', 'Total'],
  stBuilds: ['بناءات محفوظة', 'Builds kept'],
  stPerProject: ['بناءات لكل مشروع', 'Builds per project'],
  stNote: ['القرص مؤقت على الخطة المجانية: إعادة التشغيل بتفضّي البناءات، وكل نشر بيرجّع نسخته لوحده.', 'The disk is temporary on the free plan: a restart clears builds, and each deploy rebuilds its own copy.'],

  anTitle: ['التحليلات', 'Analytics'],
  anSub: ['أرقام من سجلات النشر الحقيقية، من غير أي تقديرات.', 'Numbers from the real deploy log, nothing estimated.'],
  anTotal: ['إجمالي النشر', 'Total deploys'],
  anRate: ['نسبة النجاح', 'Success rate'],
  anAvg: ['متوسط وقت البناء', 'Avg build time'],
  anWeek: ['آخر 7 أيام', 'Last 7 days'],
  anNoData: ['لسه مفيش نشر يتقاس.', 'No deploys to measure yet.'],
  trafficTitle: ['حركة الزيارات', 'Traffic'],
  trafficReq: ['الطلبات', 'Requests'],
  trafficErr: ['الأخطاء', 'Errors'],
  trafficRate: ['نسبة النجاح', 'Success rate'],
  trafficBytes: ['البيانات المرسلة', 'Data served'],
  trafficProjects: ['مشاريع عليها زيارات', 'Projects with traffic'],
  trafficTop: ['أكتر صفحة', 'Top page'],
  trafficProject: ['المشروع', 'Project'],
  trafficByProject: ['الزيارات لكل مشروع', 'Traffic per project'],
  trafficEmpty: ['لسه مفيش طلبات متسجلة على مشاريعك. أول ما حد يفتح مشروع الأرقام هتظهر هنا.', 'No requests recorded on your projects yet. Open one and the numbers show up here.'],
  trafficDays7: ['7 أيام', '7 days'],
  trafficDays30: ['30 يوم', '30 days'],

  seTitle: ['الإعدادات', 'Settings'],
  seSub: ['الحساب واللغة.', 'Account and language.'],
  seAccount: ['الحساب', 'Account'],
  seName: ['الاسم', 'Name'],
  seMail: ['الإيميل', 'Email'],
  seProvider: ['طريقة الدخول', 'Signed in with'],
  activity: ['النشاط', 'Activity'],
  activitySub: ['كل حاجة حصلت على حسابك: نشر، إعدادات، متغيرات، دومينات.', 'Everything that happened on your account: deploys, settings, variables, domains.'],
  actAll: ['الكل', 'All'],
  actDeploys: ['النشر', 'Deploys'],
  actSettings: ['الإعدادات', 'Settings'],
  actNone: ['مفيش نشاط بالفلتر ده لسه.', 'No activity for this filter yet.'],
  seUsage: ['الاستخدام والحدود', 'Usage and limits'],
  seUsageSub: ['الحدود دي حدود الخطة المجانية على السيرفر اللي شغال دلوقتي. مفيش ترقية ولا كارت ولا دفعة.', 'These are the free plan limits on the server running right now. No upgrade, no card, no payment.'],
  seProjectsUsed: ['المشاريع', 'Projects'],
  seAppsUsed: ['تطبيقات شغالة دلوقتي', 'Running apps'],
  seMemory: ['الذاكرة', 'Memory'],
  seDisk: ['مساحة القرص', 'Disk space'],
  seBuildsKept: ['نسخ البناء المحفوظة', 'Build copies kept'],
  seBuildsKeptVal: ['آخر 3 نسخ لكل مشروع', 'Last 3 per project'],
  seStoreWhere: ['مكان التخزين', 'Storage'],
  seFree: ['مجاني', 'free'],
  seOf: ['من', 'of'],
  seRefresh: ['حدّث', 'Refresh'],
  seLang: ['اللغة', 'Language'],
  seLangNote: ['بتتغيّر على طول وبتفضل محفوظة بعد إعادة التحميل.', 'Applies immediately and stays after a reload.'],
  seOwner: ['مالك', 'Owner'],
  seProjectsNote: ['إعدادات كل مشروع ومتغيّرات البيئة من قائمة المشاريع ← الإعدادات.', 'Per-project settings and env vars: Projects, then the three-dot menu.'],

  pSettings: ['إعدادات المشروع', 'Project settings'],
  envTitle: ['متغيّرات البيئة', 'Environment variables'],
  envNone: ['مفيش متغيّرات.', 'No variables.'],
  envKey: ['الاسم', 'Key'],
  envValue: ['القيمة', 'Value'],
  add: ['أضف', 'Add'],
  save: ['احفظ', 'Save'],
  saved: ['اتحفظ.', 'Saved.'],
  savedEnv: ['المتغيّر اتضاف.', 'Variable added.'],
  envDeleted: ['المتغيّر اتمسح.', 'Variable removed.'],
  autoRestart: ['إعادة تشغيل تلقائية لو التطبيق وقع', 'Restart automatically if the app crashes'],
  logsTitle: ['سجل النشر', 'Deploy log'],
  logDownload: ['تنزيل اللوج', 'Download log'],
  logsEmpty: ['بنستنى أول سطر…', 'Waiting for the first line…'],
  err: ['حصلت مشكلة. جرّب تاني.', 'Something went wrong. Try again.'],
  noAccess: ['الجلسة انتهت. سجّل الدخول تاني.', 'Your session ended. Sign in again.'],
  searchNone: ['مفيش مشروع بالاسم ده.', 'No project matches that name.'],

  dbNew: ['قاعدة بيانات جديدة', 'New database'],
  dbName: ['اسم قاعدة البيانات', 'Database name'],
  dbCreate: ['اعمل القاعدة', 'Create database'],
  dbTitle: ['الجداول', 'Tables'],
  dbNone: ['مفيش جداول لسه. اعمل أول جدول.', 'No tables yet. Create the first one.'],
  dbTable: ['اسم الجدول', 'Table name'],
  dbColumns: ['الأعمدة (بفاصلة)', 'Columns (comma separated)'],
  dbColumnsHint: ['مثال: title, body, score. لو عايز عمود رقمي اكتب number:score.', 'e.g. title, body, score. Write number:score for a numeric column.'],
  dbAddTable: ['أضف جدول', 'Add table'],
  dbAddRow: ['أضف صف', 'Add row'],
  dbRows: ['الصفوف', 'Rows'],
  dbDeleteTable: ['امسح الجدول', 'Delete table'],
  dbLimits: ['الحدود: {t} جداول للمشروع، {r} صف للجدول، {c} عمود للجدول، {v} حرف للقيمة.', 'Limits: {t} tables per project, {r} rows per table, {c} columns per table, {v} characters per value.'],
  dbRowsCount: ['{n} صف', '{n} rows'],
  dbSaved: ['الجدول اتحدّث.', 'Table updated.'],
  dbKind: ['قاعدة بيانات', 'Database'],

  cronNew: ['مهمة مجدولة جديدة', 'New cron job'],
  cronName: ['اسم المهمة', 'Job name'],
  cronSchedule: ['الجدولة', 'Schedule'],
  cronScheduleHint: ['خمس خانات: دقيقة ساعة يوم الشهر شهر يوم الأسبوع. مثال: */15 * * * *', 'Five fields: minute hour day-of-month month day-of-week. e.g. */15 * * * *'],
  cronCommand: ['الأمر', 'Command'],
  cronCommandHint: ['أمر شل بيتنفّذ على السيرفر. مثال: node scripts/cleanup.js', 'A shell command that runs on the server, e.g. node scripts/cleanup.js'],
  cronCreate: ['اعمل المهمة', 'Create job'],
  cronNone: ['مفيش مهام لسه.', 'No jobs yet.'],
  cronAdd: ['أضف مهمة', 'Add job'],
  cronRun: ['شغّلها دلوقتي', 'Run now'],
  cronLastRun: ['آخر تشغيل', 'Last run'],
  cronNever: ['لسه ما اشتغلتش.', 'Never ran.'],
  cronOutput: ['المخرجات', 'Output'],
  cronRunning: ['بتشتغل…', 'Running…'],
  cronDelete: ['امسح المهمة', 'Delete job'],
  cronOk: ['نجحت', 'OK'],
  cronFailed: ['فشلت', 'Failed'],
  cronKind: ['مهمة مجدولة', 'Cron job'],
  cronLimits: ['الحدود: {n} مهام للمشروع، آخر {r} تشغيل محفوظين، وأقصى مدة {s} ثانية للتشغيل.', 'Limits: {n} jobs per project, the last {r} runs kept, {s}s max per run.'],

  upKind: ['موقع مرفوع', 'Uploaded site'],
  upNew: ['موقع بالرفع', 'Uploaded site'],
  upDesc: ['اسحب مجلد أو zip ومش محتاج GitHub.', 'Drop a folder or a zip, no GitHub needed.'],
  upName: ['اسم الموقع', 'Site name'],
  upCreate: ['اعمل الموقع', 'Create site'],
  upDrop: ['اسحب المجلد أو الـ zip هنا، أو اختار من الزرار اللي تحت.', 'Drop a folder or a zip here, or use the buttons below.'],
  upFolder: ['اختار مجلد', 'Choose folder'],
  upFiles: ['اختار ملفات', 'Choose files'],
  upZip: ['ارفع zip', 'Upload zip'],
  upSend: ['ارفع وانشر', 'Upload and deploy'],
  upSending: ['بنرفع…', 'Uploading…'],
  upLive: ['الموقع شغال على', 'The site is live at'],
  upChosen: ['{n} ملف، {s}', '{n} files, {s}'],
  upLimits: ['الحدود: {f} ملف، {b} للمجلد، و{zl} لأرشيف الـ zip. لازم index.html في الأصل.', 'Limits: {f} files, {b} per folder, {zl} for a zip. index.html is required at the top level.'],
  upNeedIndex: ['الملفات لازم يكون فيها index.html في الأصل.', 'The files need an index.html at the top level.'],
  upDone: ['الموقع اتنشر.', 'The site is live.'],
  upDrive: ['أو استورد من Google Drive', 'Or import from Google Drive'],
  upDriveHint: ['اللينك لازم يكون مشارك: Anyone with the link. zip فيه index.html أو ملف html واحد.', 'The link must be shared with anyone who has it: a zip with index.html, or a single html file.'],
  upDriveGo: ['استورد', 'Import'],
  upEmpty: ['لسه مرفعتش حاجة. ارفع أول نسخة.', 'Nothing uploaded yet. Send the first version.'],
  upHistory: ['النسخ المرفوعة', 'Uploaded versions'],
};

var lang = 'ar';
try { var saved = localStorage.getItem(LANG_KEY); if (saved === 'en' || saved === 'ar') lang = saved; } catch (e) {}

function t(key, vars) {
  var pair = STR[key] || [key, key];
  var s = lang === 'en' ? pair[1] : pair[0];
  if (vars) { for (var k in vars) s = s.replace('{' + k + '}', vars[k]); }
  return s;
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function el(id) { return document.getElementById(id); }
// The server answers in English; the console shows Arabic. Translate the
// messages a person actually hits, and leave anything unknown as it came.
var SERVER_ERRORS_AR = [
  ['not signed in', 'الجلسة خلصت. اعمل تسجيل دخول تاني.'],
  ['no such project', 'المشروع ده مش موجود.'],
  ['no such deploy', 'عملية النشر دي مش موجودة.'],
  ['this project does not take uploads', 'المشروع ده مش بياخد رفع ملفات.'],
  ['the upload is larger than 10 MB', 'الملفات أكبر من 10 ميجا.'],
  ['the upload is larger than 2 MB', 'الملفات أكبر من 2 ميجا.'],
  ['the archive is larger than 12 MB', 'ملف الـ zip أكبر من 12 ميجا.'],
  ['the archive is larger than 8 MB', 'ملف الـ zip أكبر من 8 ميجا.'],
  ['the site needs an index.html at the top level', 'الموقع محتاج ملف index.html في أول المجلد.'],
  ['That is a folder link.', 'ده لينك فولدر. نزّل الفولدر zip وشاركه، وبعدها الصق لينكه.'],
  ['Paste a Google Drive share link', 'الصق لينك مشاركة من Google Drive، زي https://drive.google.com/file/d/<id>/view'],
  ['that file is not a website', 'الملف ده مش موقع: شارك zip فيه الموقع أو ملف html واحد.'],
  ['that file is not shared publicly', 'الملف مش مشارك للعامة: في Drive، مشاركة ← أي حد عنده اللينك ← مشاهد، وبعدها الصق اللينك تاني.'],
  ['Google Drive answered 404', 'Google Drive مالقهوش الملف ده (404).'],
  ['too many files, the limit is', 'عدد الملفات أكبر من الحد.'],
  ['connect a GitHub account first', 'وصّل حساب GitHub الأول من كارت «من GitHub».'],
  ['GitHub is rate limiting this server', 'GitHub بيحدّ الطلبات من السيرفر دلوقتي: استنى دقيقة وجرب تاني.'],
  ['not enough memory to build', 'الذاكرة مش كفاية للبناء دلوقتي: استنى التطبيق التاني ينام وجرب تاني.'],
  ['this is a Go project', 'ده مشروع Go وGo مش متسطّب على السيرفر ده. اللي شغال هنا Node وPython بس.'],
  ['this is a PHP project', 'ده مشروع PHP وPHP مش متسطّب على السيرفر ده. اللي شغال هنا Node وPython بس.'],
  ['Enter a GitHub repo', 'اكتب لينك ريبو GitHub، زي https://github.com/owner/repo'],
  ['Enter a repo link', 'اكتب لينك ريبو GitHub، زي https://github.com/owner/repo'],
  ['variable names are letters, digits and _', 'أسماء المتغيرات حروف وأرقام و _ بس.'],
  ['That does not look like a domain', 'ده مش شكل دومين صحيح.'],
  ['That domain is already on another project', 'الدومين ده متسجل على مشروع تاني.'],
  ['Schedule must be five fields', 'الجدولة لازم تكون خمس خانات، زي */15 * * * *']
];
function serverError(message) {
  if (lang !== 'ar') return message;
  var text = String(message || '');
  for (var i = 0; i < SERVER_ERRORS_AR.length; i += 1) {
    if (text.indexOf(SERVER_ERRORS_AR[i][0]) === 0 || text.indexOf(SERVER_ERRORS_AR[i][0]) >= 0) return SERVER_ERRORS_AR[i][1];
  }
  return text;
}

function api(path, opts) {
  var o = opts || {};
  var init = { method: o.method || 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin' };
  if (o.body !== undefined) init.body = JSON.stringify(o.body);
  return fetch(path, init).catch(function () {
    throw new Error(t('err'));
  }).then(function (res) {
    return res.json().catch(function () { return {}; }).then(function (body) {
      if (res.status === 401) { window.location.href = '/'; throw new Error('unauthorized'); }
      if (!res.ok) { var e = new Error(serverError((body && (body.error || body.message)) || ('HTTP ' + res.status))); e.body = body; throw e; }
      return body;
    });
  });
}
function ago(iso) {
  if (!iso) return '—';
  var then = new Date(iso).getTime();
  if (!then) return '—';
  var s = Math.max(0, Math.round((Date.now() - then) / 1000));
  var ar = lang === 'ar';
  if (s < 60) return ar ? 'دلوقتي' : 'just now';
  var m = Math.round(s / 60);
  if (m < 60) return ar ? 'من ' + m + ' دقيقة' : m + 'm ago';
  var h = Math.round(m / 60);
  if (h < 24) return ar ? 'من ' + h + ' ساعة' : h + 'h ago';
  var d = Math.round(h / 24);
  if (d < 30) return ar ? 'من ' + d + ' يوم' : d + 'd ago';
  return new Date(iso).toLocaleDateString(ar ? 'ar-EG' : 'en-GB');
}
function bytes(n) {
  if (!n && n !== 0) return '—';
  var u = ['B', 'KB', 'MB', 'GB', 'TB'], i = 0;
  while (n >= 1024 && i < u.length - 1) { n = n / 1024; i++; }
  return (n >= 10 || i === 0 ? Math.round(n) : n.toFixed(1)) + ' ' + u[i];
}
function duration(a, b) {
  if (!a || !b) return '—';
  var ms = new Date(b).getTime() - new Date(a).getTime();
  if (!(ms >= 0)) return '—';
  var s = Math.round(ms / 1000);
  if (s < 60) return s + 's';
  return Math.floor(s / 60) + 'm ' + (s % 60) + 's';
}

/* ---------- state ---------- */

var state = { me: null, projects: [], system: null, view: 'overview', query: '', logsEs: null, filter: 'all', sort: 'newest', events: [], logQuery: '', trafficDays: 7 };

var VIEWS = ['overview', 'projects', 'deployments', 'domains', 'storage', 'analytics', 'activity', 'logs', 'integrations', 'docs', 'status', 'settings'];

var STATUS_CLASS = {
  live: 'live', building: 'building', queued: 'building', cloning: 'building', starting: 'building', restarting: 'building',
  failed: 'failed', crashed: 'failed',
  stopped: 'idle', asleep: 'idle', superseded: 'idle'
};
var STATUS_KEY = {
  live: 'stLive', building: 'stBuilding', queued: 'stQueued', cloning: 'stCloning', starting: 'stStarting',
  restarting: 'stRestarting', failed: 'stFailed', crashed: 'stCrashed', stopped: 'stStopped', asleep: 'stAsleep',
  superseded: 'stSuperseded'
};
function dotClass(status) { return STATUS_CLASS[status] || 'idle'; }
function statusLabel(status) { return t(STATUS_KEY[status] || 'stIdle'); }

function activeDeploy(p) {
  if (!p.deploys || !p.deploys.length) return null;
  var found = null;
  for (var i = 0; i < p.deploys.length; i++) { if (p.deploys[i].id === p.activeDeployId) found = p.deploys[i]; }
  return found || p.deploys[0];
}
function projectStatus(p) {
  if (p.kind === 'database' || p.kind === 'cron') return 'idle';
  var d = activeDeploy(p);
  if (!d) return 'queued';
  if (d.status === 'live' && !p.running) return 'asleep';
  return d.status || 'queued';
}
function projectUpdated(p) {
  var d = activeDeploy(p);
  return (d && (d.finishedAt || d.startedAt)) || p.createdAt;
}
function allDeploys() {
  var out = [];
  state.projects.forEach(function (p) {
    (p.deploys || []).forEach(function (d) { out.push({ project: p, deploy: d }); });
  });
  out.sort(function (a, b) { return new Date(b.deploy.startedAt || 0) - new Date(a.deploy.startedAt || 0); });
  return out;
}
function absolute(u) { return u ? window.location.origin + u : ''; }
function kindLabel(k) { return k === 'static' ? t('kindStatic') : k === 'node' ? t('kindNode') : t('kindAuto'); }

/* ---------- shared pieces ---------- */

function emptyState() {
  return '' +
    '<div class="empty">' +
      '<div class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8.5 4.9v8.2L12 21l-8.5-4.9V7.9z"/><path d="M12 12l8.5-4.9M12 12v9M12 12L3.5 7.1"/></svg></div>' +
      '<h2>' + t('emptyTitle') + '</h2>' +
      '<p>' + t('emptyBody') + '</p>' +
      '<button class="btn primary" data-act="new-web">' + t('emptyCta') + '</button>' +
      '<div class="newcards">' +
        newCard('web', 'ws', 'wsDesc', '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/><path d="M7 6.5h.01M10 6.5h.01"/>') +
        newCard('github', 'ghTitle', 'ghDesc', '<path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7m12 5.2v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 3.3 5.8 3.6 5.8 3.6a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 10c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>') +
        newCard('static', 'ss', 'ssDesc', '<path d="M8 3h8l4 4v14H4V3z"/><path d="M8 12h8M8 16h5"/>') +
        newCard('database', 'db', 'dbDesc', '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>') +
        newCard('cron', 'cron', 'cronDesc', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>') +
        newCard('upload', 'upNew', 'upDesc', '<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>') +
      '</div>' +
    '</div>';
}
function newCard(kind, titleKey, descKey, svg) {
  return '<button class="newcard" type="button" data-act="new-kind" data-kind="' + kind + '">' +
    '<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + svg + '</svg></span>' +
    '<h3>' + t(titleKey) + '</h3><p>' + t(descKey) + '</p></button>';
}
function pageHead(title, sub, extra) {
  return '<div class="page-head"><div><h1>' + title + '</h1><p>' + sub + '</p></div><span class="spacer"></span>' + (extra || '') + '</div>';
}
function statusCell(status) {
  return '<span class="status"><i class="dot ' + dotClass(status) + '" aria-hidden="true"></i>' + esc(statusLabel(status)) + '</span>';
}

/* ---------- views ---------- */

function renderOverview() {
  var v = el('view-overview');
  if (!state.projects.length) {
    v.innerHTML = pageHead(t('ovTitle'), t('ovSub')) + emptyState();
    return;
  }
  var live = state.projects.filter(function (p) { return projectStatus(p) === 'live'; }).length;
  var deploys = allDeploys();
  var failed = deploys.filter(function (d) { return d.deploy.status === 'failed' || d.deploy.status === 'crashed'; }).length;
  var sys = state.system || {};
  var recent = deploys.slice(0, 6);
  var rows = recent.map(function (r) {
    return '<div class="row">' +
      '<i class="dot ' + dotClass(r.deploy.status) + '" aria-hidden="true"></i>' +
      '<span class="grow"><span class="t">' + esc(r.project.name) + '</span>' +
      '<span class="s"> ' + esc(r.deploy.message || r.deploy.reason || r.deploy.id) + '</span></span>' +
      '<span class="s t-nowrap">' + esc(ago(r.deploy.startedAt)) + '</span>' +
      '<button class="btn ghost sm" data-act="logs" data-deploy="' + esc(r.deploy.id) + '" data-project="' + esc(r.project.id) + '">' + t('colLog') + '</button>' +
      '</div>';
  }).join('');
  var disk = sys.disk ? (bytes(sys.disk.free) + ' / ' + bytes(sys.disk.total)) : '—';
  v.innerHTML = pageHead(t('ovTitle'), t('ovSub'), '<button class="btn ghost sm" data-act="new">' + t('newProject') + '</button>') +
    '<div class="stats">' +
      stat(t('kProjects'), state.projects.length, '') +
      stat(t('kLive'), live, '') +
      stat(t('kDeploys'), deploys.length, '') +
      stat(t('kFailed'), failed, '') +
    '</div>' +
    '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('recent') + '</h2></div>' +
      '<div class="rows">' + (rows || '<div class="empty-inline">' + t('noDeploys') + '</div>') + '</div></div>' +
    '<div class="card"><div class="card-h"><h2>' + t('system') + '</h2></div><div class="card-b">' +
      '<div class="stats" style="margin:0">' +
        stat(t('storeWhere'), sys.store && sys.store.where ? sys.store.where : '—', '', true) +
        stat(t('uptime'), sys.uptimeSeconds ? duration(new Date(Date.now() - sys.uptimeSeconds * 1000).toISOString(), new Date().toISOString()) : '—', '', true) +
        stat(t('appsRunning'), (sys.runningApps || 0) + ' / ' + (sys.maxApps || 0), '', true) +
        stat(t('diskFree'), disk, '', true) +
      '</div></div></div>';
}
function stat(k, v, s, small) {
  return '<div class="stat"><div class="k">' + esc(k) + '</div><div class="v' + (small ? ' sm' : '') + '">' + esc(v) + '</div>' + (s ? '<div class="s">' + esc(s) + '</div>' : '') + '</div>';
}

function projectCell(p) {
  if (p.kind === 'database') return '<span class="status"><i class="dot live" aria-hidden="true"></i>' + t('dbKind') + '</span>';
  if (p.kind === 'upload') return '<span class="status"><i class="dot ' + (p.activeDeployId ? 'live' : 'idle') + '" aria-hidden="true"></i>' + t('upKind') + '</span>';
  if (p.kind === 'cron') {
    var last = (p.crons || [])[0] || {};
    var cls = last.lastStatus === 'ok' ? 'live' : last.lastStatus === 'failed' ? 'failed' : 'idle';
    return '<span class="status"><i class="dot ' + cls + '" aria-hidden="true"></i>' + t('cronKind') + '</span>';
  }
  return statusCell(projectStatus(p));
}

function renderProjects() {
  var v = el('view-projects');
  if (!state.projects.length) {
    v.innerHTML = pageHead(t('prTitle'), t('prSub')) + emptyState();
    return;
  }
  var q = state.query.trim().toLowerCase();
  var list = state.projects.filter(function (p) {
    if (state.filter !== 'all') {
      var st = projectStatus(p);
      if (state.filter === 'live' && st !== 'live') return false;
      if (state.filter === 'failed' && !(st === 'failed' || st === 'crashed')) return false;
      if (state.filter === 'building' && !(st === 'building' || st === 'queued' || st === 'cloning' || st === 'starting')) return false;
    }
    if (!q) return true;
    return (p.name + ' ' + p.slug + ' ' + p.repo).toLowerCase().indexOf(q) >= 0;
  });
  if (state.sort === 'name') list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
  else if (state.sort === 'oldest') list = list.slice().sort(function (a, b) { return new Date(a.createdAt || 0) - new Date(b.createdAt || 0); });
  else list = list.slice().sort(function (a, b) { return new Date(b.createdAt || 0) - new Date(a.createdAt || 0); });
  var rows = list.map(function (p) {
    var url = absolute(p.url);
    return '<tr data-project="' + esc(p.id) + '">' +
      '<td><div class="t-name">' + esc(p.name) + '</div><div class="t-sub ltr">' + esc(p.repo.replace('https://github.com/', '')) + '</div></td>' +
      '<td>' + (url ? '<a class="t-link ltr" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url.replace(/^https?:\/\//, '')) + '</a>' : '<span class="note">' + (p.kind === 'database' ? esc(t('dbRowsCount', { n: (p.tables || []).reduce(function (a, x) { return a + (x.rowCount || 0); }, 0) })) : p.kind === 'cron' ? esc((p.crons || []).length + ' ' + t('cronKind')) : '—') + '</span>') + '</td>' +
      '<td>' + projectCell(p) + '</td>' +
      '<td class="t-nowrap"><span class="note">' + esc(ago(projectUpdated(p))) + '</span></td>' +
      '<td style="width:44px"><span class="kebab">' +
        '<button class="kebab-btn" data-act="kebab" aria-expanded="false" aria-label="' + esc(t('colActions') || 'menu') + '">' +
          '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/></svg>' +
        '</button>' +
        '<span class="kebab-menu" hidden>' +
          '<button data-act="redeploy" data-project="' + esc(p.id) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>' + t('redeploy') + '</button>' +
          '<button data-act="psettings" data-project="' + esc(p.id) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>' + t('settings') + '</button>' +
          '<button class="danger" data-act="del" data-project="' + esc(p.id) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>' + t('del') + '</button>' +
        '</span></span></td>' +
      '</tr>';
  }).join('');
  v.innerHTML = pageHead(t('prTitle'), t('prSub'), '<button class="btn primary sm" data-act="new">' + t('newProject') + '</button>') +
    '<div class="toolbar">' +
      '<div class="chips-row">' +
        ['all', 'live', 'building', 'failed'].map(function (f) {
          return '<button class="fchip' + (state.filter === f ? ' on' : '') + '" data-filter="' + f + '">' + t('filter' + f.charAt(0).toUpperCase() + f.slice(1)) + '</button>';
        }).join('') +
      '</div>' +
      '<select id="sortSel" class="sortsel">' +
        '<option value="newest"' + (state.sort === 'newest' ? ' selected' : '') + '>' + t('sortNewest') + '</option>' +
        '<option value="oldest"' + (state.sort === 'oldest' ? ' selected' : '') + '>' + t('sortOldest') + '</option>' +
        '<option value="name"' + (state.sort === 'name' ? ' selected' : '') + '>' + t('sortName') + '</option>' +
      '</select>' +
    '</div>' +
    '<div class="card"><div class="table-wrap"><table><thead><tr>' +
      '<th>' + t('colName') + '</th><th>' + t('colDomain') + '</th><th>' + t('colStatus') + '</th><th>' + t('colUpdated') + '</th><th></th>' +
    '</tr></thead><tbody>' + (rows || '<tr><td colspan="5"><div class="empty-inline">' + t('searchNone') + '</div></td></tr>') + '</tbody></table></div></div>';
  var sortSel = el('sortSel');
  if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; renderProjects(); });
  v.querySelectorAll('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () { state.filter = btn.getAttribute('data-filter'); renderProjects(); });
  });
}

function renderDeployments() {
  var v = el('view-deployments');
  var all = allDeploys();
  if (!all.length) {
    v.innerHTML = pageHead(t('deployments'), t('prSub')) + '<div class="card"><div class="empty-inline">' + t('noDeploys') + '</div></div>';
    return;
  }
  var rows = all.slice(0, 60).map(function (r) {
    var d = r.deploy;
    return '<tr>' +
      '<td><div class="t-name">' + esc(r.project.name) + '</div><div class="t-sub ltr">' + esc((d.commit || '').slice(0, 7) || '—') + '</div></td>' +
      '<td class="ltr mono" style="font-size:12px">' + esc(d.message || d.reason || '—') + '</td>' +
      '<td>' + statusCell(d.status) + '</td>' +
      '<td class="t-nowrap"><span class="note">' + esc(ago(d.startedAt)) + '</span></td>' +
      '<td class="t-nowrap"><span class="note">' + esc(duration(d.startedAt, d.finishedAt)) + '</span></td>' +
      '<td><button class="btn ghost sm" data-act="logs" data-deploy="' + esc(d.id) + '" data-project="' + esc(r.project.id) + '">' + t('colLog') + '</button></td>' +
      '</tr>';
  }).join('');
  v.innerHTML = pageHead(t('deployments'), t('prSub')) +
    '<div class="card"><div class="table-wrap"><table><thead><tr>' +
      '<th>' + t('colProject') + '</th><th>' + t('colCommit') + '</th><th>' + t('colStatus') + '</th><th>' + t('colStarted') + '</th><th>' + t('colDuration') + '</th><th></th>' +
    '</tr></thead><tbody>' + rows + '</tbody></table></div></div>';
}

function renderDomains() {
  var v = el('view-domains');
  if (!state.projects.length) {
    v.innerHTML = pageHead(t('dmTitle'), t('dmSub')) + emptyState();
    return;
  }
  var rows = state.projects.map(function (p) {
    var url = absolute(p.url);
    return '<tr>' +
      '<td><div class="t-name">' + esc(p.name) + '</div><div class="t-sub">' + esc(p.slug) + '</div></td>' +
      '<td><a class="t-link ltr" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(url.replace(/^https?:\/\//, '')) + '</a></td>' +
      '<td>' + statusCell(projectStatus(p)) + '</td>' +
      '<td class="t-nowrap"><button class="btn ghost sm" data-act="copy" data-url="' + esc(url) + '">' + t('dmCopy') + '</button> ' +
      '<a class="btn ghost sm" href="' + esc(url) + '" target="_blank" rel="noopener">' + t('openSite') + '</a></td>' +
      '</tr>';
  }).join('');
  v.innerHTML = pageHead(t('dmTitle'), t('dmSub')) +
    '<div class="card"><div class="table-wrap"><table><thead><tr><th>' + t('colProject') + '</th><th>' + t('dmColUrl') + '</th><th>' + t('colStatus') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' +
    '<p class="note" style="margin-top:12px">' + t('dmNote') + '</p>';
}

function renderStorage() {
  var v = el('view-storage');
  var sys = state.system || {};
  var disk = sys.disk;
  var used = disk ? disk.total - disk.free : 0;
  var pct = disk && disk.total ? Math.min(100, Math.round(used / disk.total * 100)) : 0;
  var all = allDeploys().length;
  var per = state.projects.map(function (p) {
    return '<div class="row"><span class="grow"><span class="t">' + esc(p.name) + '</span><span class="s"> ' + esc(p.repo.replace('https://github.com/', '')) + '</span></span>' +
      '<span class="note">' + (p.deploys || []).length + ' ' + t('stBuilds') + '</span></div>';
  }).join('');
  v.innerHTML = pageHead(t('stTitle'), t('stSub')) +
    '<div class="stats">' +
      stat(t('stUsed'), bytes(used), pct + '%', true) +
      stat(t('stFree'), disk ? bytes(disk.free) : '—', '', true) +
      stat(t('stTotal'), disk ? bytes(disk.total) : '—', '', true) +
      stat(t('stBuilds'), all, '', true) +
    '</div>' +
    '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('stPerProject') + '</h2></div>' +
      '<div class="rows">' + (per || '<div class="empty-inline">' + t('emptyTitle') + '</div>') + '</div></div>' +
    '<p class="note">' + t('stNote') + '</p>';
}

function renderAnalytics() {
  var v = el('view-analytics');
  var all = allDeploys();
  var bad = all.filter(function (r) { return r.deploy.status === 'failed' || r.deploy.status === 'crashed'; }).length;
  var rate = all.length ? Math.round((all.length - bad) / all.length * 100) : null;
  var times = [];
  all.forEach(function (r) {
    if (r.deploy.startedAt && r.deploy.finishedAt) {
      var ms = new Date(r.deploy.finishedAt) - new Date(r.deploy.startedAt);
      if (ms > 0) times.push(ms);
    }
  });
  var avg = times.length ? Math.round(times.reduce(function (a, b) { return a + b; }, 0) / times.length / 1000) : null;
  var days = [], now = new Date();
  for (var i = 6; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    days.push({ label: d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short' }), n: 0 });
  }
  all.forEach(function (r) {
    if (!r.deploy.startedAt) return;
    var t0 = new Date(r.deploy.startedAt);
    for (var j = 0; j < 7; j++) {
      var day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - j));
      if (t0.getFullYear() === day.getFullYear() && t0.getMonth() === day.getMonth() && t0.getDate() === day.getDate()) days[j].n++;
    }
  });
  var max = Math.max(1, days.reduce(function (a, b) { return Math.max(a, b.n); }, 0));
  var bars = days.map(function (d) {
    return '<div class="bar" style="height:' + Math.round(d.n / max * 100) + '%" title="' + d.n + '"><i style="height:100%"></i><span>' + esc(d.label) + '</span></div>';
  }).join('');
  v.innerHTML = pageHead(t('anTitle'), t('anSub')) +
    '<div class="stats">' +
      stat(t('anTotal'), all.length, '', true) +
      stat(t('anRate'), rate === null ? '—' : rate + '%', '', true) +
      stat(t('anAvg'), avg === null ? '—' : avg + 's', '', true) +
      stat(t('anWeek'), days.reduce(function (a, b) { return a + b.n; }, 0), '', true) +
    '</div>' +
    '<div class="card"><div class="card-h"><h2>' + t('anWeek') + '</h2></div><div class="card-b bars-wrap">' +
      (all.length ? '<div class="bars">' + bars + '</div>' : '<div class="empty-inline">' + t('anNoData') + '</div>') +
    '</div></div>' +
    '<div id="trafficBox"></div>';
  loadTraffic();
}

// Real request traffic per day, straight from /api/metrics. Nothing here is
// estimated: a day with no requests shows as an empty bar, not as a guess.
function loadTraffic() {
  var box = el('trafficBox');
  if (!box) return;
  var days = state.trafficDays || 7;
  api('/api/metrics?days=' + days).then(function (m) {
    if (el('trafficBox')) paintTraffic(m, days);
  }).catch(function (err) {
    if (el('trafficBox')) el('trafficBox').innerHTML = '<div class="card"><div class="card-b"><div class="empty-inline">' + esc(err.message) + '</div></div></div>';
  });
}

function paintTraffic(m, days) {
  var box = el('trafficBox');
  if (!box) return;
  var max = 1;
  (m.days || []).forEach(function (d) { if (d.requests > max) max = d.requests; });
  var bars = (m.days || []).map(function (d) {
    var dt = new Date(d.day + 'T00:00:00');
    var label = dt.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short' });
    var h = d.requests ? Math.max(4, Math.round(d.requests / max * 100)) : 2;
    var title = d.day + ' · ' + d.requests + ' ' + t('trafficReq') + ' · ' + d.errors + ' ' + t('trafficErr');
    return '<div class="bar" style="height:' + h + '%" title="' + esc(title) + '"><i style="height:100%"></i><span>' + esc(label) + '</span></div>';
  }).join('');
  var totals = m.totals || { requests: 0, errors: 0, bytes: 0, projects: 0 };
  var rate = totals.requests ? Math.round((totals.requests - totals.errors) / totals.requests * 100) : null;
  var rows = (m.projects || []).map(function (p) {
    var top = p.top && p.top[0] ? p.top[0].path : '—';
    var per = p.requests ? Math.round(p.errors / p.requests * 100) : 0;
    return '<tr><td>' + esc(p.name) + '</td><td>' + p.requests + '</td><td>' + (p.errors ? p.errors + ' (' + per + '%)' : '0') + '</td><td>' + esc(bytes(p.bytes)) + '</td><td class="mono">' + esc(top) + '</td></tr>';
  }).join('');
  var hasTraffic = totals.requests > 0;
  box.innerHTML =
    '<div class="card"><div class="card-h"><h2>' + t('trafficTitle') + '</h2>' +
      '<div style="display:flex;gap:8px">' +
        '<button class="btn ghost sm" id="trDays7"' + (days === 7 ? ' disabled' : '') + '>' + t('trafficDays7') + '</button>' +
        '<button class="btn ghost sm" id="trDays30"' + (days === 30 ? ' disabled' : '') + '>' + t('trafficDays30') + '</button>' +
      '</div></div>' +
      '<div class="card-b">' +
        '<div class="stats" style="margin:0 0 18px">' +
          stat(t('trafficReq'), totals.requests, '', true) +
          stat(t('trafficRate'), rate === null ? '—' : rate + '%', '', true) +
          stat(t('trafficBytes'), bytes(totals.bytes), '', true) +
          stat(t('trafficProjects'), totals.projects || 0, '', true) +
        '</div>' +
        (hasTraffic ? '<div class="bars-wrap"><div class="bars">' + bars + '</div></div>' : '<div class="empty-inline">' + t('trafficEmpty') + '</div>') +
      '</div></div>' +
    (hasTraffic && rows ? '<div class="card"><div class="card-h"><h2>' + t('trafficByProject') + '</h2></div><div class="card-b table-wrap"><table><thead><tr><th>' + t('trafficProject') + '</th><th>' + t('trafficReq') + '</th><th>' + t('trafficErr') + '</th><th>' + t('trafficBytes') + '</th><th>' + t('trafficTop') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>' : '');
  var b7 = el('trDays7'), b30 = el('trDays30');
  if (b7) b7.onclick = function () { state.trafficDays = 7; loadTraffic(); };
  if (b30) b30.onclick = function () { state.trafficDays = 30; loadTraffic(); };
}

function renderLogsView() {
  var v = el('view-logs');
  var all = allDeploys();
  var q = (state.logQuery || '').toLowerCase();
  var rows = all.filter(function (r) {
    if (!q) return true;
    return (r.project.name + ' ' + (r.deploy.message || '') + ' ' + (r.deploy.reason || '') + ' ' + (r.deploy.commit || '')).toLowerCase().indexOf(q) >= 0;
  }).slice(0, 80).map(function (r) {
    var d = r.deploy;
    return '<tr>' +
      '<td><div class="t-name">' + esc(r.project.name) + '</div><div class="t-sub ltr">' + esc((d.commit || '').slice(0, 7) || '—') + '</div></td>' +
      '<td class="ltr mono" style="font-size:12px">' + esc(d.message || d.reason || '—') + '</td>' +
      '<td>' + statusCell(d.status) + '</td>' +
      '<td class="t-nowrap"><span class="note">' + esc(ago(d.startedAt)) + '</span></td>' +
      '<td><button class="btn ghost sm" data-act="logs" data-deploy="' + esc(d.id) + '" data-project="' + esc(r.project.id) + '">' + t('colLog') + '</button></td>' +
      '</tr>';
  }).join('');
  var cronRows = [];
  state.projects.forEach(function (p) {
    (p.crons || []).forEach(function (c) {
      (c.runs || []).slice(0, 3).forEach(function (run) {
        cronRows.push('<tr><td><div class="t-name">' + esc(p.name) + '</div><div class="t-sub">' + esc(c.name) + '</div></td>' +
          '<td><span class="status"><i class="dot ' + (run.status === 'ok' ? 'live' : 'failed') + '"></i>' + esc(run.status === 'ok' ? t('cronOk') : t('cronFailed')) + '</span></td>' +
          '<td class="t-nowrap"><span class="note">' + esc(ago(run.at)) + '</span></td>' +
          '<td class="mono ltr" style="font-size:11.5px;max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(String(run.output || '').slice(0, 160)) + '</td></tr>');
      });
    });
  });
  v.innerHTML = pageHead(t('logsTitle'), t('logsSub'),
      '<input id="logSearch" class="mono-input" type="search" placeholder="' + t('logsSearch') + '" value="' + esc(state.logQuery || '') + '" style="max-width:240px">') +
    '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('deployments') + '</h2></div>' +
      '<div class="table-wrap"><table><thead><tr><th>' + t('colProject') + '</th><th>' + t('colCommit') + '</th><th>' + t('colStatus') + '</th><th>' + t('colStarted') + '</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="5"><div class="empty-inline">' + t('noDeploys') + '</div></td></tr>') + '</tbody></table></div></div>' +
    '<div class="card"><div class="card-h"><h2>' + t('cronKind') + '</h2></div>' +
      '<div class="table-wrap"><table><thead><tr><th>' + t('colProject') + '</th><th>' + t('colStatus') + '</th><th>' + t('colStarted') + '</th><th>' + t('cronOutput') + '</th></tr></thead><tbody>' +
      (cronRows.join('') || '<tr><td colspan="4"><div class="empty-inline">' + t('cronNone') + '</div></td></tr>') + '</tbody></table></div></div>';
  var input = el('logSearch');
  if (input) input.addEventListener('input', function () { state.logQuery = input.value; renderLogsView(); });
}

function renderIntegrations() {
  var v = el('view-integrations');
  var me = state.me || {};
  var sys = state.system || {};
  var prov = me.provider === 'github' ? t('intGithub') : me.provider === 'google' ? t('intGoogle') : t('intEmail');
  function row(name, ok, detail) {
    return '<div class="row"><i class="dot ' + (ok ? 'live' : 'idle') + '" aria-hidden="true"></i>' +
      '<span class="grow"><span class="t">' + esc(name) + '</span><span class="s"> ' + esc(detail || '') + '</span></span>' +
      '<span class="note">' + (ok ? t('intConnected') : t('intNot')) + '</span></div>';
  }
  v.innerHTML = pageHead(t('intTitle'), t('intSub')) +
    '<div class="card"><div class="rows">' +
      row(prov, true, me.email || '') +
      row(t('intToken'), Boolean(sys.tokenConfigured), sys.tokenConfigured ? 'GITHUB_TOKEN' : '') +
      row(t('storeWhere'), Boolean(sys.store && sys.store.where), sys.store ? sys.store.where : '') +
    '</div></div>';
}

function renderDocs() {
  var v = el('view-docs');
  var ar = lang !== 'en';
  var sections = ar ? [
    ['من الريبو للينك', 'اربط ريبو GitHub من زرار مشروع جديد، اختار البرانش، وسيب أمر البناء فاضي لو المشروع فيه package.json. مرفأ بيقرأ المشروع ويقترح الأمر لوحده.'],
    ['المتغيّرات', 'من إعدادات المشروع ← متغيّرات البيئة. القيم بتتخزن مع المشروع وبتوصل للتطبيق وقت التشغيل، وبتتخفي في الشاشة لحد ما تنسخها.'],
    ['السجلات', 'كل نشر بيسجل كل سطر. من صفحة النشر اضغط السجل، وبيتفتح مباشر. نفس السجل متاح من صفحة السجلات.'],
    ['قاعدة بيانات', 'مشروع قاعدة البيانات بياخد جداول وأعمدة وصفوف، والحدود مكتوبة جوه الشاشة. البيانات بتتخزن مع الحساب.'],
    ['مهام مجدولة', 'مشروع المهمة بياخد جدولة بخمس خانات وأمر شل. بيتنفذ على السيرفر، وكل تشغيل بيتسجل بمخرجاته، وتقدر تشغله بإيدك.'],
    ['الدومين', 'ضيف الدومين في إعدادات المشروع، واعمل CNAME على ' + window.location.host + '، وبعدين اضغط فحص. الحالة بتتغير لشغال لما الـ DNS يظبط.'],
    ['النشر من الترمنال', 'اعمل مفتاح API من الإعدادات، وبعدين POST على /api/hooks/deploy مع هيدر Authorization: Bearer <key>.'],
    ['الرجوع لنسخة قديمة', 'كل نشر محفوظ. من قائمة النشر جنب المشروع اختار انشر تاني، أو من صفحة النشر ارجع لنسخة بعينها.'],
    ['إيه اللي بيشتغل هنا', 'Node 26 وPython 3.11 والمواقع الثابتة. مفيش Docker ولا Go ولا PHP ولا Ruby ولا Java، والبناء بيرفضهم برسالة واضحة. السيرفر 512 ميجا، وتطبيقين شغالين في نفس الوقت، وبناء واحد في نفس الوقت، وريبو لحد 80 ميجا.']
  ] : [
    ['From repo to link', 'Connect a GitHub repo from New Project, pick the branch, and leave the build command empty when the repo has a package.json. MARFA reads the project and works it out.'],
    ['Variables', 'Project settings, then Environment. Values are stored with the project, reach the app at runtime, and stay masked on screen until you copy them.'],
    ['Logs', 'Every deploy records every line. Press Log from the deploy row and it streams live. The same history is on the Logs page.'],
    ['Database', 'A database project has tables, columns and rows, with the limits printed on the screen. The data is stored with the account.'],
    ['Scheduled jobs', 'A job project has a five-field schedule and a shell command. It runs on the server, every run is logged with its output, and you can trigger one by hand.'],
    ['Domains', 'Add the domain in project settings, point a CNAME at ' + window.location.host + ', then press Check. It flips to active when DNS agrees.'],
    ['Deploy from a terminal', 'Create an API token in Settings, then POST to /api/hooks/deploy with an Authorization: Bearer <key> header.'],
    ['Rolling back', 'Every deploy is kept. Use Redeploy from the project menu, or roll back to a specific deploy from the Deployments page.'],
    ['What actually runs here', 'Node 26, Python 3.11 and static sites. No Docker, no Go, PHP, Ruby or Java: a repo that needs one is refused with a plain message. The instance is 512MB, two apps run at once, one build at a time, and a repo can be up to 80MB.']
  ];
  v.innerHTML = pageHead(t('docTitle'), t('docSub')) +
    sections.map(function (s) {
      return '<div class="card" style="margin-bottom:12px"><div class="card-b"><h3 style="font-size:14px;margin-bottom:6px">' + esc(s[0]) + '</h3><p class="note">' + esc(s[1]) + '</p></div></div>';
    }).join('');
}

function renderStatus() {
  var v = el('view-status');
  var sys = state.system || {};
  var rows = state.projects.map(function (p) {
    var st = p.kind === 'database' || p.kind === 'cron' ? 'idle' : projectStatus(p);
    return '<div class="row"><i class="dot ' + dotClass(st) + '" aria-hidden="true"></i>' +
      '<span class="grow"><span class="t">' + esc(p.name) + '</span><span class="s"> ' + esc(p.kind === 'database' ? t('dbKind') : p.kind === 'cron' ? t('cronKind') : p.repo.replace('https://github.com/', '')) + '</span></span>' +
      '<span class="note">' + esc(statusLabel(st)) + '</span></div>';
  }).join('');
  v.innerHTML = pageHead(t('statusTitle'), t('statusSub')) +
    '<div class="card" style="margin-bottom:14px"><div class="rows">' +
      '<div class="row"><i class="dot live" aria-hidden="true"></i><span class="grow"><span class="t">' + esc(window.location.host) + '</span><span class="s"> ' + esc(sys.node || '') + '</span></span><span class="note">' + t('statusUp') + '</span></div>' +
      '<div class="row"><i class="dot ' + (sys.store && sys.store.where ? 'live' : 'idle') + '" aria-hidden="true"></i><span class="grow"><span class="t">' + t('statusStore') + '</span><span class="s"> ' + esc((sys.store && sys.store.where) || '—') + '</span></span><span class="note">' + esc(sys.uptimeSeconds ? ago(new Date(Date.now() - sys.uptimeSeconds * 1000).toISOString()) : '') + '</span></div>' +
    '</div></div>' +
    '<div class="card"><div class="card-h"><h2>' + t('projects') + '</h2></div><div class="rows">' + (rows || '<div class="empty-inline">' + t('emptyTitle') + '</div>') + '</div></div>';
}

/* ---------- notifications, palette, feedback ---------- */

function loadEvents() {
  return api('/api/events').then(function (res) {
    state.events = (res && res.events) || [];
    var seen = Number(localStorage.getItem('marfa.eventsSeen') || 0);
    var fresh = state.events.filter(function (e) { return new Date(e.at).getTime() > seen; }).length;
    var dot = el('bellDot');
    if (dot) dot.hidden = fresh === 0;
    return state.events;
  }).catch(function () { return []; });
}
function toggleNotifications(force) {
  var menu = el('accountMenu');
  if (force === false) { menu.hidden = true; return; }
  var list = state.events.length ? state.events.map(function (e) {
    var ok = e.kind === 'deploy_ok';
    return '<div class="row" style="padding:9px 10px"><i class="dot ' + (ok ? 'live' : 'failed') + '"></i>' +
      '<span class="grow"><span class="t" style="font-size:12.5px">' + esc(e.projectName || '') + '</span>' +
      '<span class="s"> ' + esc(e.message || '') + '</span></span>' +
      '<span class="note" style="font-size:10.5px">' + esc(ago(e.at)) + '</span></div>';
  }).join('') : '<div class="empty-inline">' + t('noNotifications') + '</div>';
  openModal(t('notifications'), '<div class="rows" style="max-height:60vh;overflow:auto">' + list + '</div>',
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>');
  try { localStorage.setItem('marfa.eventsSeen', String(Date.now())); } catch (e) {}
  el('bellDot').hidden = true;
}
function feedbackModal() {
  openModal(t('feedback'),
    '<p class="note" style="margin-bottom:12px">' + t('feedbackHint') + '</p>' +
    '<textarea id="fb-text" rows="5" style="width:100%;padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--line);color:var(--fg);font-family:inherit;font-size:13.5px;resize:vertical"></textarea>' +
    '<div class="msg" id="fb-msg"></div>',
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>' +
    '<button class="btn primary" id="fb-send">' + t('feedbackSend') + '</button>');
  el('fb-send').addEventListener('click', function () {
    var text = el('fb-text').value.trim();
    var msg = el('fb-msg');
    if (!text) { msg.className = 'msg err'; msg.textContent = t('feedback'); return; }
    api('/api/feedback', { method: 'POST', body: { text: text } })
      .then(function () { closeModal(); toast(t('feedbackSent')); })
      .catch(function (e) { msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
  });
}
function palette() {
  var domains = [];
  state.projects.forEach(function (p) {
    (p.domains || []).forEach(function (d) { domains.push({ label: d.host, kind: t('dmCustom'), project: p }); });
  });
  openModal(t('palette'),
    '<input id="pal-input" class="mono-input" type="search" placeholder="' + t('palette') + '" autocomplete="off">' +
    '<div id="pal-list" class="rows" style="margin-top:10px;max-height:50vh;overflow:auto"></div>',
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>');
  var input = el('pal-input');
  var list = el('pal-list');
  function paint() {
    var q = input.value.trim().toLowerCase();
    var items = state.projects.map(function (p) { return { label: p.name, kind: t('projects'), project: p }; }).concat(domains);
    var hits = items.filter(function (it) { return !q || it.label.toLowerCase().indexOf(q) >= 0; }).slice(0, 12);
    list.innerHTML = hits.length ? hits.map(function (it, i) {
      return '<button class="row" style="text-align:start;background:transparent;border:0;color:var(--fg);cursor:pointer;width:100%" data-pick="' + i + '">' +
        '<span class="grow"><span class="t">' + esc(it.label) + '</span><span class="s"> ' + esc(it.kind) + '</span></span></button>';
    }).join('') : '<div class="empty-inline">' + t('paletteEmpty') + '</div>';
    list.querySelectorAll('[data-pick]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var it = hits[Number(btn.getAttribute('data-pick'))];
        closeModal();
        window.location.hash = '#/projects';
        setTimeout(function () { projectSettings(it.project.id); }, 200);
      });
    });
  }
  input.addEventListener('input', paint);
  paint();
  input.focus();
}

function usageBar(used, total, label, valueText) {
  var pct = total ? Math.min(100, Math.round((used / total) * 100)) : 0;
  var tone = pct > 85 ? 'err' : pct > 65 ? 'warn' : '';
  return '<div style="margin-bottom:14px">' +
    '<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:5px">' +
      '<span class="note">' + esc(label) + '</span>' +
      '<span class="note ltr" style="font-variant-numeric:tabular-nums">' + esc(valueText) + '</span>' +
    '</div>' +
    '<div style="height:7px;border-radius:99px;background:var(--line);overflow:hidden">' +
      '<div class="' + tone + '" style="height:100%;width:' + pct + '%;border-radius:99px;background:' +
        (tone === 'err' ? 'var(--red,#e5484d)' : tone === 'warn' ? 'var(--amber,#f5a524)' : 'var(--accent,#5b5bd6)') + '"></div>' +
    '</div>' +
  '</div>';
}
function mb(n) { return (Math.round((Number(n) || 0) / 1048576)) + ' MB'; }
function gb(n) { return ((Number(n) || 0) / 1073741824).toFixed(1) + ' GB'; }

function limitsCard() {
  var sys = state.system || {};
  var mem = sys.memory || {};
  var disk = sys.disk || {};
  var apps = Number(sys.runningApps || 0);
  var maxApps = Number(sys.maxApps || 0);
  var projects = Number(sys.projects || state.projects.length || 0);
  var store = (sys.store && sys.store.where) || 'disk';
  var html = '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('seUsage') + '</h2>' +
    '<span class="spacer" style="flex:1"></span><button class="btn ghost sm" data-act="usage-refresh">' + t('seRefresh') + '</button></div>' +
    '<div class="card-b">' +
      '<p class="note" style="margin-bottom:14px">' + t('seUsageSub') + '</p>' +
      usageBar(apps, maxApps || 1, t('seAppsUsed'), apps + ' / ' + maxApps) +
      (mem.limit ? usageBar(Number(mem.used || 0), Number(mem.limit), t('seMemory'), mb(mem.used) + ' / ' + mb(mem.limit)) : '') +
      (disk.total ? usageBar(Number(disk.total) - Number(disk.free || 0), Number(disk.total), t('seDisk'), gb(disk.free) + ' ' + t('seFree') + ' ' + t('seOf') + ' ' + gb(disk.total)) : '') +
      '<div class="stats" style="margin:0">' +
        stat(t('seProjectsUsed'), String(projects), '', true) +
        stat(t('seBuildsKept'), t('seBuildsKeptVal'), '', true) +
        stat(t('seStoreWhere'), String(store), '', true) +
      '</div>' +
    '</div></div>';
  return html;
}

function renderSettings() {
  var v = el('view-settings');
  var me = state.me || {};
  var prov = me.provider === 'github' ? 'GitHub' : me.provider === 'google' ? 'Google' : (me.provider || '—');
  v.innerHTML = pageHead(t('seTitle'), t('seSub')) +
    '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('seAccount') + '</h2></div><div class="card-b">' +
      '<div class="stats" style="margin:0">' +
        stat(t('seName'), me.name || '—', '', true) +
        stat(t('seMail'), me.email || '—', '', true) +
        stat(t('seProvider'), prov, '', true) +
        stat(t('seOwner'), me.owner ? t('seOwner') : '—', '', true) +
      '</div></div></div>' +
    '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('seLang') + '</h2></div><div class="card-b">' +
      '<p class="note" style="margin-bottom:12px">' + t('seLangNote') + '</p>' +
      '<button class="btn ghost sm" data-act="lang" data-lang="ar"' + (lang === 'ar' ? ' disabled' : '') + '>العربية</button> ' +
      '<button class="btn ghost sm" data-act="lang" data-lang="en"' + (lang === 'en' ? ' disabled' : '') + '>English</button>' +
    '</div></div>' +
    limitsCard() +
    '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('tokensTitle') + '</h2></div><div class="card-b">' +
      '<p class="note" style="margin-bottom:10px">' + t('tokensSub') + '</p>' +
      '<div class="rows" id="tokenRows"><div class="empty-inline">' + t('tokenNone') + '</div></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><input id="tok-name" class="mono-input" type="text" placeholder="' + t('tokenName') + '" autocomplete="off" style="max-width:240px">' +
      '<button class="btn ghost sm" id="tok-add">' + t('tokenNew') + '</button></div>' +
      '<div class="msg" id="tok-msg"></div>' +
      '<div class="hint mono" style="margin-top:10px;direction:ltr">' + t('tokenHint', { h: window.location.host }) + '</div></div></div>' +
    '<div class="card"><div class="card-h"><h2>' + t('signOut') + '</h2></div><div class="card-b">' +
      '<p class="note" style="margin-bottom:12px">' + t('seProjectsNote') + '</p>' +
      '<a class="btn ghost sm" href="/logout">' + t('signOut') + '</a>' +
    '</div></div>';
  wireTokens();
}

function wireTokens() {
  var add = el('tok-add');
  if (!add) return;
  function paint(list) {
    var box = el('tokenRows');
    box.innerHTML = list.length ? list.map(function (tk) {
      return '<div class="row"><span class="grow"><span class="t mono" style="font-size:12.5px">' + esc(tk.name) + '</span>' +
        '<span class="s"> ' + esc(tk.lastUsedAt ? t('cronLastRun') + ': ' + ago(tk.lastUsedAt) : t('cronNever')) + '</span></span>' +
        '<button class="btn danger sm" data-revoke="' + esc(tk.id) + '">' + t('tokenRevoke') + '</button></div>';
    }).join('') : '<div class="empty-inline">' + t('tokenNone') + '</div>';
    box.querySelectorAll('[data-revoke]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        api('/api/tokens/delete', { method: 'POST', body: { id: btn.getAttribute('data-revoke') } })
          .then(function () { return api('/api/tokens'); })
          .then(function (res) { paint(res.tokens || []); })
          .catch(function (e) { toast((e && e.message) || t('err')); });
      });
    });
  }
  api('/api/tokens').then(function (res) { paint(res.tokens || []); }).catch(function () {});
  add.addEventListener('click', function () {
    var name = el('tok-name').value.trim() || 'token';
    api('/api/tokens', { method: 'POST', body: { name: name } })
      .then(function (res) {
        var msg = el('tok-msg');
        msg.className = 'msg ok';
        msg.innerHTML = esc(t('tokenOnce')) + '<br><code class="mono" style="direction:ltr;display:block;margin-top:6px;word-break:break-all">' + esc(res.token) + '</code>';
        return api('/api/tokens').then(function (r) { paint(r.tokens || []); });
      })
      .catch(function (e) { var msg = el('tok-msg'); msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
  });
}

var ACT_FILTER = 'all';
function renderActivity() {
  var v = el('view-activity');
  var all = state.events || [];
  var groups = {
    all: function () { return true; },
    deploys: function (e) { return /^deploy/.test(e.kind) || e.kind === 'rollback'; },
    settings: function (e) { return ['env', 'settings', 'domain', 'project_created', 'project_deleted', 'token'].indexOf(e.kind) >= 0; }
  };
  var keep = groups[ACT_FILTER] || groups.all;
  var rows = all.filter(keep);
  var chips = ['all', 'deploys', 'settings'].map(function (k) {
    return '<button class="btn ghost sm" data-act="act-filter" data-filter="' + k + '"' + (ACT_FILTER === k ? ' disabled' : '') + '>' +
      t(k === 'all' ? 'actAll' : k === 'deploys' ? 'actDeploys' : 'actSettings') + '</button>';
  }).join(' ');
  var body = rows.length ? rows.map(function (e) {
    var good = e.kind === 'deploy_ok' || e.kind === 'project_created';
    var bad = e.kind === 'deploy_failed';
    return '<div class="row"><i class="dot ' + (bad ? 'failed' : good ? 'live' : 'idle') + '"></i>' +
      '<span class="grow"><span class="t" style="font-size:12.5px">' + esc(e.projectName || '—') + '</span>' +
      '<span class="s"> ' + esc(e.message || '') + '</span></span>' +
      '<span class="note" style="font-size:11px">' + esc(ago(e.at)) + '</span></div>';
  }).join('') : '<div class="empty-inline">' + t('actNone') + '</div>';
  v.innerHTML = pageHead(t('activity'), t('activitySub'), '<button class="btn ghost sm" data-act="act-refresh">' + t('seRefresh') + '</button>') +
    '<div class="card"><div class="card-h"><h2>' + t('activity') + '</h2></div>' +
    '<div class="card-b" style="padding-bottom:0"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' + chips + '</div></div>' +
    '<div class="rows">' + body + '</div></div>';
}

function render() {
  VIEWS.forEach(function (name) {
    var sec = el('view-' + name);
    if (sec) sec.hidden = name !== state.view;
  });
  var nav = el('sideNav').querySelectorAll('.side-item');
  for (var i = 0; i < nav.length; i++) {
    var on = nav[i].getAttribute('data-view') === state.view;
    nav[i].classList.toggle('on', on);
    if (on) nav[i].setAttribute('aria-current', 'page'); else nav[i].removeAttribute('aria-current');
  }
  if (state.view === 'overview') renderOverview();
  else if (state.view === 'projects') renderProjects();
  else if (state.view === 'deployments') renderDeployments();
  else if (state.view === 'domains') renderDomains();
  else if (state.view === 'storage') renderStorage();
  else if (state.view === 'analytics') renderAnalytics();
  else if (state.view === 'activity') renderActivity();
  else if (state.view === 'logs') renderLogsView();
  else if (state.view === 'integrations') renderIntegrations();
  else if (state.view === 'docs') renderDocs();
  else if (state.view === 'status') renderStatus();
  else renderSettings();
  document.title = t(state.view) + ' — مرفأ';
}

/* ---------- modal, drawer, toast ---------- */

var lastFocus = null;
function openModal(title, bodyHtml, footHtml) {
  lastFocus = document.activeElement;
  el('modalTitle').textContent = title;
  el('modalBody').innerHTML = bodyHtml;
  el('modalFoot').innerHTML = footHtml || '';
  el('overlay').classList.add('on');
  el('modal').hidden = false;
  var first = el('modal').querySelector('input,select,button');
  if (first) first.focus();
}
function closeModal() {
  el('overlay').classList.remove('on');
  el('modal').hidden = true;
  el('modalBody').innerHTML = '';
  el('modalFoot').innerHTML = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
function openDrawer(title, html) {
  el('drawerTitle').textContent = title;
  el('drawerBody').innerHTML = html;
  el('drawer').classList.add('on');
  el('drawer').setAttribute('aria-hidden', 'false');
  el('overlay').classList.add('on');
}
function closeDrawer() {
  if (state.logsEs) { state.logsEs.close(); state.logsEs = null; }
  el('drawer').classList.remove('on');
  el('drawer').setAttribute('aria-hidden', 'true');
  el('overlay').classList.remove('on');
}
var toastTimer = null;
function toast(msg) {
  var box = el('toast');
  box.textContent = msg;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { box.hidden = true; }, 3200);
}

/* ---------- create ---------- */

var TEMPLATES = [
  { label: 'tmplStatic', repo: 'mdn/beginner-html-site', branch: 'main', kind: 'static', name: 'html-site' },
  { label: 'tmplVite', repo: 'stevensblueprint/vite-react-template', branch: 'main', kind: 'auto', name: 'vite-app' },
  { label: 'tmplNode', repo: 'render-examples/express-hello-world', branch: 'main', kind: 'auto', name: 'express-app' },
  { label: 'tmplPython', repo: 'render-examples/flask-hello-world', branch: 'main', kind: 'auto', name: 'flask-app' }
];

function typeChooser() {
  var html = '<p class="note" style="margin-bottom:14px">' + t('chooseTypeSub') + '</p>' +
    '<div class="newcards" style="grid-template-columns:1fr 1fr;margin-top:0">' +
      newCard('web', 'ws', 'wsDesc', '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/><path d="M7 6.5h.01M10 6.5h.01"/>') +
      newCard('github', 'ghTitle', 'ghDesc', '<path d="M9 19c-4.3 1.3-4.3-2.2-6-2.7m12 5.2v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 3.3 5.8 3.6 5.8 3.6a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 10c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>') +
      newCard('static', 'ss', 'ssDesc', '<path d="M8 3h8l4 4v14H4V3z"/><path d="M8 12h8M8 16h5"/>') +
      newCard('database', 'db', 'dbDesc', '<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/>') +
      newCard('cron', 'cron', 'cronDesc', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>') +
      newCard('upload', 'upNew', 'upDesc', '<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>') +
    '</div>' +
    '<div style="margin-top:18px"><h3 style="font-size:13px;margin-bottom:4px">' + t('tmplTitle') + '</h3>' +
    '<p class="note" style="margin-bottom:10px">' + t('tmplSub') + '</p>' +
    '<div class="rows">' + TEMPLATES.map(function (tp) {
      return '<div class="row"><span class="grow"><span class="t">' + esc(t(tp.label)) + '</span>' +
        '<span class="s ltr"> ' + esc(tp.repo) + '</span></span>' +
        '<button class="btn ghost sm" data-act="tmpl" data-repo="' + esc(tp.repo) + '" data-branch="' + esc(tp.branch) + '" data-kind="' + esc(tp.kind) + '" data-name="' + esc(tp.name) + '">' + t('tmplDeploy') + '</button></div>';
    }).join('') + '</div></div>';
  openModal(t('chooseType'), html,
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>');
}

function createModal(kind) {
  if (kind === 'github') return githubModal();
  if (kind === 'database') return databaseModal();
  if (kind === 'cron') return cronModal();
  if (kind === 'upload') return uploadModal();
  var type = kind === 'static' ? 'static' : 'auto';
  var body = '' +
    '<div class="field"><label for="f-repo">' + t('repo') + '</label>' +
      '<input id="f-repo" class="mono-input" type="text" placeholder="https://github.com/owner/repo" autocomplete="off" spellcheck="false">' +
      '<div class="hint">' + t('repoHint') + '</div></div>' +
    '<div class="grid-2">' +
      '<div class="field"><label for="f-name">' + t('name') + '</label><input id="f-name" type="text" autocomplete="off" placeholder="my-site"><div class="hint">' + t('nameHint') + '</div></div>' +
      '<div class="field"><label for="f-branch">' + t('branch') + '</label><input id="f-branch" class="mono-input" type="text" value="main" autocomplete="off" spellcheck="false"></div>' +
    '</div>' +
    '<div class="field"><label for="f-kind">' + t('kind') + '</label><select id="f-kind">' +
      '<option value="auto"' + (type === 'auto' ? ' selected' : '') + '>' + t('kindAuto') + '</option>' +
      '<option value="node">' + t('kindNode') + '</option>' +
      '<option value="static"' + (type === 'static' ? ' selected' : '') + '>' + t('kindStatic') + '</option>' +
    '</select></div>' +
    '<div class="grid-2">' +
      '<div class="field"><label for="f-build">' + t('buildCmd') + '</label><input id="f-build" class="mono-input" type="text" placeholder="npm run build"></div>' +
      '<div class="field"><label for="f-start">' + t('startCmd') + '</label><input id="f-start" class="mono-input" type="text" placeholder="npm start"></div>' +
    '</div>' +
    '<div class="field"><label for="f-out">' + t('outDir') + '</label><input id="f-out" class="mono-input" type="text" placeholder="dist"></div>' +
    '<div class="msg" id="f-msg"></div>';
  var foot = '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>' +
    '<button class="btn primary" id="f-submit">' + t('create') + '</button>';
  openModal(t('createTitle'), body, foot);
  el('f-submit').addEventListener('click', submitCreate);
  el('f-repo').addEventListener('keydown', function (e) { if (e.key === 'Enter') submitCreate(); });
}
function submitCreate() {
  var repo = el('f-repo').value.trim();
  var msg = el('f-msg');
  if (!/github\.com\/[^\/\s]+\/[^\/\s]+/i.test(repo)) { msg.className = 'msg err'; msg.textContent = t('badRepo'); return; }
  var btn = el('f-submit');
  btn.disabled = true;
  btn.textContent = t('creating');
  api('/api/projects', {
    method: 'POST',
    body: {
      repo: repo,
      name: el('f-name').value.trim(),
      branch: el('f-branch').value.trim() || 'main',
      kind: el('f-kind').value,
      buildCmd: el('f-build').value.trim(),
      startCmd: el('f-start').value.trim(),
      outDir: el('f-out').value.trim()
    }
  }).then(function (res) {
    closeModal();
    toast(t('createOk'));
    return load().then(function () {
      if (res && res.deployId) openLogs(res.deployId, res.project && res.project.id);
    });
  }).catch(function (err) {
    btn.disabled = false;
    btn.textContent = t('create');
    msg.className = 'msg err';
    msg.textContent = (err && err.message) || t('err');
  });
}
function githubModal() {
  var body = '' +
    '<div class="field"><label>' + t('ghConnectTitle') + '</label>' +
      '<div class="note" id="g-connect">' + t('ghConnectBody') + '</div></div>' +
    '<div class="field"><label for="g-repo">' + t('ghRepo') + '</label>' +
      '<input id="g-repo" class="mono-input" type="text" placeholder="https://github.com/owner/repo" autocomplete="off" spellcheck="false">' +
      '<div class="hint">' + t('ghRepoHint') + '</div></div>' +
    '<div id="g-repos-wrap" hidden>' +
      '<div class="field"><label for="g-search">' + t('ghSearch') + '</label>' +
        '<input id="g-search" type="text" autocomplete="off" placeholder="' + t('ghSearch') + '"></div>' +
      '<div class="hint" style="margin-bottom:6px">' + t('ghPickHint') + '</div>' +
      '<div id="g-repos"></div>' +
    '</div>' +
    '<div id="g-result"></div>' +
    '<div class="msg" id="g-msg"></div>';
  openModal(t('ghTitle'), body,
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>' +
    '<button class="btn" id="g-check">' + t('ghCheck') + '</button>');
  el('g-check').addEventListener('click', checkGithubRepo);
  el('g-repo').addEventListener('keydown', function (e) { if (e.key === 'Enter') checkGithubRepo(); });
  el('g-repo').focus();
  // With an OAuth app configured the connect step is a real button; without one the
  // instructions above it are what actually gets him there.
  api('/api/github/status').then(function (s) {
    var box = el('g-connect');
    if (!box) return;
    if (s && s.connected) {
      box.innerHTML = '<span class="tag">' + esc(s.login || 'GitHub') + '</span> ' + t('ghConnectedAs') + ' GitHub ' +
        '<button class="btn ghost sm" id="g-disconnect" style="margin-inline-start:8px">' + t('ghDisconnect') + '</button>';
      el('g-repos-wrap').hidden = false;
      loadGithubRepos('');
      el('g-search').addEventListener('input', function (e) { loadGithubRepos(e.target.value.trim()); });
      el('g-disconnect').addEventListener('click', function () {
        var btn = el('g-disconnect');
        btn.disabled = true;
        api('/api/github/disconnect', { method: 'POST', body: {} }).then(function () {
          toast(t('ghDisconnected'));
          closeModal();
          githubModal();
        }).catch(function (err) {
          btn.disabled = false;
          toast((err && err.message) || t('err'));
        });
      });
    } else if (s && s.oauthConfigured) {
      box.innerHTML = '<a class="btn primary sm" href="/auth/github/connect">' + t('ghConnectGo') + '</a>';
    }
  }).catch(function () { /* the instructions still stand */ });
}

function checkGithubRepo() {
  var input = el('g-repo').value.trim();
  var msg = el('g-msg');
  var btn = el('g-check');
  msg.className = 'msg';
  msg.textContent = '';
  if (!/github\.com\/[^\/\s]+\/[^\/\s]+/i.test(input) && !/^[\w.-]+\/[\w.-]+$/.test(input)) {
    msg.className = 'msg err';
    msg.textContent = t('badRepo');
    return;
  }
  btn.disabled = true;
  btn.textContent = t('ghChecking');
  api('/api/github/repo?input=' + encodeURIComponent(input)).then(function (r) {
    btn.disabled = false;
    btn.textContent = t('ghCheck');
    var opts = r.branches.map(function (b) {
      return '<option value="' + esc(b) + '"' + (b === r.defaultBranch ? ' selected' : '') + '>' + esc(b) + '</option>';
    }).join('');
    el('g-result').innerHTML =
      '<div class="card" style="margin:12px 0"><div class="card-b">' +
        '<div class="t-name">' + esc(r.fullName) + ' <span class="tag">' + (r.private ? t('ghPrivate') : t('ghPublic')) + '</span></div>' +
        (r.description ? '<div class="note" style="margin-top:4px">' + esc(r.description) + '</div>' : '') +
        '<div class="field" style="margin-top:10px"><label for="g-branch">' + t('ghBranches') + '</label>' +
          '<select id="g-branch">' + opts + '</select></div>' +
        '<div class="field"><label for="g-name">' + t('name') + '</label>' +
          '<input id="g-name" type="text" value="' + esc(r.repo) + '" autocomplete="off"></div>' +
        '<button class="btn primary" id="g-deploy">' + t('ghDeploy') + '</button>' +
      '</div></div>';
    el('g-deploy').addEventListener('click', function () {
      var b = el('g-deploy');
      b.disabled = true;
      b.textContent = t('creating');
      api('/api/projects', {
        method: 'POST',
        body: {
          repo: r.repoUrl,
          branch: el('g-branch').value,
          name: el('g-name').value.trim() || r.repo,
          kind: 'auto'
        }
      }).then(function (res) {
        closeModal();
        toast(t('createOk'));
        return load().then(function () {
          if (res && res.deployId) openLogs(res.deployId, res.project && res.project.id);
        });
      }).catch(function (err) {
        b.disabled = false;
        b.textContent = t('ghDeploy');
        msg.className = 'msg err';
        msg.textContent = (err && err.message) || t('err');
      });
    });
  }).catch(function (err) {
    btn.disabled = false;
    btn.textContent = t('ghCheck');
    el('g-result').innerHTML = '';
    msg.className = 'msg err';
    msg.textContent = (err && err.message) || t('err');
  });
}

function loadGithubRepos(q) {
  var box = el('g-repos');
  if (!box) return;
  api('/api/github/repos?q=' + encodeURIComponent(q || '')).then(function (r) {
    if (!r.repos.length) {
      box.innerHTML = '<div class="empty-inline">' + t('ghNoRepos') + '</div>';
      return;
    }
    box.innerHTML = '<div class="rows">' + r.repos.map(function (p) {
      return '<button class="row" type="button" data-act="gh-pick" data-repo="' + esc(p.repoUrl) + '">' +
        '<span class="grow"><span class="t ltr">' + esc(p.fullName) + '</span>' +
        (p.private ? ' <span class="tag">' + t('ghPrivate') + '</span>' : '') +
        (p.description ? '<span class="s"> ' + esc(p.description) + '</span>' : '') +
        '</span></button>';
    }).join('') + '</div>';
  }).catch(function (err) {
    box.innerHTML = '<div class="empty-inline">' + esc((err && err.message) || t('err')) + '</div>';
  });
}

function databaseModal() {
  var body = '' +
    '<div class="field"><label for="d-name">' + t('dbName') + '</label>' +
      '<input id="d-name" type="text" placeholder="app-data" autocomplete="off" spellcheck="false"></div>' +
    '<p class="note">' + t('dbLimits', { t: 8, r: 500, c: 12, v: 500 }) + '</p>' +
    '<div class="msg" id="d-msg"></div>';
  openModal(t('dbNew'), body,
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>' +
    '<button class="btn primary" id="d-submit">' + t('dbCreate') + '</button>');
  el('d-submit').addEventListener('click', function () {
    var name = el('d-name').value.trim() || 'database';
    var btn = el('d-submit');
    btn.disabled = true; btn.textContent = t('creating');
    api('/api/projects', { method: 'POST', body: { kind: 'database', name: name } })
      .then(function (res) {
        closeModal(); toast(t('createOk'));
        return load().then(function () {
          if (res && res.project) { window.location.hash = '#/projects'; projectSettings(res.project.id); }
        });
      })
      .catch(function (err) {
        btn.disabled = false; btn.textContent = t('dbCreate');
        var m = el('d-msg'); m.className = 'msg err'; m.textContent = (err && err.message) || t('err');
      });
  });
}
function cronModal() {
  var body = '' +
    '<div class="field"><label for="c-name">' + t('cronName') + '</label><input id="c-name" class="mono-input" type="text" placeholder="nightly_cleanup" autocomplete="off" spellcheck="false"></div>' +
    '<div class="field"><label for="c-schedule">' + t('cronSchedule') + '</label><input id="c-schedule" class="mono-input" type="text" value="*/15 * * * *" autocomplete="off" spellcheck="false"><div class="hint">' + t('cronScheduleHint') + '</div></div>' +
    '<div class="field"><label for="c-command">' + t('cronCommand') + '</label><input id="c-command" class="mono-input" type="text" placeholder="node scripts/cleanup.js" autocomplete="off" spellcheck="false"><div class="hint">' + t('cronCommandHint') + '</div></div>' +
    '<p class="note">' + t('cronLimits', { n: 5, r: 10, s: 60 }) + '</p>' +
    '<div class="msg" id="c-msg"></div>';
  openModal(t('cronNew'), body,
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>' +
    '<button class="btn primary" id="c-submit">' + t('cronCreate') + '</button>');
  el('c-submit').addEventListener('click', function () {
    var name = el('c-name').value.trim();
    var schedule = el('c-schedule').value.trim();
    var command = el('c-command').value.trim();
    var msg = el('c-msg');
    if (!name || !command) { msg.className = 'msg err'; msg.textContent = t('cronCommand'); return; }
    var btn = el('c-submit');
    btn.disabled = true; btn.textContent = t('creating');
    api('/api/projects', { method: 'POST', body: { kind: 'cron', name: name, cronName: name, schedule: schedule, command: command } })
      .then(function (res) {
        closeModal(); toast(t('createOk'));
        return load().then(function () {
          if (res && res.project) { window.location.hash = '#/projects'; projectSettings(res.project.id); }
        });
      })
      .catch(function (err) {
        btn.disabled = false; btn.textContent = t('cronCreate');
        msg.className = 'msg err'; msg.textContent = (err && err.message) || t('err');
      });
  });
}

/* ---------- project actions ---------- */

function projectById(id) {
  for (var i = 0; i < state.projects.length; i++) if (state.projects[i].id === id) return state.projects[i];
  return null;
}
function redeploy(id) {
  var p = projectById(id);
  if (!p) return;
  api('/api/projects/' + id + '/deploy', { method: 'POST', body: { reason: 'manual redeploy' } })
    .then(function (res) {
      toast(res && res.alreadyRunning ? t('deployAlreadyRunning') : t('redeployStarted'));
      return load().then(function () { if (res && res.deployId) openLogs(res.deployId, id); });
    })
    .catch(function (e) { toast((e && e.message) || t('err')); });
}
function confirmDelete(id) {
  var p = projectById(id);
  if (!p) return;
  openModal(t('delTitle', { x: p.name }),
    '<p class="note">' + t('delBody') + '</p>',
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>' +
    '<button class="btn danger" id="del-yes">' + t('confirmDel') + '</button>');
  el('del-yes').addEventListener('click', function () {
    el('del-yes').disabled = true;
    api('/api/projects/' + id, { method: 'DELETE' })
      .then(function () {
        closeModal();
        // The drawer behind the dialog is showing the project that just went away.
        if (typeof closeDrawer === 'function') closeDrawer();
        toast(t('deleted'));
        return load();
      })
      .catch(function (e) { el('del-yes').disabled = false; toast((e && e.message) || t('err')); });
  });
}
function openLogs(deployId, projectId) {
  var p = projectId ? projectById(projectId) : null;
  openDrawer((p ? p.name + ' · ' : '') + t('logsTitle'),
    '<div style="margin-bottom:10px"><a class="btn sm" href="/api/deploys/' + deployId + '/log">' + t('logDownload') + '</a></div>' +
    '<div class="logbox" id="logBox"><span class="ln"><span class="body" style="color:var(--fg-2)">' + t('logsEmpty') + '</span></span></div>');
  var box = el('logBox');
  box.innerHTML = '';
  if (state.logsEs) { state.logsEs.close(); state.logsEs = null; }
  var es = new EventSource('/api/deploys/' + deployId + '/logs');
  state.logsEs = es;
  es.onmessage = function (ev) {
    var entry;
    try { entry = JSON.parse(ev.data); } catch (e) { return; }
    var atBottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 40;
    var line = document.createElement('span');
    line.className = 'ln ' + (entry.kind === 'sys' ? 'sys' : entry.kind === 'err' ? 'err' : entry.kind === 'ok' ? 'ok' : '');
    var ts = entry.t ? String(entry.t).slice(11, 19) : '';
    line.innerHTML = '<span class="ts">' + esc(ts) + '</span> <span class="body"></span>';
    line.querySelector('.body').textContent = entry.line || '';
    box.appendChild(line);
    if (atBottom) box.scrollTop = box.scrollHeight;
  };
  es.onerror = function () { /* EventSource retries on its own */ };
}

/* ---------- project settings drawer ---------- */

/* ---------- database projects: real tables, real rows ---------- */

function dbSettings(id) {
  var p = projectById(id);
  if (!p) return;
  api('/api/projects/' + id + '/db').then(function (data) {
    dbRender(id, data);
  }).catch(function (e) {
    openDrawer(p.name, '<div class="msg err">' + esc((e && e.message) || t('err')) + '</div>');
  });
}
function dbRender(id, data) {
  var p = projectById(id);
  var limits = data.limits || {};
  var tables = data.tables || [];
  var html = '<p class="note" style="margin-bottom:14px">' + t('dbLimits', { t: limits.tables, r: limits.rows, c: limits.columns, v: limits.valueChars }) + '</p>';
  html += '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('dbAddTable') + '</h2></div><div class="card-b">' +
    '<div class="grid-2"><input id="nt-name" class="mono-input" type="text" placeholder="' + t('dbTable') + '" autocomplete="off" spellcheck="false">' +
    '<input id="nt-cols" class="mono-input" type="text" placeholder="title, body, number:score" autocomplete="off" spellcheck="false"></div>' +
    '<div class="hint">' + t('dbColumnsHint') + '</div>' +
    '<div style="margin-top:10px"><button class="btn ghost sm" id="nt-add">' + t('dbAddTable') + '</button></div>' +
    '<div class="msg" id="nt-msg"></div></div></div>';

  if (!tables.length) {
    html += '<div class="card"><div class="empty-inline">' + t('dbNone') + '</div></div>';
  } else {
    tables.forEach(function (table) {
      var rows = table.rows || [];
      var head = table.columns.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('');
      var body = rows.length ? rows.map(function (row) {
        var cells = table.columns.map(function (c) {
          var v = row.values ? row.values[c.name] : '';
          return '<td class="mono" style="font-size:12px">' + esc(v === null || v === undefined ? '' : v) + '</td>';
        }).join('');
        return '<tr>' + cells + '<td style="width:36px"><button class="x" data-del-row="' + esc(row.id) + '" aria-label="' + t('del') + '">×</button></td></tr>';
      }).join('') : '<tr><td colspan="' + (table.columns.length + 1) + '"><span class="note">' + t('dbNone') + '</span></td></tr>';
      var inputs = table.columns.map(function (c) {
        return '<input class="mono-input db-val" data-col="' + esc(c.name) + '" type="text" placeholder="' + esc(c.name) + '" autocomplete="off" spellcheck="false">';
      }).join('');
      html += '<div class="card" style="margin-bottom:14px" data-table="' + esc(table.id) + '">' +
        '<div class="card-h"><h2 class="mono">' + esc(table.name) + '</h2><span class="spacer" style="flex:1"></span>' +
        '<span class="note">' + t('dbRowsCount', { n: rows.length }) + '</span>' +
        '<button class="btn danger sm" data-del-table="' + esc(table.id) + '">' + t('dbDeleteTable') + '</button></div>' +
        '<div class="table-wrap"><table><thead><tr>' + head + '<th></th></tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<div class="card-b" style="border-top:1px solid var(--line)">' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + inputs +
          '<button class="btn ghost sm" data-add-row="' + esc(table.id) + '">' + t('dbAddRow') + '</button></div>' +
          '<div class="msg" data-row-msg></div>' +
        '</div></div>';
    });
  }
  openDrawer((p ? p.name : '') + ' · ' + t('dbTitle'), html);
  var body = el('drawerBody');

  el('nt-add').addEventListener('click', function () {
    var name = el('nt-name').value.trim();
    var raw = el('nt-cols').value.trim();
    var cols = raw ? raw.split(',').map(function (piece) {
      var part = piece.trim();
      var num = part.indexOf('number:') === 0;
      return { name: num ? part.slice(7).trim() : part, type: num ? 'number' : 'text' };
    }) : [];
    var msg = el('nt-msg');
    api('/api/projects/' + id + '/db/tables', { method: 'POST', body: { name: name, columns: cols } })
      .then(function () { toast(t('dbSaved')); return load().then(function () { dbSettings(id); }); })
      .catch(function (e) { msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
  });

  body.querySelectorAll('[data-add-row]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tableId = btn.getAttribute('data-add-row');
      var card = btn.closest('[data-table]');
      var values = {};
      card.querySelectorAll('.db-val').forEach(function (input) { values[input.getAttribute('data-col')] = input.value; });
      api('/api/projects/' + id + '/db/rows', { method: 'POST', body: { tableId: tableId, values: values } })
        .then(function () { toast(t('dbSaved')); return load().then(function () { dbSettings(id); }); })
        .catch(function (e) { var m = card.querySelector('[data-row-msg]'); m.className = 'msg err'; m.textContent = (e && e.message) || t('err'); });
    });
  });
  body.querySelectorAll('[data-del-row]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('[data-table]');
      api('/api/projects/' + id + '/db/delete', { method: 'POST', body: { tableId: card.getAttribute('data-table'), rowId: btn.getAttribute('data-del-row') } })
        .then(function () { return load().then(function () { dbSettings(id); }); })
        .catch(function (e) { toast((e && e.message) || t('err')); });
    });
  });
  body.querySelectorAll('[data-del-table]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      api('/api/projects/' + id + '/db/delete', { method: 'POST', body: { tableId: btn.getAttribute('data-del-table') } })
        .then(function () { return load().then(function () { dbSettings(id); }); })
        .catch(function (e) { toast((e && e.message) || t('err')); });
    });
  });
}

/* ---------- cron projects: real scheduled runs ---------- */

function cronSettings(id) {
  var p = projectById(id);
  if (!p) return;
  api('/api/projects/' + id + '/crons').then(function (data) {
    cronRender(id, data);
  }).catch(function (e) {
    openDrawer(p.name, '<div class="msg err">' + esc((e && e.message) || t('err')) + '</div>');
  });
}
function cronRender(id, data) {
  var p = projectById(id);
  var limits = data.limits || {};
  var crons = data.crons || [];
  var html = '<p class="note" style="margin-bottom:14px">' + t('cronLimits', { n: limits.perProject, r: limits.runsKept, s: Math.round((limits.timeoutMs || 60000) / 1000) }) + '</p>';

  if (!crons.length) {
    html += '<div class="card" style="margin-bottom:14px"><div class="empty-inline">' + t('cronNone') + '</div></div>';
  }
  crons.forEach(function (cron) {
    var last = (cron.runs || [])[0];
    var statusText = cron.lastStatus === 'ok' ? t('cronOk') : cron.lastStatus === 'failed' ? t('cronFailed') : t('cronNever');
    var dot = cron.lastStatus === 'ok' ? 'live' : cron.lastStatus === 'failed' ? 'failed' : 'idle';
    html += '<div class="card" style="margin-bottom:14px" data-cron="' + esc(cron.id) + '">' +
      '<div class="card-h"><h2 class="mono">' + esc(cron.name) + '</h2><span class="spacer" style="flex:1"></span>' +
      '<span class="status"><i class="dot ' + dot + '" aria-hidden="true"></i>' + esc(statusText) + '</span></div>' +
      '<div class="card-b">' +
        '<div class="grid-2" style="margin-bottom:10px">' +
          '<div><div class="note">' + t('cronSchedule') + '</div><div class="mono ltr" style="font-size:12.5px">' + esc(cron.schedule) + '</div></div>' +
          '<div><div class="note">' + t('cronCommand') + '</div><div class="mono ltr" style="font-size:12.5px;word-break:break-all">' + esc(cron.command) + '</div></div>' +
        '</div>' +
        '<div class="note">' + t('cronLastRun') + ': ' + (cron.lastRunAt ? esc(ago(cron.lastRunAt)) : t('cronNever')) + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn primary sm" data-run="' + esc(cron.id) + '">' + t('cronRun') + '</button>' +
        '<button class="btn danger sm" data-del-cron="' + esc(cron.id) + '">' + t('cronDelete') + '</button></div>' +
        (last ? '<div class="note" style="margin-top:14px">' + t('cronOutput') + '</div><div class="logbox" style="max-height:220px">' + esc(last.output || '') + '</div>' : '') +
        '<div class="msg" data-cron-msg></div>' +
      '</div></div>';
  });

  html += '<div class="card"><div class="card-h"><h2>' + t('cronAdd') + '</h2></div><div class="card-b">' +
    '<div class="grid-2"><input id="nc-name" class="mono-input" type="text" placeholder="' + t('cronName') + '" autocomplete="off" spellcheck="false">' +
    '<input id="nc-schedule" class="mono-input" type="text" value="*/15 * * * *" autocomplete="off" spellcheck="false"></div>' +
    '<div class="hint">' + t('cronScheduleHint') + '</div>' +
    '<div style="margin-top:10px"><input id="nc-command" class="mono-input" type="text" placeholder="node scripts/cleanup.js" autocomplete="off" spellcheck="false"></div>' +
    '<div style="margin-top:10px"><button class="btn ghost sm" id="nc-add">' + t('cronAdd') + '</button></div>' +
    '<div class="msg" id="nc-msg"></div></div></div>';

  openDrawer((p ? p.name : '') + ' · ' + t('cronKind'), html);
  var body = el('drawerBody');

  el('nc-add').addEventListener('click', function () {
    var msg = el('nc-msg');
    api('/api/projects/' + id + '/crons', {
      method: 'POST',
      body: { name: el('nc-name').value.trim(), schedule: el('nc-schedule').value.trim(), command: el('nc-command').value.trim() }
    }).then(function () { toast(t('createOk')); return load().then(function () { cronSettings(id); }); })
      .catch(function (e) { msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
  });
  body.querySelectorAll('[data-run]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('[data-cron]');
      var msg = card.querySelector('[data-cron-msg]');
      btn.disabled = true;
      btn.textContent = t('cronRunning');
      api('/api/projects/' + id + '/crons/run', { method: 'POST', body: { cronId: btn.getAttribute('data-run') } })
        .then(function (res) {
          toast(res && res.run && res.run.status === 'ok' ? t('cronOk') : t('cronFailed'));
          return load().then(function () { cronSettings(id); });
        })
        .catch(function (e) { btn.disabled = false; btn.textContent = t('cronRun'); msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
    });
  });
  body.querySelectorAll('[data-del-cron]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      api('/api/projects/' + id + '/crons/delete', { method: 'POST', body: { cronId: btn.getAttribute('data-del-cron') } })
        .then(function () { return load().then(function () { cronSettings(id); }); })
        .catch(function (e) { toast((e && e.message) || t('err')); });
    });
  });
}

function domainRows(p) {
  var list = p.domains || [];
  if (!list.length) return '<div class="empty-inline">' + t('dmNone') + '</div>';
  return list.map(function (d) {
    var active = d.status === 'active';
    return '<div class="row" data-domain="' + esc(d.host) + '">' +
      '<i class="dot ' + (active ? 'live' : 'idle') + '" aria-hidden="true"></i>' +
      '<span class="grow"><span class="t mono" style="font-size:12.5px">' + esc(d.host) + '</span>' +
      '<span class="s">' + (active ? t('dmActive') : t('dmPending')) + (d.note ? ' · ' + esc(d.note) : '') + '</span></span>' +
      '<button class="btn ghost sm" data-dm-check="' + esc(d.host) + '">' + t('dmCheck') + '</button>' +
      '<button class="btn danger sm" data-dm-del="' + esc(d.host) + '">' + t('dmDelete') + '</button>' +
      '</div>';
  }).join('');
}

function uploadModal() {
  var body = '' +
    '<div class="field"><label for="u-name">' + t('upName') + '</label>' +
      '<input id="u-name" type="text" placeholder="my-site" autocomplete="off" spellcheck="false"></div>' +
    '<p class="note">' + t('upLimits', { f: 60, b: '10 MB', zl: '12 MB' }) + '</p>' +
    '<div class="msg" id="u-msg"></div>';
  openModal(t('upNew'), body,
    '<button class="btn ghost" data-act="close-modal">' + t('cancel') + '</button>' +
    '<button class="btn primary" id="u-submit">' + t('upCreate') + '</button>');
  el('u-submit').addEventListener('click', function () {
    var name = el('u-name').value.trim() || 'site';
    var btn = el('u-submit');
    btn.disabled = true; btn.textContent = t('creating');
    api('/api/projects', { method: 'POST', body: { kind: 'upload', name: name } })
      .then(function (res) {
        closeModal(); toast(t('createOk'));
        return load().then(function () {
          if (res && res.project) { window.location.hash = '#/projects'; uploadSettings(res.project.id); }
        });
      })
      .catch(function (err) {
        btn.disabled = false; btn.textContent = t('upCreate');
        var m = el('u-msg'); m.className = 'msg err'; m.textContent = (err && err.message) || t('err');
      });
  });
}

function readFileBase64(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onload = function () { resolve(String(reader.result).split(',')[1] || ''); };
    reader.onerror = function () { reject(new Error('could not read ' + file.name)); };
    reader.readAsDataURL(file);
  });
}

function uploadSettings(id) {
  var p = projectById(id);
  if (!p) return;
  var url = absolute(p.url);
  var history = (p.deploys || []).filter(function (d) { return d.status === 'live' || d.status === 'superseded'; }).slice(0, 8);
  var html = '' +
    '<p class="note" style="margin-bottom:12px">' + t('upLimits', { f: 60, b: (p.runFile || p.startCmd) ? '8 MB' : '10 MB', zl: '12 MB' }) + '</p>' +
    '<div class="card" style="padding:14px;margin-bottom:14px">' +
      '<label for="up-run">' + t('runFile') + '</label>' +
      '<div class="hint" style="margin:4px 0 8px">' + t('runFileHint') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<input id="up-run" class="mono-input" type="text" value="' + esc(p.runFile || '') + '" placeholder="app" style="flex:1;min-width:180px">' +
        '<input id="up-start2" class="mono-input" type="text" value="' + esc(p.startCmd || '') + '" placeholder="python3 server.py" style="flex:1;min-width:180px">' +
        '<button class="btn ghost sm" id="up-run-save">' + t('save') + '</button>' +
      '</div>' +
      '<div class="msg" id="up-run-msg"></div>' +
    '</div>' +
    '<div id="up-zone" class="card" style="padding:26px;text-align:center;border-style:dashed;margin-bottom:14px">' +
      '<p class="note" id="up-hint">' + t('upDrop') + '</p>' +
      '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">' +
        '<button class="btn ghost sm" id="up-folder">' + t('upFolder') + '</button>' +
        '<button class="btn ghost sm" id="up-files">' + t('upFiles') + '</button>' +
        '<button class="btn ghost sm" id="up-zip">' + t('upZip') + '</button>' +
      '</div>' +
      '<input id="up-folder-input" type="file" webkitdirectory directory multiple hidden>' +
      '<input id="up-files-input" type="file" multiple hidden>' +
      '<input id="up-zip-input" type="file" accept=".zip,application/zip" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none" aria-label="zip">' +
      '<div class="msg" id="up-msg" style="margin-top:12px"></div>' +
    '</div>' +
    '<div class="card" style="padding:14px;margin-bottom:14px">' +
      '<label for="up-drive">' + t('upDrive') + '</label>' +
      '<div class="hint" style="margin:4px 0 8px">' + t('upDriveHint') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<input id="up-drive" class="mono-input" type="text" placeholder="https://drive.google.com/file/d/..." autocomplete="off" spellcheck="false" style="flex:1;min-width:220px">' +
        '<button class="btn sm" id="up-drive-go">' + t('upDriveGo') + '</button>' +
      '</div>' +
      '<div class="msg" id="up-drive-msg" style="margin-top:8px"></div>' +
    '</div>' +
    '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
      '<button class="btn primary sm" id="up-send" disabled>' + t('upSend') + '</button>' +
      '<span class="note" id="up-chosen"></span>' +
    '</div>' +
    (url ? '<div class="card" style="margin-top:16px"><div class="card-b"><div class="note">' + t('upLive') + '</div>' +
      '<a class="t-link ltr" href="' + esc(url) + '" target="_blank" rel="noopener" style="font-size:13px">' + esc(url) + '</a></div></div>' : '') +
    '<div class="card" style="margin-top:14px"><div class="card-h"><h2>' + t('upHistory') + '</h2></div><div class="rows">' +
      (history.length ? history.map(function (d) {
        return '<div class="row"><i class="dot ' + (d.status === 'live' ? 'live' : 'idle') + '"></i>' +
          '<span class="grow"><span class="t" style="font-size:12.5px">' + esc(d.message || d.id) + '</span>' +
          '<span class="s"> ' + esc(ago(d.startedAt)) + '</span></span></div>';
      }).join('') : '<div class="empty-inline">' + t('upEmpty') + '</div>') +
    '</div></div>';
  openDrawer(p.name + ' · ' + t('upKind'), html);

  if (el('up-run-save')) {
    el('up-run-save').addEventListener('click', function () {
      var msg = el('up-run-msg');
      api('/api/projects/' + id + '/settings', { method: 'POST', body: { runFile: el('up-run').value.trim(), startCmd: el('up-start2').value.trim() } })
        .then(function () { msg.className = 'msg ok'; msg.textContent = t('saved'); return load().then(function () { uploadSettings(id); }); })
        .catch(function (e) { msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
    });
  }

  if (el('up-drive-go')) {
    el('up-drive-go').addEventListener('click', function () {
      var link = el('up-drive').value.trim();
      var box = el('up-drive-msg');
      var go = el('up-drive-go');
      box.className = 'msg';
      box.textContent = '';
      if (!link) { box.className = 'msg err'; box.textContent = t('upDriveHint'); return; }
      go.disabled = true;
      go.textContent = t('loading');
      api('/api/drive', { method: 'POST', body: { projectId: id, link: link } })
        .then(function (res) {
          go.disabled = false;
          go.textContent = t('upDriveGo');
          toast(t('createOk'));
          return load().then(function () {
            uploadSettings(id);
            if (res && res.url) window.open(absolute(res.url), '_blank', 'noopener');
          });
        })
        .catch(function (err) {
          go.disabled = false;
          go.textContent = t('upDriveGo');
          box.className = 'msg err';
          box.textContent = (err && err.message) || t('err');
        });
    });
  }

  var picked = [];
  var zone = el('up-zone');
  var send = el('up-send');
  var msg = el('up-msg');

  function showPicked() {
    var bytes = picked.reduce(function (a, f) { return a + f.size; }, 0);
    el('up-chosen').textContent = picked.length ? t('upChosen', { n: picked.length, s: (bytes / 1024).toFixed(0) + ' KB' }) : '';
    send.disabled = !picked.length;
  }
  function take(list) {
    picked = Array.prototype.slice.call(list || []);
    msg.className = 'msg';
    msg.textContent = '';
    showPicked();
  }
  el('up-folder').addEventListener('click', function () { el('up-folder-input').click(); });
  el('up-files').addEventListener('click', function () { el('up-files-input').click(); });
  el('up-zip').addEventListener('click', function () { el('up-zip-input').click(); });
  el('up-folder-input').addEventListener('change', function (e) { take(e.target.files); });
  el('up-files-input').addEventListener('change', function (e) { take(e.target.files); });
  el('up-zip-input').addEventListener('change', function (e) { take(e.target.files); });
  ['dragenter', 'dragover'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) { e.preventDefault(); zone.style.borderColor = 'var(--accent)'; });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) { e.preventDefault(); zone.style.borderColor = ''; });
  });
  zone.addEventListener('drop', function (e) {
    var items = e.dataTransfer && e.dataTransfer.files;
    if (items && items.length) take(items);
  });

  send.addEventListener('click', function () {
    if (!picked.length) return;
    var isZip = picked.length === 1 && /\.zip$/i.test(picked[0].name);
    send.disabled = true;
    send.textContent = t('upSending');
    msg.className = 'msg';
    msg.textContent = '';
    var job;
    if (isZip) {
      job = fetch('/api/projects/' + id + '/upload', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/zip' },
        body: picked[0],
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (!res.ok) throw new Error(body.error || t('err'));
          return body;
        });
      });
    } else {
      job = Promise.all(picked.map(function (file) {
        return readFileBase64(file).then(function (data) {
          return { path: file.webkitRelativePath || file.name, data: data };
        });
      })).then(function (files) {
        return api('/api/projects/' + id + '/upload', { method: 'POST', body: { files: files } });
      });
    }
    job.then(function (res) {
      toast(t('upDone'));
      picked = [];
      return load().then(function () { uploadSettings(id); });
    }).catch(function (err) {
      send.disabled = false;
      send.textContent = t('upSend');
      msg.className = 'msg err';
      msg.textContent = (err && err.message) || t('err');
    });
  });
}

function projectSettings(id) {
  var p = projectById(id);
  if (!p) return;
  if (p.kind === 'database') return dbSettings(id);
  if (p.kind === 'cron') return cronSettings(id);
  if (p.kind === 'upload') return uploadSettings(id);
  var env = p.env || {};
  var envKeys = Object.keys(env);
  var envRows = envKeys.length ? envKeys.map(function (k) {
    return '<div class="row" data-env="' + esc(k) + '">' +
      '<span class="grow"><span class="t mono">' + esc(k) + '</span>' +
      '<span class="s mono" data-val style="direction:ltr">••••••••</span></span>' +
      '<button class="btn ghost sm" data-act="reveal" data-value="' + esc(env[k]) + '">' + t('dmCopy') + '</button>' +
      '<button class="btn danger sm" data-act="env-del" data-key="' + esc(k) + '" data-project="' + esc(id) + '">×</button>' +
      '</div>';
  }).join('') : '<div class="empty-inline">' + t('envNone') + '</div>';
  var html = '' +
    '<div class="card" style="margin-bottom:14px"><div class="card-h"><h2>' + t('dmCustom') + '</h2></div>' +
      '<div class="rows">' + domainRows(p) + '</div>' +
      '<div class="card-b" style="border-top:1px solid var(--line)">' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="dm-host" class="mono-input" type="text" placeholder="app.mydomain.com" autocomplete="off" spellcheck="false">' +
        '<button class="btn ghost sm" id="dm-add">' + t('dmAdd') + '</button></div>' +
        '<div class="hint">' + t('dmAddHint', { t: window.location.host }) + '</div>' +
        '<div class="msg" id="dm-msg"></div></div></div>' +
    '<div class="field"><label for="s-name">' + t('name') + '</label><input id="s-name" type="text" value="' + esc(p.name) + '"></div>' +
    '<div class="grid-2">' +
      '<div class="field"><label for="s-branch">' + t('branch') + '</label><input id="s-branch" class="mono-input" type="text" value="' + esc(p.branch) + '"></div>' +
      '<div class="field"><label for="s-kind">' + t('kind') + '</label><select id="s-kind">' +
        '<option value="auto"' + (p.kind === 'auto' ? ' selected' : '') + '>' + t('kindAuto') + '</option>' +
        '<option value="node"' + (p.kind === 'node' ? ' selected' : '') + '>' + t('kindNode') + '</option>' +
        '<option value="static"' + (p.kind === 'static' ? ' selected' : '') + '>' + t('kindStatic') + '</option>' +
      '</select></div>' +
    '</div>' +
    '<div class="grid-2">' +
      '<div class="field"><label for="s-build">' + t('buildCmd') + '</label><input id="s-build" class="mono-input" type="text" value="' + esc(p.buildCmd || '') + '"></div>' +
      '<div class="field"><label for="s-start">' + t('startCmd') + '</label><input id="s-start" class="mono-input" type="text" value="' + esc(p.startCmd || '') + '"></div>' +
      '<div class="field"><label for="s-pre">' + t('preDeployCmd') + '</label><input id="s-pre" class="mono-input" type="text" value="' + esc(p.preDeployCmd || '') + '" placeholder="npm run migrate"></div>' +
      '<div class="field"><label for="s-worker">' + t('workerCmd') + '</label><input id="s-worker" class="mono-input" type="text" value="' + esc(p.workerCmd || '') + '" placeholder="node worker.js"></div>' +
      '<div class="field"><label for="s-run">' + t('runFile') + '</label><input id="s-run" class="mono-input" type="text" value="' + esc(p.runFile || '') + '" placeholder="app"></div>' +
    '</div>' +
    '<div class="hint">' + t('runFileHint') + '</div>' +
    '<div class="field"><label for="s-out">' + t('outDir') + '</label><input id="s-out" class="mono-input" type="text" value="' + esc(p.outDir || '') + '"></div>' +
    '<div class="field"><label style="display:flex;gap:8px;align-items:center;color:var(--fg)"><input id="s-restart" type="checkbox"' + (p.autoRestart ? ' checked' : '') + '> ' + t('autoRestart') + '</label></div>' +
    '<div style="display:flex;gap:8px;margin:16px 0 4px"><button class="btn primary sm" id="s-save">' + t('save') + '</button>' +
    '<button class="btn danger sm" id="s-del">' + t('del') + '</button></div>' +
    '<div class="msg" id="s-msg"></div>' +
    '<div class="card" style="margin-top:20px"><div class="card-h"><h2>' + t('envTitle') + '</h2></div>' +
      '<div class="rows" id="envRows">' + envRows + '</div>' +
      '<div class="card-b" style="border-top:1px solid var(--line)"><div class="grid-2">' +
        '<input id="env-k" class="mono-input" type="text" placeholder="' + t('envKey') + '" autocomplete="off" spellcheck="false">' +
        '<input id="env-v" class="mono-input" type="text" placeholder="' + t('envValue') + '" autocomplete="off" spellcheck="false">' +
      '</div><div style="margin-top:10px"><button class="btn ghost sm" id="env-add">' + t('add') + '</button></div>' +
      '<div class="msg" id="env-msg"></div></div>' +
    '<div class="card" style="margin-top:20px"><div class="card-h"><h2>' + t('hookTitle') + '</h2></div>' +
      '<div class="card-b"><div class="field"><input id="hook-url" class="mono-input ltr" type="text" readonly value="' + esc(p.hookUrl || '') + '"></div>' +
      '<p class="note">' + t('hookHint') + '</p>' +
      '<div style="display:flex;gap:8px"><button class="btn ghost sm" id="hook-copy">' + t('copy') + '</button>' +
      '<button class="btn ghost sm" id="hook-new">' + t('hookNew') + '</button></div>' +
      '<div class="msg" id="hook-msg"></div></div></div>' +
    '<div class="card" style="margin-top:20px"><div class="card-h"><h2>' + t('prevTitle') + '</h2></div>' +
      '<div class="card-b"><p class="note">' + t('prevHint') + '</p>' +
      '<div id="prev-list">' + ((p.previews && p.previews.length) ? p.previews.map(function (x) {
        return '<div class="row" style="display:flex;gap:8px;align-items:center;padding:6px 0">' +
          '<span class="mono ltr">#' + x.number + '</span><span class="note ltr">' + esc(x.branch || '') + '</span>' +
          '<button class="btn ghost sm" data-prev-del="' + x.number + '">' + t('prevDelete') + '</button></div>';
      }).join('') : '<div class="empty-inline">' + t('prevEmpty') + '</div>') + '</div>' +
      '<div class="msg" id="prev-msg"></div></div></div>';
  openDrawer(p.name + ' · ' + t('pSettings'), html);
  wireDomains(id);

  el('s-save').addEventListener('click', function () {
    var msg = el('s-msg');
    api('/api/projects/' + id + '/settings', {
      method: 'POST',
      body: {
        name: el('s-name').value.trim(),
        branch: el('s-branch').value.trim(),
        kind: el('s-kind').value,
        buildCmd: el('s-build').value.trim(),
        startCmd: el('s-start').value.trim(),
        runFile: el('s-run') ? el('s-run').value.trim() : '',
        preDeployCmd: el('s-pre') ? el('s-pre').value.trim() : '',
        workerCmd: el('s-worker') ? el('s-worker').value.trim() : '',
        outDir: el('s-out').value.trim(),
        autoRestart: el('s-restart').checked
      }
    }).then(function () { msg.className = 'msg ok'; msg.textContent = t('saved'); toast(t('saved')); return load(); })
      .catch(function (e) { msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
  });
  el('s-del').addEventListener('click', function () { closeDrawer(); confirmDelete(id); });
  function makeHook(regenerate) {
    api('/api/projects/' + id + '/hook', { method: 'POST', body: regenerate ? { regenerate: true } : {} })
      .then(function (res) {
        if (el('hook-url')) el('hook-url').value = res.hookUrl || '';
        var m = el('hook-msg'); if (m) { m.className = 'msg ok'; m.textContent = t('saved'); }
        return load();
      })
      .catch(function (e) { var m = el('hook-msg'); if (m) { m.className = 'msg err'; m.textContent = (e && e.message) || t('err'); } });
  }
  if (el('hook-copy')) el('hook-copy').addEventListener('click', function () {
    var input = el('hook-url');
    if (!input.value) { makeHook(false); return; }
    input.select();
    try { document.execCommand('copy'); toast(t('saved')); } catch (e) { /* select is enough */ }
  });
  if (el('hook-new')) el('hook-new').addEventListener('click', function () { makeHook(true); });
  var prevBox = el('prev-list');
  if (prevBox) prevBox.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-prev-del]');
    if (!b) return;
    b.disabled = true;
    api('/api/projects/' + id + '/previews/' + b.getAttribute('data-prev-del'), { method: 'DELETE' })
      .then(function () { toast(t('saved')); return load().then(function () { projectSettings(id); }); })
      .catch(function (e) { b.disabled = false; var m = el('prev-msg'); if (m) { m.className = 'msg err'; m.textContent = (e && e.message) || t('err'); } });
  });
  el('env-add').addEventListener('click', function () {
    var k = el('env-k').value.trim(), v = el('env-v').value;
    var msg = el('env-msg');
    if (!k) { msg.className = 'msg err'; msg.textContent = t('envKey'); return; }
    api('/api/projects/' + id + '/env', { method: 'POST', body: { key: k, value: v } })
      .then(function () { toast(t('savedEnv')); return load().then(function () { projectSettings(id); }); })
      .catch(function (e) { msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
  });
}
function domainAction(id, host, kind) {
  var path = '/api/projects/' + id + '/domains';
  if (kind === 'add') {
    return api(path, { method: 'POST', body: { host: host } });
  }
  if (kind === 'check') {
    return api(path + '/check', { method: 'POST', body: { host: host } });
  }
  return api(path + '/delete', { method: 'POST', body: { host: host } });
}
function wireDomains(id) {
  var add = el('dm-add');
  if (!add) return;
  add.addEventListener('click', function () {
    var host = el('dm-host').value.trim();
    var msg = el('dm-msg');
    if (!host) { msg.className = 'msg err'; msg.textContent = t('dmAdd'); return; }
    domainAction(id, host, 'add')
      .then(function () { toast(t('dmAdded')); return load().then(function () { projectSettings(id); }); })
      .catch(function (e) { msg.className = 'msg err'; msg.textContent = (e && e.message) || t('err'); });
  });
  el('drawerBody').querySelectorAll('[data-dm-check]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      btn.disabled = true;
      domainAction(id, btn.getAttribute('data-dm-check'), 'check')
        .then(function (res) {
          var entry = res && res.domain;
          toast(entry && entry.status === 'active' ? t('dmCheckOk') : t('dmCheckNo'));
          return load().then(function () { projectSettings(id); });
        })
        .catch(function (e) { btn.disabled = false; toast((e && e.message) || t('err')); });
    });
  });
  el('drawerBody').querySelectorAll('[data-dm-del]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      domainAction(id, btn.getAttribute('data-dm-del'), 'delete')
        .then(function () { return load().then(function () { projectSettings(id); }); })
        .catch(function (e) { toast((e && e.message) || t('err')); });
    });
  });
}

function deleteEnv(id, key) {
  api('/api/projects/' + id + '/env', { method: 'DELETE', body: { key: key } })
    .then(function () { toast(t('envDeleted')); return load().then(function () { projectSettings(id); }); })
    .catch(function (e) { toast((e && e.message) || t('err')); });
}

/* ---------- language, menu, routing ---------- */

var THEME_KEY = 'marfa.theme';

function applyTheme(next) {
  var theme = next === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  var icon = el('themeIcon');
  if (icon) {
    icon.innerHTML = theme === 'dark'
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>'
      : '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7.5 7.5 0 1 0 20 14.5z"/>';
  }
  var btn = el('themeBtn');
  if (btn) btn.setAttribute('aria-label', theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الغامق');
}

function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function applyLang(next) {
  lang = next === 'en' ? 'en' : 'ar';
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
  el('langBtn').textContent = lang === 'en' ? 'عربي' : 'EN';
  el('langBtn').setAttribute('aria-label', lang === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية');
  var nodes = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < nodes.length; i++) nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
  el('searchInput').placeholder = t('search');
  el('searchInput').setAttribute('aria-label', t('search'));
  render();
}
function setView(name) {
  if (VIEWS.indexOf(name) < 0) name = 'overview';
  state.view = name;
  render();
  closeMobileMenu();
  window.scrollTo(0, 0);
}
function currentViewFromHash() {
  var h = (window.location.hash || '').replace(/^#\/?/, '');
  return VIEWS.indexOf(h) >= 0 ? h : 'overview';
}
function closeMobileMenu() {
  el('sidebar').classList.remove('open');
  el('scrim').classList.remove('on');
  el('menuBtn').setAttribute('aria-expanded', 'false');
}
function toggleAccountMenu(force) {
  var menu = el('accountMenu');
  var open = force === undefined ? menu.hidden : force;
  menu.hidden = !open;
  el('avatarBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
}
function closeAllMenus() {
  toggleAccountMenu(false);
  var open = document.querySelectorAll('.kebab-menu');
  for (var i = 0; i < open.length; i++) open[i].hidden = true;
  var btns = document.querySelectorAll('.kebab-btn[aria-expanded="true"]');
  for (var j = 0; j < btns.length; j++) btns[j].setAttribute('aria-expanded', 'false');
}

/* ---------- load ---------- */

function load() {
  return Promise.all([api('/api/me'), api('/api/platform')]).then(function (out) {
    var me = out[0] || {};
    var plat = out[1] || {};
    state.me = me;
    state.projects = plat.projects || [];
    state.system = plat.system || null;
    var initial = (me.name || me.email || '?').trim().charAt(0).toUpperCase();
    el('avatarInit').textContent = initial;
    el('sideAv').textContent = initial;
    el('acctName').textContent = me.name || '—';
    el('sideName').textContent = me.name || '—';
    el('acctMail').textContent = me.email || '—';
    el('sideMail').textContent = me.email || '—';
    el('acctProv').textContent = me.provider === 'github' ? 'GitHub' : me.provider === 'google' ? 'Google' : (me.provider || '—');
    render();
    loadEvents();
    return state;
  }).catch(function (err) {
    if (err && err.message === 'unauthorized') return;
    var v = el('view-' + state.view);
    if (v) v.innerHTML = '<div class="card"><div class="empty-inline">' + t('err') + '</div></div>';
  });
}

document.addEventListener('click', function (e) {
  var target = e.target.closest ? e.target.closest('[data-act]') : null;
  if (target) {
    var act = target.getAttribute('data-act');
    if (act === 'new') { closeAllMenus(); typeChooser(); return; }
    if (act === 'new-web') { closeAllMenus(); createModal('web'); return; }
    if (act === 'tmpl') {
      var btn = target;
      var repo = btn.getAttribute('data-repo');
      var branch = btn.getAttribute('data-branch') || 'main';
      var kind = btn.getAttribute('data-kind') || 'auto';
      var nm = btn.getAttribute('data-name') || '';
      btn.disabled = true;
      btn.textContent = t('creating');
      api('/api/projects', { method: 'POST', body: { repo: 'https://github.com/' + repo, branch: branch, kind: kind, name: nm } })
        .then(function (res) {
          closeModal();
          toast(t('createOk'));
          return load().then(function () {
            if (res && res.deployId) openLogs(res.deployId, res.project && res.project.id);
          });
        })
        .catch(function (err) {
          btn.disabled = false;
          btn.textContent = t('tmplDeploy');
          toast((err && err.message) || t('err'));
        });
      return;
    }
    if (act === 'act-filter') { ACT_FILTER = target.getAttribute('data-filter') || 'all'; render(); return; }
    if (act === 'act-refresh') { load().then(function () { render(); }).catch(function () {}); return; }
    if (act === 'usage-refresh') {
      load().then(function () { render(); toast(t('loading') === '' ? '' : t('seRefresh')); }).catch(function () {});
      return;
    }
    if (act === 'gh-pick') {
      var repoUrl = target.getAttribute('data-repo');
      var input = el('g-repo');
      if (input) { input.value = repoUrl; checkGithubRepo(); }
      return;
    }
    if (act === 'new-kind') {
      createModal(target.getAttribute('data-kind'));
      return;
    }
    if (act === 'close-modal') { closeModal(); return; }
    if (act === 'kebab') {
      e.preventDefault();
      var menu = target.parentNode.querySelector('.kebab-menu');
      var wasOpen = menu && !menu.hidden;
      closeAllMenus();
      if (menu && !wasOpen) { menu.hidden = false; target.setAttribute('aria-expanded', 'true'); }
      return;
    }
    if (act === 'redeploy') { closeAllMenus(); redeploy(target.getAttribute('data-project')); return; }
    if (act === 'psettings') { closeAllMenus(); projectSettings(target.getAttribute('data-project')); return; }
    if (act === 'del') { closeAllMenus(); confirmDelete(target.getAttribute('data-project')); return; }
    if (act === 'logs') { openLogs(target.getAttribute('data-deploy'), target.getAttribute('data-project')); return; }
    if (act === 'copy') { copyText(target.getAttribute('data-url')); return; }
    if (act === 'reveal') { copyText(target.getAttribute('data-value')); return; }
    if (act === 'env-del') { deleteEnv(target.getAttribute('data-project'), target.getAttribute('data-key')); return; }
    if (act === 'lang') { applyLang(target.getAttribute('data-lang')); return; }
    return;
  }
  if (!e.target.closest || !e.target.closest('.pop') && !e.target.closest('#avatarBtn')) toggleAccountMenu(false);
  if (e.target.closest && e.target.closest('.kebab')) return;
  var kb = document.querySelectorAll('.kebab-menu:not([hidden])');
  for (var i = 0; i < kb.length; i++) { kb[i].hidden = true; var b = kb[i].parentNode.querySelector('.kebab-btn'); if (b) b.setAttribute('aria-expanded', 'false'); }
});
function copyText(text) {
  if (!text) return;
  var done = function () { toast(t('dmCopied')); };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
  } else { fallbackCopy(text); done(); }
}
function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}

el('avatarBtn').addEventListener('click', function (e) { e.stopPropagation(); toggleAccountMenu(); });
el('acctSettings').addEventListener('click', function () { toggleAccountMenu(false); });
el('menuBtn').addEventListener('click', function () {
  var open = !el('sidebar').classList.contains('open');
  el('sidebar').classList.toggle('open', open);
  el('scrim').classList.toggle('on', open);
  el('menuBtn').setAttribute('aria-expanded', open ? 'true' : 'false');
});
el('scrim').addEventListener('click', closeMobileMenu);
el('overlay').addEventListener('click', function () { if (!el('modal').hidden) closeModal(); else closeDrawer(); });
el('modalX').addEventListener('click', closeModal);
el('drawerX').addEventListener('click', closeDrawer);
el('langBtn').addEventListener('click', function () { applyLang(lang === 'en' ? 'ar' : 'en'); });
el('themeBtn').addEventListener('click', function () { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark'); });
el('bellBtn').addEventListener('click', function (e) { e.stopPropagation(); toggleNotifications(); });
el('feedbackBtn').addEventListener('click', function (e) { e.stopPropagation(); feedbackModal(); });
document.addEventListener('keydown', function (e) {
  if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') {
    e.preventDefault();
    palette();
  }
});
el('newBtn').addEventListener('click', function () { typeChooser(); });
el('searchInput').addEventListener('input', function () {
  state.query = el('searchInput').value;
  if (state.view !== 'projects') { window.location.hash = '#/projects'; state.view = 'projects'; }
  render();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    if (!el('modal').hidden) closeModal();
    else if (el('drawer').classList.contains('on')) closeDrawer();
    else { closeAllMenus(); closeMobileMenu(); }
  }
});
window.addEventListener('hashchange', function () { setView(currentViewFromHash()); });

window.__marfa = { reload: load, state: state, render: render, setView: setView };

applyTheme(currentTheme());
applyLang(lang);
state.view = currentViewFromHash();
load();
