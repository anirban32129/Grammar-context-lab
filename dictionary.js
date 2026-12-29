/* ==========================================================================
   English Grammar Context Lab — Live Dictionary, Translation & Pronunciation
   English definitions: Free Dictionary API (dictionaryapi.dev) with Wiktionary
   REST fallback + Web Speech API audio fallback.
   Bengali (বাংলা) & Hindi (हिन्दी) translations: multi-tier zero-key cascade
   (bn/hi Wiktionary → en Wiktionary → MyMemory → Wikidata) with stem fallback,
   sessionStorage caching, and bn-IN / hi-IN audio pronunciation.
   No API key required. Automatically enhances #note on every lesson page!
   ========================================================================== */
(function () {
  var CACHE_PREFIX = "egcl.dict.v1.";
  var TR_CACHE_PREFIX = "egcl.tr.v1.";
  var memCache = {};
  var trCache = {};
  var activeWord = "";
  var currentAudio = null;

  var LANG_META = {
    bn: { name: "Bengali", native: "বাংলা", speech: "bn-IN", scriptRe: /[\u0980-\u09FF]/, cls: "egcl-tr-bn" },
    hi: { name: "Hindi", native: "हिन्दी", speech: "hi-IN", scriptRe: /[\u0900-\u097F]/, cls: "egcl-tr-hi" }
  };

  function cleanWord(raw) {
    var w = (raw || "").trim();
    w = w.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
    w = w.replace(/['\u2019]s$/i, "");
    return w.toLowerCase();
  }

  function stemCandidates(word) {
    var cands = [word];
    var add = function (s) {
      if (s && s.length >= 2 && cands.indexOf(s) === -1) cands.push(s);
    };
    if (/ies$/.test(word) && word.length > 4) add(word.slice(0, -3) + "y");
    if (/ied$/.test(word) && word.length > 4) add(word.slice(0, -3) + "y");
    if (/es$/.test(word) && word.length > 3) {
      add(word.slice(0, -2));
      add(word.slice(0, -1));
    } else if (/s$/.test(word) && !/ss$/.test(word) && word.length > 3) {
      add(word.slice(0, -1));
    }
    if (/ing$/.test(word) && word.length > 4) {
      var b = word.slice(0, -3);
      add(b);
      add(b + "e");
      if (b.length > 2 && b[b.length - 1] === b[b.length - 2]) add(b.slice(0, -1));
    }
    if (/ed$/.test(word) && word.length > 3) {
      var d = word.slice(0, -2);
      add(d);
      add(d + "e");
      if (d.length > 2 && d[d.length - 1] === d[d.length - 2]) add(d.slice(0, -1));
    }
    if (/ly$/.test(word) && word.length > 4) add(word.slice(0, -2));
    return cands;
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
      ".egcl-dict-tr{display:flex;flex-direction:column;gap:6px;margin:8px 0 9px;padding:8px 9px;border-radius:9px;",
      "background:rgba(255,255,255,0.62);border:1px solid rgba(31,75,74,0.12);}",
      ".egcl-tr-row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap;}",
      ".egcl-tr-left{display:flex;align-items:baseline;gap:7px;min-width:0;flex:1;flex-wrap:wrap;}",
      ".egcl-tr-badge{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:9.5px;font-weight:600;padding:1px 6px;",
      "border-radius:999px;letter-spacing:.04em;white-space:nowrap;flex-shrink:0;}",
      ".egcl-tr-bn .egcl-tr-badge{background:rgba(15,118,110,0.14);color:#0f5c56;border:1px solid rgba(15,118,110,0.28);}",
      ".egcl-tr-hi .egcl-tr-badge{background:rgba(180,83,9,0.13);color:#92400e;border:1px solid rgba(180,83,9,0.28);}",
      ".egcl-tr-val{font-size:14px;font-weight:600;color:var(--ink,#232320);line-height:1.4;}",
      ".egcl-tr-muted{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:11px;color:var(--ink-soft,#4b4940);font-weight:400;}",
      ".egcl-tr-speak{border:1px solid rgba(35,35,32,0.16);background:rgba(255,255,255,0.8);color:var(--ink,#232320);",
      "border-radius:999px;padding:1px 6px;font-size:11px;line-height:1.35;cursor:pointer;flex-shrink:0;}",
      ".egcl-tr-speak:hover{border-color:var(--teal,#1f4b4a);background:rgba(31,75,74,0.09);}",
      ".egcl-tr-src{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:9px;color:var(--ink-soft,#4b4940);opacity:.72;}",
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

  function getTrCached(word, lang) {
    var k = lang + "." + word;
    if (Object.prototype.hasOwnProperty.call(trCache, k)) return trCache[k];
    try {
      var raw = sessionStorage.getItem(TR_CACHE_PREFIX + k);
      if (raw) {
        var parsed = JSON.parse(raw);
        trCache[k] = parsed;
        return parsed;
      }
    } catch (e) {}
    return undefined;
  }

  function setTrCached(word, lang, val) {
    var k = lang + "." + word;
    trCache[k] = val;
    try { sessionStorage.setItem(TR_CACHE_PREFIX + k, JSON.stringify(val)); } catch (e) {}
  }

  function speakWord(word, audioUrl, langTag) {
    if (currentAudio) {
      try { currentAudio.pause(); } catch (e) {}
      currentAudio = null;
    }
    if (audioUrl) {
      try {
        var a = new Audio(audioUrl);
        currentAudio = a;
        var p = a.play();
        if (p && p.catch) p.catch(function () { fallbackSpeak(word, langTag); });
        return;
      } catch (e) {}
    }
    fallbackSpeak(word, langTag);
  }

  function fallbackSpeak(word, langTag) {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(word);
        u.lang = langTag || "en-GB";
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  /* ---- English Definitions ---- */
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
        items.push({ pos: list[i].partOfSpeech || "", def: cleanDef, ex: "" });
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
      .then(function (res) { setCached(word, res); return res; })
      .catch(function () { return null; });
  }

  /* ---- Bengali & Hindi Translations (zero-key cascade) ---- */
  function extractWiktionaryGlosses(wt, scriptRe) {
    if (!wt) return [];
    var out = [];
    var lines = wt.split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var ls = lines[i].trim();
      if (ls.charAt(0) === "#" && ls.charAt(1) !== ":" && ls.charAt(1) !== "*" && ls.charAt(1) !== "#") {
        var s = ls.slice(1).replace(/\{\{[^{}]*\}\}/g, " ");
        s = s.replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, "$1");
        s = s.replace(/<[^>]+>/g, " ");
        var parts = s.split(/[,;/।]+/);
        for (var j = 0; j < parts.length; j++) {
          var p = parts[j].replace(/[A-Za-z0-9\[\]{}<>|"'()]+/g, "").replace(/^[\s.,;:\-—–]+|[\s.,;:\-—–]+$/g, "");
          if (p && scriptRe.test(p) && p.length <= 28 && out.indexOf(p) === -1) {
            out.push(p);
            if (out.length >= 4) return out;
          }
        }
      }
    }
    return out;
  }

  function fetchLangWiktionary(word, lang) {
    var meta = LANG_META[lang];
    var url = "https://" + lang + ".wiktionary.org/w/api.php?action=query&titles=" +
      encodeURIComponent(word) + "&prop=revisions&rvprop=content&redirects=1&format=json&origin=*";
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("lwk_http");
      return res.json();
    }).then(function (d) {
      var pages = d && d.query && d.query.pages;
      if (!pages) throw new Error("lwk_empty");
      var p = pages[Object.keys(pages)[0]];
      var wt = p && p.revisions && p.revisions[0] && p.revisions[0]["*"];
      var glosses = extractWiktionaryGlosses(wt, meta.scriptRe);
      if (!glosses.length) throw new Error("lwk_none");
      return { words: glosses, source: meta.name + " Wiktionary" };
    });
  }

  function fetchEnWiktionaryTr(word, lang) {
    var meta = LANG_META[lang];
    var url = "https://en.wiktionary.org/w/api.php?action=query&titles=" +
      encodeURIComponent(word) + "&prop=revisions&rvprop=content&redirects=1&format=json&origin=*";
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("ewk_http");
      return res.json();
    }).then(function (d) {
      var pages = d && d.query && d.query.pages;
      if (!pages) throw new Error("ewk_empty");
      var p = pages[Object.keys(pages)[0]];
      var wt = p && p.revisions && p.revisions[0] && p.revisions[0]["*"];
      if (!wt) throw new Error("ewk_none");
      var re = new RegExp("\\{\\{t[t+\\-a-z]*\\s*\\|\\s*" + lang + "\\s*\\|\\s*([^|}\\n]+)", "g");
      var out = [];
      var m;
      while ((m = re.exec(wt)) && out.length < 4) {
        var v = (m[1] || "").trim();
        if (v && meta.scriptRe.test(v) && out.indexOf(v) === -1) out.push(v);
      }
      if (!out.length) throw new Error("ewk_no_match");
      return { words: out, source: "Wiktionary" };
    });
  }

  function fetchMyMemory(word, lang) {
    var meta = LANG_META[lang];
    var url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(word) + "&langpair=en|" + lang;
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("mm_http");
      return res.json();
    }).then(function (d) {
      var txt = d && d.responseData && d.responseData.translatedText;
      if (!txt || /MYMEMORY WARNING/i.test(txt) || !meta.scriptRe.test(txt)) throw new Error("mm_none");
      return { words: [txt.trim()], source: "MyMemory" };
    });
  }

  function fetchWikidataLabel(word, lang) {
    var meta = LANG_META[lang];
    var titled = word.charAt(0).toUpperCase() + word.slice(1);
    var url = "https://www.wikidata.org/w/api.php?action=wbgetentities&sites=enwiki&titles=" +
      encodeURIComponent(titled) + "&props=labels&languages=" + lang + "&format=json&origin=*";
    return fetch(url).then(function (res) {
      if (!res.ok) throw new Error("wd_http");
      return res.json();
    }).then(function (d) {
      var ents = d && d.entities;
      if (!ents) throw new Error("wd_empty");
      var ent = ents[Object.keys(ents)[0]];
      var val = ent && ent.labels && ent.labels[lang] && ent.labels[lang].value;
      if (!val || !meta.scriptRe.test(val)) throw new Error("wd_none");
      return { words: [val.trim()], source: "Wikidata" };
    });
  }

  function tryStemChain(cands, idx, fn) {
    if (idx >= cands.length) return Promise.reject(new Error("all_stems_failed"));
    return fn(cands[idx]).catch(function () { return tryStemChain(cands, idx + 1, fn); });
  }

  function translate(rawWord, lang) {
    var w = cleanWord(rawWord);
    if (!w || !LANG_META[lang]) return Promise.resolve(null);
    var cached = getTrCached(w, lang);
    if (cached !== undefined) return Promise.resolve(cached);
    var cands = stemCandidates(w);
    return tryStemChain(cands, 0, function (cw) { return fetchLangWiktionary(cw, lang); })
      .catch(function () { return tryStemChain(cands, 0, function (cw) { return fetchEnWiktionaryTr(cw, lang); }); })
      .catch(function () { return fetchMyMemory(w, lang); })
      .catch(function () { return tryStemChain(cands, 0, function (cw) { return fetchWikidataLabel(cw, lang); }); })
      .then(function (res) { setTrCached(w, lang, res); return res; })
      .catch(function () { setTrCached(w, lang, null); return null; });
  }

  function renderTrRow(lang, state) {
    var meta = LANG_META[lang];
    var content = "";
    var speakBtn = "";
    if (state === "loading") {
      content = '<span class="egcl-tr-muted">translating&hellip;</span>';
    } else if (!state || !state.words || !state.words.length) {
      content = '<span class="egcl-tr-muted">not available</span>';
    } else {
      var joined = state.words.join(" · ");
      content = '<span class="egcl-tr-val">' + esc(joined) + '</span>';
      speakBtn = '<button type="button" class="egcl-tr-speak" data-tr-speak="' + esc(state.words[0]) + '" data-tr-lang="' + meta.speech + '" aria-label="Listen in ' + meta.name + '">&#128266;</button>';
    }
    return '<div class="egcl-tr-row ' + meta.cls + '">' +
      '<div class="egcl-tr-left"><span class="egcl-tr-badge">' + meta.native + '</span>' + content + '</div>' +
      speakBtn + '</div>';
  }

  function bindTrEvents(box) {
    box.querySelectorAll(".egcl-tr-speak").forEach(function (b) {
      b.addEventListener("click", function () {
        speakWord(b.dataset.trSpeak, "", b.dataset.trLang);
      });
    });
  }

  function renderBox(box, rawWord, data, loading, trState) {
    var w = cleanWord(rawWord);
    var headWord = (data && data.word) ? data.word : rawWord;
    var ipaHtml = (data && data.ipa) ? '<span class="egcl-dict-ipa">' + esc(data.ipa) + '</span>' : "";
    var tr = trState || { bn: "loading", hi: "loading" };
    var html =
      '<div class="egcl-dict-head">' +
        '<span><span class="egcl-dict-lbl">Dictionary</span>' + ipaHtml + '</span>' +
        '<button type="button" class="egcl-listen-btn" aria-label="Listen to ' + esc(headWord) + '">&#128266; Listen</button>' +
      '</div>' +
      '<div class="egcl-dict-tr" data-tr-panel>' +
        renderTrRow("bn", tr.bn) +
        renderTrRow("hi", tr.hi) +
      '</div>';

    if (loading) {
      html += '<p class="egcl-dict-loading">Looking up "' + esc(w) + '"&hellip;</p>';
    } else if (!data) {
      html += '<p class="egcl-dict-empty">No live English entry found (or offline). You can still tap Listen above.</p>';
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
      html += '<div class="egcl-dict-src">Source: ' + esc(data.source) + ' &middot; BN/HI via Wiktionary / MyMemory / Wikidata</div>';
    }

    box.innerHTML = html;
    var btn = box.querySelector(".egcl-listen-btn");
    if (btn) {
      btn.addEventListener("click", function () {
        speakWord(headWord, data && data.audio ? data.audio : "", "en-GB");
      });
    }
    bindTrEvents(box);
    box.querySelectorAll(".egcl-dict-syn").forEach(function (synBtn) {
      synBtn.addEventListener("click", function () {
        runLookup(box, synBtn.dataset.syn);
      });
    });
  }

  function updateTrPanel(box, trState) {
    var panel = box.querySelector("[data-tr-panel]");
    if (!panel) return;
    panel.innerHTML = renderTrRow("bn", trState.bn) + renderTrRow("hi", trState.hi);
    bindTrEvents(panel);
  }

  function runLookup(box, rawWord) {
    var w = cleanWord(rawWord);
    activeWord = rawWord;
    var enCached = getCached(w);
    var trState = {
      bn: getTrCached(w, "bn") !== undefined ? getTrCached(w, "bn") : "loading",
      hi: getTrCached(w, "hi") !== undefined ? getTrCached(w, "hi") : "loading"
    };

    if (enCached !== undefined) {
      renderBox(box, rawWord, enCached, false, trState);
    } else {
      renderBox(box, rawWord, null, true, trState);
      lookup(w).then(function (res) {
        if (activeWord === rawWord && box.isConnected) {
          renderBox(box, rawWord, res, false, trState);
        }
      });
    }

    ["bn", "hi"].forEach(function (lang) {
      if (trState[lang] !== "loading") return;
      translate(w, lang).then(function (res) {
        trState[lang] = res;
        if (activeWord === rawWord && box.isConnected) {
          updateTrPanel(box, trState);
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     Grammar Explanation Translator (Bengali বাংলা + Hindi हिन्दी)
     Automatically adds inline বাংলা & हिन्दी translations for every
     .note-sec explanation inside #note across all 29 story lessons!
     --------------------------------------------------------------------- */
  var SENT_CACHE_PREFIX = "egcl.sxl.v1.";
  var POS_GLOSS = {
    "noun": {
      bn: "বিশেষ্য (Noun) — ব্যক্তি, বস্তু, স্থান বা ধারণার নাম।",
      hi: "संज्ञा (Noun) — किसी व्यक्ति, वस्तु, स्थान या भाव का नाम।"
    },
    "verb": {
      bn: "ক্রিয়া (Verb) — কোনো কাজ, অবস্থা বা ঘটনা বোঝায়।",
      hi: "क्रिया (Verb) — किसी काम, अवस्था या घटना को दर्शाती है।"
    },
    "adjective": {
      bn: "বিশেষণ (Adjective) — Noun-এর দোষ, গুণ, সংখ্যা বা অবস্থা বর্ণনা করে।",
      hi: "विशेषण (Adjective) — संज्ञा (Noun) के गुण, संख्या या अवस्था का वर्णन करता है।"
    },
    "adverb": {
      bn: "ক্রিয়াবিশেষণ (Adverb) — কাজ কখন, কোথায় বা কীভাবে হচ্ছে তা বোঝায়।",
      hi: "क्रिया-विशेषण (Adverb) — काम कब, कहाँ या कैसे हुआ, यह बताता है।"
    },
    "pronoun": {
      bn: "সর্বনাম (Pronoun) — Noun-এর পরিবর্তে বসে (যেমন he, she, it, they)।",
      hi: "सर्वनाम (Pronoun) — संज्ञा के स्थान पर आता है (जैसे he, she, it, they)।"
    },
    "preposition": {
      bn: "পদান্বয়ী অব্যয় (Preposition) — স্থান, সময় বা সম্পর্ক বোঝায় (at, in, on, under)।",
      hi: "संबंधबोधक अव्यय (Preposition) — स्थान, समय या संबंध दर्शाता है (at, in, on, under)।"
    },
    "conjunction": {
      bn: "সংযোজক অব্যয় (Conjunction) — দুটি শব্দ বা বাক্য জোড়ে (and, but, because, although)।",
      hi: "समुच्चयबोधक अव्यय (Conjunction) — दो शब्दों या वाक्यों को जोड़ता है (and, but, because, although)।"
    },
    "determiner": {
      bn: "নির্দেশক (Determiner) — Noun-এর আগে বসে পরিমাণ বা নির্দিষ্টতা বোঝায় (a, an, the, this)।",
      hi: "निर्धारक (Determiner) — संज्ञा से पहले आकर निश्चितता या मात्रा बताता है (a, an, the, this)।"
    },
    "article": {
      bn: "আর্টিকেল (Article) — a, an, the দিয়ে নির্দিষ্ট বা অনির্দিষ্ট Noun বোঝায়।",
      hi: "आर्टिकल (Article) — a, an, the द्वारा निश्चित या अनिश्चित संज्ञा बताता है।"
    },
    "interjection": {
      bn: "আবেগসূচক অব্যয় (Interjection) — হঠাৎ আনন্দ, বিস্ময় বা অনুভূতি প্রকাশ করে।",
      hi: "विस्मयादिबोधक (Interjection) — अचानक ख़ुशी, आश्चर्य या भावना व्यक्त करता है।"
    }
  };

  function injectExpStyles() {
    if (document.getElementById("egcl-exp-style")) return;
    var css = [
      ".egcl-exp-tr{margin-top:12px;padding:11px 12px;border-radius:12px;",
      "background:rgba(255,255,255,0.78);border:1px solid rgba(31,75,74,0.16);}",
      ".egcl-exp-head{display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;}",
      ".egcl-exp-title{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:#163736;font-weight:600;}",
      ".egcl-exp-card{padding:8px 10px;border-radius:9px;margin-top:7px;font-size:13.5px;line-height:1.55;}",
      ".egcl-exp-card.bn{background:rgba(15,118,110,0.08);border-left:3.5px solid #0f766e;}",
      ".egcl-exp-card.hi{background:rgba(180,83,9,0.08);border-left:3.5px solid #b45309;}",
      ".egcl-exp-card-top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;}",
      ".egcl-exp-pill{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:9.5px;font-weight:700;padding:1px 7px;border-radius:999px;}",
      ".egcl-exp-card.bn .egcl-exp-pill{background:rgba(15,118,110,0.16);color:#0f5c56;}",
      ".egcl-exp-card.hi .egcl-exp-pill{background:rgba(180,83,9,0.16);color:#92400e;}",
      ".egcl-exp-line{margin:3px 0 0;color:#232320;}",
      ".egcl-exp-line strong{font-weight:700;}",
      ".egcl-exp-status{font-family:var(--font-mono,'IBM Plex Mono',monospace);font-size:10.5px;color:#4b4940;margin:4px 0 0;}"
    ].join("");
    var st = document.createElement("style");
    st.id = "egcl-exp-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function sentCacheKey(lang, text) {
    var h = 5381, s = lang + "|" + text;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h) ^ s.charCodeAt(i);
    return SENT_CACHE_PREFIX + lang + "." + (h >>> 0).toString(36);
  }
  function getSentCache(lang, text) {
    try { return localStorage.getItem(sentCacheKey(lang, text)) || ""; } catch (e) { return ""; }
  }
  function setSentCache(lang, text, val) {
    try { if (val) localStorage.setItem(sentCacheKey(lang, text), val); } catch (e) {}
  }

  function translateSentence(text, lang) {
    var clean = String(text || "").trim().slice(0, 480);
    if (!clean) return Promise.resolve("");
    var cached = getSentCache(lang, clean);
    if (cached) return Promise.resolve(cached);

    var gUrl = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=" + lang + "&dt=t&q=" + encodeURIComponent(clean);
    return fetch(gUrl)
      .then(function (r) { if (!r.ok) throw new Error("gtx " + r.status); return r.json(); })
      .then(function (j) {
        if (!j || !Array.isArray(j[0])) throw new Error("bad gtx");
        var out = j[0].map(function (seg) { return seg && seg[0] ? seg[0] : ""; }).join("").trim();
        if (!out) throw new Error("empty gtx");
        setSentCache(lang, clean, out);
        return out;
      })
      .catch(function () {
        var mUrl = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(clean) + "&langpair=en|" + lang;
        return fetch(mUrl)
          .then(function (r) { if (!r.ok) throw new Error("mm " + r.status); return r.json(); })
          .then(function (j) {
            var out = j && j.responseData && j.responseData.translatedText ? String(j.responseData.translatedText).trim() : "";
            if (!out || /MYMEMORY WARNING/i.test(out)) return "";
            setSentCache(lang, clean, out);
            return out;
          })
          .catch(function () { return ""; });
      });
  }

  function getPosGloss(note, lang) {
    var tags = note.querySelectorAll(".note-tags .tag");
    for (var i = 0; i < tags.length; i++) {
      var k = (tags[i].textContent || "").trim().toLowerCase();
      if (POS_GLOSS[k]) return POS_GLOSS[k][lang];
    }
    return "";
  }

  function renderExpBlock(note) {
    var secs = note.querySelectorAll(".note-sec");
    if (!secs || !secs.length) return;
    if (note.querySelector(".egcl-exp-tr")) return;

    var items = [];
    secs.forEach(function (sec) {
      var h3 = sec.querySelector("h3");
      var p = sec.querySelector("p");
      if (h3 && p && (p.textContent || "").trim()) {
        var lbl = (h3.textContent || "").trim();
        if (/^(In short|In this sentence|Rule|Compare)$/i.test(lbl)) {
          items.push({ label: lbl, text: (p.textContent || "").trim() });
        }
      }
    });
    if (!items.length) return;

    var wrap = document.createElement("div");
    wrap.className = "egcl-exp-tr";
    var bnGloss = getPosGloss(note, "bn");
    var hiGloss = getPosGloss(note, "hi");

    wrap.innerHTML =
      '<div class="egcl-exp-head">' +
        '<span class="egcl-exp-title">Grammar Explanation · বাংলা &amp; हिन्दी</span>' +
      '</div>' +
      '<div class="egcl-exp-card bn">' +
        '<div class="egcl-exp-card-top"><span class="egcl-exp-pill">বাংলা (Bengali)</span><button type="button" class="egcl-tr-speak" data-exp-speak="bn" title="Listen in Bengali">&#128266; শুনুন</button></div>' +
        (bnGloss ? '<p class="egcl-exp-line"><strong>' + esc(bnGloss) + '</strong></p>' : '') +
        '<div data-exp-body="bn"><p class="egcl-exp-status">অনুবাদ লোড হচ্ছে…</p></div>' +
      '</div>' +
      '<div class="egcl-exp-card hi">' +
        '<div class="egcl-exp-card-top"><span class="egcl-exp-pill">हिन्दी (Hindi)</span><button type="button" class="egcl-tr-speak" data-exp-speak="hi" title="Listen in Hindi">&#128266; सुनें</button></div>' +
        (hiGloss ? '<p class="egcl-exp-line"><strong>' + esc(hiGloss) + '</strong></p>' : '') +
        '<div data-exp-body="hi"><p class="egcl-exp-status">अनुवाद लोड हो रहा है…</p></div>' +
      '</div>';

    var firstDict = note.querySelector(".egcl-dict");
    if (firstDict) note.insertBefore(wrap, firstDict);
    else note.appendChild(wrap);

    var lblMap = {
      bn: { "In short": "সংক্ষেপে", "In this sentence": "এই বাক্যে", "Rule": "নিয়ম", "Compare": "তুলনা" },
      hi: { "In short": "संक्षेप में", "In this sentence": "इस वाक्य में", "Rule": "नियम", "Compare": "तुलना" }
    };
    var spokenText = { bn: bnGloss, hi: hiGloss };

    ["bn", "hi"].forEach(function (lang) {
      var bodyEl = wrap.querySelector('[data-exp-body="' + lang + '"]');
      var speakBtn = wrap.querySelector('[data-exp-speak="' + lang + '"]');
      Promise.all(items.map(function (it) {
        return translateSentence(it.text, lang).then(function (tr) { return { label: it.label, tr: tr }; });
      })).then(function (results) {
        if (!wrap.isConnected) return;
        var good = results.filter(function (r) { return r.tr; });
        if (!good.length) {
          bodyEl.innerHTML = '<p class="egcl-exp-status">' +
            (lang === "bn" ? 'সম্পূর্ণ ব্যাখ্যার জন্য নিচে AI শিক্ষকে ট্যাপ করুন।' : 'पूरी व्याख्या के लिए नीचे AI शिक्षक पर टैप करें।') +
            '</p>';
          return;
        }
        bodyEl.innerHTML = good.map(function (r) {
          var l = lblMap[lang][r.label] || r.label;
          return '<p class="egcl-exp-line"><strong>' + esc(l) + ':</strong> ' + esc(r.tr) + '</p>';
        }).join("");
        spokenText[lang] = good.map(function (r) { return r.tr; }).join(". ");
      });
      if (speakBtn) {
        speakBtn.addEventListener("click", function () {
          if (spokenText[lang]) speakWord(spokenText[lang], "", LANG_META[lang].speech);
        });
      }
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
    runLookup(box, rawWord);
    renderExpBlock(note);
  }

  function init() {
    var note = document.getElementById("note");
    if (!note) return;
    injectStyles();
    injectExpStyles();
    var obs = new MutationObserver(enhanceNotePanel);
    obs.observe(note, { childList: true });
    enhanceNotePanel();
  }

  window.EGCL_DICT = { lookup: lookup, translate: translate, translateSentence: translateSentence, speak: speakWord };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
