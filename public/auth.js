/* MARFA landing: language switch and the email form. No mock data anywhere. */
'use strict';

var LANG_KEY = 'marfa.lang';
var lang = 'ar';
try { var saved = localStorage.getItem(LANG_KEY); if (saved === 'en' || saved === 'ar') lang = saved; } catch (e) {}

var MSG = {
  invalid_email: ['الإيميل مش صحيح. اكتبه بالشكل name@example.com.', "That email doesn't look right. Write it as name@example.com."],
  weak_password: ['كلمة المرور لازم 8 حروف على الأقل.', 'The password needs at least 8 characters.'],
  invalid_password: ['كلمة المرور طويلة أوي.', 'That password is too long.'],
  invalid_input: ['اكتب الإيميل وكلمة المرور.', 'Enter the email and the password.'],
  invalid_credentials: ['البريد أو كلمة المرور غير صحيحة.', 'Wrong email or password.'],
  email_taken: ['في حساب بالإيميل ده بالفعل. بدّل لتسجيل الدخول.', 'That email already has an account. Switch to sign in.'],
  too_many_attempts: ['محاولات كتير. استنى ربع ساعة وجرب تاني.', 'Too many attempts. Wait 15 minutes and try again.'],
  storage_failed: ['مش قادرين نحفظ الحساب دلوقتي. جرب تاني.', "We couldn't save the account just now. Try again."],
  invalid_body: ['مش قادرين نقرا البيانات. جرب تاني.', "We couldn't read that. Try again."],
  network: ['الاتصال قطع. جرب تاني.', 'The connection dropped. Try again.']
};
var COPY = {
  signup: {
    ar: { title: 'أنشئ حسابك في مرفأ', sub: 'حساب واحد لكل المشاريع.', submit: 'إنشاء الحساب', altText: 'لديك حساب بالفعل؟', altSwitch: 'تسجيل الدخول', ac: 'new-password', working: 'بنعمل الحساب…' },
    en: { title: 'Create your MARFA account', sub: 'One account for every project.', submit: 'Create account', altText: 'Already have an account?', altSwitch: 'Sign in', ac: 'new-password', working: 'Creating account…' }
  },
  signin: {
    ar: { title: 'تسجيل الدخول إلى مرفأ', sub: 'أهلاً بيك تاني.', submit: 'تسجيل الدخول', altText: 'معندكش حساب؟', altSwitch: 'اعمل حساب جديد', ac: 'current-password', working: 'بندخّلك…' },
    en: { title: 'Sign in to MARFA', sub: 'Welcome back.', submit: 'Sign in', altText: 'No account yet?', altSwitch: 'Create one', ac: 'current-password', working: 'Signing in…' }
  }
};
function message(code, data) {
  if (code === 'use_oauth') {
    var names = ((data && data.providers) || []).map(function (p) { return p === 'google' ? 'Google' : p === 'github' ? 'GitHub' : p; });
    var who = names.length ? names.join(' / ') : 'GitHub / Google';
    return lang === 'en'
      ? 'That email signs in with ' + who + '. Use the ' + who + ' button above.'
      : 'الإيميل ده مسجّل بـ ' + who + '. استخدم الزرار اللي فوق.';
  }
  var pair = MSG[code] || MSG.invalid_body;
  return lang === 'en' ? pair[1] : pair[0];
}

/* ---------- language ---------- */

var translated = [];
function collect() {
  var nodes = document.querySelectorAll('[data-en]');
  for (var i = 0; i < nodes.length; i++) {
    var el = nodes[i];
    if (el.__ar === undefined) el.__ar = el.innerHTML;
    translated.push(el);
  }
}
function applyLang(next) {
  lang = next === 'en' ? 'en' : 'ar';
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'en' ? 'ltr' : 'rtl');
  var btn = document.getElementById('langBtn');
  if (btn) {
    btn.textContent = lang === 'en' ? 'عربي' : 'EN';
    btn.setAttribute('aria-label', lang === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية');
  }
  for (var i = 0; i < translated.length; i++) {
    var el = translated[i];
    var en = el.getAttribute('data-en');
    el.innerHTML = lang === 'en' ? en : el.__ar;
  }
  paint();
}

/* ---------- theme ---------- */

