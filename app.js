(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var sb = window.supabase.createClient(window.BINA_CONFIG.url, window.BINA_CONFIG.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });

  var QUESTIONS = [
    "إيه أكتر حاجة بتحبها فيّ؟",
    "أول مرة حسيت إني شخص مهم بالنسبالك كانت امتى؟",
    "لو سافرنا بكرة لأي مكان، تحب يكون فين؟",
    "إيه الحاجة اللي نفسك نعملها مع بعض السنة دي؟",
    "إيه أكتر ذكرى بينا بتحبها؟",
    "إيه اللي بيخليك تحس إنك مرتاح معايا؟",
    "لو تقدر تغيّر حاجة واحدة فيّ، هتغيّر إيه؟ (بصراحة)",
    "إيه أكتر حاجة بتخاف منها؟",
    "إيه اللي بيضحّكك فيّ؟",
    "إيه أحلى كلمة سمعتها مني؟",
    "إيه الحاجة اللي نفسك أقولها لك أكتر؟",
    "إيه اليوم اللي نفسك تعيده تاني معايا؟",
    "إيه أكتر حاجة بتفتخر بيها في نفسك؟",
    "إيه اللي بيزعّلك فيّ من غير ما تقول؟",
    "لو كتبت رسالة لنفسك بعد ١٠ سنين، هتقول إيه؟",
    "إيه أكتر حاجة بتحب نعملها مع بعض؟",
    "إيه الحاجة اللي نفسك أكون فاهماك فيها أكتر؟",
    "إيه أكتر حاجة بتحبها في يومك؟",
    "إيه أول انطباع أخدته عني؟ واتغيّر؟",
    "إيه اللي بتحس إنه ناقص بينا؟",
    "لو عندنا يوم كامل فاضي، هنعمله إيه؟",
    "إيه أكتر حاجة بتخليك تحس بالأمان معايا؟",
    "إيه اللي نفسك تسامحني عليه؟",
    "إيه أكتر حاجة بتتعلمها مني؟",
    "إيه الحاجة الصغيرة اللي لو عملتها هتفرّحك؟",
    "إيه أكتر حاجة بتخليك تشتاق لي؟",
    "إيه حلمك اللي نفسك أحققه معاك؟",
    "إيه اللي بيخوّفك في المستقبل؟",
    "إيه أكتر حاجة بتحبها في صوتي؟",
    "لو وصفت حبنا في كلمة واحدة، هتكون إيه؟"
  ];

  var PRESETS = ["بذاكر", "بلعب", "بسكرول", "هنام", "باكل", "في الشغل", "في الطريق", "فاضي", "مشغول", "زهقان"];

  var S = { user: null, profile: null, couple: null, partner: null, view: "home", ch: null, poll: null, noteId: null, bound: false };
  var authMode = "in";

  /* ---------------- helpers ---------------- */
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }
  function showScreen(id) {
    $$(".screen").forEach(function (s) { s.classList.toggle("active", s.id === id); });
    window.scrollTo(0, 0);
  }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function qOfDay() {
    var d = new Date();
    var days = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2024, 0, 1)) / 86400000);
    return QUESTIONS[((days % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length];
  }
  function fmtTime(iso) {
    try { return new Date(iso).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; }
  }
  function fmtDay(iso) {
    var d = new Date(iso), t = new Date();
    if (d.toDateString() === t.toDateString()) return "النهاردة";
    return d.toLocaleDateString("ar-EG", { day: "numeric", month: "long" });
  }
  function errMsg(e) {
    var m = (e && (e.message || e.error_description || e.details)) || "";
    if (/invalid login credentials/i.test(m)) return "الإيميل أو الباسورد غلط";
    if (/user already registered/i.test(m)) return "الإيميل ده معمول بيه حساب قبل كده، جرّب تدخل.";
    if (/email not confirmed/i.test(m)) return "الإيميل محتاج تأكيد. جرّب تدخل تاني.";
    if (/already_paired/i.test(m)) return "انت مربوط بالفعل.";
    if (/invalid_code/i.test(m)) return "الكود غلط، اتأكد منه واكتبه تاني.";
    if (/own_code/i.test(m)) return "ده الكود بتاعك انت، ابعته لشريكك.";
    if (/couple_full/i.test(m)) return "الكود ده مستخدم بالفعل.";
    if (/password/i.test(m) && /6/.test(m)) return "الباسورد لازم ٦ حروف على الأقل.";
    if (/fetch|network|failed to fetch/i.test(m)) return "مش قادر أوصل للسيرفر، اتأكد من النت وحاول تاني.";
    if (/signup_no_session/.test(m)) return "الحساب اتعمل بس محتاج تأكيد ايميل، جرّب تدخل.";
    return m || "حصلت مشكلة، حاول تاني.";
  }

  /* ---------------- auth ---------------- */
  $$("#auth-seg .seg-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      authMode = b.getAttribute("data-mode");
      $$("#auth-seg .seg-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
      $("#field-name").style.display = authMode === "up" ? "block" : "none";
      $("#auth-submit").textContent = authMode === "up" ? "اعمل حساب" : "دخول";
      $("#auth-hint").textContent = authMode === "up"
        ? "بالايميل والباسورد بس، من غير تأكيد ايميل."
        : 'مفيش حساب؟ اضغط "حساب جديد" واعمل واحد في ثانية.';
    });
  });

  function showErr(msg) {
    var b = $("#auth-error");
    b.textContent = msg;
    b.hidden = false;
  }

  async function doAuth() {
    var email = $("#auth-email").value.trim();
    var pass = $("#auth-pass").value;
    var name = $("#auth-name").value.trim();
    $("#auth-error").hidden = true;
    if (!email || !pass) return showErr("اكتب الإيميل والباسورد");
    if (pass.length < 6) return showErr("الباسورد ٦ حروف على الأقل");
    var btn = $("#auth-submit");
    btn.disabled = true; btn.textContent = "…";
    try {
      var res;
      if (authMode === "up") {
        res = await sb.auth.signUp({ email: email, password: pass, options: { data: { display_name: name || email.split("@")[0] } } });
      } else {
        res = await sb.auth.signInWithPassword({ email: email, password: pass });
      }
      if (res.error) throw res.error;
      if (!res.data.session) throw new Error("signup_no_session");
      await afterLogin();
    } catch (e) {
      showErr(errMsg(e));
    } finally {
      btn.disabled = false;
      btn.textContent = authMode === "up" ? "اعمل حساب" : "دخول";
    }
  }
  $("#auth-submit").addEventListener("click", doAuth);
  $("#auth-pass").addEventListener("keydown", function (e) { if (e.key === "Enter") doAuth(); });

  /* ---------------- session ---------------- */
  async function afterLogin() {
    var u = await sb.auth.getUser();
    var user = u.data ? u.data.user : null;
    if (!user) { showScreen("screen-auth"); return; }
    S.user = user;

    var prof = (await sb.from("profiles").select("id,display_name,couple_id,status_text,status_at").eq("id", user.id).maybeSingle()).data;
    if (!prof) {
      var meta = user.user_metadata || {};
      await sb.from("profiles").insert({ id: user.id, display_name: meta.display_name || (user.email || "").split("@")[0] });
      prof = (await sb.from("profiles").select("id,display_name,couple_id,status_text,status_at").eq("id", user.id).maybeSingle()).data;
    }
    if (!prof) { toast("مش قادر أحمّل البروفايل، حاول تاني"); return; }
    S.profile = prof;

    if (!prof.couple_id) { renderPairChoice(); return; }
    await loadCouple();
    if (!S.couple) { renderPairChoice(); return; }
    if (!S.partner) { renderPairWaiting(); return; }
    startApp();
  }

  async function loadCouple() {
    var res = await sb.from("couples").select("id,invite_code,member_a,member_b,important_date,important_label").eq("id", S.profile.couple_id).maybeSingle();
    S.couple = res.data || null;
    S.partner = null;
    if (S.couple) {
      var pid = S.couple.member_a === S.user.id ? S.couple.member_b : S.couple.member_a;
      if (pid) {
        var p = (await sb.from("profiles").select("id,display_name,status_text,status_at").eq("id", pid).maybeSingle()).data;
        S.partner = p || null;
      }
    }
    return S.couple;
  }

  /* ---------------- pairing ---------------- */
  function pairErr(msg) {
    var b = $("#pair-error");
    b.textContent = msg; b.hidden = false;
  }
  function renderPairChoice() {
    $("#pair-choice").hidden = false;
    $("#pair-wait").hidden = true;
    $("#pair-error").hidden = true;
    showScreen("screen-pair");
  }
  function renderPairWaiting() {
    $("#pair-choice").hidden = true;
    $("#pair-wait").hidden = false;
    $("#pair-error").hidden = true;
    $("#pair-code").textContent = S.couple.invite_code;
    showScreen("screen-pair");
    watchForPartner();
  }
  var watchTimer = null;
  function watchForPartner() {
    clearInterval(watchTimer);
    watchTimer = setInterval(async function () {
      if (!S.couple) return;
      var c = (await sb.from("couples").select("member_b").eq("id", S.couple.id).maybeSingle()).data;
      if (c && c.member_b) {
        clearInterval(watchTimer);
        await afterLogin();
      }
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
    if (code.length < 4) return pairErr("اكتب الكود كامل");
    var r = await sb.rpc("join_couple", { p_code: code });
    if (r.error) return pairErr(errMsg(r.error));
    await afterLogin();
  });
  $("#btn-copy-code").addEventListener("click", function () { copy(S.couple.invite_code); });
  $("#btn-share-code").addEventListener("click", function () {
    var url = location.origin + location.pathname;
    var txt = "كود بينا بتاعنا: " + S.couple.invite_code + "\nنزّل التطبيق من هنا: " + url;
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
  });
  $("#btn-signout-pair").addEventListener("click", doSignOut);
  $("#join-code").addEventListener("input", function (e) {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  });

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("اتنسخ"); }, function () { toast(text); });
    } else { toast(text); }
  }
  async function doSignOut() {
    clearInterval(watchTimer);
    if (S.ch) { try { sb.removeChannel(S.ch); } catch (e) {} S.ch = null; }
    clearInterval(S.poll);
    await sb.auth.signOut();
    S.user = null; S.profile = null; S.couple = null; S.partner = null;
    showScreen("screen-auth");
  }

  /* ---------------- app ---------------- */
  function startApp() {
    showScreen("app");
    $("#partner-name").textContent = (S.partner.display_name || "شريكك");
    $("#partner-sub").textContent = "مربوطين مع بعض";
    $("#avatar").textContent = (S.partner.display_name || "؟").trim().charAt(0) || "؟";
    $("#set-code").textContent = S.couple.invite_code;
    $("#set-name").value = S.profile.display_name || "";
    if (S.couple.important_date) $("#set-date").value = S.couple.important_date;
    if (S.couple.important_label) $("#set-date-label").value = S.couple.important_label;
    if (!S.bound) { bindApp(); S.bound = true; }
    renderStatus();
    loadQuestion(); loadChat(); loadList(); loadNotes(); loadPhotos(); renderCountdown();
    subscribe();
    clearInterval(S.poll);
    S.poll = setInterval(function () {
      if (document.hidden) return;
      if (S.view === "chat") loadChat();
      else if (S.view === "list") loadList();
      else if (S.view === "notes") loadNotes();
      else if (S.view === "home") { loadQuestion(); loadCouple().then(function () { renderCountdown(); renderStatus(); }); }
    }, 9000);
  }

  function bindApp() {
    $$(".tab").forEach(function (t) {
      t.addEventListener("click", function () { switchView(t.getAttribute("data-view")); });
    });
    $$(".quick").forEach(function (q) {
      q.addEventListener("click", function () { switchView(q.getAttribute("data-go")); });
    });
    $("#chat-form").addEventListener("submit", function (e) { e.preventDefault(); sendMsg(); });
    $("#list-form").addEventListener("submit", function (e) { e.preventDefault(); addItem(); });
    $("#btn-q-save").addEventListener("click", saveAnswer);
    $("#btn-new-note").addEventListener("click", newNote);
    $("#note-cancel").addEventListener("click", function () { $("#sheet-note").hidden = true; });
    $("#note-save").addEventListener("click", saveNote);
    $("#note-delete").addEventListener("click", deleteNote);
    $("#btn-settings").addEventListener("click", function () { $("#sheet-settings").hidden = false; });
    $("#settings-close").addEventListener("click", function () { $("#sheet-settings").hidden = true; });
    $("#set-name-save").addEventListener("click", saveName);
    $("#set-date-save").addEventListener("click", saveDate);
    $("#set-copy-code").addEventListener("click", function () { copy(S.couple.invite_code); });
    $("#btn-signout").addEventListener("click", doSignOut);
    $("#btn-set-date").addEventListener("click", function () { $("#sheet-settings").hidden = false; });
    $("#photo-input").addEventListener("change", uploadPhoto);
    $("#status-set").addEventListener("click", function () { setStatus($("#status-custom").value); });
    $("#status-custom").addEventListener("keydown", function (e) { if (e.key === "Enter") setStatus(e.target.value); });
    renderChips();
    $$(".sheet").forEach(function (sh) {
      sh.addEventListener("click", function (e) { if (e.target === sh) sh.hidden = true; });
    });
  }

  function switchView(name) {
    S.view = name;
    $$(".view").forEach(function (v) { v.classList.toggle("active", v.id === "view-" + name); });
    $$(".tab").forEach(function (t) { t.classList.toggle("active", t.getAttribute("data-view") === name); });
    if (name === "chat") loadChat();
    if (name === "list") loadList();
    if (name === "notes") loadNotes();
    if (name === "album") loadPhotos();
    if (name === "home") { loadQuestion(); loadCouple().then(function () { renderCountdown(); renderStatus(); }); }
  }

  /* ---------------- chat ---------------- */
  async function loadChat() {
    var r = await sb.from("messages").select("id,user_id,body,created_at").eq("couple_id", S.couple.id).order("created_at", { ascending: true }).limit(300);
    if (r.error) { console.warn(r.error.message); return; }
    var rows = r.data || [];
    var html = "", lastDay = "";
    rows.forEach(function (m) {
      var dk = new Date(m.created_at).toDateString();
      if (dk !== lastDay) { lastDay = dk; html += '<div class="day-sep">' + esc(fmtDay(m.created_at)) + "</div>"; }
      html += '<div class="bubble ' + (m.user_id === S.user.id ? "me" : "") + '">' + esc(m.body) +
        '<span class="t">' + esc(fmtTime(m.created_at)) + "</span></div>";
    });
    if (!rows.length) html = '<p class="muted small center" style="margin-top:30px">لسه مفيش رسايل بينكم. ابدأ انت</p>';
    $("#chat-list").innerHTML = html;
    if (S.view === "chat") window.scrollTo(0, document.body.scrollHeight);
  }
  async function sendMsg() {
    var input = $("#chat-input");
    var body = input.value.trim();
    if (!body) return;
    input.value = "";
    var r = await sb.from("messages").insert({ couple_id: S.couple.id, user_id: S.user.id, body: body });
    if (r.error) { toast("الرسالة مكتبتش: " + r.error.message); input.value = body; return; }
    loadChat();
  }

  /* ---------------- list ---------------- */
  async function loadList() {
    var r = await sb.from("list_items").select("id,text,done,created_at").eq("couple_id", S.couple.id).order("created_at", { ascending: false }).limit(200);
    if (r.error) { console.warn(r.error.message); return; }
    var rows = (r.data || []).slice().sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0); });
    var box = $("#list-items");
    if (!rows.length) { box.innerHTML = '<p class="muted small center" style="margin-top:24px">القايمة فاضية. ضيف أول حاجة 👇</p>'; return; }
    box.innerHTML = rows.map(function (it) {
      return '<div class="item ' + (it.done ? "done" : "") + '" data-id="' + it.id + '">' +
        '<button class="check" data-act="toggle">' + (it.done ? "✓" : "") + "</button>" +
        '<div class="txt">' + esc(it.text) + "</div>" +
        '<button class="del" data-act="del">×</button></div>';
    }).join("");
    $$("#list-items .item").forEach(function (el) {
      var id = Number(el.getAttribute("data-id"));
      var item = rows.find(function (x) { return x.id === id; });
      el.querySelector('[data-act="toggle"]').addEventListener("click", async function () {
        await sb.from("list_items").update({ done: !item.done }).eq("id", id);
        loadList();
      });
      el.querySelector('[data-act="del"]').addEventListener("click", async function () {
        await sb.from("list_items").delete().eq("id", id);
        loadList();
      });
    });
  }
  async function addItem() {
    var input = $("#list-input");
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    var r = await sb.from("list_items").insert({ couple_id: S.couple.id, text: text, created_by: S.user.id });
    if (r.error) { toast("مش اتضافت: " + r.error.message); input.value = text; return; }
    loadList();
  }

  /* ---------------- notes ---------------- */
  async function loadNotes() {
    var r = await sb.from("notes").select("id,title,body,updated_at").eq("couple_id", S.couple.id).order("updated_at", { ascending: false }).limit(100);
    if (r.error) { console.warn(r.error.message); return; }
    var rows = r.data || [];
    var box = $("#notes-list");
    if (!rows.length) { box.innerHTML = '<p class="muted small center" style="margin-top:24px">مفيش ملاحظات لسه.</p>'; return; }
    box.innerHTML = rows.map(function (n) {
      return '<div class="note" data-id="' + n.id + '"><h3>' + esc(n.title || "بدون عنوان") + "</h3><p>" +
        esc(n.body || "") + "</p></div>";
    }).join("");
    $$("#notes-list .note").forEach(function (el) {
      var id = Number(el.getAttribute("data-id"));
      el.addEventListener("click", function () {
        var n = rows.find(function (x) { return x.id === id; });
        openNote(n);
      });
    });
  }
  function openNote(n) {
    S.noteId = n.id;
    $("#note-title").value = n.title || "";
    $("#note-body").value = n.body || "";
    $("#sheet-note").hidden = false;
  }
  async function newNote() {
    var r = await sb.from("notes").insert({ couple_id: S.couple.id, title: "", body: "", created_by: S.user.id }).select().single();
    if (r.error) { toast("مش اتعملت: " + r.error.message); return; }
    openNote(r.data);
  }
  async function saveNote() {
    if (!S.noteId) return;
    var r = await sb.from("notes").update({
      title: $("#note-title").value.trim(),
      body: $("#note-body").value,
      updated_at: new Date().toISOString()
    }).eq("id", S.noteId);
    if (r.error) { toast("مش اتحفظت: " + r.error.message); return; }
    $("#sheet-note").hidden = true;
    toast("اتحفظت");
    loadNotes();
  }
  async function deleteNote() {
    if (!S.noteId) return;
    await sb.from("notes").delete().eq("id", S.noteId);
    $("#sheet-note").hidden = true;
    S.noteId = null;
    loadNotes();
  }

  /* ---------------- album ---------------- */
  function compress(file) {
    return new Promise(function (resolve) {
      if (!file.type || file.type.indexOf("image/") !== 0 || file.type === "image/gif") return resolve(file);
      createImageBitmap(file).then(function (bmp) {
        var max = 1600;
        var scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
        var w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(bmp, 0, 0, w, h);
        c.toBlob(function (blob) { resolve(blob || file); }, "image/jpeg", 0.82);
      }).catch(function () { resolve(file); });
    });
  }
  async function uploadPhoto(e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    toast("بنرفع الصورة…");
    var blob = await compress(file);
    var path = S.couple.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    var up = await sb.storage.from("photos").upload(path, blob, { contentType: blob.type || "image/jpeg", upsert: false });
    if (up.error) { toast("الصورة مش اترفعت: " + up.error.message); return; }
    var ins = await sb.from("photos").insert({ couple_id: S.couple.id, storage_path: path, created_by: S.user.id });
    if (ins.error) { toast("مش اتسجلت: " + ins.error.message); return; }
    loadPhotos();
  }
  async function loadPhotos() {
    var r = await sb.from("photos").select("id,storage_path,created_at").eq("couple_id", S.couple.id).order("created_at", { ascending: false }).limit(60);
    if (r.error) { console.warn(r.error.message); return; }
    var rows = r.data || [];
    var grid = $("#album-grid");
    if (!rows.length) { grid.innerHTML = '<p class="muted small center" style="grid-column:1/-1;margin-top:16px">مفيش صور لسه. ضيف أول صورة 📷</p>'; return; }
    var urls = {};
    var s = await sb.storage.from("photos").createSignedUrls(rows.map(function (x) { return x.storage_path; }), 3600);
    (s.data || []).forEach(function (x) { if (x.signedUrl) urls[x.path] = x.signedUrl; });
    grid.innerHTML = rows.map(function (p) {
      var u = urls[p.storage_path];
      return '<figure data-id="' + p.id + '">' + (u ? '<img src="' + u + '" alt="" loading="lazy">' : "") +
        '<button class="rm" data-act="rm">×</button></figure>';
    }).join("");
    $$("#album-grid figure").forEach(function (fg) {
      var id = Number(fg.getAttribute("data-id"));
      var row = rows.find(function (x) { return x.id === id; });
      fg.querySelector('[data-act="rm"]').addEventListener("click", async function (ev) {
        ev.stopPropagation();
        await sb.storage.from("photos").remove([row.storage_path]);
        await sb.from("photos").delete().eq("id", id);
        loadPhotos();
      });
    });
  }

  /* ---------------- daily question ---------------- */
  async function loadQuestion() {
    $("#q-text").textContent = qOfDay();
    var day = todayKey();
    var r = await sb.from("daily_answers").select("user_id,answer").eq("couple_id", S.couple.id).eq("day", day);
    if (r.error) { console.warn(r.error.message); return; }
    var rows = r.data || [];
    var mine = rows.find(function (a) { return a.user_id === S.user.id; });
    var theirs = rows.find(function (a) { return a.user_id !== S.user.id; });
    var box = $("#q-answer-box"), res = $("#q-results"), wait = $("#q-wait");
    if (!mine) {
      box.hidden = false; res.hidden = true; wait.hidden = true;
      $("#q-input").value = "";
    } else {
      box.hidden = true;
      $("#q-mine").textContent = mine.answer;
      $("#q-theirs-who").textContent = (S.partner && S.partner.display_name) || "شريكك";
      if (theirs) {
        $("#q-theirs").textContent = theirs.answer;
        res.hidden = false; wait.hidden = true;
      } else {
        res.hidden = false; wait.hidden = false;
        $("#q-theirs").textContent = "…";
      }
    }
  }
  async function saveAnswer() {
    var v = $("#q-input").value.trim();
    if (!v) { toast("اكتب إجابتك الأول"); return; }
    var r = await sb.from("daily_answers").upsert({
      couple_id: S.couple.id, user_id: S.user.id, day: todayKey(), answer: v
    }, { onConflict: "couple_id,user_id,day" });
    if (r.error) { toast("مش اتحفظت: " + r.error.message); return; }
    toast("إجابتك وصلت");
    loadQuestion();
  }

  /* ---------------- countdown ---------------- */
  function renderCountdown() {
    var c = S.couple;
    $("#cd-label").textContent = (c && c.important_label) || "يومنا";
    if (!c || !c.important_date) {
      $("#cd-num").textContent = "—";
      $("#cd-unit").textContent = "يوم";
      $("#cd-date").textContent = "لسه محددناش التاريخ";
      return;
    }
    var parts = c.important_date.split("-").map(Number);
    var target = new Date(parts[0], parts[1] - 1, parts[2]);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var diff = Math.round((target - today) / 86400000);
    $("#cd-num").textContent = Math.abs(diff);
    $("#cd-unit").textContent = diff >= 0 ? "يوم فاضل" : "يوم عدّى";
    $("#cd-date").textContent = target.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
  }

  /* ---------------- settings ---------------- */
  async function saveName() {
    var v = $("#set-name").value.trim();
    if (!v) return;
    var r = await sb.rpc("set_display_name", { p_name: v });
    if (r.error) { toast("مش اتحفظ: " + r.error.message); return; }
    S.profile.display_name = v;
    toast("اتحفظ");
  }
  async function saveDate() {
    var d = $("#set-date").value;
    var label = $("#set-date-label").value.trim();
    if (!d) { toast("اختار التاريخ"); return; }
    var r = await sb.rpc("set_important_date", { p_date: d, p_label: label || "يومنا" });
    if (r.error) { toast("مش اتحفظ: " + r.error.message); return; }
    await loadCouple();
    renderCountdown();
    toast("اتحفظ");
  }

  /* ---------------- status (what I am doing now) ---------------- */
  function renderChips() {
    var box = $("#status-chips");
    box.innerHTML = PRESETS.map(function (p) { return '<button class="chip" type="button">' + esc(p) + "</button>"; }).join("");
    Array.prototype.forEach.call(box.children, function (b) {
      b.addEventListener("click", function () { setStatus(b.textContent); });
    });
  }
  async function setStatus(text) {
    var t = (text || "").trim();
    if (!t) { toast("اكتب حاجة الأول"); return; }
    var now = new Date().toISOString();
    var r = await sb.from("profiles").update({ status_text: t, status_at: now }).eq("id", S.user.id);
    if (r.error) { toast("مش اتحفظ: " + r.error.message); return; }
    S.profile.status_text = t;
    S.profile.status_at = now;
    $("#status-custom").value = "";
    renderStatus();
    toast("حالتك بقت: " + t);
  }
  function renderStatus() {
    var me = S.profile || {};
    var mine = me.status_text || "";
    $("#my-status").textContent = mine || "لسه محددتش";
    $("#my-status-time").textContent = mine && me.status_at ? "من " + fmtTime(me.status_at) : "";
    var p = S.partner || {};
    $("#partner-status-label").textContent = (p.display_name || "شريكك") + " دلوقتي";
    $("#partner-status").textContent = p.status_text || "مش محدد";
    $("#partner-status-time").textContent = p.status_text && p.status_at ? "من " + fmtTime(p.status_at) : "";
  }

  /* ---------------- realtime ---------------- */
  function subscribe() {
    if (S.ch) { try { sb.removeChannel(S.ch); } catch (e) {} S.ch = null; }
    var cid = S.couple.id;
    var ch = sb.channel("bina-" + cid);
    ch.on("postgres_changes", { event: "*", schema: "public", table: "messages", filter: "couple_id=eq." + cid }, function () { if (S.view === "chat") loadChat(); });
    ch.on("postgres_changes", { event: "*", schema: "public", table: "list_items", filter: "couple_id=eq." + cid }, function () { if (S.view === "list") loadList(); });
    ch.on("postgres_changes", { event: "*", schema: "public", table: "notes", filter: "couple_id=eq." + cid }, function () { if (S.view === "notes") loadNotes(); });
    ch.on("postgres_changes", { event: "*", schema: "public", table: "photos", filter: "couple_id=eq." + cid }, function () { if (S.view === "album") loadPhotos(); });
    ch.on("postgres_changes", { event: "*", schema: "public", table: "daily_answers", filter: "couple_id=eq." + cid }, function () { loadQuestion(); });
    ch.on("postgres_changes", { event: "UPDATE", schema: "public", table: "profiles", filter: "couple_id=eq." + cid }, function () {
      loadCouple().then(renderStatus);
    });
    ch.on("postgres_changes", { event: "UPDATE", schema: "public", table: "couples", filter: "id=eq." + cid }, function () {
      loadCouple().then(renderCountdown);
    });
    ch.subscribe();
    S.ch = ch;
  }

  /* ---------------- boot ---------------- */
  sb.auth.onAuthStateChange(function (evt, session) {
    if (evt === "SIGNED_OUT" || !session) {
      if (S.bound) { clearInterval(S.poll); showScreen("screen-auth"); }
    }
  });

  (async function boot() {
    var s = await sb.auth.getSession();
    if (s.data && s.data.session) { await afterLogin(); }
    else { showScreen("screen-auth"); }

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
  })();
})();
