(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var sb = window.supabase.createClient(window.BINA_CONFIG.url, window.BINA_CONFIG.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });

  var PRESETS = ["بذاكر", "بلعب", "بسكرول", "هنام", "باكل", "في الشغل", "في الطريق", "فاضي", "مشغول", "زهقان"];
  var SICON = { "بذاكر": "📚", "بلعب": "🎮", "بسكرول": "📱", "هنام": "😴", "باكل": "🍽️",
    "في الشغل": "💼", "في الطريق": "🚶", "فاضي": "🫧", "مشغول": "🔒", "زهقان": "🥱" };
  function sIco(t) { return SICON[t] || "💬"; }
  function sLabel(t) { return t ? sIco(t) + " " + t : "مش محدد"; }
  var MOODS = [
    { k: "😊", t: "مبسوط" }, { k: "😌", t: "رايق" }, { k: "🥰", t: "حبيب" },
    { k: "😐", t: "عادي" }, { k: "😔", t: "مخنوق" }, { k: "😤", t: "متضايق" },
    { k: "🥱", t: "تعبان" }, { k: "😴", t: "عايز أنام" }
  ];
  var QUESTIONS = [
    "إيه أكتر حاجة بتحبها فيّ؟", "أول مرة حسيت إني شخص مهم بالنسبالك كانت امتى؟",
    "لو سافرنا بكرة لأي مكان، تحب يكون فين؟", "إيه الحاجة اللي نفسك نعملها مع بعض السنة دي؟",
    "إيه أكتر ذكرى بينا بتحبها؟", "إيه اللي بيخليك تحس إنك مرتاح معايا؟",
    "لو تقدر تغيّر حاجة واحدة فيّ، هتغيّر إيه؟", "إيه أكتر حاجة بتخاف منها؟",
    "إيه اللي بيضحّكك فيّ؟", "إيه أحلى كلمة سمعتها مني؟",
    "إيه الحاجة اللي نفسك أقولها لك أكتر؟", "إيه اليوم اللي نفسك تعيده تاني معايا؟",
    "إيه أكتر حاجة بتفتخر بيها في نفسك؟", "إيه اللي بيزعّلك فيّ من غير ما تقول؟",
    "لو كتبت رسالة لنفسك بعد 10 سنين، هتقول إيه؟", "إيه أكتر حاجة بتحب نعملها مع بعض؟",
    "إيه الحاجة اللي نفسك أكون فاهماك فيها أكتر؟", "إيه أكتر حاجة بتحبها في يومك؟",
    "إيه أول انطباع أخدته عني؟ واتغيّر؟", "إيه اللي بتحس إنه ناقص بينا؟",
    "لو عندنا يوم كامل فاضي، هنعمله إيه؟", "إيه أكتر حاجة بتخليك تحس بالأمان معايا؟",
    "إيه اللي نفسك تسامحني عليه؟", "إيه أكتر حاجة بتتعلمها مني؟",
    "إيه الحاجة الصغيرة اللي لو عملتها هتفرّحك؟", "إيه أكتر حاجة بتخليك تشتاق لي؟",
    "إيه حلمك اللي نفسك أحققه معاك؟", "إيه اللي بيخوّفك في المستقبل؟",
    "إيه أكتر حاجة بتحبها في صوتي؟", "لو وصفت حبنا في كلمة واحدة، هتكون إيه؟"
  ];
  var QUIZ = [
    "إيه أكتر حاجة بتحبها فيه؟", "إيه أكتر حاجة بتزعّله؟", "إيه حلمه اللي مش بيقول عليه كتير؟",
    "إيه اللي بيخليه يحس إنه محبوب؟", "إيه أحلى ذكرى بينكم في نظره؟", "إيه أكتر حاجة بيخاف منها؟",
    "إيه اللي بيخليه يضحك من قلبه؟", "لو عنده يوم فاضي، هيعمله إيه؟", "إيه أكتر حاجة نفسك تغيرها فيه؟",
    "إيه أكتر حاجة بتحبها في يومه؟", "إيه اللي نفسك تقوله ومقولتوش؟", "إيه أكتر حاجة بتحس إنكم شبه بعض فيها؟"
  ];

  var KINDS = {
    todo:     { t: "قايمة مشتركة", ico: "✅", sub: "حاجات محتاجة تتعمل", ph: "ضيف حاجة…", check: true },
    wish:     { t: "حاجات عايزين نعملها", ico: "🌱", sub: "أمنيات صغيرة وكبيرة", ph: "حاجة نفسنا نعملها…", check: true },
    watch:    { t: "أفلام ومسلسلات", ico: "🎬", sub: "نتفرج عليها مع بعض", ph: "اسم الفيلم أو المسلسل…", check: true },
    week:     { t: "خطة الأسبوع", ico: "🗓️", sub: "خطط الأسبوع", ph: "حاجة في خطة الأسبوع…", check: true },
    goals:    { t: "أهدافنا", ico: "🎯", sub: "بنسبة تقدم", ph: "هدف جديد…", progress: true },
    dates:    { t: "مواعيد و تذكيرات", ico: "⏰", sub: "حاجات جاية", ph: "موعد جديد…", date: true },
    memories: { t: "ذكرياتنا", ico: "📸", sub: "سجل بالتاريخ", ph: "ذكرى…", date: true }
  };

  var APP_V = "84";
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { try { showDebugBar(); } catch (e) {} });
  else setTimeout(function () { try { showDebugBar(); } catch (e) {} }, 0);
  window.__lastErr = window.__lastErr || "";
  window.__booted = 1;
  // أساس المسارات: بيتاخد من مكان ملف app.js نفسه، عشان الصفحة تفتح من أي مدخل
  // (من غير سلاش في الآخر، أو من متصفح واتساب) وملفاتها تلاقي بعضها.
  var ASSET_BASE = (function () {
    try {
      var sc = document.currentScript && document.currentScript.src;
      if (!sc) {
        var all = document.getElementsByTagName("script");
        for (var i = all.length - 1; i >= 0; i--) { if (/app\.js/.test(all[i].src || "")) { sc = all[i].src; break; } }
      }
      if (sc) return sc.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
    } catch (e) {}
    try { return new URL("./", location.href).href; } catch (e2) {}
    return "./";
  })();
  // لو السيرفر عنده نسخة أحدث من اللي شغالة، بنقول له بدل ما يفضل على نسخة قديمة من الكاش
  function checkUpdate() {
    try {
      fetch(ASSET_BASE + "ver.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) {
        return r.ok ? r.json() : null;
      }).then(function (d) {
        if (!d || !d.v) return;
        if (Number(d.v) <= Number(APP_V)) return;
        showUpdateBar(Number(d.v));
      }).catch(function () {});
    } catch (e) {}
  }
  function showUpdateBar(v) {
    try {
      if (document.getElementById("updbar")) return;
      var el = document.createElement("div");
      el.id = "updbar";
      el.innerHTML = '<span>في نسخة أحدث (' + v + ')</span><button type="button">حدّث</button>';
      el.querySelector("button").addEventListener("click", function () {
        var u = location.href.replace(/[?&]r=\d+/, "");
        location.replace(u + (u.indexOf("?") > -1 ? "&" : "?") + "r=" + Date.now());
      });
      (document.body || document.documentElement).appendChild(el);
    } catch (e) {}
  }
  setTimeout(function () { try { checkUpdate(); } catch (e) {} }, 4000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { try { checkUpdate(); } catch (e) {} } });
  function showResErr(msg) {
    try {
      var el = document.getElementById("reserr");
      if (!el) {
        el = document.createElement("div"); el.id = "reserr";
        el.addEventListener("click", function () { el.style.display = "none"; });
        (document.body || document.documentElement).appendChild(el);
      }
      el.textContent = msg;
      el.style.display = "block";
    } catch (e) {}
  }
  function noteResErr(msg) {
    try { window.__lastErr = msg + " @ " + new Date().toLocaleTimeString("ar-EG"); } catch (e) {}
    showResErr(msg);
  }
  function jget(path) {
    var full = /^https?:/i.test(path) ? path : (ASSET_BASE + path);
    return fetch(full, { cache: "force-cache" }).then(function (r) {
      if (!r || !r.ok) throw resErr(path, r ? r.status : 0);
      return r.json().catch(function () { throw resErr(path, "الملف مش JSON"); });
    }, function (e) { throw resErr(path, 0); });
  }
  function resErr(path, code) {
    var m = code ? ("فشل تحميل " + path + " — " + code) : ("فشل تحميل " + path + " — الشبكة");
    noteResErr(m);
    return new Error(m);
  }
  function shortName(u) {
    var n = String(u || "").split("?")[0].split("#")[0].split("/");
    return n[n.length - 1] || String(u || "");
  }
  window.addEventListener("error", function (e) {
    var t = e && e.target;
    if (!t || t === window || !t.tagName) return;
    var tag = String(t.tagName).toUpperCase();
    if (tag === "SCRIPT" || tag === "LINK" || tag === "IMG") {
      noteResErr("فشل تحميل " + shortName(t.src || t.href) + (tag === "IMG" ? " — الصورة مش موجودة" : " — الملف مش موجود"));
    }
  }, true);
  window.addEventListener("error", function (e) { try { window.__lastErr = String((e && e.message) || "error") + " @ " + new Date().toLocaleTimeString("ar-EG"); } catch (x) {} });
  window.addEventListener("unhandledrejection", function (e) { try { var r = e && e.reason; window.__lastErr = String((r && (r.message || r)) || "promise") + " @ " + new Date().toLocaleTimeString("ar-EG"); } catch (x) {} });
  function showDebugBar() {
    if (!/[?&]debug=1/.test(location.search)) return;
    if (document.getElementById("dbgbar")) return;
    var el = document.createElement("div");
    el.id = "dbgbar";
    el.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:999;background:rgba(42,32,36,.92);color:#fff;font:11px/1.5 system-ui;padding:6px 10px;direction:rtl;text-align:right";
    document.body.appendChild(el);
    var upd = function () { el.textContent = diagText(); };
    upd(); setInterval(upd, 2000);
  }
  function diagText() {
    var sw = "بدون كاش";
    try { if (navigator.serviceWorker && navigator.serviceWorker.controller) sw = "سيرفس وركر شغال"; } catch (e) {}
    return "النسخة " + APP_V + " · " + sw + " · " + (navigator.onLine === false ? "مش متصل" : "متصل") +
      (window.__lastErr ? " · آخر خطأ: " + window.__lastErr : " · مفيش أخطاء");
  }
  var S = {
    user: null, profile: null, couple: null, partner: null,
    route: { name: "home", kind: null }, ch: null, poll: null, bound: false
  };
  var authMode = "in";

  function toast(m) {
    var t = $("#toast"); t.textContent = m; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function showScreen(id) { $$(".screen").forEach(function (s) { s.classList.toggle("active", s.id === id); }); var _t = $("#toast"); if (_t) { clearTimeout(_t._t); _t.classList.remove("show"); } window.scrollTo(0, 0); }
  var _busy = 0;
  function netOn() { _busy++; var b = $("#loadbar"); if (b) { b.classList.remove("done"); b.classList.add("on"); } }
  function netOff() { _busy = Math.max(0, _busy - 1); if (_busy) return; var b = $("#loadbar"); if (b) { b.classList.remove("on"); b.classList.add("done"); setTimeout(function () { b.classList.remove("done"); }, 360); } }
  function skeleton() {
    return '<div class="sk-card"></div><div class="sk-card short"></div><div class="sk-card"></div>';
  }
  function animatePage() { var p = $("#page"); if (!p) return; p.classList.remove("page-in"); void p.offsetWidth; p.classList.add("page-in"); }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dayIndex() { var d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2024, 0, 1)) / 86400000); }
  function pick(arr) { return arr[((dayIndex() % arr.length) + arr.length) % arr.length]; }
  function fmtTime(iso) { try { return new Date(iso).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function fmtDate(s) {
    if (!s) return "";
    var p = String(s).split("-").map(Number);
    try { return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString("ar-EG", { day: "numeric", month: "long" }); } catch (e) { return s; }
  }
  function fmtIso(iso) {
    try {
      var d = new Date(iso);
      var o = { day: "numeric", month: "long" };
      if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric";
      return d.toLocaleDateString("ar-EG", o);
    } catch (e) { return ""; }
  }
  function daysTo(s) {
    if (!s) return null;
    var p = String(s).split("-").map(Number);
    var t = new Date(p[0], p[1] - 1, p[2]); var n = new Date(); n.setHours(0, 0, 0, 0);
    return Math.round((t - n) / 86400000);
  }
  function errMsg(e) {
    var m = (e && (e.message || e.error_description || e.details)) || "";
    if (/invalid login credentials/i.test(m)) return "الرقم أو الباسورد غلط";
    if (/user already registered/i.test(m)) return "الإيميل ده معمول بيه حساب قبل كده، جرّب تدخل.";
    if (/already_paired/i.test(m)) return "انت مربوط بالفعل.";
    if (/invalid_code/i.test(m)) return "الكود غلط، اتأكد منه.";
    if (/own_code/i.test(m)) return "ده الكود بتاعك انت، ابعته لشريكك.";
    if (/couple_full/i.test(m)) return "الكود ده مستخدم بالفعل.";
    if (/code_expired/i.test(m)) return "الكود ده انتهت صلاحيته، اطلب من شريكك يعمل كود جديد.";
    if (/too_many_attempts/i.test(m)) return "جربت كتير غلط. استنى شوية وجرب تاني بعد ساعة.";
    if (/not_paired/i.test(m)) return "انت مش مربوط بأي حد.";
    if (/code_generation_failed/i.test(m)) return "مش قادر أعمل كود دلوقتي، جرب تاني.";
    if (/fetch|network|failed to fetch/i.test(m)) return "مش قادر أوصل للسيرفر، اتأكد من النت.";
    if (/signup_no_session/i.test(m)) return "الحساب اتعمل بس محتاج تأكيد ايميل.";
    if (/column|violates|constraint|syntax|permission denied|row-level security/i.test(m)) return "حصلت مشكلة عند السيرفر، جرب تاني.";
    return m || "حصلت مشكلة، حاول تاني.";
  }

  $$("#auth-seg .seg-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      authMode = b.getAttribute("data-mode");
      $$("#auth-seg .seg-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
      $("#field-name").style.display = authMode === "up" ? "block" : "none";
      $("#auth-submit").textContent = authMode === "up" ? "اعمل حساب" : "دخول";
      $("#auth-hint").textContent = authMode === "up" ? "بالرقم والباسورد بس، من غير إيميل." : 'مفيش حساب؟ اضغط "حساب جديد".';
    });
  });
  function showErr(msg) { var b = $("#auth-error"); b.textContent = msg; b.hidden = false; }
  async function doAuth() {
    var phoneRaw = ($("#auth-phone") || {}).value || "", pass = $("#auth-pass").value, name = $("#auth-name").value.trim();
    var digits = phoneRaw.replace(/[^0-9]/g, "");
    if (digits.indexOf("00") === 0) digits = digits.slice(2);
    if (digits.charAt(0) === "0") digits = "20" + digits.slice(1);
    if (digits.length < 10) return showErr("اكتب رقم تليفون صح، مثال: 01012345678");
    var email = digits + "@phone.bina.app";
    var shownName = name || ("مستخدم " + digits.slice(-4));
    $("#auth-error").hidden = true;
    if (!pass) return showErr("اكتب الرقم والباسورد");
    if (pass.length < 6) return showErr("الباسورد ٦ حروف على الأقل");
    var btn = $("#auth-submit"); btn.disabled = true; btn.textContent = "…";
    try {
      var res = authMode === "up"
        ? await sb.auth.signUp({ email: email, password: pass, options: { data: { display_name: shownName, phone: digits } } })
        : await sb.auth.signInWithPassword({ email: email, password: pass });
      if (res.error) throw res.error;
      if (!res.data.session) throw new Error("signup_no_session");
      await afterLogin();
    } catch (e) { showErr(errMsg(e)); }
    finally { btn.disabled = false; btn.textContent = authMode === "up" ? "اعمل حساب" : "دخول"; }
  }
  $("#auth-submit").addEventListener("click", doAuth);
  $("#auth-pass").addEventListener("keydown", function (e) { if (e.key === "Enter") doAuth(); });

  async function afterLogin() {
    var u = await sb.auth.getUser();
    var user = u.data ? u.data.user : null;
    if (!user) { showScreen("screen-auth"); return; }
    S.user = user;
    var prof = (await sb.from("profiles").select("id,display_name,couple_id,status_text,status_at,notif_seen_at").eq("id", user.id).maybeSingle()).data;
    if (!prof) {
      var meta = user.user_metadata || {};
      await sb.from("profiles").insert({ id: user.id, display_name: meta.display_name || (user.email || "").split("@")[0] });
      prof = (await sb.from("profiles").select("id,display_name,couple_id,status_text,status_at").eq("id", user.id).maybeSingle()).data;
    }
    if (!prof) { toast("مش قادر أحمّل البروفايل"); return; }
    S.profile = prof;
    if (!prof.couple_id) return renderPairChoice();
    await loadCouple();
    if (!S.couple) return renderPairChoice();
    if (!S.partner) return renderPairWaiting();
    startApp();
  }
  async function loadCouple() {
    var r = await sb.from("couples").select("id,invite_code,member_a,member_b,important_date,important_label,code_expires_at,created_at").eq("id", S.profile.couple_id).maybeSingle();
    S.couple = r.data || null; S.partner = null;
    if (S.couple) {
      var pid = S.couple.member_a === S.user.id ? S.couple.member_b : S.couple.member_a;
      if (pid) S.partner = (await sb.from("profiles").select("id,display_name,status_text,status_at,last_seen").eq("id", pid).maybeSingle()).data || null;
    }
    return S.couple;
  }

  function pairErr(m) { var b = $("#pair-error"); b.textContent = m; b.hidden = false; }
  function renderPairChoice() { $("#pair-choice").hidden = false; $("#pair-wait").hidden = true; $("#pair-error").hidden = true; showScreen("screen-pair"); }
  var watchTimer = null;
  function renderPairWaiting() {
    $("#pair-choice").hidden = true; $("#pair-wait").hidden = false; $("#pair-error").hidden = true;
    $("#pair-code").textContent = S.couple.invite_code; showScreen("screen-pair");
    var exp = $("#pair-expiry");
    if (exp) {
      if (S.couple.code_expires_at) {
        var hrs = Math.max(0, Math.round((new Date(S.couple.code_expires_at) - Date.now()) / 3600000));
        exp.textContent = hrs > 0 ? ("الكود صالح " + hrs + " ساعة كمان، وبعدها بيبطل.") : "الكود ده قرب يخلص.";
      } else { exp.textContent = ""; }
    }
    clearInterval(watchTimer);
    watchTimer = setInterval(async function () {
      if (!S.couple) return;
      var c = (await sb.from("couples").select("member_b").eq("id", S.couple.id).maybeSingle()).data;
      if (c && c.member_b) { clearInterval(watchTimer); await afterLogin(); }
    }, 4000);
  }
  $("#btn-create-code").addEventListener("click", async function () {
    $("#pair-error").hidden = true;
    var r = await sb.rpc("create_couple");
    if (r.error) return pairErr(errMsg(r.error));
    await afterLogin();
  });
  $("#btn-join").addEventListener("click", async function () {
    $("#pair-error").hidden = true;
    var code = $("#join-code").value.trim().toUpperCase();
    if (code.length < 8) return pairErr("الكود ٨ حروف، اكتبه كامل");
    var r = await sb.rpc("join_couple", { p_code: code });
    if (r.error) return pairErr(errMsg(r.error));
    if (r.data && r.data !== "ok") return pairErr(errMsg({ message: r.data }));
    await afterLogin();
  });
  $("#btn-copy-code").addEventListener("click", function () { copy(S.couple.invite_code); });
  $("#btn-cancel-code").addEventListener("click", async function () {
    if (!confirm("هيتلغي الكود ومش هينفع حد يدخل بيه. تحب تكمل؟")) return;
    var r = await sb.rpc("cancel_code");
    if (r.error) return pairErr(errMsg(r.error));
    clearInterval(watchTimer);
    S.couple = null; S.partner = null;
    if (S.profile) S.profile.couple_id = null;
    renderPairChoice();
    toast("اتلغى الكود");
  });
  $("#btn-share-code").addEventListener("click", function () {
    var txt = "كود بينا بتاعنا: " + S.couple.invite_code + "\nالتطبيق: " + location.origin + location.pathname;
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  });
  $("#btn-signout-pair").addEventListener("click", doSignOut);
  $("#join-code").addEventListener("input", function (e) { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });
  function copy(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast("اتنسخ"); }, function () { toast(t); });
    else toast(t);
  }
  function openUnpair() {
    if (!_unpairPartial) {
      var n = $("#unpair-note"); if (n) { n.hidden = true; n.textContent = ""; }
      var b = $("#unpair-go"); if (b) b.textContent = "أيوه، الغي الربط وامسح المساحة";
    }
    $("#sheet-unpair").hidden = false;
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // يمسح كل صور المساحة صفحة صفحة، وبيرجع بعدد اللي اتمسح والباقي (لازم يبقى صفر)
  async function purgePhotos(cid) {
    var bucket = sb.storage.from("photos");
    var removed = 0;
    // أي فشل بيطلع ومعاه عدد اللي اتمسح قبل ما يوقف، عشان الرسالة تقول الحقيقة
    function fail(e) { var x = new Error((e && e.message) || String(e)); x.removed = removed; throw x; }
    for (var round = 0; round < 80; round++) {
      var ls = await bucket.list(cid, { limit: 100 }).catch(fail);
      if (ls.error) fail(ls.error);
      var names = (ls.data || []).map(function (f) { return f && f.name; }).filter(Boolean);
      if (!names.length) return { removed: removed, left: 0 };
      var rm = await bucket.remove(names.map(function (n) { return cid + "/" + n; })).catch(fail);
      if (rm.error) fail(rm.error);
      var done = (rm.data || []).length;
      removed += done;
      if (!done) fail(new Error("remove-returned-nothing"));
    }
    var chk = await bucket.list(cid, { limit: 100 }).catch(fail);
    if (chk.error) fail(chk.error);
    return { removed: removed, left: (chk.data || []).length };
  }
  async function purgePhotosWithRetry(cid) {
    var last = "", removed = 0;
    for (var i = 0; i < 3; i++) {
      try {
        var r = await purgePhotos(cid);
        removed += r.removed;
        if (r.left === 0) return { ok: true, removed: removed };
        last = "فاضل " + arNum(r.left) + " ملف";
      } catch (e) {
        removed += (e && e.removed) || 0;
        last = (e && e.message) || String(e);
      }
      if (i < 2) await sleep(600 + i * 800);
    }
    return { ok: false, err: last, removed: removed };
  }
  var _unpairPartial = 0;
  function showUnpairNote(msg, retry) {
    var n = $("#unpair-note");
    if (n) { n.textContent = msg; n.hidden = false; }
    var b = $("#unpair-go");
    if (b) b.textContent = retry ? "جرّب تاني، هيكمّل من مكانه" : "أيوه، الغي الربط وامسح المساحة";
    $("#sheet-unpair").hidden = false;
  }
  async function doUnpair() {
    $("#sheet-unpair").hidden = true;
    var cid = S.couple ? S.couple.id : null;
    var purge = { ok: true, removed: 0 };
    if (cid) {
      toast("بنمسح الصور من التخزين…");
      purge = await purgePhotosWithRetry(cid);
      if (!purge.ok) {
        _unpairPartial += purge.removed || 0;
        showUnpairNote(purge.removed
          ? "إلغاء الربط ما كملش. اتمسح " + arNum(purge.removed) + " صورة من التخزين، والباقي لسه موجود، وانتوا لسه مربوطين. جرّب تاني وهيكمّل من مكانه."
          : "إلغاء الربط ما كملش، ومفيش صور اتمسحت. انتوا لسه مربوطين. جرّب تاني.", true);
        return;
      }
      _unpairPartial = 0;
    }
    var r = await sb.rpc("unpair");
    if (r.error) return toast("مش اتعمل: " + errMsg(r.error));
    clearInterval(watchTimer); clearInterval(S.poll);
    if (S.ch) { try { sb.removeChannel(S.ch); } catch (e) {} S.ch = null; }
    S.couple = null; S.partner = null; S.route = { name: "home", kind: null };
    if (S.profile) { S.profile.couple_id = null; S.profile.status_text = null; }
    var _ss = $("#sheet-settings"); if (_ss) _ss.hidden = true;
    toast(purge.removed
      ? "اتفك الربط، والمساحة والصور اتمسحوا (" + arNum(purge.removed) + " صورة)"
      : "اتفك الربط، والمساحة اتمسحت");
    renderPairChoice();
  }
  async function doSignOut() {
    clearInterval(watchTimer); clearInterval(S.poll); clearInterval(S.beat);
    if (S.ch) { try { sb.removeChannel(S.ch); } catch (e) {} S.ch = null; }
    await sb.auth.signOut();
    S.user = null; S.profile = null; S.couple = null; S.partner = null;
    showScreen("screen-auth");
  }

  var ONLINE_MS = 150000;   // 2.5 min without a heartbeat = offline
  async function heartbeat() {
    if (!S.user || document.hidden) return;
    try {
      await sb.from("profiles").update({ last_seen: new Date().toISOString() }).eq("id", S.user.id);
      if (S.profile) S.profile.last_seen = new Date().toISOString();
    } catch (e) {}
  }
  function startHeartbeat() {
    heartbeat();
    clearInterval(S.beat);
    S.beat = setInterval(heartbeat, 45000);
    if (!S.beatBound) {
      S.beatBound = true;
      document.addEventListener("visibilitychange", function () { if (!document.hidden) heartbeat(); });
      window.addEventListener("focus", heartbeat);
    }
  }
  function isOnline(iso) {
    if (!iso) return false;
    var t = new Date(iso).getTime();
    return (Date.now() - t) < ONLINE_MS;
  }
  function presenceText(iso) {
    if (!iso) return "لسه مفتحش التطبيق";
    var d = (Date.now() - new Date(iso).getTime()) / 1000;
    if (d < ONLINE_MS / 1000) return "أونلاين دلوقتي";
    if (d < 120) return "آخر مرة كان أونلاين من دقيقتين";
    if (d < 3600) return "آخر مرة كان أونلاين من " + Math.floor(d / 60) + " د";
    if (d < 86400) return "آخر مرة كان أونلاين من " + Math.floor(d / 3600) + " س";
    if (d < 172800) return "آخر مرة كان أونلاين امبارح";
    if (d < 604800) return "آخر مرة كان أونلاين من " + Math.floor(d / 86400) + " يوم";
    try { return "آخر مرة كان أونلاين " + new Date(iso).toLocaleDateString("ar-EG", { day: "numeric", month: "long" }); } catch (e) { return "آخر مرة كان أونلاين"; }
  }
  function startApp() {
    showScreen("app");
    $("#set-code").textContent = S.couple.invite_code;
    $("#set-name").value = S.profile.display_name || "";
    if (S.couple.important_date) $("#set-date").value = S.couple.important_date;
    if (S.couple.important_label) $("#set-date-label").value = S.couple.important_label;
    if (!S.bound) { bindApp(); S.bound = true; }
    applyCalm();
    startHeartbeat();
    subscribe();
    clearInterval(S.poll);
    S.poll = setInterval(function () {
      if (document.hidden) return;
      var ae = document.activeElement;
      if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA")) return;
      var si = document.querySelector("#qsearch");
      if (si && si.value.trim()) return;
      if (S.route.name === "surah") return;
      refresh();
    }, 12000);
    go("home");
  }
  function calmOn() { try { return localStorage.getItem("bina-calm") === "1"; } catch (e) { return false; } }
  function applyCalm() {
    var on = calmOn();
    document.body.classList.toggle("calm", on);
    var b = $("#set-motion");
    if (b) { b.textContent = on ? "تشغيل" : "إيقاف"; b.classList.toggle("on", on); }
  }
  function toggleCalm() {
    try { localStorage.setItem("bina-calm", calmOn() ? "0" : "1"); } catch (e) {}
    applyCalm();
  }
  function bindApp() {
    $$("#tabbar .tab").forEach(function (t) {
      t.addEventListener("click", function () { go(t.getAttribute("data-nav")); });
    });
    $("#back-btn").addEventListener("click", function () { go(S.route.name === "hub" ? "home" : "hub"); });
    $("#btn-settings").addEventListener("click", function () {
      $("#sheet-settings").hidden = false;
      var d = $("#set-diag"); if (d) d.textContent = diagText();
      var v = $("#set-ver"); if (v) v.textContent = "نسخة " + APP_V;
    });
    $("#btn-bell").addEventListener("click", function () { go("notifs"); });
    $("#settings-close").addEventListener("click", function () { $("#sheet-settings").hidden = true; });
    $("#set-name-save").addEventListener("click", saveName);
    $("#set-date-save").addEventListener("click", saveDate);
    $("#set-copy-code").addEventListener("click", function () { copy(S.couple.invite_code); });
    $("#btn-signout").addEventListener("click", doSignOut);
    var sn = $("#set-notifs");
    if (sn) sn.addEventListener("click", function () { $("#sheet-settings").hidden = true; go("notifs"); });
    var sm = $("#set-motion");
    if (sm) sm.addEventListener("click", toggleCalm);
    var su = $("#set-unpair"); if (su) su.addEventListener("click", openUnpair);
    var uc = $("#unpair-cancel"); if (uc) uc.addEventListener("click", function () { $("#sheet-unpair").hidden = true; });
    var uc2 = $("#unpair-cancel2"); if (uc2) uc2.addEventListener("click", function () { $("#sheet-unpair").hidden = true; });
    var ug = $("#unpair-go"); if (ug) ug.addEventListener("click", doUnpair);
    $$(".sheet").forEach(function (sh) { sh.addEventListener("click", function (e) { if (e.target === sh) sh.hidden = true; }); });
  }

  function go(name, kind) {
    if (S.qScroll) { try { window.removeEventListener("scroll", S.qScroll); } catch (e) {} S.qScroll = null; }
    S.prevRoute = S.route.name; S.prevKind = S.route.kind;
    S.route = { name: name, kind: kind || null };
    var titles = {
      home: "بينا", hub: "كل حاجة", me: "إحنا", status: "حالتي دلوقتي", mood: "مزاج اليوم",
      question: "سؤال اليوم", gratitude: "امتنان", notes: "ملاحظات", album: "ألبوم الصور",
      countdown: "يومنا المهم", quiz: "كويز عن بعض",
      quran: "المصحف", surah: "المصحف", adhkar: "أذكاري", prayers: "صلواتنا", wird: "وردنا",
      nudge: "افتكرتك", remind: "ذكرني", counter: "عدّاد استغفارنا", ayah: "آية اليوم",
      dua: "دعوتنا", notifs: "الإشعارات", piggy: "حصالة",
      verse: "وصّل الآية", memory: "ذاكرة الأذكار", wirdrace: "سباق الورد", wordgame: "كلمة و آيتها"
    };
    $("#appbar-title").textContent = kind ? KINDS[kind].t : (titles[name] || "بينا");
    $("#back-btn").hidden = (name === "home" || name === "hub" || name === "me");
    $$("#tabbar .tab").forEach(function (t) { t.classList.toggle("active", t.getAttribute("data-nav") === name); });
    window.scrollTo(0, 0);
    var p = $("#page");
    var changed = (S.prevRoute !== name || S.prevKind !== (kind || null));
    if (p && changed) { p.innerHTML = skeleton(); animatePage(); }
    refresh();
  }
  function slowFallback() {
    var p = $("#page");
    if (!p) return;
    if (!p.querySelector(".sk-card") && !p.querySelector("[data-loading]")) return;
    p.innerHTML = '<div class="card center"><div style="font-size:15px;font-weight:600;margin-bottom:6px">النت بطيء شوية</div>' +
      '<div class="muted small">ماوصلناش للبيانات. جرّب تاني، ولو النت رجع تمام هتلاقي كل حاجة زي ما هي.</div>' +
      '<button class="btn btn-primary btn-block" id="slow-retry" style="margin-top:12px">حاول تاني</button></div>';
    var b = $("#slow-retry");
    if (b) b.addEventListener("click", function () { refresh(); });
  }
  function refresh() {
    if (!S.couple) { renderPairChoice(); return; }
    updateBell();
    if (!QIDX) qIndex().catch(function () {});
    netOn();
    clearTimeout(S.wd);
    S.wd = setTimeout(slowFallback, 7000);
    var p;
    try { p = refreshPages(); } catch (e) { clearTimeout(S.wd); netOff(); throw e; }
    if (p && p.then) return p.then(function (r) { clearTimeout(S.wd); animatePage(); netOff(); return r; },
      function (e) { clearTimeout(S.wd); slowFallback(); netOff(); throw e; });
    clearTimeout(S.wd); animatePage(); netOff(); return p;
  }
  /* ===== games ===== */
  function fetchT(url, ms) {
    ms = ms || 9000;
    if (typeof AbortController === "undefined" || typeof fetch !== "function") return Promise.reject(resErr(url, "المتصفح مش بيدعم التحميل"));
    var full = /^https?:/i.test(url) ? url : (ASSET_BASE + url);
    var ctl = new AbortController();
    var timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms);
    return fetch(full, { signal: ctl.signal, cache: "force-cache" }).then(function (r) {
      clearTimeout(timer);
      if (!r || !r.ok) throw resErr(url, r ? r.status : 0);
      var ct = (r.headers && r.headers.get && r.headers.get("content-type")) || "";
      if (ct && ct.indexOf("json") < 0) throw resErr(url, "الملف مش JSON");
      return r.json().catch(function () { throw resErr(url, "الملف مش JSON"); });
    }, function (e) {
      clearTimeout(timer);
      if (e && e.message && e.message.indexOf("فشل تحميل") === 0) throw e;
      throw resErr(url, (e && e.name === "AbortError") ? "مهلة طويلة" : 0);
    });
  }
  function gameError(pg, msg, onRetry) {
    pg.innerHTML = '<div class="card center" data-loading="1"><div style="font-size:16px;font-weight:700;margin-bottom:6px">' +
      esc(msg) + '</div><div class="muted small">يمكن النت فصل لحظة. جرّب تاني، ولو فضلت المشكلة اقفل التطبيق وافتحه.</div>' +
      '<button class="btn btn-primary btn-block" id="g-retry" style="margin-top:12px">جرّب تاني</button></div>';
    var b = $("#g-retry");
    if (b) b.addEventListener("click", function () {
      try { S.qc = {}; } catch (e) {}
      VG = { day: null, qs: null, i: 0, score: 0, pick: null, done: false };
      WG = { day: null, qs: null, i: 0, score: 0, pick: null, done: false };
      MG = { day: null, pairs: null, cards: null, open: [], moves: 0, t0: 0, done: false, lock: false, solved: {} };
      if (onRetry) onRetry();
      refresh();
    });
  }
  function gSeed(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  function shuffle(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function localDay(off) { var d = new Date(); d.setDate(d.getDate() - (off || 0)); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }

  var G_SURAHS = [36, 55, 67, 54, 56, 57, 59, 62, 63, 64, 65, 66, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114];
  function qCache() { if (!S.qc) S.qc = {}; return S.qc; }
  async function loadSurah(n) {
    var c = qCache();
    if (c[n]) return c[n];
    var d = await fetchT("quran/s/" + ("00" + n).slice(-3) + ".json", 9000);
    if (!d || !d.ayahs || !d.ayahs.length) throw new Error("bad-surah");
    c[n] = d;
    return d;
  }
  function splitAyah(t) {
    var w = String(t || "").split(" ").filter(Boolean);
    if (w.length < 8) return null;
    var k = Math.max(4, Math.round(w.length * 0.45));
    return [w.slice(0, k).join(" "), w.slice(k).join(" ")];
  }
  async function verseQuestions() {
    var seed = gSeed("vq" + (S.couple ? S.couple.id : "") + dayIndex());
    var r = rng(seed);
    var surahs = shuffle(G_SURAHS.slice(), r);
    var pool = [], lastE = "";
    for (var i = 0; i < surahs.length && pool.length < 60; i++) {
      var d = null;
      try { d = await loadSurah(surahs[i]); } catch (e) { d = null; lastE = (e && e.message) || String(e); }
      if (!d) continue;
      (d.ayahs || []).forEach(function (a) {
        var sp = splitAyah(a.t);
        if (sp && sp[0].length > 20 && sp[1].length > 14 && sp[1].length < 90) {
          pool.push({ s: d.n, name: d.name, a: a.n, head: sp[0], tail: sp[1] });
        }
      });
    }
    if (pool.length < 8) throw new Error(lastE || "مفيش آيات كفاية");
    shuffle(pool, r);
    var picked = pool.slice(0, 5);
    return picked.map(function (q) {
      var others = pool.filter(function (x) { return x.tail !== q.tail && x.head !== q.head; });
      shuffle(others, r);
      var opts = shuffle([q.tail, others[0].tail, others[1].tail], r);
      return { head: q.head, tail: q.tail, opts: opts, ref: q.name + " · آية " + arNum(q.a) };
    });
  }

  var VG = { day: null, qs: null, i: 0, score: 0, pick: null, done: false };
  async function saveScore(game, score, total, extra) {
    var row = { couple_id: S.couple.id, game: game, round: dayIndex(), user_id: S.user.id, score: score, total: total };
    if (extra && extra.moves != null) row.moves = extra.moves;
    if (extra && extra.ms != null) row.ms = extra.ms;
    var r = await sb.from("game_scores").upsert(row, { onConflict: "couple_id,game,round,user_id" });
    if (r.error) toast("النتيجة مش اتحفظت: " + r.error.message);
    return !r.error;
  }
  async function gameRows(game) {
    var r = await sb.from("game_scores").select("user_id,score,total,moves,ms").eq("couple_id", S.couple.id).eq("game", game).eq("round", dayIndex());
    return r.data || [];
  }
  function partnerName2() { return (S.partner && S.partner.display_name) || "شريكك"; }

  async function renderVerseGame() {
    var pg = $("#page");
    if (VG.day !== dayIndex()) { VG = { day: dayIndex(), qs: null, i: 0, score: 0, pick: null, done: false }; }
    if (!VG.qs) {
      pg.innerHTML = '<div class="card" data-loading="1"><div class="muted small">لحظة… بنجهز ٥ أسئلة من المصحف</div></div>';
      try { VG.qs = await verseQuestions(); }
      catch (e) { VG.day = null; return gameError(pg, "مش قادرين نجيب الآيات دلوقتي — " + ((e && e.message) || "الشبكة")); }
    }
    var rows = await gameRows("verse");
    var mine = rows.find(function (x) { return x.user_id === S.user.id; });
    var theirs = rows.find(function (x) { return x.user_id !== S.user.id; });
    var who = partnerName2();
    var them = '<div class="card tight"><div class="row between"><span class="small">' + esc(who) + '</span><span class="pg-count">' +
      (theirs ? theirs.score + " من " + theirs.total : "لسه ما لعبش") + "</span></div></div>";
    if (VG.done) {
      var pct = Math.round((VG.score / VG.qs.length) * 100);
      pg.innerHTML = '<div class="card center"><div class="gbig">' + VG.score + " من " + VG.qs.length + "</div>" +
        '<div class="muted small">' + (pct === 100 ? "كله صح، ما شاء الله" : (pct >= 60 ? "نتيجة حلوة" : "محاولة كويسة، جرّب تاني")) + "</div></div>" +
        them + '<button class="btn btn-primary btn-block" id="vg-again">العب تاني</button>' +
        '<div class="card"><div class="muted small">الجولة بتتغير كل يوم، والنص كله من المصحف زي ما هو.</div></div>';
      $("#vg-again").addEventListener("click", function () { VG = { day: dayIndex(), qs: null, i: 0, score: 0, pick: null, done: false }; refresh(); });
      return;
    }
    var q = VG.qs[VG.i];
    var opts = q.opts.map(function (o) {
      var cls = "vopt";
      if (VG.pick) {
        if (o === q.tail) cls += " good";
        else if (o === VG.pick) cls += " bad";
      }
      return '<button class="' + cls + '" data-o="' + esc(o) + '">' + esc(o) + "</button>";
    }).join("");
    pg.innerHTML =
      '<div class="card"><div class="row between"><span class="cd-label">وصّل الآية</span><span class="pg-count">' +
      arNum(VG.i + 1) + " من " + arNum(VG.qs.length) + "</span></div>" +
      '<div class="vhead">' + esc(q.head) + " …</div>" +
      '<div class="vopts">' + opts + "</div>" +
      (VG.pick ? '<div class="vref">' + esc(q.ref) + "</div>" +
        '<button class="btn btn-primary btn-block" id="vg-next">' + (VG.i + 1 < VG.qs.length ? "اللي بعده" : "شوف النتيجة") + "</button>" : "") +
      "</div>" + them;
    if (VG.pick) {
      $("#vg-next").addEventListener("click", async function () {
        if (VG.i + 1 < VG.qs.length) { VG.i++; VG.pick = null; refresh(); }
        else { VG.done = true; await saveScore("verse", VG.score, VG.qs.length); refresh(); }
      });
    } else {
      $$("#page .vopt").forEach(function (b) {
        b.addEventListener("click", function () {
          VG.pick = b.getAttribute("data-o");
          if (VG.pick === q.tail) VG.score++;
          refresh();
        });
      });
    }
  }

  var MG = { day: null, pairs: null, cards: null, open: [], moves: 0, t0: 0, done: false, lock: false, solved: {} };
  async function adhkarPairs() {
    var d = await fetchT("adhkar.json", 9000);
    if (!d || !d.categories || !d.categories.length) throw new Error("bad-adhkar");
    var items = [];
    (d.categories || []).forEach(function (c) {
      (c.items || []).forEach(function (it) {
        if (it.t && it.t.length > 60 && it.t.length < 260) items.push({ t: it.t });
      });
    });
    var r = rng(gSeed("mg" + (S.couple ? S.couple.id : "") + dayIndex()));
    shuffle(items, r);
    return items.slice(0, 4).map(function (it, idx) {
      var w = it.t.split(" ");
      var k = Math.max(4, Math.round(w.length / 2));
      return { id: idx, a: w.slice(0, k).join(" "), b: w.slice(k).join(" ") };
    });
  }
  function mgPaint() {
    var g = $("#page .mgrid");
    if (!g) return;
    g.innerHTML = MG.cards.map(function (c, i) {
      var open = MG.open.indexOf(i) >= 0, done = !!MG.solved[i];
      return '<button class="mcard' + (open || done ? " up" : "") + (done ? " done" : "") + '" data-i="' + i + '">' +
        '<span class="mback">؟</span><span class="mtext">' + esc(c.txt) + "</span></button>";
    }).join("");
    var n = $("#page .mg-moves");
    if (n) n.textContent = arNum(MG.moves) + " حركة";
    $$("#page .mcard").forEach(function (b) {
      b.addEventListener("click", function () { mgFlip(Number(b.getAttribute("data-i"))); });
    });
  }
  function mgFlip(i) {
    if (MG.lock || MG.solved[i] || MG.open.indexOf(i) >= 0) return;
    MG.open.push(i);
    if (MG.open.length < 2) { mgPaint(); return; }
    MG.moves++;
    var a = MG.open[0], b = MG.open[1];
    if (MG.cards[a].p === MG.cards[b].p) {
      MG.solved[a] = 1; MG.solved[b] = 1; MG.open = [];
      if (Object.keys(MG.solved).length >= MG.cards.length) {
        MG.done = true;
        mgPaint();
        saveScore("memory", 4, 4, { moves: MG.moves, ms: Date.now() - MG.t0 }).then(function () { refresh(); });
        return;
      }
      mgPaint();
      return;
    }
    MG.lock = true;
    mgPaint();
    setTimeout(function () { MG.open = []; MG.lock = false; mgPaint(); }, 700);
  }
  async function memBest() {
    var r = await sb.from("game_scores").select("user_id,moves").eq("couple_id", S.couple.id).eq("game", "memory").not("moves", "is", null).limit(300);
    var rows = r.data || [];
    function best(uid) {
      var v = rows.filter(function (x) { return x.user_id === uid && x.moves; }).map(function (x) { return x.moves; });
      return v.length ? Math.min.apply(null, v) : null;
    }
    return { me: best(S.user.id), them: best(S.partner ? S.partner.id : "") };
  }
  async function renderMemoryGame() {
    var pg = $("#page");
    if (MG.day !== dayIndex()) { MG = { day: dayIndex(), pairs: null, cards: null, open: [], moves: 0, t0: 0, done: false, lock: false, solved: {} }; }
    if (!MG.pairs) {
      pg.innerHTML = '<div class="card" data-loading="1"><div class="muted small">بنحضّر الكروت…</div></div>';
      try { MG.pairs = await adhkarPairs(); }
      catch (e) { MG.day = null; return gameError(pg, "مش قادرين نجيب الأذكار دلوقتي — " + ((e && e.message) || "الشبكة")); }
      var deck = [];
      MG.pairs.forEach(function (p) {
        deck.push({ p: p.id, txt: p.a });
        deck.push({ p: p.id, txt: p.b });
      });
      MG.cards = shuffle(deck, rng(gSeed("mgd" + (S.couple ? S.couple.id : "") + dayIndex())));
      MG.t0 = Date.now();
    }
    var rows = await gameRows("memory");
    var theirs = rows.find(function (x) { return x.user_id !== S.user.id; });
    if (MG.done) {
      var secs = Math.round((Date.now() - MG.t0) / 1000);
      var best = await memBest();
      pg.innerHTML = '<div class="card center"><div class="gbig">' + arNum(MG.moves) + " حركة</div>" +
        '<div class="muted small">' + arNum(secs) + " ثانية · ٤ أزواج خلصوا</div></div>" +
        '<div class="card tight"><div class="row between"><span class="small">أفضل نتيجة عندك</span><span class="pg-count">' +
        (best.me ? arNum(best.me) + " حركة" : "—") + "</span></div>" +
        '<div class="row between" style="margin-top:8px"><span class="small">' + esc(partnerName2()) + "</span>" +
        '<span class="pg-count">' + (theirs ? (theirs.moves ? arNum(theirs.moves) + " حركة النهاردة" : "خلص النهاردة") : "لسه ما لعبش") + "</span></div>" +
        '<div class="row between" style="margin-top:6px"><span class="muted small">أفضل نتيجة عنده</span><span class="muted small">' +
        (best.them ? arNum(best.them) + " حركة" : "—") + "</span></div></div>" +
        '<button class="btn btn-primary btn-block" id="mg-again">العب تاني</button>' +
        '<div class="card"><div class="muted small">النص من حصن المسلم زي ما هو، والنتيجة بتتحفظ ليكم انتو الاتنين.</div></div>';
      $("#mg-again").addEventListener("click", function () {
        MG = { day: dayIndex(), pairs: null, cards: null, open: [], moves: 0, t0: 0, done: false, lock: false, solved: {} };
        refresh();
      });
      return;
    }
    pg.innerHTML = '<div class="card tight"><div class="row between"><span class="cd-label">ذاكرة الأذكار</span>' +
      '<span class="pg-count mg-moves">' + arNum(MG.moves) + " حركة</span></div></div>" +
      '<div class="mgrid"></div>' +
      '<div class="card"><div class="muted small">اضغط كرتين: نص الذكر وأوله من نفس الذكر. النص من حصن المسلم زي ما هو.</div></div>';
    mgPaint();
  }
  function wNorm(s) {
    return String(s || "").replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627").replace(/\u0649/g, "\u064A").replace(/\u0629/g, "\u0647");
  }
  async function wordQuestions() {
    var seed = gSeed("wq" + (S.couple ? S.couple.id : "") + dayIndex());
    var r = rng(seed);
    var surahs = shuffle(G_SURAHS.slice(), r);
    var pool = [], lastE = "";
    for (var i = 0; i < surahs.length && pool.length < 45; i++) {
      var d = null;
      try { d = await loadSurah(surahs[i]); } catch (e) { d = null; lastE = (e && e.message) || String(e); }
      if (!d) continue;
      (d.ayahs || []).forEach(function (a) {
        if (a.t && a.t.length > 40 && a.t.length < 180) pool.push({ name: d.name, a: a.n, t: a.t });
      });
    }
    if (pool.length < 10) throw new Error(lastE || "مفيش كلمات كفاية");
    shuffle(pool, r);
    var qs = [];
    for (var j = 0; j < pool.length && qs.length < 5; j++) {
      var q = pool[j];
      var words = q.t.split(" ").filter(function (w) { return wNorm(w).length >= 4; });
      if (!words.length) continue;
      var word = words[Math.floor(r() * words.length)];
      var key = wNorm(word);
      var others = pool.filter(function (x) { return x.t !== q.t && wNorm(x.t).indexOf(key) < 0 && x.t.length > 40; });
      shuffle(others, r);
      if (others.length < 2) continue;
      qs.push({ word: word, opts: shuffle([q.t, others[0].t, others[1].t], r), ref: q.name + " · آية " + arNum(q.a), right: q.t });
    }
    return qs;
  }
  var WG = { day: null, qs: null, i: 0, score: 0, pick: null, done: false };
  async function renderWordGame() {
    var pg = $("#page");
    if (WG.day !== dayIndex()) { WG = { day: dayIndex(), qs: null, i: 0, score: 0, pick: null, done: false }; }
    if (!WG.qs) {
      pg.innerHTML = '<div class="card" data-loading="1"><div class="muted small">لحظة… بنجهز ٥ كلمات من المصحف</div></div>';
      try { WG.qs = await wordQuestions(); }
      catch (e) { WG.day = null; return gameError(pg, "مش قادرين نجيب الكلمات دلوقتي — " + ((e && e.message) || "الشبكة")); }
    }
    var rows = await gameRows("wordgame");
    var theirs = rows.find(function (x) { return x.user_id !== S.user.id; });
    var them = '<div class="card tight"><div class="row between"><span class="small">' + esc(partnerName2()) + '</span><span class="pg-count">' +
      (theirs ? theirs.score + " من " + theirs.total : "لسه ما لعبش") + "</span></div></div>";
    if (!WG.qs.length) {
      pg.innerHTML = '<div class="card"><div class="muted small">مش لاقي كلمات كفاية النهاردة، جرّب تاني بعد شوية.</div></div>';
      return;
    }
    if (WG.done) {
      pg.innerHTML = '<div class="card center"><div class="gbig">' + WG.score + " من " + WG.qs.length + "</div>" +
        '<div class="muted small">' + (WG.score === WG.qs.length ? "كله صح" : "جرّب تاني وتطلع أحسن") + "</div></div>" + them +
        '<button class="btn btn-primary btn-block" id="wg-again">العب تاني</button>' +
        '<div class="card"><div class="muted small">كل الآيات من المصحف زي ما هي، والكلمة موجودة في آية واحدة بس من التلاتة.</div></div>';
      $("#wg-again").addEventListener("click", function () { WG = { day: dayIndex(), qs: null, i: 0, score: 0, pick: null, done: false }; refresh(); });
      return;
    }
    var q = WG.qs[WG.i];
    var opts = q.opts.map(function (o) {
      var cls = "vopt wopt";
      if (WG.pick) {
        if (o === q.right) cls += " good";
        else if (o === WG.pick) cls += " bad";
      }
      return '<button class="' + cls + '" data-o="' + esc(o) + '">' + esc(o) + "</button>";
    }).join("");
    pg.innerHTML =
      '<div class="card"><div class="row between"><span class="cd-label">كلمة و آيتها</span><span class="pg-count">' +
      arNum(WG.i + 1) + " من " + arNum(WG.qs.length) + "</span></div>" +
      '<div class="muted small" style="margin-top:8px">الكلمة دي في أنهي آية؟</div>' +
      '<div class="vhead wword">' + esc(q.word) + "</div>" +
      '<div class="vopts">' + opts + "</div>" +
      (WG.pick ? '<div class="vref">' + esc(q.ref) + "</div>" +
        '<button class="btn btn-primary btn-block" id="wg-next">' + (WG.i + 1 < WG.qs.length ? "اللي بعده" : "شوف النتيجة") + "</button>" : "") +
      "</div>" + them;
    if (WG.pick) {
      $("#wg-next").addEventListener("click", async function () {
        if (WG.i + 1 < WG.qs.length) { WG.i++; WG.pick = null; refresh(); }
        else { WG.done = true; await saveScore("wordgame", WG.score, WG.qs.length); refresh(); }
      });
    } else {
      $$("#page .wopt").forEach(function (b) {
        b.addEventListener("click", function () {
          WG.pick = b.getAttribute("data-o");
          if (WG.pick === q.right) WG.score++;
          refresh();
        });
      });
    }
  }
  async function renderWirdRace() {
    var pg = $("#page");
    var days = [];
    for (var i = 0; i < 7; i++) days.push(localDay(i));
    var from = days[6];
    var res = await Promise.all([
      sb.from("wird").select("user_id,day,ayahs,updated_at").eq("couple_id", S.couple.id).gte("day", from),
      sb.from("wird_shared").select("target").eq("couple_id", S.couple.id).maybeSingle()
    ]);
    if (res[0].error || res[1].error) return gameError(pg, "مش قادرين نجيب أرقام الورد دلوقتي");
    var rows = res[0].data || [];
    var target = (res[1].data && res[1].data.target) || 5;
    function stat(uid) {
      var mine = rows.filter(function (r) { return r.user_id === uid; });
      var doneDays = mine.filter(function (r) { return (r.ayahs || 0) >= target; });
      var today = mine.filter(function (r) { return r.day === days[0]; })[0];
      var firstAt = doneDays.filter(function (r) { return r.day === days[0]; })[0];
      return { days: doneDays.length, today: today ? Math.min(today.ayahs || 0, target) : 0, first: firstAt ? firstAt.updated_at : null };
    }
    var me = stat(S.user.id);
    var them = stat(S.partner ? S.partner.id : "x");
    var firstLine;
    if (me.first && them.first) firstLine = new Date(me.first) <= new Date(them.first) ? "انت خلّصت الأول النهاردة" : esc(partnerName2()) + " خلّص الأول النهاردة";
    else if (me.first) firstLine = "انت خلّصت الأول النهاردة";
    else if (them.first) firstLine = esc(partnerName2()) + " خلّص الأول النهاردة";
    else firstLine = "لسه محدش خلّص ورده النهاردة";
    function card(title, s, isMe) {
      var dots = days.map(function (d) {
        var row = rows.filter(function (r) { return r.user_id === (isMe ? S.user.id : (S.partner ? S.partner.id : "x")) && r.day === d; })[0];
        var on = row && (row.ayahs || 0) >= target;
        return '<i class="wdot' + (on ? " on" : "") + '"></i>';
      }).reverse().join("");
      return '<div class="card tight"><div class="row between"><span class="small">' + title + "</span>" +
        '<span class="pg-count">' + arNum(s.days) + " من 7 أيام</span></div>" +
        '<div class="wdots">' + dots + "</div>" +
        '<div class="muted small" style="margin-top:6px">النهاردة: ' + arNum(s.today) + " من " + arNum(target) + " آيات</div></div>";
    }
    pg.innerHTML = '<div class="card tight center"><div class="cd-label">سباق الورد</div>' +
      '<div class="gmed">' + firstLine + "</div></div>" +
      card("أنا", me, true) + card(esc(partnerName2()), them, false) +
      '<div class="card"><div class="muted small">العدّاد بيحسب اليوم اللي خلّصت فيه وردك كامل. أرقام بس، مفيش كلام ولا تعليق.</div></div>';
  }

  function refreshPages() {
    var n = S.route.name, k = S.route.kind;
    if (n === "home") return renderHome();
    if (n === "hub") return renderHub();
    if (n === "me") return renderMe();
    if (n === "status") return renderStatusPage();
    if (n === "mood") return renderMoodPage();
    if (n === "question") return renderQuestionPage();
    if (n === "gratitude") return renderGratitudePage();
    if (n === "notes") return renderNotes();
    if (n === "album") return renderAlbum();
    if (n === "countdown") return renderCountdownPage();
    if (n === "quiz") return renderQuiz();
    if (n === "quran") return renderQuran();
    if (n === "surah") return renderSurah(Number(k) || 1);
    if (n === "adhkar") return renderAdhkar();
    if (n === "prayers") return renderPrayers();
    if (n === "wird") return renderQuran("wird");
    if (n === "nudge") return renderNudge();
    if (n === "remind") return renderRemind();
    if (n === "counter") return renderCounter();
    if (n === "ayah") return renderAyah();
    if (n === "dua") return renderDua();
    if (n === "notifs") return renderNotifs();
    if (n === "piggy") return renderPiggy();
    if (n === "verse") return renderVerseGame();
    if (n === "memory") return renderMemoryGame();
    if (n === "wirdrace") return renderWirdRace();
    if (n === "wordgame") return renderWordGame();
    if (k) return renderItems(k);
  }

  function chipRow(el, list, isOn, attr, ico, expanded) {
    var shown = expanded ? list : list.slice(0, 6);
    var html = shown.map(function (p) {
      var label = ico ? (ico(p) + " " + p) : p;
      return '<button class="chip' + (isOn(p) ? " on" : "") + '" data-' + attr + '="' + esc(p) + '">' + esc(label) + "</button>";
    }).join("");
    if (list.length > 6) html += '<button class="chip more" id="chip-more-' + attr + '">' + (expanded ? "أقل" : "تاني +") + "</button>";
    el.innerHTML = html;
  }
  function togetherDays() {
    try {
      if (!S.couple || !S.couple.created_at) return 0;
      var d = Math.floor((Date.now() - new Date(S.couple.created_at).getTime()) / 86400000) + 1;
      return d > 0 ? d : 0;
    } catch (e) { return 0; }
  }
  function relTime(iso) {
    try {
      var d = (Date.now() - new Date(iso).getTime()) / 1000;
      if (d < 90) return "دلوقتي";
      if (d < 3600) return "من " + Math.floor(d / 60) + " د";
      if (d < 86400) return "من " + Math.floor(d / 3600) + " س";
      return "من " + Math.floor(d / 86400) + " يوم";
    } catch (e) { return ""; }
  }
  function togetherText() {
    var d = togetherDays();
    if (!d) return "";
    if (d === 1) return "مع بعض من يوم واحد";
    if (d === 2) return "مع بعض من يومين";
    if (d <= 10) return "مع بعض من " + d + " أيام";
    return "مع بعض من " + d + " يوم";
  }
  function statusLine() {
    var p = S.partner || {};
    if (!p.status_text) return '<span class="muted">مش محدد</span>';
    return esc(sLabel(p.status_text)) + (p.status_at ? ' <span class="muted small">· ' + esc(relTime(p.status_at)) + "</span>" : "");
  }
  async function moodsToday() {
    var r = await sb.from("moods").select("user_id,mood").eq("couple_id", S.couple.id).eq("day", todayKey());
    var rows = r.data || [];
    return { mine: rows.find(function (x) { return x.user_id === S.user.id; }), theirs: rows.find(function (x) { return x.user_id !== S.user.id; }) };
  }

  async function renderHome() {
    var res = await Promise.all([
      moodsToday(),
      sb.from("daily_answers").select("user_id").eq("couple_id", S.couple.id).eq("day", todayKey()),
      sb.from("items").select("id,title,due_date").eq("couple_id", S.couple.id).eq("kind", "dates").not("due_date", "is", null).order("due_date", { ascending: true }).limit(3),
      sb.from("gratitude").select("user_id,text").eq("couple_id", S.couple.id).eq("day", todayKey()),
      sb.from("photos").select("id,storage_path,created_at").eq("couple_id", S.couple.id).order("created_at", { ascending: true }).limit(1),
      sb.from("wird").select("user_id,ayahs").eq("couple_id", S.couple.id).eq("day", todayKey()),
      S.partner ? sb.from("profiles").select("id,display_name,status_text,status_at,last_seen").eq("id", S.partner.id).maybeSingle() : Promise.resolve({ data: null }),
      sb.from("prayers").select("user_id,fajr,dhuhr,asr,maghrib,isha").eq("couple_id", S.couple.id).eq("day", todayKey()),
      sb.from("nudges").select("id,kind,label,created_at").eq("to_user", S.user.id).is("seen_at", null).order("created_at", { ascending: false }).limit(1),
      sb.from("duas").select("user_id,text").eq("couple_id", S.couple.id),
      sb.from("counters").select("total,today_day,today_count").eq("couple_id", S.couple.id).eq("kind", "istighfar").maybeSingle()
    ]);
    var m = res[0], dq = res[1], dates = res[2], gr = res[3], ph = res[4], wd = res[5];
    if (res[6] && res[6].data) S.partner = res[6].data;
    var wrows = (wd && wd.data) || [];
    var myWirdRow = wrows.filter(function (x) { return x.user_id === S.user.id; })[0];
    var thWirdRow = wrows.filter(function (x) { return x.user_id !== S.user.id; })[0];
    var wirdDone = (myWirdRow && myWirdRow.ayahs) || 0;
    var wirdTheirs = (thWirdRow && thWirdRow.ayahs) || 0;
    var pRows = (res[7] && res[7].data) || [];
    var prMine = pRows.filter(function (x) { return x.user_id === S.user.id; })[0] || null;
    var prTheirs = pRows.filter(function (x) { return x.user_id !== S.user.id; })[0] || null;
    var partnerName = (S.partner && S.partner.display_name) || "شريكك";
    var nuRow = (res[8] && res[8].data && res[8].data[0]) || null;
    var duaRows = (res[9] && res[9].data) || [];
    var duaTheirs = duaRows.filter(function (x) { return x.user_id !== S.user.id && x.text; })[0] || null;
    var cntRow = res[10] && res[10].data;
    var cntTotal = (cntRow && cntRow.total) || 0;
    var av = null;
    try { av = await ayahOfDay(); } catch (e) { av = null; }
    var answered = (dq.data || []).some(function (x) { return x.user_id === S.user.id; });
    var grMine = (gr.data || []).find(function (x) { return x.user_id === S.user.id; });
    var moodMine = m.mine ? m.mine.mood : "";
    var moodTheirs = m.theirs ? m.theirs.mood : "";

    var cd;
    if (S.couple.important_date) {
      var d = daysTo(S.couple.important_date);
      cd = '<div class="card hero"><div class="cd-label">' + esc(S.couple.important_label || "يومنا") + "</div>" +
        '<div><span class="cd-num">' + Math.abs(d) + '</span><span class="cd-unit">' + (d >= 0 ? "يوم فاضل" : "يوم عدّى") + "</span></div>" +
        '<div class="muted small">' + esc(fmtDate(S.couple.important_date)) + "</div></div>";
    } else {
      cd = '<button class="card hero" style="width:100%;text-align:start;border:0;font:inherit" id="go-cd">' +
        '<div class="cd-label">يومنا المهم</div><div class="muted">حدد التاريخ اللي بيهمكم</div></button>';
    }

    var datesHtml = (dates.data || []).length
      ? '<div class="list">' + (dates.data || []).map(function (it) {
          var dd = daysTo(it.due_date);
          return '<div class="li"><div class="txt"><div class="tt">' + esc(it.title) + '</div><div class="ts">' +
            esc(fmtDate(it.due_date)) + (dd >= 0 ? " · فاضل " + dd + " يوم" : "") + "</div></div></div>";
        }).join("") + "</div>"
      : '<div class="card empty">مفيش مواعيد قريبة</div>';

    var memHtml = "";
    var oldPh = (ph && ph.data || [])[0];
    if (oldPh && (Date.now() - new Date(oldPh.created_at).getTime()) > 14 * 86400000) {
      try {
        var su = await sb.storage.from("photos").createSignedUrls([oldPh.storage_path], 3600);
        var suRow = (su.data || [])[0];
        if (suRow && suRow.signedUrl) {
          memHtml = '<button class="card mem" id="go-mem"><img src="' + suRow.signedUrl + '" alt="">' +
            '<div><div class="muted small">فاكرين اليوم ده؟</div><div class="mem-date">' + esc(fmtIso(oldPh.created_at)) + "</div></div></button>";
        }
      } catch (e) {}
    }

    var nudgeHtml = nuRow ? '<div class="card nudge-card"><div class="row between"><div><div class="nudge-t">' + esc(nuRow.label) + "</div>" +
      '<div class="muted small">من ' + esc(partnerName) + " · " + esc(relTime(nuRow.created_at)) + "</div></div>" +
      '<button class="btn btn-primary btn-sm" id="nudge-ok">تمام</button></div></div>' : "";
    var ayahCard = av ? '<button class="card ayah-card" id="go-ayah"><div class="row between"><span class="muted small">آية اليوم</span><span class="badge">' + esc(av.theme) + '</span></div>' +
      '<div class="ayah-day-t">' + esc(av.t) + "</div>" +
      '<div class="muted small">' + esc(av.name) + " · آية " + arNum(av.a) + "</div></button>" : "";
    var duaCard = duaTheirs ? '<div class="card"><div class="muted small">دعوة ' + esc(partnerName) + " ليك</div>" +
      '<div class="dua-text">' + esc(duaTheirs.text) + "</div></div>" : "";
    var duoHtml =
      '<div class="duo">' +
        '<div class="card duo-card hero">' +
          '<div class="duo-label">أنا دلوقتي</div>' +
          '<div class="duo-status" id="my-status">' + esc(sLabel(S.profile.status_text)) + "</div>" +
          (S.profile.status_at ? '<div class="duo-time">' + esc(relTime(S.profile.status_at)) + "</div>" : "") +
        "</div>" +
        '<div class="card duo-card">' +
          '<div class="duo-label"><span class="dot' + (isOnline(S.partner && S.partner.last_seen) ? " on" : "") + '"></span>' +
            esc((S.partner && S.partner.display_name) || "شريكك") + " دلوقتي</div>" +
          '<div class="duo-status">' + statusLine() + "</div>" +
          '<div class="duo-time">' + esc(presenceText(S.partner && S.partner.last_seen)) + "</div>" +
        "</div>" +
      "</div>";

    var focusHtml =
      '<div class="card focus">' +
        '<div class="row between"><div class="card-title">صلواتنا</div>' +
          '<div class="pg-count" id="pme-n">' + arNum(pCount(prMine)) + " من 5</div></div>" +
        '<div id="hp">' + prayerGrid(prMine, true) + "</div>" +
        '<div class="partner-line"><span class="muted small">' + esc(partnerName) + '</span><span class="pg-count">' + arNum(pCount(prTheirs)) + " من 5</span></div>" +
        prayerGrid(prTheirs, false, "mini") +
      "</div>";

    var wirdPctM = Math.min(100, Math.round((wirdDone / WIRD_TARGET) * 100));
    var wirdPctT = Math.min(100, Math.round((wirdTheirs / WIRD_TARGET) * 100));
    var wirdHtml =
      '<div class="card">' +
        '<div class="row between"><div class="card-title">وردنا</div>' +
          '<div class="pg-count">' + arNum(wirdDone) + " من " + arNum(WIRD_TARGET) + " آيات</div></div>" +
        '<div class="bar"><i style="width:' + wirdPctM + '%"></i></div>' +
        '<div class="partner-line"><span class="muted small">' + esc(partnerName) + '</span><span class="small">' + arNum(wirdTheirs) + " من " + arNum(WIRD_TARGET) + '</span></div>' +
        '<div class="bar thin"><i style="width:' + wirdPctT + '%"></i></div>' +
        '<button class="btn btn-primary btn-block" id="go-wird">' + (wirdDone >= WIRD_TARGET ? "افتح المصحف" : "كمّل وردك") + "</button>" +
      "</div>";

    var chipsHtml =
      '<div class="card">' +
        '<div class="card-title">حالتي دلوقتي</div>' +
        '<div class="chips" id="chips"></div>' +
        '<div class="inline-add"><input id="status-custom" type="text" maxlength="60" placeholder="أو اكتب حاجة تانية…">' +
        '<button class="btn btn-primary btn-sm" id="status-set">حدد</button></div>' +
      "</div>";

    var dayHtml =
      '<div class="card day">' +
        '<div class="row-item"><div class="row between" style="margin-bottom:8px"><span class="muted small">مزاجي اليوم</span>' +
          '<span class="small">' + (moodTheirs ? "مزاجه: " + esc(moodTheirs) : '<span class="muted">لسه محددش</span>') + "</span></div>" +
          '<div class="chips" id="mood-chips"></div></div>' +
        '<div class="row-item"><div class="muted small" style="margin-bottom:6px">سؤال اليوم</div>' +
          '<div class="qtext">' + esc(pick(QUESTIONS)) + "</div>" +
          '<button class="btn ' + (answered ? "btn-soft" : "btn-primary") + ' btn-block" id="go-q">' + (answered ? "شوف الإجابات" : "جاوب") + "</button></div>" +
        '<div class="row-item"><div class="row between"><span class="muted small">امتنان النهاردة</span>' +
          '<span class="small">' + (grMine ? "كتبته ✓" : '<span class="muted">لسه</span>') + "</span></div>" +
          (grMine ? '<div style="margin-top:6px">' + esc(grMine.text) + "</div>" : '<button class="btn btn-soft btn-block" id="go-gr" style="margin-top:8px">اكتب حاجة بشكر عليها</button>') + "</div>" +
        '<div class="row-item"><div class="row between"><span class="muted small">عدّاد استغفارنا</span>' +
          '<span class="pg-count"><span id="hp-cnt-n">' + arNum(cntTotal) + "</span> مرة</span></div>" +
          '<button class="btn btn-soft btn-block" id="hp-cnt" style="margin-top:8px">+ ١</button></div>' +
      "</div>";

    $("#page").innerHTML =
      duoHtml +
      (togetherText() ? '<div class="hello">' + togetherText() + "</div>" : "") +
      nudgeHtml +
      focusHtml +
      wirdHtml +
      ayahCard +
      duaCard +
      '<details class="card more"><summary class="more-sum">حاجات تانية</summary><div class="more-body">' +
        chipsHtml + dayHtml + cd + memHtml +
        '<div class="sec-title">أقرب مواعيد</div>' + datesHtml +
      "</div></details>";

    if ($("#go-mem")) $("#go-mem").addEventListener("click", function () { go("album"); });
    if ($("#go-wird")) $("#go-wird").addEventListener("click", function () { go("wird"); });
    if ($("#go-ayah")) $("#go-ayah").addEventListener("click", function () { go("ayah"); });
    if ($("#nudge-ok")) $("#nudge-ok").addEventListener("click", async function () {
      var b = $("#nudge-ok"); if (b) b.disabled = true;
      await sb.from("nudges").update({ seen_at: new Date().toISOString() }).eq("id", nuRow.id);
      var c = document.querySelector(".nudge-card"); if (c) c.remove();
      updateBell();
    });
    if ($("#hp")) {
      $$("#hp .pray").forEach(function (b) {
        b.addEventListener("click", async function () {
          b.classList.toggle("on");
          var on = b.classList.contains("on");
          var mk = b.querySelector(".pmark"); if (mk) mk.textContent = on ? "✓" : "";
          await togglePrayer(b.getAttribute("data-p"));
        });
      });
    }
    if ($("#hp-cnt")) $("#hp-cnt").addEventListener("click", async function () {
      var b = $("#hp-cnt"); b.disabled = true;
      try {
        var r = await sb.rpc("bump_counter", { p_kind: "istighfar" });
        var row = Array.isArray(r.data) ? r.data[0] : r.data;
        var el = $("#hp-cnt-n"); if (el && row) el.textContent = arNum(row.total);
      } catch (e) {}
      b.disabled = false;
    });
    var chips = $("#chips");
    function paintStatus(expanded) {
      chipRow(chips, PRESETS, function (p) { return S.profile.status_text === p; }, "s", sIco, expanded);
      Array.prototype.forEach.call(chips.children, function (b) {
        if (b.id === "chip-more-s") { b.addEventListener("click", function () { paintStatus(!expanded); }); return; }
        b.addEventListener("click", function () { setStatus(b.getAttribute("data-s")); });
      });
    }
    paintStatus(false);
    $("#status-set").addEventListener("click", function () { setStatus($("#status-custom").value); });
    $("#status-custom").addEventListener("keydown", function (e) { if (e.key === "Enter") setStatus(e.target.value); });

    var mc = $("#mood-chips");
    var moodLabels = MOODS.map(function (o) { return o.k + " " + o.t; });
    function paintMood(expanded) {
      chipRow(mc, moodLabels, function (v) { return moodMine === v; }, "m", null, expanded);
      Array.prototype.forEach.call(mc.children, function (b) {
        if (b.id === "chip-more-m") { b.addEventListener("click", function () { paintMood(!expanded); }); return; }
        b.addEventListener("click", function () { setMood(b.getAttribute("data-m")); });
      });
    }
    paintMood(false);

    var gq = $("#go-q"); if (gq) gq.addEventListener("click", function () { go("question"); });
    var ggr = $("#go-gr"); if (ggr) ggr.addEventListener("click", function () { go("gratitude"); });
    var gcd = $("#go-cd"); if (gcd) gcd.addEventListener("click", function () { go("countdown"); });
  }

  async function setStatus(text) {
    var t = (text || "").trim();
    if (!t) return toast("اكتب حاجة الأول");
    var now = new Date().toISOString();
    var r = await sb.from("profiles").update({ status_text: t, status_at: now }).eq("id", S.user.id);
    if (r.error) return toast("مش اتحفظ: " + r.error.message);
    S.profile.status_text = t; S.profile.status_at = now;
    toast("حالتك بقت: " + t);
    refresh();
  }
  async function setMood(v) {
    var r = await sb.from("moods").upsert({ couple_id: S.couple.id, user_id: S.user.id, day: todayKey(), mood: v }, { onConflict: "couple_id,user_id,day" });
    if (r.error) return toast("مش اتحفظ: " + r.error.message);
    refresh();
  }

  async function renderHub() {
    var res = await Promise.all([
      sb.from("items").select("kind,done").eq("couple_id", S.couple.id),
      sb.from("notes").select("id", { count: "exact", head: true }).eq("couple_id", S.couple.id),
      sb.from("photos").select("id", { count: "exact", head: true }).eq("couple_id", S.couple.id)
    ]);
    var items = res[0], notes = res[1], photos = res[2];
    var counts = {};
    (items.data || []).forEach(function (it) {
      counts[it.kind] = counts[it.kind] || { total: 0, open: 0 };
      counts[it.kind].total++;
      if (!it.done) counts[it.kind].open++;
    });
    function cnt(k) {
      var c = counts[k];
      if (!c) return "لسه فاضية";
      if (c.open === 0) return "خلصتوا كله";
      if (c.open === 1) return "فيه حاجة واحدة مفتوحة";
      return "فيه " + c.open + " حاجات مفتوحة";
    }
    function row(ico, title, sub, nav, kind) {
      return '<button class="hrow" data-nav2="' + nav + '"' + (kind ? ' data-kind="' + kind + '"' : "") + ">" +
        '<span class="hico">' + ico + "</span>" +
        '<span class="ht">' + esc(title) + '</span><span class="hs">' + esc(sub) + "</span>" +
        '<span class="hchev">›</span></button>';
    }
    var groups = [
      { t: "اليوم", rows: [
        row(sIco(S.profile.status_text), "حالتي دلوقتي", S.profile.status_text || "مش محدد", "status"),
        row("🙂", "مزاجي", "مزاجك ومزاجه", "mood"),
        row("💭", "سؤال اليوم", "سؤال كل يوم", "question"),
        row("🤍", "امتنان", "شكراً على…", "gratitude")
      ] },
      { t: "بينكم", rows: [
        row("💌", "افتكرتك", "رسالة جاهزة بضغطة", "nudge"),
        row("🔔", "ذكرني", "فكّره يصلي أو يقرا", "remind"),
        row("🕊️", "دعوتنا", "دعوة كل واحد للتاني", "dua"),
        row("📿", "عدّاد استغفارنا", "عدّاد واحد للاتنين", "counter")
      ] },
      { t: "ألعابنا", games: [
        row("🔗", "وصّل الآية", "٥ أسئلة من المصحف", "verse"),
        row("🃏", "ذاكرة الأذكار", "طابق نص الذكر", "memory"),
        row("🏁", "سباق الورد", "مين خلّص ورده الأول", "wirdrace"),
        row("🔤", "كلمة و آيتها", "اختار الآية اللي فيها الكلمة", "wordgame")
      ] },
      { t: "حاجاتنا", rows: [
        row("📝", "ملاحظات", (notes.count || 0) ? notes.count + " ملاحظة" : "لسه فاضية", "notes"),
        row("✅", "قايمة مشتركة", cnt("todo"), "items", "todo"),
        row("📷", "الألبوم", (photos.count || 0) ? photos.count + " صورة" : "لسه مفيش صور", "album"),
        row("📖", "المصحف", "١١٤ سورة · بحث", "quran"),
        row("🤲", "أذكاري", "صباح و مساء و نوم", "adhkar"),
        row("🏠", "حصالة", "هدفنا و اللي حوشناه", "piggy"),
        row("🧠", "الكويز", "أسئلة عن بعض", "quiz")
      ] }
    ];
    $("#page").innerHTML = groups.map(function (g) {
      if (g.games) {
        return '<details class="hgames"><summary class="hrow"><span class="hico">🎮</span><span class="ht">ألعابنا</span>' +
          '<span class="hs">' + arNum(g.games.length) + ' ألعاب بينكم</span><span class="hchev">›</span></summary>' +
          g.games.join("") + "</details>";
      }
      return '<div class="hsec">' + esc(g.t) + '</div><div class="hgroup">' + g.rows.join("") + "</div>";
    }).join("");
    $$("#page .hrow").forEach(function (b) {
      b.addEventListener("click", function () { go(b.getAttribute("data-nav2"), b.getAttribute("data-kind")); });
    });
  }

  async function renderItems(kind) {
    var cfg = KINDS[kind];
    var r = await sb.from("items").select("*").eq("couple_id", S.couple.id).eq("kind", kind).order("created_at", { ascending: false }).limit(200);
    var rows = (r.data || []).slice().sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0); });
    var intro = rows.length < 3
      ? '<div class="card intro"><div class="intro-ico">' + cfg.ico + '</div><h2>' + esc(cfg.t) + '</h2>' +
        '<p class="muted small">' + esc(cfg.sub) + '، وكل حاجة بتضيفها هنا بتظهر لشريكك على طول.</p>' +
        (rows.length ? "" : '<p class="muted small">ابدأ بالخانة اللي تحت: اكتب أول حاجة واضغط ‎+‎.</p>') + "</div>"
      : "";
    var list = rows.length ? '<div class="list">' + rows.map(function (it) {
      var meta = [];
      if (it.due_date) meta.push(fmtDate(it.due_date));
      if (cfg.progress) meta.push(it.progress + "%");
      var right = cfg.check
        ? '<button class="tick" data-tick="' + it.id + '">' + (it.done ? "✓" : "") + "</button>"
        : '<span style="font-size:15px">🎯</span>';
      return '<div class="li ' + (it.done ? "done" : "") + '" data-id="' + it.id + '">' + right +
        '<div class="txt"><div class="tt">' + esc(it.title) + "</div>" +
        (meta.length ? '<div class="ts">' + esc(meta.join(" · ")) + "</div>" : "") +
        (cfg.progress ? '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, it.progress)) + '%"></i></div>' : "") +
        "</div>" + '<button class="xbtn" data-del="' + it.id + '">×</button></div>';
    }).join("") + "</div>" : "";

    $("#page").innerHTML = intro + list +
      '<div class="addbar"><input id="item-input" type="text" maxlength="120" placeholder="' + esc(cfg.ph) + '">' +
      (cfg.date ? '<input id="item-date" type="date" style="max-width:130px;background:#fff">' : "") +
      '<button class="round" id="item-add">+</button></div>';

    $("#item-add").addEventListener("click", function () { addItem(kind); });
    $("#item-input").addEventListener("keydown", function (e) { if (e.key === "Enter") addItem(kind); });
    $$("#page [data-tick]").forEach(function (b) {
      b.addEventListener("click", async function (ev) {
        ev.stopPropagation();
        var id = Number(b.getAttribute("data-tick"));
        var row = rows.find(function (x) { return x.id === id; });
        await sb.from("items").update({ done: !row.done, updated_at: new Date().toISOString() }).eq("id", id);
        refresh();
      });
    });
    $$("#page [data-del]").forEach(function (b) {
      b.addEventListener("click", async function (ev) {
        ev.stopPropagation();
        if (!confirm("هتتشال من عندكم انتو الاتنين. تحب تكمل؟")) return;
        await sb.from("items").delete().eq("id", Number(b.getAttribute("data-del")));
        refresh();
      });
    });
    if (cfg.progress) {
      $$("#page .li").forEach(function (el) {
        el.addEventListener("click", function () {
          var id = Number(el.getAttribute("data-id"));
          openEdit(rows.find(function (x) { return x.id === id; }), kind);
        });
      });
    }
  }
  async function addItem(kind) {
    var input = $("#item-input"), v = input.value.trim();
    if (!v) return;
    var body = { couple_id: S.couple.id, kind: kind, title: v, created_by: S.user.id };
    var dEl = $("#item-date");
    if (dEl && dEl.value) body.due_date = dEl.value;
    var r = await sb.from("items").insert(body);
    if (r.error) return toast("مش اتضافت: " + r.error.message);
    input.value = ""; if (dEl) dEl.value = "";
    refresh();
  }
  function openEdit(it, kind) {
    var cfg = KINDS[kind];
    var html = '<div class="sheet" id="edit-sheet"><div class="sheet-body">' +
      '<div class="sheet-head"><span></span><strong>' + esc(cfg.t) + '</strong><button class="btn btn-link" id="edit-close">تم</button></div>' +
      '<label class="field"><span>الاسم</span><input id="edit-title" type="text" value="' + esc(it.title) + '"></label>';
    if (cfg.date) html += '<label class="field"><span>التاريخ</span><input id="edit-date" type="date" value="' + (it.due_date || "") + '"></label>';
    if (cfg.progress) html += '<label class="field"><span>التقدم: <b id="pv">' + it.progress + '%</b></span><input id="edit-prog" type="range" min="0" max="100" step="5" value="' + it.progress + '"></label>';
    html += '<button class="btn btn-primary btn-block" id="edit-save">حفظ</button></div></div>';
    var div = document.createElement("div");
    div.innerHTML = html;
    document.body.appendChild(div.firstChild);
    var sheet = $("#edit-sheet");
    var prog = $("#edit-prog");
    if (prog) prog.addEventListener("input", function () { $("#pv").textContent = prog.value + "%"; });
    $("#edit-close").addEventListener("click", function () { sheet.remove(); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.remove(); });
    $("#edit-save").addEventListener("click", async function () {
      var upd = { title: $("#edit-title").value.trim() || it.title, updated_at: new Date().toISOString() };
      var d = $("#edit-date"); if (d) upd.due_date = d.value || null;
      if (prog) upd.progress = Number(prog.value);
      var r = await sb.from("items").update(upd).eq("id", it.id);
      if (r.error) return toast("مش اتحفظ: " + r.error.message);
      sheet.remove(); refresh();
    });
  }

  function renderStatusPage() {
    $("#page").innerHTML = '<div class="card"><div class="cd-label">أنا دلوقتي</div>' +
      '<div class="status-big">' + esc(sLabel(S.profile.status_text)) + "</div>" +
      '<div class="chips" id="chips"></div>' +
      '<div class="inline-add"><input id="status-custom" type="text" maxlength="60" placeholder="أو اكتب حاجة تانية…">' +
      '<button class="btn btn-primary btn-sm" id="status-set">حدد</button></div></div>' +
      '<div class="card tight"><div class="row between"><span class="muted small">' + esc((S.partner && S.partner.display_name) || "شريكك") + " دلوقتي</span><span>" + statusLine() + "</span></div></div>";
    var chips = $("#chips");
    chips.innerHTML = PRESETS.map(function (p) { return '<button class="chip' + (S.profile.status_text === p ? " on" : "") + '" data-s="' + esc(p) + '">' + sIco(p) + " " + esc(p) + "</button>"; }).join("");
    Array.prototype.forEach.call(chips.children, function (b) { b.addEventListener("click", function () { setStatus(b.getAttribute("data-s")); }); });
    $("#status-set").addEventListener("click", function () { setStatus($("#status-custom").value); });
  }

  async function renderMoodPage() {
    var m = await moodsToday();
    var mine = m.mine ? m.mine.mood : "";
    $("#page").innerHTML = '<div class="card"><div class="cd-label">مزاجي النهاردة</div>' +
      '<div class="status-big">' + (mine ? esc(mine) : "لسه محددتش") + "</div>" +
      '<div class="chips" id="mood-chips"></div></div>' +
      '<div class="card tight"><div class="row between"><span class="muted small">' + esc((S.partner && S.partner.display_name) || "شريكك") + "</span>" +
      '<span>' + (m.theirs ? esc(m.theirs.mood) : '<span class="muted">لسه محددش</span>') + "</span></div></div>";
    var mc = $("#mood-chips");
    mc.innerHTML = MOODS.map(function (o) {
      var v = o.k + " " + o.t;
      return '<button class="chip' + (mine === v ? " on" : "") + '" data-m="' + esc(v) + '">' + o.k + " " + esc(o.t) + "</button>";
    }).join("");
    Array.prototype.forEach.call(mc.children, function (b) { b.addEventListener("click", function () { setMood(b.getAttribute("data-m")); }); });
  }

  async function renderQuestionPage() {
    var q = pick(QUESTIONS);
    var r = await sb.from("daily_answers").select("user_id,answer").eq("couple_id", S.couple.id).eq("day", todayKey());
    var rows = r.data || [];
    var mine = rows.find(function (x) { return x.user_id === S.user.id; });
    var theirs = rows.find(function (x) { return x.user_id !== S.user.id; });
    var html = '<div class="card"><div class="cd-label">سؤال النهاردة</div><div style="font-weight:600;font-size:17px;margin-bottom:12px">' + esc(q) + "</div>";
    if (!mine) {
      html += '<textarea id="q-input" rows="3" placeholder="اكتب إجابتك…"></textarea><button class="btn btn-primary btn-block" id="q-save">ابعتها</button>';
      if (theirs) {
        html += '<div class="muted small" style="margin-top:14px">' + esc((S.partner && S.partner.display_name) || "شريكك") + " جاوب:</div>";
        html += "<div>" + esc(theirs.answer) + "</div>";
      }
    } else {
      html += '<div class="muted small">إجابتك</div><div style="margin-bottom:6px">' + esc(mine.answer) + "</div>";
      html += '<div class="muted small" style="margin-top:12px">' + esc((S.partner && S.partner.display_name) || "شريكك") + "</div>";
      html += theirs ? "<div>" + esc(theirs.answer) + "</div>" : '<div class="muted">مستنيينه يجاوب…</div>';
    }
    html += "</div>";
    $("#page").innerHTML = html;
    if (!mine) {
      $("#q-save").addEventListener("click", async function () {
        var v = $("#q-input").value.trim();
        if (!v) return toast("اكتب إجابتك الأول");
        var res = await sb.from("daily_answers").upsert({ couple_id: S.couple.id, user_id: S.user.id, day: todayKey(), answer: v }, { onConflict: "couple_id,user_id,day" });
        if (res.error) return toast("مش اتحفظت: " + res.error.message);
        toast("وصلت"); refresh();
      });
    }
  }

  async function renderGratitudePage() {
    var r = await sb.from("gratitude").select("user_id,text").eq("couple_id", S.couple.id).eq("day", todayKey());
    var rows = r.data || [];
    var mine = rows.find(function (x) { return x.user_id === S.user.id; });
    var theirs = rows.find(function (x) { return x.user_id !== S.user.id; });
    $("#page").innerHTML = '<div class="card"><div class="cd-label">امتنان النهاردة</div>' +
      '<div class="muted small" style="margin-bottom:8px">شكراً على…</div>' +
      '<textarea id="gr-input" rows="3" placeholder="اكتب حاجة بشكر عليها النهاردة">' + (mine ? esc(mine.text) : "") + "</textarea>" +
      '<button class="btn btn-primary btn-block" id="gr-save">' + (mine ? "تعديل" : "حفظ") + "</button></div>" +
      '<div class="card tight"><div class="muted small">' + esc((S.partner && S.partner.display_name) || "شريكك") + "</div>" +
      (theirs ? "<div>" + esc(theirs.text) + "</div>" : '<div class="muted">لسه مكتبش حاجة</div>') + "</div>";
    $("#gr-save").addEventListener("click", async function () {
      var v = $("#gr-input").value.trim();
      if (!v) return toast("اكتب حاجة");
      var res = await sb.from("gratitude").upsert({ couple_id: S.couple.id, user_id: S.user.id, day: todayKey(), text: v }, { onConflict: "couple_id,user_id,day" });
      if (res.error) return toast("مش اتحفظ: " + res.error.message);
      toast("اتحفظ"); refresh();
    });
  }

  async function renderNotes() {
    var r = await sb.from("notes").select("id,title,body,updated_at").eq("couple_id", S.couple.id).order("updated_at", { ascending: false }).limit(100);
    var rows = r.data || [];
    var intro = rows.length < 3
      ? '<div class="card intro"><div class="intro-ico">📝</div><h2>ملاحظات</h2>' +
        '<p class="muted small">مساحة للكلام المكتوب: حاجة عايزين تفتكروها، فكرة، أو رسالة لبعض.</p>' +
        (rows.length ? "" : '<p class="muted small">اضغط ‎+‎ تحت واكتب أول ملاحظة، وهتظهر عند شريكك على طول.</p>') + "</div>"
      : "";
    var list = rows.length ? '<div class="list">' + rows.map(function (n) {
      return '<div class="li" data-note="' + n.id + '"><div class="txt"><div class="tt">' + esc(n.title || "بدون عنوان") + "</div>" +
        '<div class="ts">' + esc((n.body || "").slice(0, 80)) + "</div></div>" +
        '<button class="xbtn" data-ndel="' + n.id + '">×</button></div>';
    }).join("") + "</div>" : "";
    $("#page").innerHTML = intro + list + '<div class="addbar"><input id="note-new" type="text" placeholder="ملاحظة جديدة…"><button class="round" id="note-add">+</button></div>';
    $("#note-add").addEventListener("click", newNote);
    $("#note-new").addEventListener("keydown", function (e) { if (e.key === "Enter") newNote(); });
    $$("#page [data-note]").forEach(function (el) {
      el.addEventListener("click", function () {
        openNote(rows.find(function (x) { return x.id === Number(el.getAttribute("data-note")); }));
      });
    });
    $$("#page [data-ndel]").forEach(function (b) {
      b.addEventListener("click", async function (ev) {
        ev.stopPropagation();
        await sb.from("notes").delete().eq("id", Number(b.getAttribute("data-ndel")));
        refresh();
      });
    });
  }
  async function newNote() {
    var t = $("#note-new").value.trim();
    if (!t) return;
    var r = await sb.from("notes").insert({ couple_id: S.couple.id, title: t, body: "", created_by: S.user.id }).select().single();
    if (r.error) return toast("مش اتعملت: " + r.error.message);
    refresh(); openNote(r.data);
  }
  function openNote(n) {
    var html = '<div class="sheet" id="note-sheet"><div class="sheet-body">' +
      '<div class="sheet-head"><button class="btn btn-link" id="note-cancel">إلغاء</button><strong>ملاحظة</strong>' +
      '<button class="btn btn-link" id="note-save">حفظ</button></div>' +
      '<input id="note-title" class="note-title" type="text" value="' + esc(n.title) + '" placeholder="عنوان">' +
      '<textarea id="note-body" class="note-body" placeholder="اكتب هنا…">' + esc(n.body) + "</textarea></div></div>";
    var d = document.createElement("div"); d.innerHTML = html; document.body.appendChild(d.firstChild);
    var sheet = $("#note-sheet");
    $("#note-cancel").addEventListener("click", function () { sheet.remove(); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.remove(); });
    $("#note-save").addEventListener("click", async function () {
      var r = await sb.from("notes").update({
        title: $("#note-title").value.trim() || "بدون عنوان",
        body: $("#note-body").value, updated_at: new Date().toISOString()
      }).eq("id", n.id);
      if (r.error) return toast("مش اتحفظ: " + r.error.message);
      sheet.remove(); toast("اتحفظت"); refresh();
    });
  }

  function compress(file) {
    return new Promise(function (resolve) {
      if (!file.type || file.type.indexOf("image/") !== 0 || file.type === "image/gif") return resolve(file);
      createImageBitmap(file).then(function (bmp) {
        var max = 1600, scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
        var w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
        var c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(bmp, 0, 0, w, h);
        c.toBlob(function (b) { resolve(b || file); }, "image/jpeg", 0.82);
      }).catch(function () { resolve(file); });
    });
  }
  async function renderAlbum() {
    var r = await sb.from("photos").select("id,storage_path,created_at").eq("couple_id", S.couple.id).order("created_at", { ascending: false }).limit(60);
    var rows = r.data || [];
    var urls = {};
    if (rows.length) {
      var s = await sb.storage.from("photos").createSignedUrls(rows.map(function (x) { return x.storage_path; }), 3600);
      (s.data || []).forEach(function (x) { if (x.signedUrl) urls[x.path] = x.signedUrl; });
    }
    var grid = rows.length ? '<div class="album">' + rows.map(function (p) {
      return '<figure data-id="' + p.id + '">' + (urls[p.storage_path] ? '<img src="' + urls[p.storage_path] + '" alt="" loading="lazy">' : "") +
        '<button class="rm" data-rm="' + p.id + '">×</button></figure>';
    }).join("") + "</div>" : '<div class="card empty">مفيش صور لسه</div>';
    $("#page").innerHTML = '<label class="btn btn-primary btn-block upload">ضيف صورة<input id="photo-input" type="file" accept="image/*" hidden></label>' + grid;
    $("#photo-input").addEventListener("change", async function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = "";
      if (!file) return;
      toast("بنرفع الصورة…");
      var blob = await compress(file);
      var path = S.couple.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
      var up = await sb.storage.from("photos").upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false });
      if (up.error) return toast("مش اترفعت: " + up.error.message);
      var ins = await sb.from("photos").insert({ couple_id: S.couple.id, storage_path: path, created_by: S.user.id });
      if (ins.error) return toast("مش اتسجلت: " + ins.error.message);
      refresh();
    });
    $$("#page [data-rm]").forEach(function (b) {
      b.addEventListener("click", async function (ev) {
        ev.stopPropagation();
        var id = Number(b.getAttribute("data-rm"));
        var row = rows.find(function (x) { return x.id === id; });
        await sb.storage.from("photos").remove([row.storage_path]);
        await sb.from("photos").delete().eq("id", id);
        refresh();
      });
    });
  }


  /* ---------- صلواتنا ---------- */
  var PRAYERS = [
    { k: "fajr", t: "الفجر" }, { k: "dhuhr", t: "الظهر" }, { k: "asr", t: "العصر" },
    { k: "maghrib", t: "المغرب" }, { k: "isha", t: "العشاء" }
  ];
  function pCount(row) {
    if (!row) return 0;
    return PRAYERS.filter(function (p) { return row[p.k]; }).length;
  }
  function dayKeyOf(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function streakFrom(set) {
    var d = new Date(), n = 0;
    if (!set[dayKeyOf(d)]) d.setDate(d.getDate() - 1);
    for (var i = 0; i < 400; i++) {
      if (!set[dayKeyOf(d)]) break;
      n++; d.setDate(d.getDate() - 1);
    }
    return n;
  }
  function streakText(n) {
    if (!n) return "";
    if (n === 1) return "مستمر يوم";
    if (n === 2) return "مستمر يومين";
    if (n <= 10) return "مستمر " + arNum(n) + " أيام";
    return "مستمر " + arNum(n) + " يوم";
  }
  async function prayersData() {
    var res = await Promise.all([
      sb.from("prayers").select("*").eq("couple_id", S.couple.id).eq("day", todayKey()),
      sb.from("prayers").select("user_id,day,fajr,dhuhr,asr,maghrib,isha").eq("couple_id", S.couple.id).order("day", { ascending: false }).limit(200)
    ]);
    var rows = (res[0] && res[0].data) || [];
    var full = {};
    ((res[1] && res[1].data) || []).forEach(function (r) {
      if (pCount(r) < 5) return;
      (full[r.user_id] = full[r.user_id] || {})[String(r.day).slice(0, 10)] = 1;
    });
    return {
      mine: rows.filter(function (x) { return x.user_id === S.user.id; })[0] || null,
      theirs: rows.filter(function (x) { return x.user_id !== S.user.id; })[0] || null,
      meStreak: streakFrom(full[S.user.id] || {}),
      themStreak: S.partner ? streakFrom(full[S.partner.id] || {}) : 0
    };
  }
  function prayerGrid(row, mine, cls) {
    return '<div class="pgrid' + (cls ? " " + cls : "") + '">' + PRAYERS.map(function (p) {
      var on = !!(row && row[p.k]);
      return '<button class="pray' + (on ? " on" : "") + '" data-p="' + p.k + '"' + (mine ? "" : " disabled") + ">" +
        '<span class="pmark">' + (on ? "✓" : "") + '</span><span class="pt">' + p.t + "</span></button>";
    }).join("") + "</div>";
  }
  async function togglePrayer(key) {
    try {
      var g = await sb.from("prayers").select("*").eq("user_id", S.user.id).eq("day", todayKey()).maybeSingle();
      var cur = g.data || {};
      var row = { user_id: S.user.id, couple_id: S.couple.id, day: todayKey(), updated_at: new Date().toISOString() };
      row[key] = !cur[key];
      var up = await sb.from("prayers").upsert(row, { onConflict: "user_id,day" });
      if (up.error) { toast("مش اتحفظ"); return false; }
      return true;
    } catch (e) { toast("مش اتحفظ"); return false; }
  }
  async function renderPrayers() {
    var d = await prayersData();
    var pname = (S.partner && S.partner.display_name) || "شريكك";
    var me = {};
    PRAYERS.forEach(function (p) { me[p.k] = !!(d.mine && d.mine[p.k]); });
    function countText() { return arNum(pCount(me)) + " من 5"; }
    $("#page").innerHTML =
      '<div class="card"><div class="row between"><div class="tt" style="font-weight:600">أنا</div>' +
        '<div class="pg-count"><span id="pme-n">' + countText() + "</span>" +
        (d.meStreak ? ' <span class="muted">· ' + streakText(d.meStreak) + "</span>" : "") + "</div></div>" +
        '<div id="pme">' + prayerGrid(me, true) + "</div></div>" +
      '<div class="card"><div class="row between"><div class="tt" style="font-weight:600">' + esc(pname) + "</div>" +
        '<div class="pg-count">' + arNum(pCount(d.theirs)) + " من 5" +
        (d.themStreak ? ' <span class="muted">· ' + streakText(d.themStreak) + "</span>" : "") + "</div></div>" +
        prayerGrid(d.theirs, false) + "</div>" +
      '<div class="card"><div class="muted small">بضغطة على كل صلاة صليتها النهاردة، وكل واحد بيشوف صلوات التاني من غير كلام. مفيش تعليق ولا تقييم، ولو غلطت اضغط تاني تتشال.</div></div>';
    $$("#pme .pray").forEach(function (b) {
      b.addEventListener("click", async function () {
        var k = b.getAttribute("data-p");
        me[k] = !me[k];
        b.classList.toggle("on", me[k]);
        var mk = b.querySelector(".pmark"); if (mk) mk.textContent = me[k] ? "✓" : "";
        var n = $("#pme-n"); if (n) n.textContent = countText();
        var ok = await togglePrayer(k);
        if (!ok) {
          me[k] = !me[k];
          b.classList.toggle("on", me[k]);
          if (mk) mk.textContent = me[k] ? "✓" : "";
          var n2 = $("#pme-n"); if (n2) n2.textContent = countText();
        }
      });
    });
  }

  /* ---------- افتكرتك / ذكرني ---------- */
  var MEMOS = ["افتكرتك 🤍", "وحشتني", "بتوحشني", "بحبك", "ربنا يخليك ليا", "عايز أطمن عليك", "فاكر أيامنا", "يلا نتكلم شوية", "نفسي أشوفك"];
  var REMINDS = [
    { k: "pray", t: "فكّره يصلي", ico: "🤲", label: "ذكرك تصلي 🤲" },
    { k: "wird", t: "فكّره يقرا ورده", ico: "📿", label: "ذكرك تقرا وردك 📿" }
  ];
  var lastNudge = 0;
  async function sendNudge(kind, label) {
    if (!S.partner) { toast("لسه مفيش شريك"); return false; }
    if (Date.now() - lastNudge < 40000) { toast("استنى شوية قبل ما تبعت تاني"); return false; }
    try {
      var r = await sb.from("nudges").insert({ couple_id: S.couple.id, from_user: S.user.id, to_user: S.partner.id, kind: kind, label: label });
      if (r.error) { toast("مش اتبعتت"); return false; }
      lastNudge = Date.now();
      toast("وصلت ✓");
      return true;
    } catch (e) { toast("مش اتبعتت"); return false; }
  }
  async function renderNudge() {
    var pname = (S.partner && S.partner.display_name) || "شريكك";
    $("#page").innerHTML =
      '<div class="card"><div class="muted small">اختار حاجة جاهزة تبعتها لـ' + esc(pname) + ' بضغطة، من غير أي كتابة. هتشوفها كارت جوه التطبيق.</div></div>' +
      '<div class="grid">' + MEMOS.map(function (m, i) {
        return '<button class="tile memo" data-m="' + i + '"><div class="ico">💌</div><div class="tt">' + esc(m) + "</div></button>";
      }).join("") + "</div>";
    $$("#page .memo").forEach(function (b) {
      b.addEventListener("click", function () { sendNudge("remember", MEMOS[Number(b.getAttribute("data-m"))]); });
    });
  }
  async function renderRemind() {
    var pname = (S.partner && S.partner.display_name) || "شريكك";
    var r = await sb.from("nudges").select("id,kind,label,created_at,from_user,to_user").eq("couple_id", S.couple.id).order("created_at", { ascending: false }).limit(8);
    var rows = (r.data || []).filter(function (x) { return x.kind !== "remember"; });
    $("#page").innerHTML =
      '<div class="card"><div class="muted small">تنبيه لطيف لـ' + esc(pname) + ' من غير كلام. بيظهرله جوه التطبيق و على الرئيسية، ومفيش إشعارات على الموبايل.</div>' +
        REMINDS.map(function (m, i) {
          return '<button class="btn btn-soft btn-block remind" data-r="' + i + '" style="margin-top:10px;text-align:start">' + m.ico + " " + esc(m.t) + "</button>";
        }).join("") + "</div>" +
      '<div class="sec-title">آخر التنبيهات</div>' +
      (rows.length ? '<div class="list">' + rows.map(function (x) {
        var mine = x.from_user === S.user.id;
        return '<div class="li"><div class="txt"><div class="tt">' + esc(x.label) + "</div>" +
          '<div class="ts">' + (mine ? "بعتها لـ" + esc(pname) : "من " + esc(pname)) + " · " + esc(relTime(x.created_at)) + "</div></div></div>";
      }).join("") + "</div>" : '<div class="card empty">لسه مفيش تنبيهات</div>');
    $$("#page .remind").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = REMINDS[Number(b.getAttribute("data-r"))];
        sendNudge(m.k, m.label).then(function (ok) { if (ok) renderRemind(); });
      });
    });
  }

  /* ---------- عدّاد استغفارنا ---------- */
  async function counterRow() {
    var r = await sb.from("counters").select("total,today_day,today_count").eq("couple_id", S.couple.id).eq("kind", "istighfar").maybeSingle();
    var d = r.data || { total: 0, today_count: 0, today_day: null };
    var today = (String(d.today_day || "").slice(0, 10) === todayKey()) ? d.today_count : 0;
    return { total: d.total || 0, today: today };
  }
  async function renderCounter() {
    var c = await counterRow();
    $("#page").innerHTML =
      '<div class="card center cnt-card">' +
        '<div class="cnt-num" id="cnt-n">' + arNum(c.total) + "</div>" +
        '<div class="muted small">مرة · عدّاد واحد للاتنين</div>' +
        '<div class="muted small" style="margin-top:4px">النهاردة: <span id="cnt-t">' + arNum(c.today) + "</span></div>" +
        '<button class="btn btn-primary btn-block" id="cnt-add" style="margin-top:16px">+ ١</button>' +
      "</div>" +
      '<div class="card"><div class="muted small">كل واحد بيزوّد من عنده، والرقم اللي بتشوفوه واحد. بيتصفّر «النهاردة» كل يوم، والإجمالي بيفضل.</div></div>';
    var t = c.today;
    $("#cnt-add").addEventListener("click", async function () {
      var b = $("#cnt-add"); if (b) b.disabled = true;
      try {
        var r = await sb.rpc("bump_counter", { p_kind: "istighfar" });
        if (r.error || !r.data) { toast("مش اتحفظ"); if (b) b.disabled = false; return; }
        var row = Array.isArray(r.data) ? r.data[0] : r.data;
        var n = $("#cnt-n"); if (n) n.textContent = arNum(row.total);
        t = (String(row.today_day || "").slice(0, 10) === todayKey()) ? row.today_count : 1;
        var tt = $("#cnt-t"); if (tt) tt.textContent = arNum(t);
      } catch (e) { toast("مش اتحفظ"); }
      if (b) b.disabled = false;
    });
  }

  /* ---------- آية اليوم ---------- */
  var AYAT = [
    [13, 28, "طمأنينة"], [2, 286, "طمأنينة"], [94, 5, "طمأنينة"], [3, 139, "طمأنينة"], [2, 152, "طمأنينة"],
    [2, 186, "قرب من الله"], [50, 16, "قرب من الله"], [40, 60, "قرب من الله"], [51, 56, "قرب من الله"], [23, 118, "قرب من الله"],
    [2, 153, "صبر"], [103, 3, "صبر"], [31, 17, "صبر"], [8, 46, "صبر"],
    [65, 3, "توفيق"], [2, 201, "توفيق"], [14, 7, "توفيق"], [55, 60, "توفيق"],
    [39, 53, "رحمة"], [21, 107, "رحمة"], [30, 21, "رحمة"], [25, 74, "رحمة"], [76, 9, "رحمة"], [49, 13, "رحمة"]
  ];
  async function ayahOfDay() {
    var idx = await qIndex();
    var pickIdx = ((dayIndex() % AYAT.length) + AYAT.length) % AYAT.length;
    var e = AYAT[pickIdx];
    var sn = e[0], a = e[1];
    var su = await qSurah(sn);
    var t = (su && su.ayahs[a - 1]) ? su.ayahs[a - 1].t : "";
    return { s: sn, a: a, t: t, name: idx.surahs[sn - 1].name, theme: e[2] };
  }
  async function renderAyah() {
    var av = await ayahOfDay();
    $("#page").innerHTML =
      '<div class="card"><div class="row between"><span class="muted small">آية اليوم — واحدة للاتنين</span><span class="badge">' + esc(av.theme) + '</span></div>' +
        '<div class="ayah-day-t" style="margin-top:10px">' + esc(av.t) + "</div>" +
        '<div class="muted small" style="margin-top:12px">سورة ' + esc(av.name) + " · آية " + arNum(av.a) + "</div>" +
        '<button class="btn btn-soft btn-block" id="go-s" style="margin-top:12px">افتحها في المصحف</button></div>' +
      '<div class="tiny">النص من api.alquran.cloud (المصحف العثماني) — ٦٢٣٦ آية، بتتغير كل يوم.</div>';
    $("#go-s").addEventListener("click", function () { S.jumpTo = av.a; go("surah", String(av.s)); });
  }

  /* ---------- دعوتنا ---------- */
  async function renderDua() {
    var r = await sb.from("duas").select("user_id,text,updated_at").eq("couple_id", S.couple.id);
    var rows = r.data || [];
    var mine = rows.filter(function (x) { return x.user_id === S.user.id; })[0];
    var theirs = rows.filter(function (x) { return x.user_id !== S.user.id; })[0];
    var pname = (S.partner && S.partner.display_name) || "شريكك";
    $("#page").innerHTML =
      '<div class="card"><div class="muted small">دعوتك لـ' + esc(pname) + "</div>" +
        '<textarea id="dua-in" rows="4" placeholder="اكتب دعوة من قلبك…">' + esc(mine ? mine.text : "") + "</textarea>" +
        '<button class="btn btn-primary btn-block" id="dua-save" style="margin-top:10px">حفظ الدعوة</button></div>' +
      '<div class="card"><div class="muted small">دعوة ' + esc(pname) + " ليك</div>" +
        (theirs && theirs.text ? '<div class="dua-text">' + esc(theirs.text) + "</div>" : '<div class="muted" style="margin-top:8px">لسه مفيش دعوة</div>') +
        (theirs && theirs.updated_at ? '<div class="tiny" style="padding:10px 0 0">' + esc(relTime(theirs.updated_at)) + "</div>" : "") +
      "</div>";
    $("#dua-save").addEventListener("click", async function () {
      var t = ($("#dua-in").value || "").trim();
      if (!t) return toast("اكتب الدعوة الأول");
      var up = await sb.from("duas").upsert({ couple_id: S.couple.id, user_id: S.user.id, text: t, updated_at: new Date().toISOString() }, { onConflict: "couple_id,user_id" });
      if (up.error) return toast("مش اتحفظت");
      toast("اتحفظت ✓");
      renderDua();
    });
  }

  /* ---------- وردنا المشترك ---------- */
  async function wirdSharedRow() {
    try {
      var r = await sb.from("wird_shared").select("*").eq("couple_id", S.couple.id).maybeSingle();
      return r.data || null;
    } catch (e) { return null; }
  }
  async function wirdBoth() {
    try {
      var r = await sb.from("wird").select("user_id,ayahs").eq("couple_id", S.couple.id).eq("day", todayKey());
      var rows = r.data || [];
      var m = rows.filter(function (x) { return x.user_id === S.user.id; })[0];
      var t = rows.filter(function (x) { return x.user_id !== S.user.id; })[0];
      return { mine: (m && m.ayahs) || 0, theirs: (t && t.ayahs) || 0 };
    } catch (e) { return { mine: 0, theirs: 0 }; }
  }
  async function wirdStart() {
    var sh = await wirdSharedRow();
    if (sh) return sh;
    var base = { couple_id: S.couple.id, surah: 1, ayah: 1, target: 5, updated_by: S.user.id, updated_at: new Date().toISOString() };
    try {
      var ins = await sb.from("wird_shared").insert(base).select().maybeSingle();
      return (ins && ins.data) || base;
    } catch (e) { return base; }
  }
  function advanceAyahs(idx, surah, ayah, n) {
    var s = surah, a = ayah;
    for (var i = 0; i < n; i++) {
      if (a + 1 > idx.surahs[s - 1].ayahs) {
        if (s >= 114) return { surah: 114, ayah: idx.surahs[113].ayahs };
        s++; a = 1;
      } else a++;
    }
    return { surah: s, ayah: a };
  }
  function collectAyahs(idx, surah, ayah, n) {
    var out = [], s = surah, a = ayah;
    for (var i = 0; i < n; i++) {
      out.push({ s: s, a: a });
      if (a + 1 > idx.surahs[s - 1].ayahs) { if (s < 114) { s++; a = 1; } } else a++;
    }
    return out;
  }

  /* ---------- حصالة ---------- */
  function money(n) {
    try { return Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 }) + " جنيه"; } catch (e) { return n + " جنيه"; }
  }
  async function piggyData() {
    var res = await Promise.all([
      sb.from("piggy_entries").select("id,user_id,amount,created_at").eq("couple_id", S.couple.id).order("created_at", { ascending: false }).limit(40),
      sb.from("piggy_goal").select("target").eq("couple_id", S.couple.id).maybeSingle()
    ]);
    var rows = (res[0] && res[0].data) || [];
    var total = rows.reduce(function (a, x) { return a + Number(x.amount || 0); }, 0);
    var target = Number(((res[1] && res[1].data) || {}).target || 50000);
    return { rows: rows, total: total, target: target };
  }
  async function renderPiggy() {
    var d = await piggyData();
    var pname = (S.partner && S.partner.display_name) || "شريكك";
    var pct = d.target > 0 ? Math.min(100, Math.round((d.total / d.target) * 100)) : 0;
    var left = Math.max(0, d.target - d.total);
    var log = d.rows.map(function (x) {
      var mine = x.user_id === S.user.id;
      return '<div class="li"><div class="txt"><div class="tt">' + (mine ? "أنا" : esc(pname)) + " · " + money(x.amount) + "</div>" +
        '<div class="ts">' + esc(relTime(x.created_at)) + "</div></div></div>";
    }).join("");
    $("#page").innerHTML =
      '<div class="card piggy-hero center">' +
        '<div class="muted small">حوشنا لحد دلوقتي</div>' +
        '<div class="piggy-num">' + money(d.total) + "</div>" +
        '<div class="bar" style="margin-top:14px"><i style="width:' + pct + '%"></i></div>' +
        '<div class="row between" style="margin-top:8px"><span class="muted small">' + arNum(pct) + "٪ من الهدف</span>" +
          '<span class="muted small">' + (left > 0 ? "فاضل " + money(left) : "وصلنا الهدف 🤍") + "</span></div>" +
      "</div>" +
      '<div class="card"><div class="muted small">ضيف اللي حوشته</div>' +
        '<div class="chips" id="pg-chips">' + [100, 250, 500, 1000].map(function (v) {
          return '<button class="chip" data-v="' + v + '">' + arNum(v) + "</button>";
        }).join("") + "</div>" +
        '<div class="inline-add" style="margin-top:10px"><input id="pg-in" type="number" inputmode="numeric" min="1" placeholder="مبلغ تاني…">' +
        '<button class="btn btn-primary btn-sm" id="pg-add">ضيف</button></div></div>' +
      '<div class="card"><div class="row between"><span class="muted small">هدفنا</span>' +
        '<span class="small">' + money(d.target) + "</span></div>" +
        '<div class="inline-add" style="margin-top:10px"><input id="pg-goal-in" type="number" inputmode="numeric" min="1" placeholder="غيّر الهدف…">' +
        '<button class="btn btn-soft btn-sm" id="pg-goal-save">حفظ</button></div></div>' +
      (d.rows.length
        ? '<div class="sec-title">سجل الحصالة</div><div class="list">' + log + "</div>"
        : '<div class="card empty">لسه محوشناش حاجة — أول مبلغ بيبدأ الحكاية</div>') +
      '<div class="tiny">تتبع بس — مفيش فلوس بتتحول ولا دفع حقيقي.</div>';
    function addAmount(v) {
      var n = Math.round(Number(v));
      if (!n || n <= 0) return toast("اكتب مبلغ أكبر من صفر");
      sb.from("piggy_entries").insert({ couple_id: S.couple.id, user_id: S.user.id, amount: n }).then(function (r) {
        if (r.error) return toast("مش اتحفظ");
        toast("اتحفظ ✓");
        renderPiggy();
      });
    }
    $$("#pg-chips .chip").forEach(function (b) {
      b.addEventListener("click", function () { addAmount(b.getAttribute("data-v")); });
    });
    $("#pg-add").addEventListener("click", function () { addAmount($("#pg-in").value); });
    $("#pg-goal-save").addEventListener("click", async function () {
      var v = Math.round(Number($("#pg-goal-in").value));
      if (!v || v <= 0) return toast("اكتب هدف أكبر من صفر");
      var up = await sb.from("piggy_goal").upsert({ couple_id: S.couple.id, target: v, updated_at: new Date().toISOString() }, { onConflict: "couple_id" });
      if (up.error) return toast("مش اتحفظ");
      toast("الهدف اتحدث ✓");
      renderPiggy();
    });
  }

  /* ---------- إشعارات ---------- */
  async function notifItems() {
    var pname = (S.partner && S.partner.display_name) || "شريكك";
    var out = [];
    try {
      var res = await Promise.all([
        sb.from("nudges").select("id,kind,label,created_at").eq("to_user", S.user.id).order("created_at", { ascending: false }).limit(30),
        sb.from("duas").select("user_id,text,updated_at").eq("couple_id", S.couple.id),
        sb.from("prayers").select("user_id,fajr,dhuhr,asr,maghrib,isha,updated_at").eq("couple_id", S.couple.id).eq("day", todayKey()),
        sb.from("wird").select("user_id,ayahs,updated_at").eq("couple_id", S.couple.id).eq("day", todayKey())
      ]);
      ((res[0] && res[0].data) || []).forEach(function (n) {
        out.push({ ts: n.created_at, ico: n.kind === "remember" ? "💌" : "🔔", t: n.label, s: "من " + pname });
      });
      var du = ((res[1] && res[1].data) || []).filter(function (x) { return x.user_id !== S.user.id && x.text; })[0];
      if (du) out.push({ ts: du.updated_at, ico: "🕊️", t: "دعوة من " + pname, s: du.text.length > 60 ? du.text.slice(0, 60) + "…" : du.text });
      var pr = ((res[2] && res[2].data) || []).filter(function (x) { return x.user_id !== S.user.id; })[0];
      if (pr && pCount(pr) > 0 && pr.updated_at) out.push({ ts: pr.updated_at, ico: "🕌", t: pname + " علّم صلواته النهاردة", s: arNum(pCount(pr)) + " من 5" });
      var wd = ((res[3] && res[3].data) || []).filter(function (x) { return x.user_id !== S.user.id; })[0];
      if (wd && wd.ayahs > 0 && wd.updated_at) out.push({ ts: wd.updated_at, ico: "📿", t: pname + " قرا من وردنا", s: arNum(wd.ayahs) + " آيات النهاردة" });
    } catch (e) {}
    out.sort(function (a, b) { return new Date(b.ts).getTime() - new Date(a.ts).getTime(); });
    return out;
  }
  function notifWatermark() {
    try { return S.profile && S.profile.notif_seen_at ? new Date(S.profile.notif_seen_at).getTime() : 0; } catch (e) { return 0; }
  }
  async function updateBell() {
    if (!S.couple || !S.partner) return;
    var wm = notifWatermark();
    var items = await notifItems();
    var n = items.filter(function (x) { return new Date(x.ts).getTime() > wm; }).length;
    var d = $("#bell-dot");
    if (!d) return;
    if (n > 0) { d.textContent = n > 9 ? "+٩" : arNum(n); d.hidden = false; }
    else { d.hidden = true; d.textContent = ""; }
  }
  async function renderNotifs() {
    var wm = notifWatermark();
    var items = await notifItems();
    var body = items.length
      ? '<div class="list">' + items.map(function (x) {
          var fresh = new Date(x.ts).getTime() > wm;
          return '<div class="li nf' + (fresh ? " fresh" : "") + '"><div class="nf-ico">' + x.ico + '</div><div class="txt">' +
            '<div class="tt">' + esc(x.t) + "</div>" +
            '<div class="ts">' + esc(x.s) + " · " + esc(relTime(x.ts)) + "</div></div></div>";
        }).join("") + "</div>"
      : '<div class="card empty">مفيش إشعارات لسه</div>';
    $("#page").innerHTML = body +
      '<div class="tiny">إشعارات من شريكك: افتكرتك، تنبيه، دعوة، صلاة، أو ورد. العدّاد بيصفّر أول ما تفتح الصفحة.</div>';
    var now = new Date().toISOString();
    try { await sb.from("nudges").update({ seen_at: now }).eq("to_user", S.user.id).is("seen_at", null); } catch (e) {}
    try { await sb.from("profiles").update({ notif_seen_at: now }).eq("id", S.user.id); } catch (e) {}
    if (S.profile) S.profile.notif_seen_at = now;
    var d = $("#bell-dot"); if (d) d.hidden = true;
  }

  /* ---------- Quran + daily wird ---------- */
  var WIRD_TARGET = 5;
  var QIDX = null, QSUR = {}, QSEARCH = null, ADH = null;
  function pad3(n) { return ("00" + n).slice(-3); }
  function arNum(n) { try { return Number(n).toLocaleString("en-US"); } catch (e) { return String(n); } }
  async function qIndex() {
    if (QIDX) return QIDX;
    QIDX = await jget("quran/index.json");
    return QIDX;
  }
  async function qSurah(n) {
    if (QSUR[n]) return QSUR[n];
    QSUR[n] = await jget("quran/s/" + pad3(n) + ".json");
    return QSUR[n];
  }
  async function qSearchIndex() {
    if (QSEARCH) return QSEARCH;
    QSEARCH = await jget("quran/search.json");
    return QSEARCH;
  }
  var HARAKAT = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff]/g;
  function normAr(t) {
    return String(t).replace(HARAKAT, "")
      .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627").replace(/\u0649/g, "\u064a")
      .replace(/\u0629/g, "\u0647").replace(/\u0624/g, "\u0648").replace(/\u0626/g, "\u064a")
      .replace(/\u0640/g, "").replace(/[^\u0621-\u064a\s]/g, " ").replace(/\s+/g, " ").trim();
  }
  async function wirdToday() {
    try {
      var r = await sb.from("wird").select("ayahs").eq("user_id", S.user.id).eq("day", todayKey()).maybeSingle();
      return (r.data && r.data.ayahs) || 0;
    } catch (e) { return 0; }
  }
  async function wirdState() {
    try {
      var r = await sb.from("wird_state").select("surah,ayah").eq("user_id", S.user.id).maybeSingle();
      return (r.data && r.data.surah) ? r.data : { surah: 1, ayah: 1 };
    } catch (e) { return { surah: 1, ayah: 1 }; }
  }
  async function wirdStreak() {
    try {
      var r = await sb.from("wird").select("day,ayahs").eq("user_id", S.user.id).order("day", { ascending: false }).limit(90);
      var set = {};
      (r.data || []).forEach(function (x) { if (x.ayahs > 0) set[String(x.day).slice(0, 10)] = 1; });
      var d = new Date(), n = 0;
      if (!set[todayKey()]) d.setDate(d.getDate() - 1);
      for (var i = 0; i < 400; i++) {
        var k = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
        if (!set[k]) break;
        n++; d.setDate(d.getDate() - 1);
      }
      return n;
    } catch (e) { return 0; }
  }
  async function wirdAdd(count, surah, ayah) {
    var cur = await wirdToday();
    var up = await sb.from("wird").upsert({ user_id: S.user.id, couple_id: S.couple.id, day: todayKey(), ayahs: cur + count, surah: surah, ayah: ayah, updated_at: new Date().toISOString() }, { onConflict: "user_id,day" });
    if (up.error) { toast("مش اتحفظ: " + up.error.message); return false; }
    await sb.from("wird_state").upsert({ user_id: S.user.id, couple_id: S.couple.id, surah: surah, ayah: ayah, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    return true;
  }

  async function renderQuran(startTab) {
    var idx = await qIndex();
    var st = await wirdState(), done = await wirdToday(), streak = await wirdStreak();
    var tab = (startTab === "wird") ? "wird" : "sura";
    var names = idx.surahs.map(function (s) { return { n: s.n, name: s.name, norm: normAr(s.name) + " " + normAr(s.en || "") }; });

    function suraList(q) {
      var list = idx.surahs;
      if (q) {
        var nq = normAr(q);
        list = idx.surahs.filter(function (s, i) {
          return names[i].norm.indexOf(nq) >= 0 || String(s.n) === q;
        });
      }
      if (!list.length) return (q && q.length >= 3) ? "" : '<div class="card empty">مفيش سورة بالاسم ده</div>';
      return '<div class="list">' + list.map(function (s) {
        return '<div class="li qrow" data-s="' + s.n + '"><div class="txt"><div class="tt">' + esc(s.name) + "</div>" +
          '<div class="ts">' + arNum(s.ayahs) + " آية · " + (s.type === "Meccan" ? "مكية" : "مدنية") + " · الجزء " + arNum(s.juz) + "</div></div>" +
          '<span class="qnum">' + arNum(s.n) + "</span></div>";
      }).join("") + "</div>";
    }
    function juzList() {
      return '<div class="list">' + idx.juz.map(function (j) {
        var s = idx.surahs[j.surah - 1];
        return '<div class="li qrow" data-j="' + j.n + '" data-s="' + j.surah + '" data-a="' + j.ayah + '"><div class="txt">' +
          '<div class="tt">الجزء ' + arNum(j.n) + "</div>" +
          '<div class="ts">يبدأ من ' + esc(s.name) + " · آية " + arNum(j.ayah) + "</div></div>" +
          '<span class="qnum">' + arNum(j.n) + "</span></div>";
      }).join("") + "</div>";
    }
    async function wirdPanelHtml() {
      var sh = await wirdSharedRow();
      var prog = await wirdBoth();
      var pname = (S.partner && S.partner.display_name) || "شريكك";
      if (!sh) {
        return '<div class="card"><div class="tt" style="font-weight:600">وردنا</div>' +
          '<div class="muted small" style="margin-top:6px">ورد واحد للاتنين: 5 آيات كل يوم من نفس المكان، وكل واحد بيشوف التاني وقف عند فين.</div>' +
          '<button class="btn btn-primary btn-block" id="ws-start" style="margin-top:12px">ابدأ وردنا من الفاتحة</button></div>';
      }
      var target = sh.target || WIRD_TARGET;
      var list = collectAyahs(idx, sh.surah, sh.ayah, target);
      var need = {};
      list.forEach(function (x) { need[x.s] = 1; });
      var loaded = {};
      await Promise.all(Object.keys(need).map(async function (sn) {
        try { loaded[sn] = await qSurah(Number(sn)); } catch (e) { loaded[sn] = null; }
      }));
      var pctM = Math.min(100, Math.round((prog.mine / target) * 100));
      var pctT = Math.min(100, Math.round((prog.theirs / target) * 100));
      var last = list[list.length - 1];
      var ayahHtml = "", curS = 0;
      list.forEach(function (x) {
        if (x.s !== curS) { curS = x.s; ayahHtml += '<div class="qsec">سورة ' + esc(idx.surahs[x.s - 1].name) + "</div>"; }
        var su = loaded[x.s];
        var t = (su && su.ayahs[x.a - 1]) ? su.ayahs[x.a - 1].t : "";
        ayahHtml += '<p class="ayah">' + esc(t) + ' <span class="an">' + arNum(x.a) + "</span></p>";
      });
      var bothDone = prog.mine >= target && prog.theirs >= target;
      return '<div class="card"><div class="row between"><div class="tt" style="font-weight:600">وردنا المشترك</div>' +
          '<div class="small">' + arNum(target) + " آيات</div></div>" +
        '<div class="muted small" style="margin-top:6px">من سورة ' + esc(idx.surahs[sh.surah - 1].name) + " · آية " + arNum(sh.ayah) + " لآية " + arNum(last.a) + "</div></div>" +
      '<div class="card"><div class="row between"><span class="small">أنا</span><span class="pg-count">' + arNum(prog.mine) + " من " + arNum(target) + " آيات" + (prog.mine >= target ? " ✓" : "") + "</span></div>" +
        '<div class="bar"><i style="width:' + pctM + '%"></i></div>' +
        '<div class="row between" style="margin-top:14px"><span class="small">' + esc(pname) + '</span><span class="pg-count">' + arNum(prog.theirs) + " من " + arNum(target) + " آيات" + (prog.theirs >= target ? " ✓" : "") + "</span></div>" +
        '<div class="bar"><i style="width:' + pctT + '%"></i></div></div>' +
      '<div class="card qinline">' + ayahHtml + "</div>" +
      (prog.mine < target
        ? '<button class="btn btn-primary btn-block" id="ws-done">خلصت وردي ✓</button>'
        : (bothDone
            ? '<button class="btn btn-primary btn-block" id="ws-next">الورد الجاي</button>'
            : '<div class="card"><div class="muted small">خلصت وردك النهاردة ✓</div></div>')) +
      '<button class="btn btn-soft btn-block" id="ws-open" style="margin-top:10px">افتحه في المصحف</button>' +
      '<div class="tiny">النص من api.alquran.cloud (المصحف العثماني).</div>';
    }
    function bindWird() {
      var s0 = $("#ws-start");
      if (s0) s0.addEventListener("click", async function () { s0.disabled = true; await wirdStart(); paint(); });
      var dn = $("#ws-done");
      if (dn) dn.addEventListener("click", async function () {
        dn.disabled = true;
        var sh = await wirdSharedRow(); if (!sh) return;
        var target = sh.target || WIRD_TARGET;
        var prog = await wirdBoth();
        var add = Math.max(0, target - prog.mine);
        var ok = add ? await wirdAdd(add, sh.surah, sh.ayah) : true;
        if (!ok) { dn.disabled = false; return; }
        toast("اتحفظ وردك ✓");
        paint();
      });
      var op = $("#ws-open");
      if (op) op.addEventListener("click", async function () {
        var sh = await wirdSharedRow();
        S.jumpTo = sh ? sh.ayah : 1;
        go("surah", String(sh ? sh.surah : 1));
      });
      var nx = $("#ws-next");
      if (nx) nx.addEventListener("click", async function () {
        nx.disabled = true;
        var sh = await wirdSharedRow(); if (!sh) return;
        var target = sh.target || WIRD_TARGET;
        var nxt = advanceAyahs(idx, sh.surah, sh.ayah, target);
        var up = await sb.from("wird_shared").update({ surah: nxt.surah, ayah: nxt.ayah, updated_at: new Date().toISOString(), updated_by: S.user.id }).eq("couple_id", S.couple.id);
        if (up.error) { toast("مش اتحفظ"); nx.disabled = false; return; }
        toast("الورد الجاي جاهز");
        paint();
      });
    }
    function paint() {
      var body = tab === "sura" ? '<div class="card tight"><input id="qsearch" type="text" placeholder="دوّر على سورة أو آية…"></div><div id="qlist">' + suraList("") + "</div><div id=\"qtext\"></div>"
        : tab === "juz" ? juzList() : '<div id="wbox"></div>';
      $("#qbody").innerHTML = body;
      if (tab === "sura") {
        var si = $("#qsearch");
        var seq = 0;
        si.addEventListener("input", async function () {
          var q = si.value.trim();
          $("#qlist").innerHTML = suraList(q);
          bindRows();
          var box = $("#qtext");
          if (!box) return;
          if (q.length < 3) { box.innerHTML = ""; return; }
          var my = ++seq;
          box.innerHTML = '<div class="card tight"><div class="muted small">بندوّر في نص القرآن…</div></div>';
          try {
            var rows = await qSearchIndex();
            if (my !== seq) return;
            var nq = normAr(q);
            var hits = [], total = 0;
            for (var i = 0; i < rows.length; i++) {
              if (rows[i][2].indexOf(nq) >= 0) { total++; if (hits.length < 15) hits.push(rows[i]); }
            }
            if (!hits.length) { box.innerHTML = '<div class="card empty">مفيش آية فيها «' + esc(q) + "»</div>"; return; }
            var need = {};
            hits.forEach(function (h) { need[h[0]] = 1; });
            var loaded = {};
            await Promise.all(Object.keys(need).map(async function (sn) {
              try { loaded[sn] = await qSurah(Number(sn)); } catch (e) { loaded[sn] = null; }
            }));
            if (my !== seq) return;
            box.innerHTML = '<div class="sec-title">في نص القرآن (' + arNum(total) + ')</div><div class="list">' + hits.map(function (h) {
              var nm = idx.surahs[h[0] - 1].name;
              var su = loaded[h[0]];
              var txt = (su && su.ayahs[h[1] - 1]) ? su.ayahs[h[1] - 1].t : "";
              return '<div class="li qrow" data-s="' + h[0] + '" data-a="' + h[1] + '"><div class="txt"><div class="tt">' + esc(nm) + " · آية " + arNum(h[1]) + "</div>" +
                '<div class="qsnip">' + esc(txt) + "</div></div></div>";
            }).join("") + "</div>" +
            (total > hits.length ? '<div class="tiny">بيان أول ' + arNum(hits.length) + " نتيجة من " + arNum(total) + "</div>" : "");
            bindRows();
          } catch (e) {
            if (my === seq) box.innerHTML = '<div class="card empty">مش عارفين ندوّر دلوقتي</div>';
          }
        });
        bindRows();
      }
      if (tab === "wird") {
        var wb = $("#wbox");
        if (wb) {
          wb.innerHTML = '<div class="card tight"><div class="muted small">بنجهّز وردنا…</div></div>';
          wirdPanelHtml().then(function (h) {
            var box = $("#wbox");
            if (!box) return;
            box.innerHTML = h;
            bindWird();
          });
        }
      }
    }
    function bindRows() {
      var body = $("#qbody");
      if (!body || body.dataset.bound) return;
      body.dataset.bound = "1";
      body.addEventListener("click", function (ev) {
        var row = ev.target.closest ? ev.target.closest(".qrow") : null;
        if (!row) return;
        S.jumpTo = Number(row.getAttribute("data-a")) || 0;
        go("surah", row.getAttribute("data-s"));
      });
    }
    $("#page").innerHTML =
      '<div class="qtabs">' +
        '<button class="qtab' + (tab === "sura" ? " on" : "") + '" data-qt="sura">السور</button>' +
        '<button class="qtab' + (tab === "juz" ? " on" : "") + '" data-qt="juz">الأجزاء</button>' +
        '<button class="qtab' + (tab === "wird" ? " on" : "") + '" data-qt="wird">وردنا</button>' +
      "</div>" +
      '<div id="qbody"></div>' +
      '<div class="tiny">نص القرآن من api.alquran.cloud (رواية حفص، المصحف العثماني) — ١١٤ سورة، ٦٢٣٦ آية.</div>';
    $$("#page .qtab").forEach(function (b) {
      b.addEventListener("click", function () {
        tab = b.getAttribute("data-qt");
        $$("#page .qtab").forEach(function (x) { x.classList.toggle("on", x === b); });
        paint();
      });
    });
    paint();
  }

  async function renderSurah(n) {
    var idx, meta, s;
    try {
      idx = await qIndex();
      meta = idx.surahs[n - 1];
      s = await qSurah(n);
    } catch (e) {
      $("#page").innerHTML = '<div class="card center"><div style="font-weight:600;margin-bottom:6px">مش عارفين نحمّل السورة</div>' +
        '<div class="muted small">يمكن النت قطع. جرّب تاني.</div>' +
        '<button class="btn btn-primary btn-block" id="q-retry" style="margin-top:12px">حاول تاني</button></div>';
      var rb = $("#q-retry");
      if (rb) rb.addEventListener("click", function () { go("surah", String(n)); });
      return;
    }
    var st = await wirdState();
    var startAyah = (st.surah === n) ? st.ayah : 1;
    $("#appbar-title").textContent = meta.name;
    var ayahs = s.ayahs.map(function (a) {
      return '<p class="ayah' + (a.n === startAyah ? " here" : "") + '" id="a' + a.n + '" data-n="' + a.n + '">' + esc(a.t) +
        ' <span class="an">' + arNum(a.n) + "</span>" + (a.s ? ' <span class="sajda">۩</span>' : "") + "</p>";
    }).join("");
    $("#page").innerHTML =
      '<div class="card qhead"><div class="qname">' + esc(meta.name) + "</div>" +
        '<div class="muted small">' + arNum(meta.ayahs) + " آية · " + (meta.type === "Meccan" ? "مكية" : "مدنية") + " · الجزء " + arNum(meta.juz) + "</div>" +
        (startAyah > 1 ? '<button class="btn btn-soft btn-sm" id="q-jump" style="margin-top:10px">روح لعلامتي (آية ' + arNum(startAyah) + ")</button>" : "") +
      "</div>" +
      '<div class="qread" id="qread">' + ayahs + "</div>" +
      '<div class="qnav">' +
        (n > 1 ? '<button class="btn btn-soft btn-sm" data-prev="' + (n - 1) + '">السورة السابقة</button>' : "") +
        (n < 114 ? '<button class="btn btn-soft btn-sm" data-next="' + (n + 1) + '">السورة اللي بعدها</button>' : "") +
      "</div>" +
      '<div class="qbar"><div class="qbar-txt" id="qbar-txt">من أول السورة</div>' +
        '<button class="btn btn-primary btn-sm" id="qsave">احفظ وردي</button></div>';

    if ($("#q-jump")) $("#q-jump").addEventListener("click", function () {
      var el = $("#a" + startAyah);
      if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    });
    $$("#page [data-prev],#page [data-next]").forEach(function (b) {
      b.addEventListener("click", function () { go("surah", b.getAttribute("data-prev") || b.getAttribute("data-next")); });
    });

    if (S.jumpTo) {
      var jt = S.jumpTo; S.jumpTo = 0;
      setTimeout(function () {
        var el = $("#a" + jt);
        if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("here"); curAyah = jt; }
      }, 60);
    }
    var curAyah = startAyah;
    function topAyah() {
      var best = curAyah, bestTop = -1e9;
      var els = $$("#qread .ayah");
      for (var i = 0; i < els.length; i++) {
        var t = els[i].getBoundingClientRect().top;
        if (t <= 140 && t > bestTop) { bestTop = t; best = Number(els[i].getAttribute("data-n")); }
      }
      return best;
    }
    var onScroll = function () {
      var a = topAyah();
      if (a !== curAyah) {
        curAyah = a;
        var read = Math.abs(curAyah - startAyah) + 1;
        var t = $("#qbar-txt");
        if (t) t.textContent = "هتحفظ " + arNum(read) + " آية · لآية " + arNum(curAyah);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    S.qScroll = onScroll;
    $("#qsave").addEventListener("click", async function () {
      var read = Math.abs(curAyah - startAyah) + 1;
      var ok = await wirdAdd(read, n, curAyah);
      if (ok) {
        toast("اتحفظ: " + arNum(read) + " آية من " + meta.name);
        go("quran");
      }
    });
  }

  async function renderAdhkar() {
    if (!ADH) {
      ADH = await jget("adhkar.json");
    }
    var key = "adh-" + todayKey();
    var counts = {};
    try { counts = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { counts = {}; }
    function save() { try { localStorage.setItem(key, JSON.stringify(counts)); } catch (e) {} }
    var tab = ADH.categories[0].id;
    function body() {
      var cat = ADH.categories.filter(function (c) { return c.id === tab; })[0];
      return '<div class="list">' + cat.items.map(function (it, i) {
        var id = cat.id + "-" + i;
        var c = counts[id] || 0;
        var done = c >= it.r;
        return '<div class="li adh' + (done ? " done" : "") + '" data-id="' + id + '" data-r="' + it.r + '">' +
          '<div class="txt"><div class="adh-t">' + esc(it.t) + "</div>" +
          (it.r > 1 ? '<div class="ts">تتقال ' + arNum(it.r) + " مرات</div>" : "") + "</div>" +
          '<button class="adh-btn' + (done ? " on" : "") + '">' + (done ? "✓" : arNum(c) + "/" + arNum(it.r)) + "</button></div>";
      }).join("") + "</div>";
    }
    $("#page").innerHTML =
      '<div class="qtabs">' + ADH.categories.map(function (c) {
        return '<button class="qtab' + (c.id === tab ? " on" : "") + '" data-at="' + c.id + '">' + esc(c.title) + "</button>";
      }).join("") + "</div>" +
      '<div id="abody">' + body() + "</div>" +
      '<div class="tiny">الأذكار من حصن المسلم — hisnmuslim.com/api/ar</div>';
    function bind() {
      $$("#abody .li.adh").forEach(function (row) {
        var btn = row.querySelector(".adh-btn");
        btn.addEventListener("click", function () {
          var id = row.getAttribute("data-id"), r = Number(row.getAttribute("data-r"));
          var c = (counts[id] || 0) + 1;
          if (c > r) c = r;
          counts[id] = c; save();
          if (c >= r) { row.classList.add("done"); btn.classList.add("on"); btn.textContent = "✓"; }
          else btn.textContent = arNum(c) + "/" + arNum(r);
        });
      });
    }
    bind();
    $$("#page .qtab").forEach(function (b) {
      b.addEventListener("click", function () {
        tab = Number(b.getAttribute("data-at"));
        $$("#page .qtab").forEach(function (x) { x.classList.toggle("on", x === b); });
        $("#abody").innerHTML = body();
        bind();
      });
    });
  }

  function renderCountdownPage() {
    var d = S.couple.important_date ? daysTo(S.couple.important_date) : null;
    $("#page").innerHTML = '<div class="card hero center">' +
      '<div class="cd-label">' + esc(S.couple.important_label || "يومنا") + "</div>" +
      (d === null ? '<div class="muted">لسه محددناش</div>'
        : '<div class="cd-num">' + Math.abs(d) + '</div><div class="muted small">' + (d >= 0 ? "يوم فاضل" : "يوم عدّى") + "</div>" +
          '<div class="muted small" style="margin-top:6px">' + esc(fmtDate(S.couple.important_date)) + "</div>") + "</div>" +
      '<div class="card"><label class="field"><span>اسم اليوم</span><input id="cd-label-in" type="text" value="' + esc(S.couple.important_label || "") + '" placeholder="عيد جوازنا / أول يوم"></label>' +
      '<label class="field"><span>التاريخ</span><input id="cd-date-in" type="date" value="' + (S.couple.important_date || "") + '"></label>' +
      '<button class="btn btn-primary btn-block" id="cd-save">حفظ</button></div>';
    $("#cd-save").addEventListener("click", async function () {
      var dv = $("#cd-date-in").value;
      if (!dv) return toast("اختار التاريخ");
      var r = await sb.rpc("set_important_date", { p_date: dv, p_label: $("#cd-label-in").value.trim() || "يومنا" });
      if (r.error) return toast("مش اتحفظ: " + r.error.message);
      await loadCouple(); toast("اتحفظ"); refresh();
    });
  }

  async function renderQuiz() {
    var round = dayIndex();
    var qi = ((round % QUIZ.length) + QUIZ.length) % QUIZ.length;
    var r = await sb.from("quiz_answers").select("answerer,answer").eq("couple_id", S.couple.id).eq("round", round).eq("q_idx", qi);
    var rows = r.data || [];
    var mine = rows.find(function (x) { return x.answerer === S.user.id; });
    var theirs = rows.find(function (x) { return x.answerer !== S.user.id; });
    var who = (S.partner && S.partner.display_name) || "شريكك";
    var html = '<div class="card"><div class="cd-label">سؤال النهاردة عن ' + esc(who) + '</div>' +
      '<div style="font-weight:600;font-size:17px;margin-bottom:12px">' + esc(QUIZ[qi]) + "</div>";
    if (!mine) {
      html += '<textarea id="qz-input" rows="3" placeholder="اكتب إجابتك عنه…"></textarea><button class="btn btn-primary btn-block" id="qz-save">ابعتها</button>';
      if (theirs) {
        html += '<div class="muted small" style="margin-top:14px">' + esc(who) + " جاوب عنك:</div>";
        html += "<div>" + esc(theirs.answer) + "</div>";
      }
    } else {
      html += '<div class="muted small">إجابتك</div><div style="margin-bottom:8px">' + esc(mine.answer) + "</div>";
      html += '<div class="muted small" style="margin-top:10px">إجابته عنك</div>';
      html += theirs ? "<div>" + esc(theirs.answer) + "</div>" : '<div class="muted">مستنيينه يجاوب…</div>';
    }
    html += "</div>";
    $("#page").innerHTML = html;
    if (!mine) {
      $("#qz-save").addEventListener("click", async function () {
        var v = $("#qz-input").value.trim();
        if (!v) return toast("اكتب إجابتك");
        var res = await sb.from("quiz_answers").upsert({ couple_id: S.couple.id, round: round, q_idx: qi, answerer: S.user.id, answer: v }, { onConflict: "couple_id,answerer,round,q_idx" });
        if (res.error) return toast("مش اتحفظ: " + res.error.message);
        refresh();
      });
    }
  }

  async function renderMe() {
    var counts = await sb.from("items").select("id", { count: "exact", head: true }).eq("couple_id", S.couple.id);
    $("#page").innerHTML =
      '<div class="card center"><div class="avatar" style="margin:0 auto 10px;width:52px;height:52px;border-radius:18px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;font-weight:600;font-size:20px">' + esc((S.profile.display_name || "؟").charAt(0)) + "</div>" +
      "<h2>" + esc(S.profile.display_name || "") + "</h2>" +
      '<div class="muted small">مربوط مع ' + esc((S.partner && S.partner.display_name) || "شريكك") + "</div></div>" +
      '<div class="list">' +
        '<div class="li"><div class="txt"><div class="tt">كود الربط</div><div class="ts">ابعته لشريكك يدخله عند الربط</div></div>' +
          '<div class="row" style="gap:8px;align-items:center"><span class="big-code small">' + esc(S.couple.invite_code) + "</span>" +
          '<button class="btn btn-soft btn-sm" id="me-copy">انسخ</button></div></div>' +
        '<div class="li" id="me-cd"><div class="txt"><div class="tt">يومنا المهم</div><div class="ts">' +
          (S.couple.important_date ? esc(fmtDate(S.couple.important_date)) : "لسه محددناش") + "</div></div></div>" +
        '<div class="li"><div class="txt"><div class="tt">عناصر مشتركة</div></div><span class="muted">' + (counts.count || 0) + "</span></div>" +
      "</div>" +
      '<div class="card"><div class="muted small">مفيش لوكيشن في التطبيق ده خالص: لا GPS ولا خرائط ولا إحداثيات.</div></div>' +
      '<button class="btn btn-soft btn-block" id="me-unpair" style="margin-bottom:10px">إلغاء الربط</button>' +
      '<button class="btn btn-link btn-block" id="me-out">خروج من الحساب</button>';
    $("#me-cd").addEventListener("click", function () { go("countdown"); });
    var cp = $("#me-copy");
    if (cp) cp.addEventListener("click", async function () {
      var code = String(S.couple.invite_code || "");
      var txt = "كود بينا بتاعنا: " + code + "\nادخله في تطبيق بينا عشان نتربط: " + location.origin + location.pathname;
      try {
        if (navigator.share) { await navigator.share({ text: txt }); return; }
        await navigator.clipboard.writeText(txt); toast("اتنسخ، ابعته لشريكك");
      } catch (e) {
        try { await navigator.clipboard.writeText(txt); toast("اتنسخ، ابعته لشريكك"); }
        catch (e2) { toast("الكود: " + code); }
      }
    });
    $("#me-out").addEventListener("click", doSignOut);
    var mu = $("#me-unpair"); if (mu) mu.addEventListener("click", openUnpair);
  }

  async function saveName() {
    var v = $("#set-name").value.trim();
    if (!v) return;
    var r = await sb.rpc("set_display_name", { p_name: v });
    if (r.error) return toast("مش اتحفظ: " + r.error.message);
    S.profile.display_name = v; toast("اتحفظ"); refresh();
  }
  async function saveDate() {
    var d = $("#set-date").value, label = $("#set-date-label").value.trim();
    if (!d) return toast("اختار التاريخ");
    var r = await sb.rpc("set_important_date", { p_date: d, p_label: label || "يومنا" });
    if (r.error) return toast("مش اتحفظ: " + r.error.message);
    await loadCouple(); toast("اتحفظ"); refresh();
  }

  function subscribe() {
    if (S.ch) { try { sb.removeChannel(S.ch); } catch (e) {} S.ch = null; }
    var cid = S.couple.id;
    var ch = sb.channel("bina-" + cid);
    ["items", "notes", "photos", "daily_answers", "gratitude", "moods", "quiz_answers"].forEach(function (t) {
      ch.on("postgres_changes", { event: "*", schema: "public", table: t, filter: "couple_id=eq." + cid }, function () { refresh(); });
    });
    ch.on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles", filter: "couple_id=eq." + cid }, function () {
      loadCouple().then(function () { refresh(); });
    });
    ch.on("postgres_changes", { event: "UPDATE", schema: "public", table: "couples", filter: "id=eq." + cid }, function () {
      loadCouple().then(function () { refresh(); });
    });
    ch.subscribe();
    S.ch = ch;
  }

  sb.auth.onAuthStateChange(function (evt, session) {
    if ((evt === "SIGNED_OUT" || !session) && S.bound) { clearInterval(S.poll); showScreen("screen-auth"); }
  });
  (async function boot() {
    var bootTimer = setTimeout(function () {
      var el = document.querySelector(".screen.active");
      if (!el || el.id === "screen-auth") { try { showScreen("screen-auth"); } catch (e) {} }
    }, 9000);
    try {
      var s = await sb.auth.getSession();
      if (s.data && s.data.session) await afterLogin(); else showScreen("screen-auth");
      clearTimeout(bootTimer);
    } catch (e) {
      clearTimeout(bootTimer);
      try { showScreen("screen-auth"); } catch (e2) {}
      toast("مش عارفين نوصل، جرّب تحديث الصفحة");
    }
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        try {
          navigator.serviceWorker.getRegistrations().then(function (rs) {
            rs.forEach(function (r) {
              var u = (r.active && r.active.scriptURL) || (r.installing && r.installing.scriptURL) || (r.waiting && r.waiting.scriptURL) || "";
              if (u.indexOf("sw2.js") < 0) { try { r.unregister(); } catch (e) {} }
            });
          }).catch(function () {});
        } catch (e) {}
        try { if (window.caches && caches.keys) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }).catch(function () {}); } catch (e) {}
        navigator.serviceWorker.register("./sw2.js?v=" + APP_V).catch(function () {});
      });
    }
  })();
})();