var THEME_KEY = 'marfa.theme';
function applyTheme(next) {
  var theme = next === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  var icon = document.getElementById('themeIcon');
  if (icon) {
    icon.innerHTML = theme === 'dark'
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>'
      : '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7.5 7.5 0 1 0 20 14.5z"/>';
  }
  var btn = document.getElementById('themeBtn');
  if (btn) btn.setAttribute('aria-label', theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الغامق');
}
function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

/* ---------- email form ---------- */

var mode = 'signup';
var busy = false;
var form, errBox, submit, nameField, nameInput, mail, pw, hint, altText, altSwitch, tabs, cardTitle, cardSub;

function copy() { return COPY[mode][lang]; }
function paint() {
  if (!form) return;
  var c = copy();
  if (cardTitle) cardTitle.textContent = c.title;
  if (cardSub) cardSub.textContent = c.sub;
  if (!busy) submit.textContent = c.submit;
  altText.textContent = c.altText;
  altSwitch.textContent = c.altSwitch;
  pw.setAttribute('autocomplete', c.ac);
  nameField.hidden = mode !== 'signup';
  hint.hidden = mode !== 'signup';
  for (var i = 0; i < tabs.length; i++) {
    var on = tabs[i].getAttribute('data-mode') === mode;
    tabs[i].classList.toggle('on', on);
    tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
  }
}
function setMode(next) {
  if (next === mode) return;
  mode = next;
  pw.value = '';
  errBox.hidden = true;
  paint();
}
function showError(text) { errBox.textContent = text; errBox.hidden = false; }

function initForm() {
  form = document.getElementById('email-form');
  if (!form) return;
  errBox = document.getElementById('form-err');
  submit = document.getElementById('email-submit');
  nameField = document.getElementById('name-field');
  nameInput = document.getElementById('name');
  mail = document.getElementById('mail');
  pw = document.getElementById('pw');
  hint = document.getElementById('pw-hint');
  altText = document.getElementById('alt-text');
  altSwitch = document.getElementById('alt-switch');
  cardTitle = document.querySelector('.card h1');
  cardSub = document.querySelector('.card .sub');
  tabs = [document.getElementById('mode-signup'), document.getElementById('mode-signin')];

  for (var i = 0; i < tabs.length; i++) {
    (function (tab) {
      tab.addEventListener('click', function (e) {
        e.preventDefault();
        setMode(tab.getAttribute('data-mode'));
      });
    })(tabs[i]);
  }
  altSwitch.addEventListener('click', function (e) {
    e.preventDefault();
    setMode(mode === 'signup' ? 'signin' : 'signup');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    errBox.hidden = true;
    var email = (mail.value || '').trim();
    var pass = pw.value || '';
    var nm = (nameInput && nameInput.value || '').trim();
    if (!email || email.indexOf('@') < 1 || email.indexOf('.') < 0) return showError(message('invalid_email'));
    if (mode === 'signup' && pass.length < 8) return showError(message('weak_password'));
    if (!pass) return showError(message('invalid_input'));

    busy = true;
    submit.disabled = true;
    submit.textContent = copy().working;
    var payload = mode === 'signup' ? { name: nm, email: email, password: pass } : { email: email, password: pass };
    fetch(mode === 'signup' ? '/api/signup' : '/api/signin', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, data: body || {} }; });
    }).then(function (out) {
      if (out.ok) { window.location.href = '/app.html'; return; }
      busy = false;
      submit.disabled = false;
      submit.textContent = copy().submit;
      showError(message(out.data.error, out.data));
    }).catch(function () {
      busy = false;
      submit.disabled = false;
      submit.textContent = copy().submit;
      showError(message('network'));
    });
  });
  paint();
}

/* ---------- signed-in button ---------- */

function initSession() {
  var btn = document.getElementById('sessionBtn');
  if (!btn) return;
  fetch('/api/me', { credentials: 'same-origin', headers: { 'Accept': 'application/json' } }).then(function (res) {
    if (!res.ok) return null;
    return res.json();
  }).then(function (me) {
    if (me && me.email) {
      btn.href = '/app.html';
      btn.textContent = lang === 'en' ? 'Dashboard' : 'لوحة التحكم';
      btn.removeAttribute('data-en');
    } else {
      btn.href = '#start';
      btn.textContent = lang === 'en' ? 'Sign in' : 'تسجيل الدخول';
    }
  }).catch(function () { /* leave the default */ });
}

collect();
initForm();
initSession();
var themeBtn = document.getElementById('themeBtn');
if (themeBtn) themeBtn.addEventListener('click', function () { applyTheme(currentTheme() === 'dark' ? 'light' : 'dark'); });
applyTheme(currentTheme());
var langBtn = document.getElementById('langBtn');
if (langBtn) langBtn.addEventListener('click', function () { applyLang(lang === 'en' ? 'ar' : 'en'); });
applyLang(lang);
