/* ==========================================================================
   English Grammar Context Lab — Live Dictionary & Pronunciation Helper
   Uses Free Dictionary API (https://dictionaryapi.dev/) with Wiktionary REST
   fallback + Web Speech API audio fallback. No API key required.
   Automatically enhances the #note side panel on every lesson page!
   ========================================================================== */
(function () {
  var CACHE_PREFIX = "egcl.dict.v1.";
  var memCache = {};
  var activeWord = "";
  var currentAudio = null;

  function cleanWord(raw) {
    var w = (raw || "").trim();
    // Strip surrounding quotes/punctuation
    w = w.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
    // Handle possessive 's (husband's -> husband)
    w = w.replace(/['\u2019]s$/i, "");
    // Strip speaker-cue colons or uppercase display
    return w.toLowerCase();
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripHtml(s) {
    var div = document.createElement("div");
    div.innerHTML = String(s || "");
    return (div.textContent || div.innerText || "").trim();
  }

  function injectStyles() {
    if (document.getElementById("egcl-dict-style")) return;
    var css = [
      ".egcl-dict{margin-top:14px;padding:12px 13px;border-radius:12px;",
      "background:rgba(31,75,74,0.06);border:1px solid rgba(31,75,74,0.16);font-size:13.5px;line-height:1.5;}",
      ".egcl-dict-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;}",
      ".egcl-dict-lbl{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:var(--teal-deep,#163736);font-weight:500;}",
      ".egcl-dict-ipa{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:11.5px;color:var(--ink-soft,#4b4940);margin-left:6px;}",
      ".egcl-listen-btn{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:11px;padding:3px 9px;border-radius:999px;",
      "border:1px solid rgba(31,75,74,0.35);background:rgba(255,255,255,0.75);color:var(--teal-deep,#163736);",
      "cursor:pointer;display:inline-flex;align-items:center;gap:4px;transition:background .14s ease;}",
      ".egcl-listen-btn:hover{background:rgba(31,75,74,0.12);}",
      ".egcl-dict-loading,.egcl-dict-empty{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:11.5px;color:var(--ink-soft,#4b4940);margin:2px 0 0;}",
      ".egcl-dict-item{margin:6px 0 0;}",
      ".egcl-dict-pos{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:10.5px;font-weight:500;",
      "color:var(--mustard-deep,#b8822a);text-transform:uppercase;letter-spacing:.05em;margin-right:5px;}",
      ".egcl-dict-ex{font-style:italic;color:var(--ink-soft,#4b4940);margin:2px 0 0;font-size:12.5px;}",
      ".egcl-dict-syns{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px;align-items:center;}",
      ".egcl-dict-syn-lbl{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:10px;color:var(--ink-soft,#4b4940);text-transform:uppercase;letter-spacing:.05em;margin-right:2px;}",
      ".egcl-dict-syn{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:10.5px;padding:2px 7px;border-radius:999px;",
      "border:1px solid rgba(35,35,32,0.15);background:rgba(255,255,255,0.65);color:var(--ink,#232320);cursor:pointer;}",
      ".egcl-dict-syn:hover{border-color:var(--teal,#1f4b4a);color:var(--teal-deep,#163736);}",
      ".egcl-dict-src{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:9.5px;color:var(--ink-soft,#4b4940);opacity:.78;margin-top:7px;}"
    ].join("");
    var st = document.createElement("style");
    st.id = "egcl-dict-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function getCached(word) {
    if (Object.prototype.hasOwnProperty.call(memCache, word)) return memCache[word];
    try {
      var raw = sessionStorage.getItem(CACHE_PREFIX + word);
      if (raw) {
        var parsed = JSON.parse(raw);
        memCache[word] = parsed;
        return parsed;
      }
    } catch (e) {}
    return undefined;
  }

  function setCached(word, val) {
    memCache[word] = val;
    try { sessionStorage.setItem(CACHE_PREFIX + word, JSON.stringify(val)); } catch (e) {}
  }

  function speakWord(word, audioUrl) {
    if (currentAudio) {
      try { currentAudio.pause(); } catch (e) {}
      currentAudio = null;
    }
    if (audioUrl) {
      try {
        var a = new Audio(audioUrl);
        currentAudio = a;
        var p = a.play();
        if (p && p.catch) p.catch(function () { fallbackSpeak(word); });
        return;
      } catch (e) {}
    }
    fallbackSpeak(word);
  }

  function fallbackSpeak(word) {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(word);
        u.lang = "en-GB";
        u.rate = 0.92;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function fetchDictApi(word) {
    var url = "https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word);
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("not_found");
      return res.json();
    }).then(function (data) {
      if (!Array.isArray(data) || !data.length) throw new Error("empty");
      var entry = data[0];
      var ipa = entry.phonetic || "";
      var audio = "";
      (entry.phonetics || []).forEach(function (ph) {
        if (!ipa && ph.text) ipa = ph.text;
        if (!audio && ph.audio) audio = ph.audio;
      });
      var items = [];
      var syns = [];
      (entry.meanings || []).forEach(function (m) {
        var defs = m.definitions || [];
        if (defs.length && items.length < 3) {
          items.push({
            pos: m.partOfSpeech || "",
            def: defs[0].definition || "",
            ex: defs[0].example || ""
          });
        }
        (m.synonyms || []).forEach(function (s) {
          if (syns.length < 5 && syns.indexOf(s) === -1) syns.push(s);
        });
      });
      if (!items.length) throw new Error("no_defs");
      return { word: entry.word || word, ipa: ipa, audio: audio, items: items, syns: syns, source: "Free Dictionary API" };
    });
  }

  function fetchWiktionary(word) {
    var url = "https://en.wiktionary.org/api/rest_v1/page/definition/" + encodeURIComponent(word);
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("wk_not_found");
      return res.json();
    }).then(function (data) {
      var list = data && data.en;
      if (!Array.isArray(list) || !list.length) throw new Error("wk_empty");
      var items = [];
      for (var i = 0; i < list.length && items.length < 3; i++) {
        var defs = list[i].definitions || [];
        if (!defs.length) continue;
        var cleanDef = stripHtml(defs[0].definition || "");
        if (!cleanDef) continue;
        items.push({
          pos: list[i].partOfSpeech || "",
          def: cleanDef,
          ex: ""
        });
      }
      if (!items.length) throw new Error("wk_no_defs");
      return { word: word, ipa: "", audio: "", items: items, syns: [], source: "Wiktionary" };
    });
  }

  function lookup(word) {
    var cached = getCached(word);
    if (cached !== undefined) return Promise.resolve(cached);
    return fetchDictApi(word)
      .catch(function () { return fetchWiktionary(word); })
      .then(function (res) {
        setCached(word, res);
        return res;
      })
      .catch(function () {
        return null;
      });
  }

  function renderBox(box, rawWord, data, loading) {
    var w = cleanWord(rawWord);
    var headWord = (data && data.word) ? data.word : rawWord;
    var ipaHtml = (data && data.ipa) ? '<span class="egcl-dict-ipa">' + esc(data.ipa) + '</span>' : "";
    var html =
      '<div class="egcl-dict-head">' +
        '<span><span class="egcl-dict-lbl">Dictionary</span>' + ipaHtml + '</span>' +
        '<button type="button" class="egcl-listen-btn" aria-label="Listen to ' + esc(headWord) + '">&#128266; Listen</button>' +
      '</div>';

    if (loading) {
      html += '<p class="egcl-dict-loading">Looking up "' + esc(w) + '"&hellip;</p>';
    } else if (!data) {
      html += '<p class="egcl-dict-empty">No live entry found (or offline). You can still tap Listen above.</p>';
    } else {
      data.items.forEach(function (it) {
        html += '<div class="egcl-dict-item">' +
          (it.pos ? '<span class="egcl-dict-pos">' + esc(it.pos) + '</span>' : "") +
          '<span>' + esc(it.def) + '</span>' +
          (it.ex ? '<p class="egcl-dict-ex">&ldquo;' + esc(it.ex) + '&rdquo;</p>' : "") +
        '</div>';
      });
      if (data.syns && data.syns.length) {
        html += '<div class="egcl-dict-syns"><span class="egcl-dict-syn-lbl">Synonyms:</span>' +
          data.syns.map(function (s) {
            return '<button type="button" class="egcl-dict-syn" data-syn="' + esc(s) + '">' + esc(s) + '</button>';
          }).join("") + '</div>';
      }
      html += '<div class="egcl-dict-src">Source: ' + esc(data.source) + '</div>';
    }

    box.innerHTML = html;
    var btn = box.querySelector(".egcl-listen-btn");
    if (btn) {
      btn.addEventListener("click", function () {
        speakWord(headWord, data && data.audio ? data.audio : "");
      });
    }
    box.querySelectorAll(".egcl-dict-syn").forEach(function (synBtn) {
      synBtn.addEventListener("click", function () {
        var sw = synBtn.dataset.syn;
        activeWord = sw;
        renderBox(box, sw, null, true);
        lookup(cleanWord(sw)).then(function (res) {
          if (activeWord === sw) renderBox(box, sw, res, false);
        });
      });
    });
  }

  function enhanceNotePanel() {
    var note = document.getElementById("note");
    if (!note) return;
    if (note.querySelector(".egcl-dict")) return;
    var h2 = note.querySelector("h2");
    if (!h2) return;
    var rawWord = (h2.textContent || "").trim();
    var w = cleanWord(rawWord);
    if (!w || w.length < 2) return;

    var box = document.createElement("div");
    box.className = "egcl-dict";
    note.appendChild(box);

    activeWord = rawWord;
    var cached = getCached(w);
    if (cached !== undefined) {
      renderBox(box, rawWord, cached, false);
      return;
    }
    renderBox(box, rawWord, null, true);
    lookup(w).then(function (res) {
      if (activeWord === rawWord && box.isConnected) {
        renderBox(box, rawWord, res, false);
      }
    });
  }

  function init() {
    var note = document.getElementById("note");
    if (!note) return;
    injectStyles();
    var obs = new MutationObserver(enhanceNotePanel);
    obs.observe(note, { childList: true });
    enhanceNotePanel();
  }

  window.EGCL_DICT = { lookup: lookup, speak: speakWord };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
