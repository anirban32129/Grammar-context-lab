/* =====================================================================
 * Grammar Context Lab — Multi-Language Video Audio & Subtitles Switcher
 * Languages: English (native MP4 audio) | বাংলা (Bengali MP3) | हिन्दी (Hindi MP3)
 * Features:
 *   - Global switcher bar ("Video Language: English | বাংলা | हिन्दी")
 *   - Per-video mini toggle pills right beneath every <video>
 *   - Lockstep sync between <video> and external BN/HI neural MP3 tracks
 *   - Live synced caption bar below every <video> (plus native WebVTT <track>)
 *   - Instant mid-video language switching + localStorage persistence
 * ===================================================================== */
(function () {
  "use strict";
  if (window.__EGCL_VLANG_LOADED__) return;
  window.__EGCL_VLANG_LOADED__ = true;

  var STORE_KEY = "egcl.vlang";
  var LABELS = {
    en: { name: "English", short: "EN", voiceNote: "Indian English audio" },
    bn: { name: "বাংলা", short: "বাংলা", voiceNote: "বাংলা অডিও (Bengali)" },
    hi: { name: "हिन्दी", short: "हिन्दी", voiceNote: "हिन्दी ऑडियो (Hindi)" }
  };

  var captionsData = null;
  var controllers = [];

  function getSavedLang() {
    try {
      var v = localStorage.getItem(STORE_KEY);
      if (v && LABELS[v]) return v;
      var g = localStorage.getItem("egcl.lang");
      if (g && LABELS[g]) return g;
    } catch (e) {}
    return "en";
  }

  var globalLang = getSavedLang();

  function injectStyles() {
    if (document.getElementById("egcl-vlang-style")) return;
    var css = [
      ".egcl-vlang-bar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;",
      "margin:0 0 18px;padding:11px 16px;border-radius:14px;",
      "background:rgba(255,255,255,0.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);",
      "border:1px solid rgba(31,75,74,0.16);box-shadow:0 6px 20px rgba(31,75,74,0.08);}",
      ".egcl-vlang-lbl{font-family:'IBM Plex Mono',monospace;font-size:11.5px;font-weight:600;color:#163736;display:flex;align-items:center;gap:7px;}",
      ".egcl-vlang-pills{display:flex;gap:6px;flex-wrap:wrap;}",
      ".egcl-vlang-pill{font-family:'IBM Plex Mono',monospace;font-size:11.5px;font-weight:600;padding:5px 13px;border-radius:999px;",
      "border:1px solid rgba(31,75,74,0.25);background:#fff;color:#163736;cursor:pointer;transition:all .14s;}",
      ".egcl-vlang-pill:hover{border-color:#1f4b4a;background:rgba(31,75,74,0.08);}",
      ".egcl-vlang-pill.active{background:#1f4b4a;border-color:#1f4b4a;color:#fff;}",
      ".egcl-vlang-pill[data-vl='bn'].active{background:#0f766e;border-color:#0f766e;}",
      ".egcl-vlang-pill[data-vl='hi'].active{background:#b45309;border-color:#b45309;}",
      ".egcl-vc{margin-top:7px;display:flex;flex-direction:column;gap:5px;}",
      ".egcl-vc-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;}",
      ".egcl-vc-tag{font-family:'IBM Plex Mono',monospace;font-size:9.5px;color:#4b4940;text-transform:uppercase;letter-spacing:.06em;}",
      ".egcl-vc-btns{display:flex;gap:4px;}",
      ".egcl-vc-btn{font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:600;padding:2px 8px;border-radius:999px;",
      "border:1px solid rgba(31,75,74,0.24);background:#fff;color:#163736;cursor:pointer;}",
      ".egcl-vc-btn.active{background:#1f4b4a;border-color:#1f4b4a;color:#fff;}",
      ".egcl-vc-btn[data-vl='bn'].active{background:#0f766e;border-color:#0f766e;}",
      ".egcl-vc-btn[data-vl='hi'].active{background:#b45309;border-color:#b45309;}",
      ".egcl-vc-cap{min-height:38px;padding:7px 10px;border-radius:9px;font-size:13px;line-height:1.45;color:#232320;",
      "background:rgba(22,55,54,0.06);border-left:3px solid #1f4b4a;}",
      ".egcl-vc-cap.bn{background:rgba(15,118,110,0.09);border-left-color:#0f766e;}",
      ".egcl-vc-cap.hi{background:rgba(180,83,9,0.09);border-left-color:#b45309;}"
    ].join("");
    var st = document.createElement("style");
    st.id = "egcl-vlang-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  function extractVidId(video) {
    var srcEl = video.querySelector("source");
    var src = (srcEl && srcEl.getAttribute("src")) || video.getAttribute("src") || "";
    var m = src.match(/videos\/([a-z0-9-]+)\.mp4/i);
    return m ? m[1] : "";
  }

  function createGlobalBar() {
    var anchor = document.querySelector(".tense-group") || document.querySelector(".story-videos");
    if (!anchor || document.getElementById("egclVlangBar")) return;
    var bar = document.createElement("div");
    bar.id = "egclVlangBar";
    bar.className = "egcl-vlang-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Choose language for all videos");
    bar.innerHTML =
      '<span class="egcl-vlang-lbl">&#127911; Video Audio &amp; Subtitles:</span>' +
      '<div class="egcl-vlang-pills">' +
        '<button type="button" class="egcl-vlang-pill" data-vl="en">English</button>' +
        '<button type="button" class="egcl-vlang-pill" data-vl="bn">বাংলা (Bengali)</button>' +
        '<button type="button" class="egcl-vlang-pill" data-vl="hi">हिन्दी (Hindi)</button>' +
      '</div>';
    anchor.parentNode.insertBefore(bar, anchor);

    bar.querySelectorAll("[data-vl]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setAllVideosLang(btn.getAttribute("data-vl"));
      });
    });
    syncGlobalBarUI();
  }

  function syncGlobalBarUI() {
    var bar = document.getElementById("egclVlangBar");
    if (!bar) return;
    bar.querySelectorAll("[data-vl]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-vl") === globalLang);
    });
  }

  function setAllVideosLang(lang) {
    if (!LABELS[lang]) return;
    globalLang = lang;
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) {}
    syncGlobalBarUI();
    controllers.forEach(function (ctrl) { ctrl.setLang(lang); });
  }

  function setupVideo(video) {
    var vidId = extractVidId(video);
    if (!vidId) return;

    // Attach native WebVTT <track> elements for fullscreen subtitles
    ["en", "bn", "hi"].forEach(function (l) {
      if (video.querySelector('track[srclang="' + l + '"]')) return;
      var tr = document.createElement("track");
      tr.kind = "subtitles";
      tr.srclang = l;
      tr.label = LABELS[l].name;
      tr.src = "videos/subs/" + vidId + "." + l + ".vtt?v=1";
      video.appendChild(tr);
    });

    // External companion audio track for BN/HI
    var aud = document.createElement("audio");
    aud.preload = "none";
    aud.style.display = "none";
    video.parentNode.insertBefore(aud, video.nextSibling);

    // Controls + live caption UI directly under the video wrapper
    var ui = document.createElement("div");
    ui.className = "egcl-vc";
    ui.innerHTML =
      '<div class="egcl-vc-row">' +
        '<span class="egcl-vc-tag" data-vl-note></span>' +
        '<div class="egcl-vc-btns" role="group" aria-label="Video language">' +
          '<button type="button" class="egcl-vc-btn" data-vl="en">EN</button>' +
          '<button type="button" class="egcl-vc-btn" data-vl="bn">বাংলা</button>' +
          '<button type="button" class="egcl-vc-btn" data-vl="hi">हिन्दी</button>' +
        '</div>' +
      '</div>' +
      '<div class="egcl-vc-cap" data-vl-cap></div>';

    // Place cleanly right below .tc-media (on verbs.html) or right below <video> (on prep/conj cards)
    var mountTarget = video.parentElement && video.parentElement.classList.contains("tc-media")
      ? video.parentElement
      : video;
    // Wait — if mountTarget is .tc-media with overflow:hidden & aspect-ratio:16/9, put it inside a wrapper or right AFTER .tc-media!
    if (mountTarget.classList.contains("tc-media")) {
      mountTarget.insertAdjacentElement("afterend", ui);
      // Allow CSS grid in .tense-card to keep video + selector stacked cleanly on the left column
      if (!mountTarget.parentElement.classList.contains("tc-wrapped")) {
        var col = document.createElement("div");
        col.className = "tc-media-col";
        mountTarget.parentNode.insertBefore(col, mountTarget);
        col.appendChild(mountTarget);
        col.appendChild(ui);
        mountTarget.parentElement.parentElement.classList.add("tc-wrapped");
      }
    } else {
      mountTarget.insertAdjacentElement("afterend", ui);
    }

    var noteEl = ui.querySelector("[data-vl-note]");
    var capEl = ui.querySelector("[data-vl-cap]");
    var lang = globalLang;

    function updateTracksMode() {
      var tracks = video.textTracks;
      if (!tracks) return;
      for (var i = 0; i < tracks.length; i++) {
        tracks[i].mode = (tracks[i].language === lang && lang !== "en") ? "showing" : "hidden";
      }
    }

    function updateCaption(t) {
      var list = captionsData && captionsData[vidId];
      if (!list || !list.length) {
        capEl.textContent = LABELS[lang].voiceNote;
        return;
      }
      var cur = list[0];
      for (var i = 0; i < list.length; i++) {
        if (t >= list[i].start - 0.1) cur = list[i];
      }
      capEl.textContent = cur[lang] || cur.en || "";
    }

    function syncAudioSource() {
      if (lang === "en") {
        aud.pause();
        video.muted = false;
      } else {
        var desired = "videos/audio/" + vidId + "." + lang + ".mp3?v=1";
        if (aud.getAttribute("data-src") !== desired) {
          aud.setAttribute("data-src", desired);
          aud.src = desired;
          aud.load();
        }
        video.muted = true;
        aud.playbackRate = video.playbackRate || 1;
        aud.volume = video.volume !== undefined ? video.volume : 1;
        if (!video.paused && !video.ended) {
          try { aud.currentTime = video.currentTime; } catch (e) {}
          aud.play().catch(function () {});
        }
      }
    }

    function applyLang(newLang) {
      lang = newLang;
      noteEl.textContent = LABELS[lang].voiceNote;
      capEl.className = "egcl-vc-cap " + lang;
      ui.querySelectorAll("[data-vl]").forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-vl") === lang);
      });
      syncAudioSource();
      updateTracksMode();
      updateCaption(video.currentTime || 0);
    }

    // Wire per-video buttons
    ui.querySelectorAll("[data-vl]").forEach(function (btn) {
      btn.addEventListener("click", function () { applyLang(btn.getAttribute("data-vl")); });
    });

    // Wire video <-> companion audio sync
    video.addEventListener("play", function () {
      if (lang !== "en") {
        video.muted = true;
        try { aud.currentTime = video.currentTime; } catch (e) {}
        aud.play().catch(function () {});
      }
    });
    video.addEventListener("pause", function () { aud.pause(); });
    video.addEventListener("ended", function () { aud.pause(); });
    video.addEventListener("seeking", function () {
      if (lang !== "en") {
        try { aud.currentTime = video.currentTime; } catch (e) {}
      }
    });
    video.addEventListener("seeked", function () {
      if (lang !== "en") {
        try { aud.currentTime = video.currentTime; } catch (e) {}
        if (!video.paused && !video.ended) aud.play().catch(function () {});
      }
      updateCaption(video.currentTime || 0);
    });
    video.addEventListener("ratechange", function () {
      aud.playbackRate = video.playbackRate || 1;
    });
    video.addEventListener("volumechange", function () {
      if (lang === "en") return;
      aud.volume = video.volume !== undefined ? video.volume : 1;
    });
    video.addEventListener("timeupdate", function () {
      var t = video.currentTime || 0;
      updateCaption(t);
      if (lang !== "en" && !video.paused && !video.ended && aud.readyState >= 2) {
        if (Math.abs((aud.currentTime || 0) - t) > 0.30) {
          try { aud.currentTime = t; } catch (e) {}
        }
      }
    });

    var ctrl = { setLang: applyLang, refreshCap: function () { updateCaption(video.currentTime || 0); } };
    controllers.push(ctrl);
    applyLang(globalLang);
  }

  function init() {
    var vids = Array.prototype.slice.call(document.querySelectorAll("video")).filter(function (v) {
      return !!extractVidId(v);
    });
    if (!vids.length) return;
    injectStyles();
    createGlobalBar();
    vids.forEach(setupVideo);

    fetch("videos/audio/captions.json?v=1")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        captionsData = data;
        controllers.forEach(function (c) { c.refreshCap(); });
      })
      .catch(function () {});
  }

  window.EGCL_VLANG = { setLang: setAllVideosLang };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
