/* NextGen AI — progress, XP, lessons, quizzes and activities.
   Progress is saved only in this browser (localStorage). No account, no server. */
(function () {
  "use strict";

  /* ---------- Data ---------- */
  var QUESTS = [
    { id: "q1", name: "Fundamentals", page: "fundamentals.html", color: "", items: [
      ["q1-l1", "Lesson: What counts as AI", 10],
      ["q1-l2", "Lesson: How a model learns", 10],
      ["q1-l3", "Lesson: How chatbots write", 10],
      ["q1-act", "Activity: Tiny language model", 30],
      ["q1-quiz", "Checkpoint quiz", 40]
    ]},
    { id: "q2", name: "Tools and prompting", page: "tools.html", color: "coral", items: [
      ["q2-l1", "Lesson: Match the tool to the job", 10],
      ["q2-l2", "Lesson: Build a clear prompt", 10],
      ["q2-l3", "Lesson: Check, then improve", 10],
      ["q2-act", "Activity: Prompt builder", 30],
      ["q2-quiz", "Checkpoint quiz", 40]
    ]},
    { id: "q3", name: "Ethical use", page: "ethics.html", color: "sky", items: [
      ["q3-l1", "Lesson: Academic honesty", 10],
      ["q3-l2", "Lesson: Privacy and fairness", 10],
      ["q3-l3", "Lesson: Detectors and disclosure", 10],
      ["q3-act", "Activity: Decision scenarios", 30],
      ["q3-quiz", "Checkpoint quiz", 40]
    ]}
  ];
  var PAGE_HREF = { fundamentals: "fundamentals.html", tools: "tools.html", ethics: "ethics.html", glossary: "glossary.html" };
  var MAX_XP = 300;
  var LEVELS = [[0, "Explorer"], [100, "Builder"], [200, "Navigator"], [300, "AI Scholar"]];
  var KEY = "nextgenai-progress-v1";

  var XP_OF = {};
  QUESTS.forEach(function (q) { q.items.forEach(function (it) { XP_OF[it[0]] = it[2]; }); });


  /* ---------- Glossary data ---------- */
  var GLOSSARY = [
    { t: "AI detector", a: ["detector", "detectors", "ai detectors"], d: "A tool that guesses whether text was written by AI. Detectors are unreliable: they can flag human writing and miss AI writing, so a score is not proof.", q: "ethics" },
    { t: "Algorithm", d: "A set of step-by-step instructions a computer follows to solve a problem. Machine learning uses algorithms to find patterns in data.", q: "fundamentals" },
    { t: "Artificial intelligence (AI)", a: ["artificial intelligence", "ai"], d: "Computer systems that do tasks we usually connect with human thinking, like recognizing speech, sorting photos or answering questions.", q: "fundamentals" },
    { t: "Bias", d: "When an AI system's results are unfair or less accurate for some groups, often because its training data left people out or reflected stereotypes.", q: "fundamentals" },
    { t: "Chatbot", a: ["chatbots"], d: "An AI tool you talk to by typing or speaking. Most chatbots today are built on large language models.", q: "tools" },
    { t: "Citation", a: ["cite"], d: "A note saying where words or ideas came from. If you use AI-generated content, cite the tool, your prompt and the date.", q: "ethics" },
    { t: "Context", d: "Background you give an AI tool, such as your grade level or class, so its answer fits what you need.", q: "tools" },
    { t: "Deepfake", d: "A fake image, video or audio clip made with AI to look or sound like a real person. Deepfakes can spread misinformation or harm people.", q: "ethics" },
    { t: "Disclosure", a: ["disclose"], d: "Telling your teacher or reader how you used AI in your work, such as “I used a chatbot to brainstorm topics.”", q: "ethics" },
    { t: "Generative AI", d: "AI that creates new content, such as text, images, music or code, based on patterns it learned. Chatbots and image generators are generative AI.", q: "fundamentals" },
    { t: "Hallucination", d: "When an AI tool states something false as if it were true, like a fake quote, statistic or source.", q: "fundamentals" },
    { t: "Inference", d: "When a trained model uses what it learned to respond to something new, like answering your question.", q: "fundamentals" },
    { t: "Large language model (LLM)", a: ["large language model", "llm", "language model"], d: "A very large model trained on huge amounts of text to predict the next token. It's the technology behind most chatbots.", q: "fundamentals" },
    { t: "Machine learning", d: "A way of building AI where the computer learns patterns from many examples instead of following rules a person wrote by hand.", q: "fundamentals" },
    { t: "Model", d: "The part of an AI system that has learned patterns from data and uses them to make predictions or create content.", q: "fundamentals" },
    { t: "Neural network", d: "A type of model made of layers of connected math units, loosely inspired by the brain. Most modern AI, including chatbots, uses neural networks.", q: "fundamentals" },
    { t: "Parameters", d: "The internal numbers a model adjusts during training. Large models have billions of them.", q: "fundamentals" },
    { t: "Privacy", d: "Keeping personal information safe. Don't type names, grades, health details, passwords or other private information into AI tools.", q: "ethics" },
    { t: "Prompt", a: ["prompts"], d: "What you type or say to an AI tool. A clear prompt includes the task, topic, context, format and limits.", q: "tools" },
    { t: "Token", a: ["tokens"], d: "A small piece of text, such as a whole word or part of one. Language models read and write text one token at a time.", q: "fundamentals" },
    { t: "Training", d: "The stage where a model learns from example data by adjusting its parameters until its outputs match the examples better.", q: "fundamentals" },
    { t: "Training data", a: ["data"], d: "The examples a model learns from. A model can only be as good, current and fair as its training data.", q: "fundamentals" }
  ];
  var QUEST_NAMES = { fundamentals: "AI Fundamentals", tools: "Tools and Prompting", ethics: "Ethical Use" };
  function slug(t) { return t.toLowerCase().replace(/\(.*?\)/g, "").trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function findTerm(text) {
    var k = text.toLowerCase().replace(/[.:,]$/, "").trim();
    for (var i = 0; i < GLOSSARY.length; i++) {
      var g = GLOSSARY[i];
      if (g.t.toLowerCase() === k || slug(g.t) === slug(k) || (g.a && g.a.indexOf(k) !== -1)) return g;
    }
    return null;
  }

  /* ---------- Glossary page ---------- */
  function initGlossary() {
    var list = document.querySelector("[data-gl-list]");
    if (!list) return;
    var input = document.getElementById("gl-input");
    var count = document.querySelector("[data-gl-count]");
    var empty = document.querySelector("[data-gl-empty]");
    var lettersEl = document.querySelector("[data-gl-letters]");
    var sorted = GLOSSARY.slice().sort(function (a, b) { return a.t.localeCompare(b.t); });
    list.innerHTML = sorted.map(function (g) {
      var page = PAGE_HREF[g.q];
      return '<article class="gl-item" id="term-' + slug(g.t) + '" data-letter="' + g.t[0].toUpperCase() + '">' +
        "<h2>" + g.t + "</h2><p>" + g.d + "</p>" +
        '<a class="gl-quest" href="' + page + '">Learn more in ' + QUEST_NAMES[g.q] + " →</a></article>";
    }).join("");
    var letters = [];
    sorted.forEach(function (g) { var L = g.t[0].toUpperCase(); if (letters.indexOf(L) === -1) letters.push(L); });
    lettersEl.innerHTML = letters.map(function (L) { return '<button type="button" class="chip" data-letter="' + L + '">' + L + "</button>"; }).join("");
    lettersEl.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        input.value = "";
        filter();
        var first = list.querySelector('.gl-item[data-letter="' + b.getAttribute("data-letter") + '"]');
        if (first) { first.scrollIntoView({ behavior: "smooth", block: "start" }); first.classList.add("flash"); setTimeout(function () { first.classList.remove("flash"); }, 1200); }
      });
    });
    function filter() {
      var q = input.value.toLowerCase().trim();
      var shown = 0;
      list.querySelectorAll(".gl-item").forEach(function (el) {
        var match = !q || el.textContent.toLowerCase().indexOf(q) !== -1;
        el.hidden = !match;
        if (match) shown++;
      });
      count.textContent = q ? shown + " of " + sorted.length + " terms" : sorted.length + " terms";
      empty.hidden = shown !== 0;
    }
    input.addEventListener("input", filter);
    filter();
    // open a term from the link (#term-token)
    var h = (location.hash || "").slice(1);
    if (h.indexOf("term-") === 0) {
      var el = document.getElementById(h);
      if (el) { setTimeout(function () { el.scrollIntoView({ block: "start" }); el.classList.add("flash"); }, 50); }
    }
  }

  /* ---------- Term popups inside lessons ---------- */
  var openPop = null;
  function closePop() {
    if (openPop) { openPop.btn.setAttribute("aria-expanded", "false"); openPop.pop.remove(); openPop = null; }
  }
  function initTermPopups() {
    var seen = {};
    document.querySelectorAll(".lesson .body strong").forEach(function (st) {
      if (st.closest(".tip") || st.children.length) return;
      var g = findTerm(st.textContent);
      if (!g || seen[g.t]) return;
      seen[g.t] = true;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "term";
      btn.textContent = st.textContent;
      btn.setAttribute("aria-expanded", "false");
      btn.title = "Show definition";
      st.textContent = "";
      st.appendChild(btn);
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (openPop && openPop.btn === btn) { closePop(); return; }
        closePop();
        var pop = document.createElement("span");
        pop.className = "term-pop";
        pop.setAttribute("role", "note");
        pop.innerHTML = "<strong>" + g.t + "</strong>" + g.d + ' <a href="' + PAGE_HREF.glossary + "#term-" + slug(g.t) + '">Glossary →</a>';
        st.appendChild(pop);
        btn.setAttribute("aria-expanded", "true");
        openPop = { btn: btn, pop: pop };
      });
    });
    document.addEventListener("click", function (e) { if (openPop && !openPop.pop.contains(e.target)) closePop(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && openPop) { var b = openPop.btn; closePop(); b.focus(); } });
  }

  /* ---------- Accessibility menu ---------- */
  var A11Y_KEY = "nextgenai-a11y";
  function initA11y() {
    var btn = document.querySelector(".a11y-btn");
    var panel = document.getElementById("a11y-panel");
    if (!btn || !panel) return;
    var prefs = {};
    try { prefs = JSON.parse(window.localStorage.getItem(A11Y_KEY) || "{}") || {}; } catch (e) {}
    function apply() {
      ["large", "contrast", "spacing", "calm"].forEach(function (k) {
        document.documentElement.classList.toggle("a11y-" + k, !!prefs[k]);
        var cb = panel.querySelector('[data-a11y="' + k + '"]');
        if (cb) cb.checked = !!prefs[k];
      });
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { var first = panel.querySelector("input"); if (first) first.focus(); }
    });
    panel.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function () { if (!panel.hidden) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
    panel.querySelectorAll("[data-a11y]").forEach(function (cb) {
      cb.addEventListener("change", function () {
        prefs[cb.getAttribute("data-a11y")] = cb.checked;
        try { window.localStorage.setItem(A11Y_KEY, JSON.stringify(prefs)); } catch (e) {}
        apply();
      });
    });
    var reset = panel.querySelector("[data-a11y-reset]");
    if (reset) reset.addEventListener("click", function () {
      prefs = {};
      try { window.localStorage.removeItem(A11Y_KEY); } catch (e) {}
      apply();
    });
    apply();
  }

  /* ---------- Storage (wrapped: storage can be blocked) ---------- */
  var state = { done: {} };
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.done) state = s; }
    } catch (e) { /* private mode or blocked: keep in memory */ }
  }
  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function isDone(id) { return !!state.done[id]; }
  function totalXP() {
    var t = 0;
    Object.keys(state.done).forEach(function (id) { if (state.done[id] && XP_OF[id]) t += XP_OF[id]; });
    return t;
  }
  function questXP(q) {
    return q.items.reduce(function (s, it) { return s + (isDone(it[0]) ? it[2] : 0); }, 0);
  }
  function levelName(xp) {
    var name = LEVELS[0][1];
    LEVELS.forEach(function (l) { if (xp >= l[0]) name = l[1]; });
    return name;
  }

  /* ---------- Toast ---------- */
  var toastEl, toastTimer;
  function toast(html) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = html;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  /* ---------- Award XP ---------- */
  function award(id) {
    if (isDone(id) || !XP_OF[id]) return false;
    var before = levelName(totalXP());
    var badgesBefore = earnedBadges();
    state.done[id] = true;
    save();
    var after = levelName(totalXP());
    var newBadges = earnedBadges().filter(function (b) { return badgesBefore.indexOf(b) === -1; });
    var msg = "<b>+" + XP_OF[id] + " XP</b>" + (after !== before ? " · New level: <b>" + after + "</b>" : "");
    if (newBadges.length) {
      msg += " · Badge unlocked: <b>" + newBadges.join(", ") + "</b>";
      confetti();
    }
    toast(msg);
    renderAll(newBadges);
    return true;
  }

  /* ---------- Header XP bar ---------- */
  function renderHeader() {
    var xp = totalXP();
    document.querySelectorAll("[data-xp-label]").forEach(function (el) {
      el.innerHTML = "Level: <strong>" + levelName(xp) + "</strong> · " + xp + " / " + MAX_XP + " XP";
    });
    document.querySelectorAll("[data-xp-fill]").forEach(function (el) {
      el.style.width = Math.round((xp / MAX_XP) * 100) + "%";
    });
    document.querySelectorAll("[data-xp-track]").forEach(function (el) {
      el.setAttribute("aria-valuenow", xp);
    });
    // "Start quest" button points at the first unfinished quest
    document.querySelectorAll("[data-next-quest]").forEach(function (el) {
      var next = QUESTS.filter(function (q) { return questXP(q) < 100; })[0];
      if (next) {
        el.href = next.page;
        el.textContent = questXP(next) > 0 ? "Continue quest " + next.id.slice(1) : "Start quest " + next.id.slice(1);
      } else {
        el.href = "dashboard.html";
        el.textContent = "See your badges";
      }
    });
  }

  /* ---------- Lessons: mark complete ---------- */
  function initLessons() {
    document.querySelectorAll("details.lesson[data-item]").forEach(function (d) {
      var id = d.getAttribute("data-item");
      var btn = d.querySelector("[data-complete]");
      if (!btn) return;
      btn.addEventListener("click", function () { award(id); });
    });
  }
  function renderLessons() {
    document.querySelectorAll("details.lesson[data-item]").forEach(function (d) {
      var id = d.getAttribute("data-item");
      var done = isDone(id);
      d.classList.toggle("done", done);
      var chip = d.querySelector(".xp-chip");
      if (chip) chip.textContent = done ? "Done ✓" : "+" + XP_OF[id] + " XP";
      var btn = d.querySelector("[data-complete]");
      if (btn) {
        btn.disabled = done;
        btn.textContent = done ? "Lesson complete ✓" : "Mark lesson complete (+" + XP_OF[id] + " XP)";
      }
    });
  }

  /* ---------- Quizzes ---------- */
  function initQuizzes() {
    document.querySelectorAll("form.quiz[data-item]").forEach(function (form) {
      var id = form.getAttribute("data-item");
      var pass = parseInt(form.getAttribute("data-pass") || "3", 10);
      var status = form.querySelector(".status");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var sets = form.querySelectorAll("fieldset[data-answer]");
        var score = 0, unanswered = 0;
        sets.forEach(function (fs) {
          var answer = fs.getAttribute("data-answer");
          var picked = fs.querySelector("input:checked");
          fs.querySelectorAll(".option").forEach(function (o) { o.classList.remove("correct", "wrong"); });
          if (!picked) { unanswered++; return; }
          var opt = picked.closest(".option");
          if (picked.value === answer) { score++; opt.classList.add("correct"); }
          else {
            opt.classList.add("wrong");
            var right = fs.querySelector('input[value="' + answer + '"]');
            if (right) right.closest(".option").classList.add("correct");
          }
        });
        if (unanswered) {
          status.className = "status bad";
          status.textContent = "Answer all " + sets.length + " questions first (" + unanswered + " left).";
          return;
        }
        form.classList.add("checked");
        if (score >= pass) {
          status.className = "status good";
          status.textContent = "You got " + score + " of " + sets.length + ". Quest checkpoint passed!";
          award(id);
        } else {
          status.className = "status bad";
          status.textContent = "You got " + score + " of " + sets.length + ". Read the explanations, then try again. You need " + pass + " to pass.";
        }
      });
      var retry = form.querySelector("[data-retry]");
      if (retry) retry.addEventListener("click", function () {
        form.reset();
        form.classList.remove("checked");
        form.querySelectorAll(".option").forEach(function (o) { o.classList.remove("correct", "wrong"); });
        status.textContent = "";
      });
    });
  }
  function renderQuizzes() {
    document.querySelectorAll("form.quiz[data-item]").forEach(function (form) {
      var badge = form.querySelector("[data-quiz-done]");
      if (badge) badge.hidden = !isDone(form.getAttribute("data-item"));
    });
  }

  /* ---------- Activity 1: tiny next-word model ---------- */
  function initTinyModel() {
    var root = document.getElementById("tiny-model");
    if (!root) return;
    var corpus = [
      "the moon is made of rock .",
      "the pizza is made of cheese .",
      "the moon is very bright tonight .",
      "the sun is a star .",
      "the earth is a planet .",
      "a planet is made of rock .",
      "the star is very bright .",
      "the cat is sleeping on the mat .",
      "the dog is chasing the cat .",
      "my homework is due on friday .",
      "my test is on friday .",
      "my dog is very bright ."
    ];
    // count which word follows which (a bigram model)
    var counts = {};
    corpus.forEach(function (s) {
      var w = s.split(" ");
      for (var i = 0; i < w.length - 1; i++) {
        counts[w[i]] = counts[w[i]] || {};
        counts[w[i]][w[i + 1]] = (counts[w[i]][w[i + 1]] || 0) + 1;
      }
    });
    function nextOptions(word) {
      var c = counts[word] || {};
      var total = Object.keys(c).reduce(function (s, k) { return s + c[k]; }, 0);
      return Object.keys(c).map(function (k) { return { word: k, p: c[k] / total }; })
        .sort(function (a, b) { return b.p - a.p; });
    }
    function sample(opts) {
      var r = Math.random(), acc = 0;
      for (var i = 0; i < opts.length; i++) { acc += opts[i].p; if (r <= acc) return opts[i].word; }
      return opts[opts.length - 1].word;
    }

    var out = root.querySelector("[data-output]");
    var probs = root.querySelector("[data-probs]");
    var stepBtn = root.querySelector("[data-step]");
    var finishBtn = root.querySelector("[data-finish]");
    var count = root.querySelector("[data-count]");
    var reflect = root.querySelector("[data-reflect]");
    var words = [];
    var finished = 0;

    function draw(newIndex) {
      out.innerHTML = words.length
        ? words.map(function (w, i) { return i === newIndex ? '<span class="w-new">' + w + "</span>" : w; }).join(" ").replace(" .", ".")
        : '<span class="small">Pick a first word to start.</span>';
      var last = words[words.length - 1];
      var ended = last === ".";
      probs.innerHTML = "";
      if (!words.length || ended) {
        stepBtn.disabled = true; finishBtn.disabled = true;
        return;
      }
      stepBtn.disabled = false; finishBtn.disabled = false;
      var opts = nextOptions(last);
      opts.forEach(function (o, i) {
        var row = document.createElement("div");
        row.className = "prob" + (i === 0 ? " top" : "");
        row.innerHTML = "<span>" + (o.word === "." ? "(end)" : o.word) + '</span><div class="track"><div class="fill" style="width:' +
          Math.round(o.p * 100) + '%"></div></div><span>' + Math.round(o.p * 100) + "%</span>";
        probs.appendChild(row);
      });
    }
    function step() {
      var last = words[words.length - 1];
      var opts = nextOptions(last);
      if (!opts.length) { words.push("."); }
      else words.push(sample(opts));
      if (words[words.length - 1] === ".") sentenceDone();
      draw(words.length - 1);
    }
    function sentenceDone() {
      finished++;
      count.textContent = finished;
      if (finished >= 3) { reflect.hidden = false; award("q1-act"); }
    }
    root.querySelectorAll("[data-start]").forEach(function (b) {
      b.addEventListener("click", function () {
        words = [b.getAttribute("data-start")];
        draw(0);
      });
    });
    stepBtn.addEventListener("click", step);
    finishBtn.addEventListener("click", function () {
      var guard = 0;
      while (words[words.length - 1] !== "." && guard++ < 20) {
        var opts = nextOptions(words[words.length - 1]);
        words.push(opts.length ? sample(opts) : ".");
      }
      if (words[words.length - 1] !== ".") words.push(".");
      sentenceDone();
      draw(-1);
    });
    if (isDone("q1-act")) reflect.hidden = false;
    draw(-1);
  }

  /* ---------- Activity 2: prompt builder ---------- */
  function initPromptBuilder() {
    var root = document.getElementById("prompt-builder");
    if (!root) return;
    var f = {
      task: root.querySelector("#pb-task"),
      topic: root.querySelector("#pb-topic"),
      who: root.querySelector("#pb-who"),
      format: root.querySelector("#pb-format"),
      limits: root.querySelector("#pb-limits")
    };
    var out = root.querySelector("[data-output]");
    var meter = root.querySelector("[data-meter]");
    var meterText = root.querySelector("[data-meter-text]");
    var status = root.querySelector(".status");
    var parts = ["task", "topic", "who", "format", "limits"];

    function filled() { return parts.filter(function (p) { return f[p].value.trim() !== ""; }); }
    function build() {
      var t = f.task.value, topic = f.topic.value.trim(), who = f.who.value, fmt = f.format.value, lim = f.limits.value.trim();
      var s = [];
      if (t || topic) s.push((t || "Help me with") + " " + (topic || "[topic]") + ".");
      if (who) s.push("I am " + who + ".");
      if (fmt) s.push(fmt + ".");
      if (lim) s.push(lim.replace(/\.$/, "") + ".");
      return s.join(" ");
    }
    function update() {
      var n = filled().length;
      out.textContent = build() || "Your prompt will appear here as you fill in the parts.";
      meter.style.width = (n / parts.length) * 100 + "%";
      meter.style.background = n >= 5 ? "#a9cc2e" : n >= 3 ? "#ffc857" : "var(--coral)";
      meterText.textContent = n + " of 5 parts: " + (n >= 5 ? "clear prompt" : n >= 3 ? "getting clearer" : "still vague");
    }
    parts.forEach(function (p) { f[p].addEventListener("input", update); f[p].addEventListener("change", update); });
    root.querySelectorAll("[data-limit]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        var v = chip.getAttribute("data-limit");
        var cur = f.limits.value.trim();
        if (cur.indexOf(v) === -1) f.limits.value = cur ? cur.replace(/\.$/, "") + ". " + v : v;
        update();
      });
    });
    root.querySelector("[data-build]").addEventListener("click", function () {
      var missing = parts.filter(function (p) { return f[p].value.trim() === ""; });
      if (missing.length) {
        status.className = "status bad";
        status.textContent = "Add the missing part" + (missing.length > 1 ? "s" : "") + ": " + missing.join(", ") + ".";
        return;
      }
      status.className = "status good";
      status.textContent = "Nice. That prompt says what you want, who it's for, how to format it and what not to do.";
      award("q2-act");
    });
    var copy = root.querySelector("[data-copy]");
    if (copy) copy.addEventListener("click", function () { copyText(out.textContent, copy); });
    update();
  }

  /* ---------- Activity 3: decision scenarios ---------- */
  function initScenarios() {
    var root = document.getElementById("scenarios");
    if (!root) return;
    var solved = {};
    var items = root.querySelectorAll(".scenario[data-answer]");
    items.forEach(function (sc, idx) {
      var answer = sc.getAttribute("data-answer");
      var fb = sc.querySelector(".feedback");
      sc.querySelectorAll("[data-choice]").forEach(function (b) {
        b.addEventListener("click", function () {
          sc.querySelectorAll("[data-choice]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true");
          var right = b.getAttribute("data-choice") === answer;
          fb.className = "feedback show " + (right ? "good" : "bad");
          fb.innerHTML = (right ? "<strong>Good call.</strong> " : "<strong>Not quite.</strong> ") + sc.querySelector("template").innerHTML;
          if (right) solved[idx] = true;
          if (Object.keys(solved).length === items.length) award("q3-act");
        });
      });
    });
  }

  /* ---------- MLA citation helper ---------- */
  function initCitation() {
    var root = document.getElementById("mla-helper");
    if (!root) return;
    var g = function (id) { return root.querySelector("#" + id); };
    var out = root.querySelector("[data-output]");
    var months = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
    function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function mlaDate(v) {
      if (!v) return "";
      var p = v.split("-");
      return parseInt(p[2], 10) + " " + months[parseInt(p[1], 10) - 1] + " " + p[0];
    }
    function update() {
      var prompt = g("mla-prompt").value.trim(), tool = g("mla-tool").value.trim(), ver = g("mla-version").value.trim(),
        co = g("mla-company").value.trim(), date = mlaDate(g("mla-date").value), url = g("mla-url").value.trim().replace(/^https?:\/\//, "");
      if (!prompt && !tool) { out.innerHTML = '<span class="small">Fill in the fields to build your citation.</span>'; return; }
      var s = "“" + esc(prompt || "[your prompt]") + "” prompt. <em>" + esc(tool || "[Tool name]") + "</em>, ";
      if (ver) s += esc(ver) + " version, ";
      s += esc(co || "[Company]") + ", " + (date || "[date]") + (url ? ", " + esc(url) : "") + ".";
      out.innerHTML = s;
    }
    root.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", update); });
    var copy = root.querySelector("[data-copy]");
    if (copy) copy.addEventListener("click", function () { copyText(out.textContent, copy); });
    update();
  }

  function copyText(text, btn) {
    var done = function () { var t = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = t; }, 1500); };
    try {
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {});
    } catch (e) {}
  }

  /* ---------- Dashboard ---------- */
  var BADGES = [
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4h12l-2.5 4 2.5 4H5"/></svg>', name: "First Step", desc: "Earn your first XP", test: function () { return totalXP() > 0; } },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>', name: "Model Maker", desc: "Finish the Fundamentals quest", test: function () { return questXP(QUESTS[0]) === 100; } },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/></svg>', name: "Prompt Pro", desc: "Finish the Tools quest", test: function () { return questXP(QUESTS[1]) === 100; } },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg>', name: "Fair Player", desc: "Finish the Ethics quest", test: function () { return questXP(QUESTS[2]) === 100; } },
    { icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/></svg>', name: "AI Scholar", desc: "Earn all 300 XP", test: function () { return totalXP() === MAX_XP; } }
  ];
  function renderDashboard(justEarned) {
    var dash = document.getElementById("dash-quests");
    if (!dash) return;
    dash.innerHTML = "";
    QUESTS.forEach(function (q, i) {
      var xp = questXP(q);
      var card = document.createElement("article");
      card.className = "card progress-card";
      var list = q.items.map(function (it) {
        return '<li class="' + (isDone(it[0]) ? "done" : "") + '">' + it[1] + ' <span class="small">(' + it[2] + " XP)</span></li>";
      }).join("");
      var label = xp === 100 ? "Review quest" : xp > 0 ? "Continue quest" : "Start quest";
      card.innerHTML =
        '<h3><span class="num ' + q.color + '">' + (i + 1) + "</span>" + q.name + "</h3>" +
        '<div class="pct">' + xp + '%</div>' +
        '<div class="big-bar" role="progressbar" aria-label="' + q.name + ' progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + xp + '"><div style="width:' + xp + '%"></div></div>' +
        '<ul class="checklist">' + list + "</ul>" +
        '<a class="btn btn-purple" href="' + q.page + '">' + label + "</a>";
      dash.appendChild(card);
    });
    var badges = document.getElementById("dash-badges");
    badges.innerHTML = "";
    BADGES.forEach(function (b) {
      var earned = b.test();
      var el = document.createElement("div");
      el.className = "badge" + (earned ? " earned" : "") + (justEarned && justEarned.indexOf(b.name) !== -1 ? " just" : "");
      el.innerHTML = '<div class="icon" aria-hidden="true">' + b.icon + "</div><strong>" + b.name + "</strong>" +
        '<span class="small">' + (earned ? "Earned!" : b.desc) + "</span>";
      badges.appendChild(el);
    });
    var total = document.getElementById("dash-total");
    if (total) total.textContent = totalXP() + " / " + MAX_XP + " XP · Level: " + levelName(totalXP());
  }
  function initReset() {
    var btn = document.getElementById("reset-btn");
    if (!btn) return;
    var armed = false;
    btn.addEventListener("click", function () {
      if (!armed) {
        armed = true;
        btn.textContent = "Click again to erase all progress";
        setTimeout(function () { armed = false; btn.textContent = "Reset my progress"; }, 4000);
        return;
      }
      state = { done: {} };
      save();
      armed = false;
      btn.textContent = "Reset my progress";
      toast("Progress reset");
      renderAll();
    });
  }

  function renderAll(justEarned) {
    renderHeader();
    renderLessons();
    renderQuizzes();
    renderDashboard(justEarned || []);
    renderHomeProgress();
    renderHomeMap();
    renderResume();
    renderCertificate();
  }

  function earnedBadges() {
    return BADGES.filter(function (b) { return b.test(); }).map(function (b) { return b.name; });
  }

  function confetti() {
    try {
      if (document.documentElement.classList.contains("a11y-calm")) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    } catch (e) {}
    var colors = ["#d6ff4d", "#ff9a7a", "#8fd8ff", "#4527c9", "#ffffff"];
    var box = document.createElement("div");
    box.className = "confetti";
    for (var i = 0; i < 70; i++) {
      var c = document.createElement("i");
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = colors[i % colors.length];
      c.style.animationDelay = Math.random() * 0.5 + "s";
      c.style.animationDuration = 1.2 + Math.random() * 1 + "s";
      box.appendChild(c);
    }
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3000);
  }

  /* ---------- Home: progress on quest cards ---------- */
  function renderHomeProgress() {
    document.querySelectorAll("[data-quest-progress]").forEach(function (el) {
      var q = QUESTS.filter(function (x) { return x.id === el.getAttribute("data-quest-progress"); })[0];
      if (!q) return;
      var xp = questXP(q);
      el.querySelector(".mini-bar > *").style.width = xp + "%";
      el.lastElementChild.textContent = xp === 100 ? "Complete ✓" : xp + " / 100 XP";
      el.classList.toggle("complete", xp === 100);
    });
  }


  /* ---------- Home: interactive next-word demo ---------- */
  function initHomeDemo() {
    var textEl = document.querySelector("[data-demo-text]");
    if (!textEl) return;
    var bars = document.querySelector("[data-demo-bars]");
    var verdict = document.querySelector("[data-demo-verdict]");
    var label = document.querySelector("[data-demo-label]");
    var timer = document.querySelector("[data-demo-timer]");
    var nextBtn = document.querySelector("[data-demo-next]");
    var steps = document.querySelector("[data-demo-steps]");
    var EX = [
      { p: "The first person to walk on Mars was", o: [["Neil", 46], ["Buzz", 22], ["Elon", 13]], r: { Neil: " Armstrong.", Buzz: " Aldrin.", Elon: " Musk." },
        v: function (w, top) { return ["warn", "False! " + (top ? "That was the most likely word, but " : "Sounds possible, but ") + "no one has ever walked on Mars. The model only knows which words usually go together."]; } },
      { p: "The mitochondria is the", o: [["powerhouse", 71], ["center", 17], ["engine", 8]], r: { powerhouse: " of the cell.", center: " of the cell.", engine: " of the cell." },
        v: function (w, top) { return top ? ["ok", "Most likely, and true. Here, the likely answer is also the right one."] : ["mid", "Less likely. The model picks “powerhouse” 71% of the time, because that phrase shows up so often online."]; } },
      { p: "Photosynthesis turns sunlight into", o: [["energy", 58], ["sugar", 27], ["food", 11]], r: { energy: " for the plant.", sugar: " for the plant.", food: " for the plant." },
        v: function (w, top) { return ["ok", "All three are reasonable here. Likely words aren't always wrong, which is why mistakes are hard to spot!"]; } }
    ];
    var timers = [], idx = 0, picked = false, interacted = false;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function drawSteps() { steps.innerHTML = EX.map(function (_, k) { return '<i class="' + (k === idx ? "now" : "") + '"></i>'; }).join(""); }
    function startTimer(ms) {
      timer.style.transition = "none"; timer.style.width = "100%"; void timer.offsetWidth;
      if (isCalm()) { timer.style.width = "0"; return; }
      timer.style.transition = "width " + ms + "ms linear"; timer.style.width = "0%";
    }
    function choose(k) {
      if (picked) return;
      picked = true; clearAll();
      var ex = EX[idx], w = ex.o[k][0], top = k === 0;
      timer.style.transition = "none"; timer.style.width = "0";
      bars.querySelectorAll(".dbar").forEach(function (b, j) {
        b.disabled = true;
        b.classList.toggle("pick", j === k);
        b.classList.toggle("dim", j !== k);
      });
      textEl.innerHTML = ex.p + ' <span class="w-new pop">' + w + "</span>";
      later(function () {
        textEl.innerHTML = ex.p + ' <span class="w-new">' + w + "</span>" + ex.r[w];
        var v = ex.v(w, top);
        verdict.innerHTML = '<span class="verdict ' + v[0] + '">' + v[1] + "</span>";
        label.textContent = top ? "You picked what a chatbot would pick." : "A chatbot usually picks the top word.";
        nextBtn.hidden = false;
        if (!interacted) later(function () { go(idx + 1); }, v[0] === "warn" ? 5200 : 4200);
      }, 450);
    }
    function go(i) {
      clearAll();
      idx = (i + EX.length) % EX.length; picked = false;
      var ex = EX[idx];
      drawSteps();
      textEl.textContent = ""; verdict.innerHTML = ""; nextBtn.hidden = true;
      label.textContent = "Watch the sentence…";
      bars.innerHTML = ex.o.map(function (o, k) {
        return '<button type="button" class="dbar" data-k="' + k + '"><span>' + o[0] + '</span><span class="track"><span class="fill"></span></span><span>' + o[1] + "%</span></button>";
      }).join("");
      bars.querySelectorAll(".dbar").forEach(function (b) {
        b.addEventListener("click", function () { interacted = true; choose(+b.getAttribute("data-k")); });
      });
      var showOptions = function () {
        label.innerHTML = "<strong>Your turn:</strong> tap the next word";
        bars.querySelectorAll(".dbar").forEach(function (b, k) {
          later(function () { b.classList.add("show"); b.querySelector(".fill").style.width = ex.o[k][1] + "%"; }, k * 140);
        });
        if (!interacted) { startTimer(5000); later(function () { choose(0); }, 5000); }
      };
      if (isCalm()) { textEl.textContent = ex.p; showOptions(); return; }
      var n = 0;
      (function type() {
        n++; textEl.textContent = ex.p.slice(0, n);
        if (n < ex.p.length) later(type, 34); else later(showOptions, 250);
      })();
    }
    nextBtn.addEventListener("click", function () { interacted = true; go(idx + 1); });
    go(0);
  }

  /* ---------- Home: count-up stats, staggered pops ---------- */
  function initHomeMotion() {
    if (!document.querySelector(".home-hero")) return;
    if (!isCalm()) {
      document.querySelectorAll("[data-count]").forEach(function (el) {
        var end = +el.getAttribute("data-count"), t0 = null;
        el.textContent = "0";
        function step(ts) {
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / 1100);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        }
        setTimeout(function () { requestAnimationFrame(step); }, 300);
      });
    }
    // pop things in when they scroll into view (content is visible without JS)
    if (isCalm() || !("IntersectionObserver" in window)) return;
    var groups = [".stop", ".loop-tabs", ".game", ".fact-tile", ".sticker", ".level-path span", ".cta-strip a", ".goal .badge-row"];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("popped");
        io.unobserve(e.target);
      });
    }, { threshold: 0.2 });
    groups.forEach(function (sel) {
      document.querySelectorAll(".home-hero ~ * " + sel + ", .home-hero ~ " + sel).forEach(function (el, i) {
        el.classList.add("pop-ready");
        el.style.animationDelay = (i % 6) * 90 + "ms";
        io.observe(el);
      });
    });
  }

  /* ---------- Home: one-at-a-time games ---------- */
  function makeGame(id, items, rightMsg, wrongMsg) {
    var root = document.getElementById(id);
    if (!root) return;
    var q = root.querySelector("[data-q]"), hint = root.querySelector("[data-hint]"), stage = root.querySelector(".game-stage");
    var btns = root.querySelector("[data-btns]"), result = root.querySelector("[data-result]"), dots = root.querySelector("[data-dots]");
    var i = 0, score = 0, marks = [];
    var firstHint = hint.textContent;
    function drawDots() {
      dots.innerHTML = items.map(function (_, k) { return '<i class="' + (marks[k] || (k === i ? "now" : "")) + '"></i>'; }).join("");
    }
    function show() {
      q.textContent = items[i].q;
      hint.textContent = firstHint;
      btns.hidden = false; result.hidden = true;
      stage.classList.remove("swap"); void stage.offsetWidth; stage.classList.add("swap");
      drawDots();
    }
    function finish() {
      btns.hidden = true;
      q.textContent = score + " / " + items.length;
      if (score === items.length) confetti();
      hint.textContent = score === items.length ? "Perfect score!" : score >= items.length - 1 ? "So close. Nice work!" : "Good start. The quests will help!";
      result.className = "game-result " + (score >= items.length - 1 ? "ok" : "no");
      result.innerHTML = "<div>Done!<span>Ready for the real thing?</span></div>" +
        '<button type="button" class="btn btn-white" data-again>Play again</button>';
      result.hidden = false;
      result.querySelector("[data-again]").addEventListener("click", function () { i = 0; score = 0; marks = []; show(); });
      stage.classList.remove("swap"); void stage.offsetWidth; stage.classList.add("swap");
    }
    btns.querySelectorAll("[data-pick]").forEach(function (b) {
      b.addEventListener("click", function () {
        var ok = b.getAttribute("data-pick") === String(items[i].a);
        if (ok) score++;
        marks[i] = ok ? "ok" : "no";
        drawDots();
        btns.hidden = true;
        root.classList.remove("shake", "bump"); void root.offsetWidth;
        if (!isCalm()) root.classList.add(ok ? "bump" : "shake");
        result.className = "game-result " + (ok ? "ok" : "no");
        result.innerHTML = "<div>" + (ok ? rightMsg : wrongMsg) + "<span>" + items[i].why + "</span></div>" +
          '<button type="button" class="btn btn-white" data-next>' + (i < items.length - 1 ? "Next →" : "See score") + "</button>";
        result.hidden = false;
        var nx = result.querySelector("[data-next]");
        nx.addEventListener("click", function () { i++; if (i < items.length) show(); else finish(); });
        nx.focus();
      });
    });
    show();
  }
  function initFacts() {
    var el = document.querySelector("[data-fact]");
    if (!el) return;
    var facts = [
      "Your phone's keyboard suggestions are a tiny next-word predictor, just like a chatbot.",
      "Chatbots don't read whole words. They read tokens, which are often pieces of words.",
      "The word \u201Crobot\u201D comes from a 1920 Czech play called R.U.R.",
      "The term \u201Cartificial intelligence\u201D was first used in 1955, in a proposal for a summer research project at Dartmouth.",
      "AI image generators learn from millions of images, so they can copy the biases in them too.",
      "A chatbot doesn't search for the truth. It predicts which words are likely to come next."
    ];
    var i = 0;
    document.querySelector("[data-fact-next]").addEventListener("click", function () {
      i = (i + 1) % facts.length;
      el.textContent = facts[i];
      el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap");
    });
  }
  function initGames() {
    initFacts();
    makeGame("ai-or-not", [
      { q: "Spam filter", a: 1, why: "It learned what spam looks like from millions of emails." },
      { q: "Calculator", a: 0, why: "It follows fixed math rules. It never learns from data." },
      { q: "Face unlock", a: 1, why: "A model learned what faces look like, then matches yours." },
      { q: "Alarm clock", a: 0, why: "It rings at the time you set. No learning involved." },
      { q: "“Recommended for you”", a: 1, why: "It predicts what you'll like from what you and others watched." },
      { q: "Light on a timer", a: 0, why: "A simple rule: on at 7, off at 11." }
    ], "Correct!", "Not quite.");
    makeGame("myth-or-fact", [
      { q: "“AI understands what it's saying.”", a: 0, why: "Myth. It predicts likely words. It doesn't know if they're true." },
      { q: "“Chatbots can make up sources that don't exist.”", a: 1, why: "Fact. Always open and check every source." },
      { q: "“AI detectors can prove someone cheated.”", a: 0, why: "Myth. Detectors are unreliable and can flag human writing." },
      { q: "“AI can be unfair if its training data is.”", a: 1, why: "Fact. That's called bias." },
      { q: "“Using AI for school is always cheating.”", a: 0, why: "Myth. It depends on your teacher's rules and honest use." }
    ], "You got it!", "Not quite.");
    // loop tabs
    var panel = document.querySelector("[data-panel]");
    if (panel) {
      var texts = [
        "Three short lessons, about 3 minutes each. <strong>+10 XP each</strong>",
        "A hands-on activity: run a model, build a prompt or make the call. <strong>+30 XP</strong>",
        "A 4-question quiz with instant feedback. <strong>+40 XP</strong>"
      ];
      var tabs = document.querySelectorAll(".loop-tab");
      tabs.forEach(function (t) {
        t.addEventListener("click", function () {
          tabs.forEach(function (x) { x.setAttribute("aria-selected", "false"); });
          t.setAttribute("aria-selected", "true");
          panel.innerHTML = texts[+t.getAttribute("data-tab")];
        });
      });
    }
  }

  /* ---------- Home: quest map + badges ---------- */
  function renderHomeMap() {
    var stops = document.querySelectorAll(".stop[data-stop]");
    if (!stops.length) return;
    var nextSet = false;
    stops.forEach(function (st) {
      var q = QUESTS.filter(function (x) { return x.id === st.getAttribute("data-stop"); })[0];
      var xp = questXP(q);
      st.classList.toggle("complete", xp === 100);
      st.classList.remove("next");
      if (xp < 100 && !nextSet) { st.classList.add("next"); nextSet = true; }

    });
    var lvl = levelName(totalXP());
    document.querySelectorAll(".level-path span").forEach(function (sp) { sp.classList.toggle("current", sp.textContent === lvl); });
    var row = document.querySelector("[data-home-badges]");
    if (row) row.innerHTML = BADGES.map(function (b) {
      var e = b.test();
      return '<div class="hb' + (e ? " earned" : "") + '" title="' + b.desc + '"><div class="ic" aria-hidden="true">' + b.icon + "</div>" + b.name + "</div>";
    }).join("");
  }


  /* ---------- Home v2: rotating word, resume card, ticker, myths, reveal ---------- */
  function isCalm() {
    if (document.documentElement.classList.contains("a11y-calm")) return true;
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  function initHomeExtras() {
    var rot = document.querySelector("[data-rotate]");
    if (rot) {
      var words = rot.getAttribute("data-rotate").split("|"), wi = 0;
      setInterval(function () {
        if (isCalm()) return;
        rot.classList.add("out");
        setTimeout(function () { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove("out"); }, 260);
      }, 2600);
    }
    var spotTerm = document.querySelector("[data-spot-term]");
    if (spotTerm) {
      var order = ["Hallucination", "Token", "Training data", "Bias", "Prompt", "Model", "AI detector", "Deepfake", "Disclosure", "Large language model (LLM)"];
      var list = order.map(function (n) { return GLOSSARY.filter(function (g) { return g.t === n; })[0]; }).filter(Boolean);
      var si = 0;
      var main = document.querySelector(".spot-main");
      var countEl = document.querySelector("[data-spot-count]");
      var showSpot = function () {
        var g = list[si];
        spotTerm.textContent = g.t;
        document.querySelector("[data-spot-def]").textContent = g.d;
        countEl.textContent = (si + 1) + " / " + list.length;
        main.classList.remove("swap"); void main.offsetWidth; main.classList.add("swap");
      };
      document.querySelector("[data-spot-next]").addEventListener("click", function () { si = (si + 1) % list.length; showSpot(); });
      showSpot();
    }
  }
  function renderResume() {
    var box = document.querySelector("[data-resume]");
    if (!box) return;
    var xp = totalXP();
    if (!xp) { box.hidden = true; return; }
    box.hidden = false;
    var next = LEVELS.filter(function (l) { return l[0] > xp; })[0];
    box.querySelector("[data-resume-text]").innerHTML = next
      ? "Welcome back, <strong>" + levelName(xp) + "</strong>. Just <strong>" + (next[0] - xp) + " XP</strong> to " + next[1] + "."
      : "You're an <strong>AI Scholar</strong>. Your certificate is ready on the Dashboard.";
  }

  /* ---------- Certificate ---------- */
  function renderCertificate() {
    var cert = document.getElementById("cert");
    if (!cert) return;
    var unlocked = totalXP() === MAX_XP;
    cert.classList.toggle("unlocked", unlocked);
    var name = (state.name || "").trim();
    cert.querySelector("[data-cert-name]").textContent = name || "Your name";
    var d = new Date();
    var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    cert.querySelector("[data-cert-date]").textContent = unlocked ? "Awarded " + months[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear() : "";
    var input = document.getElementById("cert-name-input");
    if (input && document.activeElement !== input) input.value = state.name || "";
    var printBtn = document.getElementById("cert-print");
    if (printBtn) printBtn.disabled = !unlocked;
  }
  function initCertificate() {
    var input = document.getElementById("cert-name-input");
    if (!input) return;
    input.addEventListener("input", function () { state.name = input.value; save(); renderCertificate(); });
    document.getElementById("cert-print").addEventListener("click", function () {
      try { window.print(); } catch (e) {}
    });
  }

  /* ---------- Spot the hallucination ---------- */
  function initSpotGame() {
    var root = document.getElementById("spot-game");
    if (!root) return;
    var claims = root.querySelectorAll(".claim");
    var status = root.querySelector(".status");
    var explain = root.querySelector("[data-explain]");
    var checked = false;
    claims.forEach(function (c) {
      c.addEventListener("click", function () {
        if (checked) return;
        c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") === "true" ? "false" : "true");
      });
    });
    root.querySelector("[data-check]").addEventListener("click", function () {
      var hits = 0, wrong = 0, total = 0;
      claims.forEach(function (c) {
        var isFalse = c.getAttribute("data-false") === "1";
        var picked = c.getAttribute("aria-pressed") === "true";
        if (isFalse) total++;
        c.classList.remove("hit", "miss", "missed");
        if (picked && isFalse) { hits++; c.classList.add("hit"); }
        else if (picked && !isFalse) { wrong++; c.classList.add("miss"); }
        else if (!picked && isFalse) c.classList.add("missed");
      });
      checked = true;
      explain.hidden = false;
      if (hits === total && wrong === 0) {
        status.className = "status good";
        status.textContent = "You caught both hallucinations with no false alarms. Fact-checker skills unlocked!";
      } else {
        status.className = "status bad";
        status.textContent = "You caught " + hits + " of " + total + (wrong ? ", and flagged " + wrong + " true claim" + (wrong > 1 ? "s" : "") : "") + ". Lime = caught, red = true claim you flagged, dashed = missed.";
      }
    });
    root.querySelector("[data-again]").addEventListener("click", function () {
      checked = false;
      explain.hidden = true;
      status.textContent = "";
      claims.forEach(function (c) { c.setAttribute("aria-pressed", "false"); c.classList.remove("hit", "miss", "missed"); });
    });
  }

  /* ---------- Placeholder TSA document links ---------- */
  function initDocLinks() {
    document.querySelectorAll("[data-doc]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (a.getAttribute("href") === "#") {
          e.preventDefault();
          toast("This link will open the team's completed TSA document.");
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    load();
    document.documentElement.classList.add("js");
    initLessons();
    initQuizzes();
    initTinyModel();
    initPromptBuilder();
    initScenarios();
    initCitation();
    initReset();
    initCertificate();
    initSpotGame();
    initDocLinks();
    initGlossary();
    initTermPopups();
    initA11y();
    initHomeDemo();
    initGames();
    initHomeExtras();
    renderAll();
    initHomeMotion();
  });
})();
