/* =====================================================================
 * Grammar Context Lab — Trilingual AI Grammar Assistant (EN / বাংলা / हिन्दी)
 * 100% client-side, instant, zero API key. Supports:
 *   - Language switch: English | বাংলা (Bengali) | हिन्दी (Hindi)
 *   - All 12 Tenses, Prepositions (incl. AT vs IN vs ON), Conjunctions,
 *     Active/Passive Voice, Direct/Indirect Narration, Parts of Speech
 *   - Live single-word dictionary + Bengali/Hindi lookup (Wiktionary/Wikidata)
 *   - Read Aloud via Web Speech API (en-IN / bn-IN / hi-IN)
 *   - Public hook: window.egclAsk(query)
 * ===================================================================== */
(function () {
  "use strict";
  if (window.__EGCL_ASSISTANT_LOADED__) return;
  window.__EGCL_ASSISTANT_LOADED__ = true;

  var STORE_KEY = "egcl.lang";
  var LANGS = {
    en: { code: "en", label: "English", voice: "en-IN", pill: "EN" },
    bn: { code: "bn", label: "বাংলা", voice: "bn-IN", pill: "বাংলা" },
    hi: { code: "hi", label: "हिन्दी", voice: "hi-IN", pill: "हिन्दी" }
  };

  var UI = {
    en: {
      fab: "AI Tutor",
      title: "AI Grammar Tutor",
      subtitle: "Ask anything · English, বাংলা & हिन्दी",
      placeholder: "Ask a tense, 'at vs in', 'because', or any word…",
      send: "Ask",
      speak: "Listen",
      stop: "Stop",
      welcome: "Hi! I am your Grammar Context Lab tutor. Pick a quick topic below or ask about any tense, preposition, conjunction, or word — switch to বাংলা or हिन्दी anytime!",
      quickLabel: "Quick topics for this page",
      noMatch: "Let me look up that word or topic for you! Try asking about a tense (like \"present perfect\"), a preposition (\"at vs in\"), a conjunction (\"although vs but\"), or a single English word.",
      lookingUp: "Looking up live meaning & translation…",
      translatedHint: "Language switched to English.",
      formulaLbl: "Formula",
      exLbl: "Example",
      tipLbl: "Common Mistake / Tip",
      dictLbl: "Dictionary & Translation",
      close: "Close",
      micTitle: "Speak your question",
      micStop: "Stop listening",
      listening: "Listening in English… speak now",
      micUnsupported: "Voice input isn't supported in this browser. Try Chrome or Edge on desktop/Android.",
      micDenied: "Microphone permission was blocked. Allow microphone access in your browser settings and try again.",
      micNoSpeech: "I didn't hear anything — tap the mic and speak clearly.",
      micError: "Could not start the microphone. Please try again.",
      installApp: "Install App",
      openChrome: "Open in Chrome",
      copyLink: "Copy link",
      copied: "Link copied!",
      retryMic: "Retry mic",
      micInAppAndroid: "You opened this inside an in-app browser (such as WhatsApp, Instagram, Telegram, or Google App), which blocks microphone access. Tap 'Open in Chrome' below or install it as an app so the mic works!",
      micInAppIOS: "This in-app browser blocks the microphone. Tap ⋯ or Share → 'Open in Safari', then tap Share → 'Add to Home Screen' to use it as an app.",
      micInsecure: "The microphone requires HTTPS or an installed app. Open https://mathintphys.com/Grammar-context-lab/ in Chrome or Safari.",
      micStandaloneDenied: "Microphone is turned off in this app's permissions. Open Phone Settings → Apps → Grammar Lab → Permissions → Microphone → Allow, then tap Retry mic.",
      iosInstallGuide: "To install Grammar Lab as an app on iPhone/iPad: open in Safari, tap the Share button (↑), then tap 'Add to Home Screen'.",
      manualInstallGuide: "To install as an app: tap your browser menu (⋮) and choose 'Install app' or 'Add to Home screen'.",
      installedMsg: "Grammar Lab is installed! Open it from your home screen anytime."
    },
    bn: {
      fab: "AI শিক্ষক",
      title: "AI গ্রামার শিক্ষক",
      subtitle: "যেকোনো প্রশ্ন করুন · বাংলায় সহজ ব্যাখ্যা",
      placeholder: "যেকোনো tense, 'at vs in', 'because' বা শব্দ লিখুন…",
      send: "জিজ্ঞাসা",
      speak: "শুনুন",
      stop: "থামুন",
      welcome: "নমস্কার! আমি আপনার Grammar Context Lab শিক্ষক। নিচের যেকোনো বিষয়ে ট্যাপ করুন অথবা যেকোনো Tense, Preposition, Conjunction বা ইংরেজি শব্দ বাংলায় বুঝে নিন!",
      quickLabel: "এই পাতার দ্রুত বিষয়সমূহ",
      noMatch: "আমি এই শব্দটি বা বিষয়টি খুঁজছি! কোনো Tense (যেমন \"present perfect\"), Preposition (\"at vs in\"), Conjunction (\"although\") বা একটি ইংরেজি শব্দ লিখে দেখুন।",
      lookingUp: "অর্থ ও বাংলা অনুবাদ খোঁজা হচ্ছে…",
      translatedHint: "ভাষা বাংলায় পরিবর্তন করা হয়েছে।",
      formulaLbl: "গঠন (Formula)",
      exLbl: "উদাহরণ",
      tipLbl: "সাধারণ ভুল / টিপস",
      dictLbl: "অভিধান ও অনুবাদ",
      close: "বন্ধ করুন",
      micTitle: "কথা বলে প্রশ্ন করুন",
      micStop: "শোনা বন্ধ করুন",
      listening: "বাংলায় শুনছি… এখন বলুন",
      micUnsupported: "এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। দয়া করে Chrome বা Edge ব্যবহার করুন।",
      micDenied: "মাইক্রোফোনের অনুমতি বন্ধ আছে। ব্রাউজার সেটিংস থেকে মাইক্রোফোন অনুমতি দিয়ে আবার চেষ্টা করুন।",
      micNoSpeech: "কিছু শোনা যায়নি — মাইকে ট্যাপ করে পরিষ্কারভাবে বলুন।",
      micError: "মাইক্রোফোন চালু করা যায়নি। আবার চেষ্টা করুন।",
      installApp: "অ্যাপ ইনস্টল",
      openChrome: "Chrome-এ খুলুন",
      copyLink: "লিংক কপি",
      copied: "লিংক কপি হয়েছে!",
      retryMic: "আবার চেষ্টা",
      micInAppAndroid: "আপনি এটি WhatsApp, Instagram বা Google-এর মিনি-ব্রাউজারে খুলেছেন, যা মাইক্রোফোন বন্ধ করে দেয়। নিচের 'Chrome-এ খুলুন' ট্যাপ করুন অথবা অ্যাপ হিসেবে ইনস্টল করুন!",
      micInAppIOS: "এই ইন-অ্যাপ ব্রাউজার মাইক্রোফোন বন্ধ রাখে। ⋯ বা Share → 'Open in Safari' চাপুন, তারপর 'Add to Home Screen' দিয়ে অ্যাপ বানিয়ে নিন।",
      micInsecure: "মাইক্রোফোন শুধু নিরাপদ HTTPS লিংক বা ইনস্টল করা অ্যাপে কাজ করে।",
      micStandaloneDenied: "অ্যাপ সেটিংসে মাইক্রোফোন বন্ধ আছে। Phone Settings → Apps → Grammar Lab → Permissions → Microphone → Allow করুন।",
      iosInstallGuide: "iPhone/iPad-এ অ্যাপ ইনস্টল করতে: Safari-তে Share (↑) → 'Add to Home Screen' ট্যাপ করুন।",
      manualInstallGuide: "অ্যাপ হিসেবে ইনস্টল করতে: ব্রাউজার মেনু (⋮) খুলে 'Install app' বা 'Add to Home screen' চাপুন।",
      installedMsg: "Grammar Lab ইনস্টল হয়ে গেছে! এখন হোম স্ক্রিন থেকে সরাসরি খুলুন।"
    },
    hi: {
      fab: "AI शिक्षक",
      title: "AI ग्रामर शिक्षक",
      subtitle: "कुछ भी पूछें · हिन्दी में आसान व्याख्या",
      placeholder: "कोई भी tense, 'at vs in', 'because' या शब्द लिखें…",
      send: "पूछें",
      speak: "सुनें",
      stop: "रोकें",
      welcome: "नमस्ते! मैं आपका Grammar Context Lab शिक्षक हूँ। नीचे किसी भी विषय पर टैप करें या कोई भी Tense, Preposition, Conjunction या अंग्रेज़ी शब्द हिन्दी में आसानी से समझें!",
      quickLabel: "इस पेज के त्वरित विषय",
      noMatch: "मैं इस शब्द या विषय को खोज रहा हूँ! कोई Tense (जैसे \"present perfect\"), Preposition (\"at vs in\"), Conjunction (\"although\") या एक अंग्रेज़ी शब्द लिखें।",
      lookingUp: "अर्थ और हिन्दी अनुवाद खोजा जा रहा है…",
      translatedHint: "भाषा हिन्दी में बदल दी गई है।",
      formulaLbl: "सूत्र (Formula)",
      exLbl: "उदाहरण",
      tipLbl: "आम गलती / टिप",
      dictLbl: "शब्दकोश और अनुवाद",
      close: "बंद करें",
      micTitle: "बोलकर अपना सवाल पूछें",
      micStop: "सुनना बंद करें",
      listening: "हिन्दी में सुन रहा हूँ… अब बोलें",
      micUnsupported: "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया Chrome या Edge का उपयोग करें।",
      micDenied: "माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र सेटिंग्स में माइक्रोफ़ोन की अनुमति दें और फिर से प्रयास करें।",
      micNoSpeech: "कुछ सुनाई नहीं दिया — माइक पर टैप करके साफ़ बोलें।",
      micError: "माइक्रोफ़ोन शुरू नहीं हो सका। कृपया फिर से प्रयास करें।",
      installApp: "ऐप इंस्टॉल",
      openChrome: "Chrome में खोलें",
      copyLink: "लिंक कॉपी",
      copied: "लिंक कॉपी हो गया!",
      retryMic: "फिर कोशिश करें",
      micInAppAndroid: "आपने यह पेज WhatsApp, Instagram या Google के मिनी-ब्राउज़र में खोला है, जो माइक ब्लॉक कर देता है। नीचे 'Chrome में खोलें' टैप करें या इसे ऐप की तरह इंस्टॉल करें!",
      micInAppIOS: "यह इन-ऐप ब्राउज़र माइक ब्लॉक करता है। ⋯ या Share → 'Open in Safari' टैप करें, फिर 'Add to Home Screen' से ऐप बनाएँ।",
      micInsecure: "माइक्रोफ़ोन केवल सुरक्षित HTTPS लिंक या इंस्टॉल किए गए ऐप में काम करता है।",
      micStandaloneDenied: "ऐप सेटिंग्स में माइक बंद है। Phone Settings → Apps → Grammar Lab → Permissions → Microphone → Allow करें।",
      iosInstallGuide: "iPhone/iPad पर ऐप इंस्टॉल करने के लिए: Safari में Share (↑) → 'Add to Home Screen' टैप करें।",
      manualInstallGuide: "ऐप की तरह इंस्टॉल करने के लिए: ब्राउज़र मेनू (⋮) → 'Install app' या 'Add to Home screen' दबाएँ।",
      installedMsg: "Grammar Lab इंस्टॉल हो गया! अब होम स्क्रीन से सीधे खोलें।"
    }
  };

  /* Knowledge Base: every topic cleanly written in EN / BN / HI */
  var KB = [
    {
      id: "simple-present",
      keys: ["simple present", "present indefinite", "present simple", "routine", "habit", "boils", "bakes"],
      title: { en: "Simple Present Tense", bn: "Simple Present (সাধারণ বর্তমান)", hi: "Simple Present (सामान्य वर्तमान)" },
      formula: "Subject + V1 (+ s/es for he/she/it)",
      body: {
        en: "Use Simple Present for daily habits, repeated routines, universal facts, and timetables — NOT just actions happening this exact second.",
        bn: "প্রতিদিনের অভ্যাস, নিয়মিত কাজ, চিরন্তন সত্য এবং সময়সূচি বোঝাতে Simple Present বসে। ঠিক এই মুহূর্তে চলছে এমন কাজের জন্য নয়।",
        hi: "रोज़ की आदतों, नियमित कामों, शाश्वत सत्य और समय-सारणी के लिए Simple Present का उपयोग होता है — केवल अभी चल रहे काम के लिए नहीं।"
      },
      example: {
        en: "Every morning, Aarav boils fresh ginger tea.",
        bn: "Every morning, Aarav boils fresh ginger tea. (প্রতিদিন সকালে আরভ আদা চা বানায়।)",
        hi: "Every morning, Aarav boils fresh ginger tea. (हर सुबह आरव ताज़ी अदरक चाय उबालता है।)"
      },
      tip: {
        en: "Don't say 'He is boiling tea every morning.' Time cues: every day, always, usually, often.",
        bn: "'every day / always / usually' থাকলে Present Continuous নয়, Simple Present ব্যবহার করুন। he/she/it হলে verb-এর সাথে s/es যোগ হয়।",
        hi: "'every day / always / usually' होने पर Present Continuous नहीं, Simple Present लगाएँ। he/she/it के साथ verb में s/es जोड़ें।"
      }
    },
    {
      id: "present-continuous",
      keys: ["present continuous", "present progressive", "is chopping", "right now", "am is are"],
      title: { en: "Present Continuous Tense", bn: "Present Continuous (ঘটমান বর্তমান)", hi: "Present Continuous (जारी वर्तमान)" },
      formula: "am / is / are + V-ing",
      body: {
        en: "Use Present Continuous for actions happening right now in front of your eyes, or temporary actions around today that are still unfinished.",
        bn: "কথা বলার ঠিক এই মুহূর্তে যে কাজটি চলছে এবং এখনো শেষ হয়নি, তা বোঝাতে am/is/are + verb-ing বসে।",
        hi: "जो काम ठीक इसी पल आँखों के सामने चल रहा है और अभी पूरा नहीं हुआ है, उसके लिए am/is/are + verb-ing लगता है।"
      },
      example: {
        en: "Priya is chopping vegetables right now.",
        bn: "Priya is chopping vegetables right now. (প্রিয়া এখন সবজি কাটছে।)",
        hi: "Priya is chopping vegetables right now. (प्रिया अभी सब्ज़ियाँ काट रही है।)"
      },
      tip: {
        en: "Signals: right now, at this moment, look!, listen!",
        bn: "চেনার উপায়: right now, at this moment, look!, listen!।",
        hi: "पहचान: right now, at this moment, look!, listen!।"
      }
    },
    {
      id: "present-perfect",
      keys: ["present perfect", "has found", "has lost", "have has", "v3"],
      title: { en: "Present Perfect Tense", bn: "Present Perfect (পুরাঘটিত বর্তমান)", hi: "Present Perfect (पूर्ण वर्तमान)" },
      formula: "have / has + V3 (past participle)",
      body: {
        en: "Connects a past action directly to a result you can see or feel RIGHT NOW. No specific past timestamp (like 'yesterday') is named.",
        bn: "কাজটি আগে শেষ হয়ে গেছে কিন্তু তার ফল এখন বর্তমানে স্পষ্টভাবে দেখা যাচ্ছে — এবং অতীতের নির্দিষ্ট সময় বলা হয়নি। তখন have/has + V3 বসে।",
        hi: "काम पहले पूरा हुआ लेकिन उसका असर या नतीजा अभी मौजूद है — और 'yesterday' जैसा निश्चित भूतकाल समय नहीं बताया गया है।"
      },
      example: {
        en: "His sister has found the keys!",
        bn: "His sister has found the keys! (তার বোন চাবিগুলো খুঁজে পেয়েছে — এখন চাবি হাতে আছে!)",
        hi: "His sister has found the keys! (उसकी बहन को चाबियाँ मिल गई हैं — नतीजा अभी सामने है!)"
      },
      tip: {
        en: "If you add 'yesterday' or 'at 8 am', switch to Simple Past ('found')!",
        bn: "যদি 'yesterday' বা 'গতকাল' বলেন, তবে has found নয় — Simple Past ('found') বলুন।",
        hi: "अगर 'yesterday' या 'कल' जोड़ें तो 'has found' नहीं — Simple Past ('found') बोलें।"
      }
    },
    {
      id: "present-perfect-continuous",
      keys: ["present perfect continuous", "has been painting", "have been", "since for"],
      title: { en: "Present Perfect Continuous", bn: "Present Perfect Continuous (অতীত থেকে চলমান বর্তমান)", hi: "Present Perfect Continuous (समय से जारी वर्तमान)" },
      formula: "have / has + been + V-ing",
      body: {
        en: "Highlights HOW LONG an action has been running — started earlier and still going on (or just finished with visible proof).",
        bn: "কোনো কাজ অতীতে শুরু হয়ে এখনো চলছে (অথবা এইমাত্র থেমেছে) এবং কত সময় ধরে চলছে তা বোঝাতে have/has been + V-ing বসে।",
        hi: "कोई काम अतीत में शुरू होकर अभी भी चल रहा हो और यह बताना हो कि कितनी देर से चल रहा है, तब have/has been + V-ing लगता है।"
      },
      example: {
        en: "Neha has been painting the balcony since nine o'clock.",
        bn: "Neha has been painting the balcony since nine o'clock. (নেহা সকাল ৯টা থেকে বারান্দায় রং করছে।)",
        hi: "Neha has been painting the balcony since nine o'clock. (नेहा नौ बजे से बालकनी रंग रही है।)"
      },
      tip: {
        en: "Never say 'She is painting since 9.' Always pair 'since/for' with 'has/have been + -ing'.",
        bn: "since = শুরুর সময় (since Monday)। for = মোট সময়কাল (for 3 hours)।",
        hi: "since = शुरू होने का समय (since Monday)। for = कुल अवधि (for 3 hours)।"
      }
    },
    {
      id: "simple-past",
      keys: ["simple past", "past simple", "past indefinite", "missed", "yesterday", "v2"],
      title: { en: "Simple Past Tense", bn: "Simple Past (সাধারণ অতীত)", hi: "Simple Past (सामान्य भूतकाल)" },
      formula: "Subject + V2 (-ed / irregular)",
      body: {
        en: "Use Simple Past for actions that started AND finished completely at a known past time (yesterday, last night, in 2022).",
        bn: "অতীতের কোনো নির্দিষ্ট সময়ে যে কাজ শুরু হয়ে পুরোপুরি শেষ হয়ে গেছে, তা বোঝাতে verb-এর V2 রূপ বসে।",
        hi: "जो काम अतीत में किसी निश्चित समय पर शुरू होकर पूरी तरह खत्म हो गया, उसके लिए verb का V2 रूप लगता है।"
      },
      example: {
        en: "Last evening, Kabir missed the last bus.",
        bn: "Last evening, Kabir missed the last bus. (গত সন্ধ্যায় কবির শেষ বাসটা মিস করেছিল।)",
        hi: "Last evening, Kabir missed the last bus. (कल शाम कबीर की आखिरी बस छूट गई।)"
      },
      tip: {
        en: "Regular verbs add -ed (missed, walked); irregular verbs change form (go→went, eat→ate, stand→stood).",
        bn: "নিয়মিত ক্রিয়ায় -ed যোগ হয় (walked)। অনিয়মিত ক্রিয়ার রূপ বদলায় (eat→ate, stand→stood)।",
        hi: "नियमित क्रिया में -ed जुड़ता है (walked)। अनियमित क्रिया बदल जाती है (eat→ate, stand→stood)।"
      }
    },
    {
      id: "past-continuous",
      keys: ["past continuous", "past progressive", "was studying", "was chewing", "were"],
      title: { en: "Past Continuous Tense", bn: "Past Continuous (ঘটমান অতীত)", hi: "Past Continuous (जारी भूतकाल)" },
      formula: "was / were + V-ing",
      body: {
        en: "Shows an ongoing background action in the past — often interrupted by a shorter, sudden Simple Past event.",
        bn: "অতীতে কোনো কাজ চলছিল এমন সময় হঠাৎ আরেকটি ছোট ঘটনা ঘটে গেলে — চলমান কাজটি Past Continuous এবং হঠাৎ ঘটনাটি Simple Past হয়।",
        hi: "अतीत में कोई काम लगातार चल रहा था और तभी कोई छोटा काम अचानक हो गया — चलते काम में was/were + V-ing और अचानक काम में V2 लगाएँ।"
      },
      example: {
        en: "Ananya was studying when the power went out.",
        bn: "Ananya was studying when the power went out. (অনন্যা পড়ছিল যখন কারেন্ট চলে গেল।)",
        hi: "Ananya was studying when the power went out. (अनन्या पढ़ रही थी जब बिजली चली गई।)"
      },
      tip: {
        en: "Memory trick: movie camera = ongoing action (was studying); flash photo = interruption (went out).",
        bn: "মনে রাখার সহজ উপায়: লম্বা কাজ = was/were + -ing, হঠাৎ বাধা = V2।",
        hi: "याद रखने की ट्रिक: लंबा काम = was/were + -ing, अचानक रुकावट = V2।"
      }
    },
    {
      id: "past-perfect",
      keys: ["past perfect", "had already left", "had packed", "had v3"],
      title: { en: "Past Perfect Tense", bn: "Past Perfect (পুরাঘটিত অতীত)", hi: "Past Perfect (पूर्ण भूतकाल)" },
      formula: "had + V3 (past participle)",
      body: {
        en: "When TWO past events happen in sequence, Past Perfect clearly marks the EARLIER event (the one that happened first).",
        bn: "অতীতে দুটি ঘটনা পরপর ঘটলে যেটি আগে ঘটেছিল তাতে had + V3 (Past Perfect) এবং পরের ঘটনায় V2 (Simple Past) বসে।",
        hi: "जब अतीत में दो घटनाएँ हुई हों, तो जो घटना पहले घटी उसके लिए had + V3 और बाद वाली के लिए V2 का उपयोग होता है।"
      },
      example: {
        en: "When Vikram arrived, the train had already left.",
        bn: "When Vikram arrived, the train had already left. (বিক্রম পৌঁছানোর আগেই ট্রেন ছেড়ে দিয়েছিল।)",
        hi: "When Vikram arrived, the train had already left. (विक्रम के पहुँचने से पहले ही ट्रेन जा चुकी थी।)"
      },
      tip: {
        en: "Signals: already, before, after, by the time.",
        bn: "চেনার শব্দ: already, before, after, by the time।",
        hi: "पहचान के शब्द: already, before, after, by the time।"
      }
    },
    {
      id: "past-perfect-continuous",
      keys: ["past perfect continuous", "had been training", "had been cheering", "had been"],
      title: { en: "Past Perfect Continuous", bn: "Past Perfect Continuous (অতীতে দীর্ঘসময় চলমান)", hi: "Past Perfect Continuous (भूतकाल में अवधि से जारी)" },
      formula: "had + been + V-ing",
      body: {
        en: "Measures HOW LONG an action had already been continuing right up until a specific past moment.",
        bn: "অতীতের কোনো নির্দিষ্ট ঘটনার আগে পর্যন্ত একটি কাজ কতক্ষণ ধরে চলছিল তা বোঝাতে had been + V-ing বসে।",
        hi: "अतीत के किसी पल से पहले कोई काम कितनी देर से लगातार चल रहा था, यह बताने के लिए had been + V-ing आता है।"
      },
      example: {
        en: "Her parents had been cheering for an hour before she crossed the finish line.",
        bn: "তার ফিনিশ লাইন পার হওয়ার আগে বাবা-মা এক ঘণ্টা ধরে হাততালি দিচ্ছিলেন।",
        hi: "उसके फिनिश लाइन पार करने से पहले माता-पिता एक घंटे से चीयर कर रहे थे।"
      },
      tip: {
        en: "Use it when duration/effort matters ('for an hour', 'for months').",
        bn: "যখন কাজের সময়কাল বা পরিশ্রম বোঝাতে চান ('for an hour') তখন এটি ব্যবহার করুন।",
        hi: "जब काम की अवधि या मेहनत दिखानी हो ('for an hour') तब इसे लगाएँ।"
      }
    },
    {
      id: "simple-future",
      keys: ["simple future", "future simple", "will help", "will bake", "will"],
      title: { en: "Simple Future (will)", bn: "Simple Future (সাধারণ ভবিষ্যৎ)", hi: "Simple Future (सामान्य भविष्य)" },
      formula: "will + V1 (base verb)",
      body: {
        en: "Used for promises, helpful offers, predictions, and spontaneous decisions made right at the moment of speaking.",
        bn: "ভবিষ্যতের প্রতিশ্রুতি, সাহায্য করার প্রস্তাব বা কথা বলার মুহূর্তে নেওয়া সিদ্ধান্ত বোঝাতে will + মূল ক্রিয়া (V1) বসে।",
        hi: "वादों, मदद की पेशकश, भविष्यवाणी और उसी समय लिए गए फ़ैसलों के लिए will + मूल क्रिया (V1) लगती है।"
      },
      example: {
        en: "Don't worry — I will help you pack tomorrow.",
        bn: "Don't worry — I will help you pack tomorrow. (চিন্তা কোরো না — কাল আমি তোমাকে প্যাক করতে সাহায্য করব।)",
        hi: "Don't worry — I will help you pack tomorrow. (चिंता मत करो — कल मैं पैक करने में मदद करूँगा।)"
      },
      tip: {
        en: "Always keep the verb pure after 'will': say 'will help', NEVER 'will helps' or 'will helped'.",
        bn: "'will'-এর পর কখনো s/es বা -ed যোগ করবেন না — সবসময় base verb বসে।",
        hi: "'will' के बाद कभी s/es या -ed न लगाएँ — हमेशा मूल क्रिया (V1) ही रहती है।"
      }
    },
    {
      id: "future-continuous",
      keys: ["future continuous", "will be flying", "will be waiting", "this time tomorrow"],
      title: { en: "Future Continuous Tense", bn: "Future Continuous (ঘটমান ভবিষ্যৎ)", hi: "Future Continuous (जारी भविष्य)" },
      formula: "will + be + V-ing",
      body: {
        en: "Pictures an action right in the MIDDLE of happening at a specific time in the future (like 8 PM tonight).",
        bn: "ভবিষ্যতের কোনো নির্দিষ্ট সময়ে (যেমন আজ রাত ৮টায়) কোনো কাজ চলতে থাকবে বোঝাতে will be + V-ing বসে।",
        hi: "भविष्य के किसी ख़ास समय (जैसे आज रात 8 बजे) पर कोई काम बीच में चल रहा होगा — तब will be + V-ing आता है।"
      },
      example: {
        en: "At eight tonight, Tara will be flying above the city lights.",
        bn: "আজ রাত আটটায় তারা শহরের আলোর ওপর দিয়ে উড়ে যাবে (মাঝপথে থাকবে)।",
        hi: "आज रात आठ बजे तारा शहर की रोशनियों के ऊपर उड़ रही होगी।"
      },
      tip: {
        en: "Signals: at 8 PM tonight, this time tomorrow, next week at noon.",
        bn: "চেনার উপায়: at 8 PM tonight, this time tomorrow।",
        hi: "पहचान: at 8 PM tonight, this time tomorrow।"
      }
    },
    {
      id: "future-perfect",
      keys: ["future perfect", "will have built", "will have finished", "by friday", "by sunset"],
      title: { en: "Future Perfect Tense", bn: "Future Perfect (পুরাঘটিত ভবিষ্যৎ)", hi: "Future Perfect (पूर्ण भविष्य)" },
      formula: "will + have + V3",
      body: {
        en: "Looks ahead to a future deadline ('by sunset', 'by Friday') and tells what will ALREADY be finished before that time.",
        bn: "ভবিষ্যতের কোনো নির্দিষ্ট সময় বা ডেডলাইনের আগেই যে কাজটা পুরোপুরি শেষ হয়ে যাবে, তার জন্য will have + V3 বসে।",
        hi: "भविष्य की किसी समय-सीमा ('by sunset', 'by Friday') से पहले जो काम पूरा हो चुका होगा, उसके लिए will have + V3 लगता है।"
      },
      example: {
        en: "By sunset on Friday, they will have built the library.",
        bn: "শুক্রবার সূর্যাস্তের মধ্যেই তারা লাইব্রেরিটি তৈরি করে ফেলবে।",
        hi: "शुक्रवार सूर्यास्त तक वे लाइब्रेरी बना चुके होंगे।"
      },
      tip: {
        en: "Watch for the golden cue word 'by' (+ future time).",
        bn: "'by Friday / by tomorrow / by 5 pm' দেখলেই Future Perfect ভাবুন।",
        hi: "'by Friday / by tomorrow / by 5 pm' दिखते ही Future Perfect याद करें।"
      }
    },
    {
      id: "future-perfect-continuous",
      keys: ["future perfect continuous", "will have been baking", "will have been running", "ten years"],
      title: { en: "Future Perfect Continuous", bn: "Future Perfect Continuous (ভবিষ্যতে দীর্ঘসময় ধরে চলমান)", hi: "Future Perfect Continuous (भविष्य में अवधि तक जारी)" },
      formula: "will + have + been + V-ing",
      body: {
        en: "Counts the TOTAL ongoing duration an activity will reach by a milestone date in the future.",
        bn: "ভবিষ্যতের কোনো বিশেষ তারিখ পর্যন্ত একটি কাজ মোট কত বছর/ঘণ্টা ধরে চলছে তার হিসাব দিতে will have been + V-ing বসে।",
        hi: "भविष्य की किसी ख़ास तारीख़ तक कोई काम कुल कितने समय से चल रहा होगा, यह बताने के लिए will have been + V-ing आता है।"
      },
      example: {
        en: "By next Diwali, they will have been baking here for ten years.",
        bn: "আগামী দীপাবলির মধ্যে তারা এখানে দশ বছর ধরে বেক করে আসছে।",
        hi: "अगली दिवाली तक वे यहाँ दस सालों से बेकिंग कर रहे होंगे।"
      },
      tip: {
        en: "Usually combines 'by [future date]' + 'for [duration]'.",
        bn: "সাধারণত 'by [ভবিষ্যৎ তারিখ]' এবং 'for [সময়কাল]' একসাথে থাকে।",
        hi: "अक्सर इसमें 'by [भविष्य की तारीख]' और 'for [अवधि]' दोनों एक साथ आते हैं।"
      }
    },
    {
      id: "at-vs-in",
      keys: ["at vs in", "at home", "at the theatre", "at on in", "preposition at", "difference between at and in", "at", "preposition", "prepositions"],
      title: { en: "AT vs ON vs IN (Why 'at home' Is Tricky!)", bn: "AT বনাম ON বনাম IN ('at home' কেন হয়?)", hi: "AT बनाम ON बनाम IN ('at home' क्यों कहते हैं?)" },
      formula: "AT = pin/whole place · ON = surface/day · IN = inside/month",
      body: {
        en: "When someone says 'I am at home' or 'at the theatre', they treat the WHOLE place like one pin on a map — no specific room needed (porch, lobby, or bedroom all count!). Use 'in' only when you zoom INSIDE walls ('in the kitchen', 'in Row C'). Use 'on' for touching a surface ('on the table').",
        bn: "'I am at home' মানে পুরো বাড়িটাকে একটি বিন্দু হিসেবে বোঝানো — ঘরের ভেতরে, বারান্দায় না উঠোনে তা নির্দিষ্ট করে বলা দরকার নেই। যখন ঠিক চার দেয়ালের ভেতরের নির্দিষ্ট জায়গা বোঝাবেন তখন 'in' বসে ('in the kitchen')। আর কোনো কিছুর ওপর স্পর্শ করে থাকলে 'on' বসে ('on the table')।",
        hi: "'I am at home' का मतलब पूरे घर को नक्शे पर एक पॉइंट मानना — कमरा बताने की ज़रूरत नहीं (बरामदा, हॉल या रसोई सब चलेगा)। जब चार दीवारों के भीतर की ख़ास जगह बतानी हो तो 'in' लगाएँ ('in the kitchen')। सतह को छूने के लिए 'on' ('on the table') आता है।"
      },
      example: {
        en: "I'm at home. / My tea is on the table. / My keys are in my bag.",
        bn: "I'm at home (বাড়িতে আছি) · on the table (টেবিলের ওপর) · in my bag (ব্যাগের ভেতরে)।",
        hi: "I'm at home (घर पर हूँ) · on the table (मेज़ के ऊपर) · in my bag (बैग के अंदर)।"
      },
      tip: {
        en: "Time pyramid: AT 7 PM (exact clock) → ON Monday (day/date) → IN October / 2026 (big block).",
        bn: "সময়ের ক্ষেত্রে: AT 7 PM (ঘড়ির সময়) · ON Monday (দিন/তারিখ) · IN October (মাস/বছর)।",
        hi: "समय के लिए: AT 7 PM (घड़ी का समय) · ON Monday (दिन/तारीख़) · IN October (महीना/साल)।"
      }
    },
    {
      id: "since-vs-for",
      keys: ["since vs for", "since", "for", "duration"],
      title: { en: "SINCE vs FOR", bn: "SINCE বনাম FOR", hi: "SINCE बनाम FOR" },
      formula: "SINCE + start point · FOR + total duration",
      body: {
        en: "Use 'since' to name the exact starting point (since Monday, since 9 AM, since 2020). Use 'for' to measure the total length of time (for three days, for two hours).",
        bn: "কাজ শুরুর নির্দিষ্ট সময় বোঝাতে 'since' বসে (since Monday, since 9 AM)। আর মোট কতক্ষণ সময় লেগেছে তা বোঝাতে 'for' বসে (for 3 days, for 2 hours)।",
        hi: "शुरू होने का सटीक समय बताने के लिए 'since' (since Monday, since 9 AM) और कुल समय अवधि गिनने के लिए 'for' (for 3 days, for 2 hours) लगता है।"
      },
      example: {
        en: "They have practised for three weeks since Monday morning.",
        bn: "তারা তিন সপ্তাহ ধরে অনুশীলন করছে (for three weeks) · সোমবার সকাল থেকে (since Monday)।",
        hi: "वे तीन हफ़्तों से अभ्यास कर रहे हैं (for three weeks) · सोमवार सुबह से (since Monday)।"
      },
      tip: {
        en: "Never say 'since three days' — always 'for three days'.",
        bn: "কখনো 'since three days' বলবেন না — বলুন 'for three days'।",
        hi: "कभी 'since three days' न बोलें — सही रूप 'for three days' है।"
      }
    },
    {
      id: "across-through",
      keys: ["across", "through", "into", "over", "movement preposition"],
      title: { en: "ACROSS vs THROUGH vs INTO", bn: "ACROSS বনাম THROUGH বনাম INTO", hi: "ACROSS बनाम THROUGH बनाम INTO" },
      formula: "across = flat surface · through = inside tunnel/trees · into = outside→inside",
      body: {
        en: "Use 'across' to move from one side to the other over a flat surface (across the road). Use 'through' to pass inside something (through the park/tunnel). Use 'into' when entering an enclosed space from outside.",
        bn: "সমতল জায়গার এপার থেকে ওপারে যেতে 'across' (রাস্তা পার হওয়া)। কোনো কিছুর ভেতর দিয়ে যেতে 'through' (পার্ক বা সুড়ঙ্গের ভেতর দিয়ে)। বাইরে থেকে ভেতরে ঢুকতে 'into' বসে।",
        hi: "सपाट जगह के एक ओर से दूसरी ओर जाने के लिए 'across' (सड़क पार)। किसी चीज़ के अंदर से निकलने के लिए 'through' (पार्क/सुरंग से होकर)। बाहर से अंदर जाने के लिए 'into' आता है।"
      },
      example: {
        en: "Arjun jogs across the lane, through the park, and walks into the bookshop.",
        bn: "অর্জুন গলি পার হয়ে (across), পার্কের ভেতর দিয়ে (through), বইয়ের দোকানের ভেতরে ঢুকল (into)।",
        hi: "अर्जुन गली पार कर (across), पार्क से होकर (through), किताबों की दुकान में गया (into)।"
      },
      tip: {
        en: "'In' = already inside (no motion). 'Into' = moving from outside to inside.",
        bn: "'in' মানে আগে থেকেই ভেতরে। 'into' মানে বাইরে থেকে ভেতরে ঢোকা।",
        hi: "'in' मतलब पहले से अंदर। 'into' मतलब बाहर से अंदर जाना।"
      }
    },
    {
      id: "conjunctions",
      keys: ["conjunction", "conjunctions", "fanboys", "because", "although", "but", "yet", "unless", "until", "so", "correlative", "either", "neither", "not only"],
      title: { en: "Conjunctions (FANBOYS, Subordinating & Pairs)", bn: "Conjunction (সংযোজক অব্যয়)", hi: "Conjunction (संयोजक शब्द)" },
      formula: "FANBOYS · because/although/while · either…or / neither…nor",
      body: {
        en: "Conjunctions glue words or clauses together. FANBOYS (for, and, nor, but, or, yet, so) join two equal sentences. Subordinating conjunctions (because, although, when, while, unless, until) connect a reason, time, or contrast helper clause. Correlative pairs (both…and, either…or, neither…nor, not only…but also) travel as matched twins.",
        bn: "Conjunction দুটি শব্দ বা বাক্যকে যুক্ত করে। FANBOYS (for, and, nor, but, or, yet, so) দুটি সমান বাক্য জোড়ে। because/although/while/until কারণ, বৈপরীত্য বা সময় বোঝায়। আর either…or, neither…nor, both…and সবসময় জোড়া হিসেবে বসে।",
        hi: "Conjunction दो शब्दों या वाक्यों को जोड़ते हैं। FANBOYS दो बराबर वाक्यों को जोड़ते हैं। because/although/while/until कारण, विरोध या समय दिखाते हैं। और either…or, neither…nor, both…and हमेशा जोड़ी में आते हैं।"
      },
      example: {
        en: "Although it rained, they waited because they wanted to catch the ferry.",
        bn: "বৃষ্টি হওয়া সত্ত্বেও (Although) তারা অপেক্ষা করল কারণ (because) তারা ফেরিটা ধরতে চেয়েছিল।",
        hi: "बारिश होने के बावजूद (Although) वे रुके क्योंकि (because) उन्हें फेरी पकड़नी थी।"
      },
      tip: {
        en: "Put a comma after the dependent clause when it starts the sentence ('Although it rained, we waited.'). Never use 'although' and 'but' together!",
        bn: "একই বাক্যে 'Although' এবং 'but' কখনো একসাথে বসাবেন না!",
        hi: "एक ही वाक्य में 'Although' और 'but' कभी एक साथ न लगाएँ!"
      }
    },
    {
      id: "voice",
      keys: ["active", "passive", "voice", "active voice", "passive voice"],
      title: { en: "Active vs Passive Voice", bn: "Active ও Passive Voice (বাচ্য)", hi: "Active और Passive Voice (वाच्य)" },
      formula: "Active: Doer + Verb + Receiver · Passive: Receiver + be + V3 (+ by Doer)",
      body: {
        en: "In Active voice, the doer leads the action ('Maya baked the cake'). In Passive voice, the receiver becomes the spotlight ('The cake was baked by Maya') — ideal when the action matters more than who did it.",
        bn: "Active Voice-এ কর্তা (doer) আগে থাকে ('Maya baked the cake')। Passive Voice-এ কর্ম (receiver) আগে আসে ('The cake was baked by Maya') — যখন কাজের ফলাফল কর্তার চেয়ে বেশি গুরুত্বপূর্ণ।",
        hi: "Active Voice में कर्ता (doer) आगे होता है ('Maya baked the cake')। Passive Voice में कर्म (receiver) आगे आता है ('The cake was baked by Maya') — जब काम करने वाले से ज़्यादा काम पर ध्यान देना हो।"
      },
      example: {
        en: "Active: The thief stole the clock. → Passive: The clock was stolen (by the thief).",
        bn: "Active: চোর ঘড়িটা চুরি করেছিল → Passive: ঘড়িটা চুরি হয়েছিল।",
        hi: "Active: चोर ने घड़ी चुराई → Passive: घड़ी चुराई गई।"
      },
      tip: {
        en: "Every passive verb needs BOTH a form of 'be' (am/is/are/was/were/been) AND V3!",
        bn: "Passive Voice-এ অবশ্যই be-verb (am/is/are/was/were/been) এবং V3 দুটোই থাকতে হবে।",
        hi: "Passive Voice में हमेशा 'be' का रूप और V3 दोनों ज़रूरी होते हैं!"
      }
    },
    {
      id: "narration",
      keys: ["narration", "direct", "indirect", "reported speech", "said that"],
      title: { en: "Direct vs Indirect Narration", bn: "Direct ও Indirect Narration (উক্তি)", hi: "Direct और Indirect Narration (कथन)" },
      formula: "Present → Past · 'today' → 'that day' · 'tomorrow' → 'the next day'",
      body: {
        en: "Direct speech quotes the speaker's exact words inside quotation marks. Indirect (reported) speech shares the meaning without quotes, shifting pronouns, time words, and tense one step back when the reporting verb is past ('said').",
        bn: "Direct-এ বক্তার ঠিক একই কথা উদ্ধৃতি চিহ্নের ভেতর থাকে। Indirect-এ অর্থ ঠিক রেখে উদ্ধৃতি চিহ্ন উঠে যায় এবং reporting verb past ('said') হলে tense এক ধাপ পিছিয়ে যায় (am/is→was, will→would)।",
        hi: "Direct में वक्ता के शब्द हूबहू इनवर्टेड कॉमा में रहते हैं। Indirect में कॉमा हट जाता है और यदि 'said' (past) हो तो tense एक कदम पीछे चला जाता है (am/is→was, will→would)।"
      },
      example: {
        en: "Direct: Maya said, \"I am tired.\" → Indirect: Maya said that she was tired.",
        bn: "Direct: Maya said, \"I am tired.\" → Indirect: Maya said that she was tired.",
        hi: "Direct: Maya said, \"I am tired.\" → Indirect: Maya said that she was tired."
      },
      tip: {
        en: "Shift time words too: now→then, today→that day, yesterday→the previous day.",
        bn: "সময়ের শব্দও বদলায়: now→then, today→that day, tomorrow→the next day।",
        hi: "समय के शब्द भी बदलें: now→then, today→that day, tomorrow→the next day।"
      }
    },
    {
      id: "parts-of-speech",
      keys: ["parts of speech", "noun", "verb", "adjective", "adverb", "pronoun", "interjection"],
      title: { en: "The 8 Parts of Speech", bn: "Parts of Speech (৮ প্রকার পদ)", hi: "Parts of Speech (8 शब्द-भेद)" },
      formula: "Noun · Pronoun · Verb · Adjective · Adverb · Preposition · Conjunction · Interjection",
      body: {
        en: "Noun names people/things (cake). Pronoun replaces a noun (she). Verb shows action/state (bakes). Adjective describes a noun (fresh). Adverb describes a verb/adj (quickly). Preposition shows link/place/time (at, in, on). Conjunction joins ideas (and, but). Interjection shows emotion (oh!, wow!).",
        bn: "Noun (বিশেষ্য - নাম), Pronoun (সর্বনাম - সে), Verb (ক্রিয়া - কাজ), Adjective (বিশেষণ - গুণ), Adverb (ক্রিয়াবিশেষণ - কীভাবে), Preposition (পদান্বয়ী অব্যয় - at/in/on), Conjunction (সংযোজক - and/but), Interjection (আবেগসূচক - আহা!)।",
        hi: "Noun (संज्ञा - नाम), Pronoun (सर्वनाम - वह), Verb (क्रिया - काम), Adjective (विशेषण - गुण), Adverb (क्रिया-विशेषण - कैसे), Preposition (संबंधबोधक - at/in/on), Conjunction (समुच्चयबोधक - and/but), Interjection (विस्मयादिबोधक - वाह!)।"
      },
      example: {
        en: "Wow! Maya quickly baked a sweet cake in the kitchen.",
        bn: "Wow (Interjection)! Maya (Noun) quickly (Adverb) baked (Verb) a sweet (Adjective) cake.",
        hi: "Wow (Interjection)! Maya (Noun) quickly (Adverb) baked (Verb) a sweet (Adjective) cake."
      },
      tip: {
        en: "Tap any colored word inside our 29 stories to see its exact part of speech + Bengali/Hindi meaning!",
        bn: "আমাদের ২৯টি গল্পের যেকোনো রঙিন শব্দে ট্যাপ করলে তার বাংলা ও হিন্দি অর্থসহ ব্যাকরণ দেখা যাবে!",
        hi: "हमारी 29 कहानियों के किसी भी रंगीन शब्द पर टैप कर उसका हिन्दी व बंगाली अर्थ और व्याकरण देखें!"
      }
    }
  ];

  function getLang() {
    try {
      var v = localStorage.getItem(STORE_KEY);
      if (v && LANGS[v]) return v;
    } catch (e) {}
    return "en";
  }
  function setLang(code) {
    if (!LANGS[code]) return;
    try { localStorage.setItem(STORE_KEY, code); } catch (e) {}
    currentLang = code;
    refreshChrome();
    var body = document.getElementById("egclAiMsgs");
    if (body) {
      appendBotNotice(UI[code].translatedHint);
      if (lastTopic) {
        appendTopicCard(lastTopic);
      }
    }
  }

  var currentLang = getLang();
  var lastTopic = null;

  function pageSuggestions() {
    var p = (location.pathname || "").toLowerCase();
    if (p.indexOf("verbs") !== -1) {
      return [
        { q: "Simple Present", label: { en: "Simple Present", bn: "Simple Present", hi: "Simple Present" } },
        { q: "Present Perfect", label: { en: "Present Perfect", bn: "Present Perfect", hi: "Present Perfect" } },
        { q: "Past Continuous", label: { en: "Past Continuous", bn: "Past Continuous", hi: "Past Continuous" } },
        { q: "Future Perfect", label: { en: "Future Perfect", bn: "Future Perfect", hi: "Future Perfect" } }
      ];
    }
    if (p.indexOf("prepositions") !== -1) {
      return [
        { q: "at vs in", label: { en: "at vs in (home)", bn: "at বনাম in", hi: "at बनाम in" } },
        { q: "since vs for", label: { en: "since vs for", bn: "since বনাম for", hi: "since बनाम for" } },
        { q: "across vs through", label: { en: "across vs through", bn: "across / through", hi: "across / through" } }
      ];
    }
    if (p.indexOf("conjunctions") !== -1) {
      return [
        { q: "conjunctions", label: { en: "FANBOYS & rules", bn: "FANBOYS নিয়ম", hi: "FANBOYS नियम" } },
        { q: "although", label: { en: "although vs but", bn: "although বনাম but", hi: "although बनाम but" } },
        { q: "either", label: { en: "either…or pairs", bn: "either…or জোড়া", hi: "either…or जोड़ी" } }
      ];
    }
    if (p.indexOf("voice-narration") !== -1) {
      return [
        { q: "passive voice", label: { en: "Active vs Passive", bn: "Active ও Passive", hi: "Active व Passive" } },
        { q: "narration", label: { en: "Direct vs Indirect", bn: "Direct ও Indirect", hi: "Direct व Indirect" } }
      ];
    }
    return [
      { q: "present perfect", label: { en: "Present Perfect", bn: "Present Perfect", hi: "Present Perfect" } },
      { q: "at vs in", label: { en: "at vs in", bn: "at বনাম in", hi: "at बनाम in" } },
      { q: "conjunctions", label: { en: "Conjunctions", bn: "Conjunction", hi: "Conjunction" } },
      { q: "parts of speech", label: { en: "Parts of Speech", bn: "Parts of Speech", hi: "Parts of Speech" } }
    ];
  }

  function injectStyles() {
    var css = ""
      + ".egcl-ai-fab{position:fixed;right:20px;bottom:20px;z-index:9990;display:inline-flex;align-items:center;gap:8px;"
      + "padding:11px 16px;border-radius:999px;border:1px solid rgba(255,255,255,0.75);cursor:pointer;"
      + "background:linear-gradient(135deg,#1f4b4a,#2f6f8f);color:#fff;"
      + "font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:12.5px;font-weight:600;"
      + "box-shadow:0 10px 28px rgba(22,55,54,0.34);transition:transform .16s ease,box-shadow .16s ease}"
      + ".egcl-ai-fab:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(22,55,54,0.4)}"
      + ".egcl-ai-fab .dot{width:8px;height:8px;border-radius:50%;background:#e3a73e;box-shadow:0 0 0 3px rgba(227,167,62,0.28)}"
      + ".egcl-ai-fab .langpill{font-size:10px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.2)}"
      + ".egcl-ai-panel{position:fixed;right:20px;bottom:76px;z-index:9991;width:min(410px,calc(100vw - 24px));"
      + "max-height:min(590px,calc(100vh - 110px));display:none;flex-direction:column;border-radius:20px;overflow:hidden;"
      + "background:rgba(248,244,234,0.96);backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);"
      + "border:1px solid rgba(255,255,255,0.88);box-shadow:0 22px 54px rgba(22,55,54,0.28);color:#232320;"
      + "font-family:'Source Serif 4',Georgia,serif}"
      + ".egcl-ai-panel.open{display:flex;animation:egclPop .18s ease}"
      + "@keyframes egclPop{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}"
      + ".egcl-ai-head{padding:13px 16px;background:linear-gradient(125deg,#163736,#1f4b4a 60%,#2f6f8f);color:#fff;"
      + "display:flex;align-items:flex-start;justify-content:space-between;gap:10px}"
      + ".egcl-ai-head h3{margin:0;font-family:'Fraunces',Georgia,serif;font-size:18px;line-height:1.15}"
      + ".egcl-ai-head p{margin:2px 0 0;font-family:'IBM Plex Mono',monospace;font-size:10.5px;opacity:.86}"
      + ".egcl-ai-close{background:rgba(255,255,255,0.16);border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:15px;line-height:1}"
      + ".egcl-head-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}"
      + ".egcl-install-btn{background:rgba(227,167,62,0.95);color:#163736;border:none;border-radius:999px;padding:4px 10px;font-family:'IBM Plex Mono',monospace;font-size:10.5px;font-weight:700;cursor:pointer;white-space:nowrap}"
      + ".egcl-install-btn:hover{background:#f2be5c}"
      + ".egcl-install-btn.hidden{display:none}"
      + ".egcl-help-card{align-self:stretch;background:rgba(254,243,199,0.92);border:1px solid rgba(180,83,9,0.30);border-radius:12px;padding:10px 12px;font-size:13px;line-height:1.45;color:#78350f}"
      + ".egcl-help-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}"
      + ".egcl-help-btn{font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;padding:6px 10px;border-radius:999px;border:1px solid rgba(31,75,74,0.28);background:#fff;color:#163736;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px}"
      + ".egcl-help-btn.primary{background:#1f4b4a;border-color:#1f4b4a;color:#fff}"
      + ".egcl-ai-langs{display:flex;gap:6px;padding:9px 14px;background:rgba(31,75,74,0.06);border-bottom:1px solid rgba(31,75,74,0.10)}"
      + ".egcl-ai-langs button{flex:1;padding:6px 8px;border-radius:999px;border:1px solid rgba(31,75,74,0.22);"
      + "background:#fff;color:#163736;font-family:'IBM Plex Mono',monospace;font-size:11.5px;font-weight:600;cursor:pointer;transition:all .14s}"
      + ".egcl-ai-langs button.active{background:#1f4b4a;border-color:#1f4b4a;color:#fff}"
      + ".egcl-ai-chips{display:flex;flex-wrap:wrap;gap:6px;padding:9px 14px 4px}"
      + ".egcl-ai-chip{font-family:'IBM Plex Mono',monospace;font-size:10.5px;padding:4px 9px;border-radius:999px;"
      + "border:1px solid rgba(123,71,145,0.28);background:rgba(255,255,255,0.85);color:#5a2e6d;cursor:pointer}"
      + ".egcl-ai-chip:hover{background:#7b4791;border-color:#7b4791;color:#fff}"
      + ".egcl-ai-msgs{flex:1;overflow-y:auto;padding:10px 14px 12px;display:flex;flex-direction:column;gap:10px;font-size:14.5px;line-height:1.5}"
      + ".egcl-msg{padding:10px 13px;border-radius:14px;max-width:94%;word-wrap:break-word}"
      + ".egcl-msg.bot{align-self:flex-start;background:rgba(255,255,255,0.92);border:1px solid rgba(31,75,74,0.12);border-bottom-left-radius:4px}"
      + ".egcl-msg.user{align-self:flex-end;background:#1f4b4a;color:#fff;border-bottom-right-radius:4px;font-family:'IBM Plex Mono',monospace;font-size:12px}"
      + ".egcl-msg.note{align-self:center;font-family:'IBM Plex Mono',monospace;font-size:10.5px;color:#1f4b4a;background:rgba(227,167,62,0.18);padding:4px 10px;border-radius:999px}"
      + ".egcl-msg h4{margin:0 0 5px;font-family:'Fraunces',Georgia,serif;font-size:16px;color:#163736}"
      + ".egcl-msg .fbox{font-family:'IBM Plex Mono',monospace;font-size:11px;background:rgba(31,75,74,0.08);padding:5px 8px;border-radius:8px;margin:6px 0;color:#163736}"
      + ".egcl-msg .ex{margin:6px 0;padding:6px 9px;border-left:3px solid #e3a73e;background:rgba(227,167,62,0.10);border-radius:0 8px 8px 0;font-style:italic}"
      + ".egcl-msg .tip{margin:6px 0 0;font-size:13px;color:#4b4940}"
      + ".egcl-speak{margin-top:7px;font-family:'IBM Plex Mono',monospace;font-size:10.5px;padding:3px 9px;border-radius:999px;"
      + "border:1px solid rgba(31,75,74,0.28);background:#fff;color:#163736;cursor:pointer}"
      + ".egcl-speak:hover{background:#1f4b4a;color:#fff}"
      + ".egcl-mic-bar{display:none;align-items:center;gap:8px;padding:6px 14px;background:rgba(180,70,61,0.10);border-top:1px solid rgba(180,70,61,0.22);font-family:'IBM Plex Mono',monospace;font-size:11px;color:#8c2820;font-weight:600}"
      + ".egcl-mic-bar.show{display:flex}"
      + ".egcl-mic-dot{width:8px;height:8px;border-radius:50%;background:#c0392b;animation:egclMicBlink 1s infinite}"
      + "@keyframes egclMicBlink{0%,100%{opacity:1}50%{opacity:.25}}"
      + ".egcl-ai-form{display:flex;gap:7px;padding:10px 12px;border-top:1px solid rgba(31,75,74,0.12);background:rgba(255,255,255,0.72);align-items:center}"
      + ".egcl-ai-form input{flex:1;min-width:0;padding:9px 12px;border-radius:11px;border:1px solid rgba(31,75,74,0.22);background:#fff;font-family:'Source Serif 4',Georgia,serif;font-size:14px;color:#232320;outline:none}"
      + ".egcl-ai-form input:focus{border-color:#1f4b4a}"
      + ".egcl-ai-mic{width:38px;height:38px;flex-shrink:0;border-radius:50%;border:1px solid rgba(31,75,74,0.28);background:#fff;color:#1f4b4a;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;transition:all .16s ease}"
      + ".egcl-ai-mic:hover{background:rgba(31,75,74,0.10);border-color:#1f4b4a}"
      + ".egcl-ai-mic.recording{background:#c0392b;border-color:#c0392b;color:#fff;animation:egclMicPulse 1.25s infinite}"
      + "@keyframes egclMicPulse{0%{box-shadow:0 0 0 0 rgba(192,57,43,0.52)}70%{box-shadow:0 0 0 9px rgba(192,57,43,0)}100%{box-shadow:0 0 0 0 rgba(192,57,43,0)}}"
      + ".egcl-ai-send{padding:9px 14px;border-radius:11px;border:none;background:#7b4791;color:#fff;font-family:'IBM Plex Mono',monospace;font-size:12px;font-weight:600;cursor:pointer;flex-shrink:0}"
      + ".egcl-ai-send:hover{background:#5a2e6d}"
      + "@media (max-width:480px){.egcl-ai-fab{right:12px;bottom:12px;padding:10px 13px}.egcl-ai-panel{right:12px;bottom:64px}}";
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
  }

  var MIC_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
  var STOP_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5"/></svg>';
  var activeRec = null;
  var isListening = false;

  function setMicUI(listening) {
    isListening = listening;
    var micBtn = document.getElementById("egclAiMic");
    var bar = document.getElementById("egclMicBar");
    var txt = document.getElementById("egclMicTxt");
    if (micBtn) {
      micBtn.classList.toggle("recording", listening);
      micBtn.innerHTML = listening ? STOP_ICON : MIC_ICON;
      micBtn.title = listening ? UI[currentLang].micStop : UI[currentLang].micTitle;
      micBtn.setAttribute("aria-label", micBtn.title);
      micBtn.setAttribute("aria-pressed", listening ? "true" : "false");
    }
    if (bar) bar.classList.toggle("show", listening);
    if (txt) txt.textContent = UI[currentLang].listening;
  }

  var nativeMicActive = false;

  function hasNativeAndroidVoice() {
    try {
      return !!(window.AndroidBridge && typeof window.AndroidBridge.startSpeech === "function");
    } catch (e) { return false; }
  }

  function stopMic() {
    if (nativeMicActive && hasNativeAndroidVoice()) {
      nativeMicActive = false;
      try { window.AndroidBridge.stopSpeech(); } catch (e) {}
    }
    if (activeRec) {
      try { activeRec.abort(); } catch (e) {}
      activeRec = null;
    }
    setMicUI(false);
  }

  var deferredInstallPrompt = null;

  function isStandaloneApp() {
    try {
      return hasNativeAndroidVoice() ||
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true;
    } catch (e) { return false; }
  }

  function detectBrowserEnv() {
    var ua = (navigator.userAgent || "");
    var isAndroid = /Android/i.test(ua);
    var isIOS = /iPhone|iPad|iPod/i.test(ua);
    var isKnownInApp = /(FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Telegram|Line\/|GSA\/|MicroMessenger|Twitter|Snapchat|LinkedInApp|TikTok|BytedanceWebview)/i.test(ua);
    var isAndroidWV = isAndroid && /; wv\)/i.test(ua);
    var isIOSWV = isIOS && !/Safari/i.test(ua);
    return {
      isAndroid: isAndroid,
      isIOS: isIOS,
      isInApp: isKnownInApp || isAndroidWV || isIOSWV,
      isStandalone: isStandaloneApp()
    };
  }

  function chromeIntentUrl() {
    var href = location.href.replace(/^https?:\/\//i, "");
    return "intent://" + href + "#Intent;scheme=https;package=com.android.chrome;end";
  }

  function triggerInstallApp() {
    var u = UI[currentLang];
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(function (res) {
        if (res && res.outcome === "accepted") {
          appendBotNotice(u.installedMsg);
        }
        deferredInstallPrompt = null;
        var b = document.getElementById("egclInstallBtn");
        if (b && isStandaloneApp()) b.classList.add("hidden");
      }).catch(function () {});
      return;
    }
    var env = detectBrowserEnv();
    if (env.isIOS) {
      appendBotNotice(u.iosInstallGuide);
    } else if (env.isAndroid && env.isInApp) {
      appendMicHelpCard("inapp-android");
    } else {
      appendBotNotice(u.manualInstallGuide);
    }
  }
  window.egclInstallApp = triggerInstallApp;

  function setupPWA() {
    try {
      if (/MathIntPhysApp\//i.test(navigator.userAgent || "")) {
        if ("serviceWorker" in navigator) {
          navigator.serviceWorker.getRegistrations().then(function (regs) {
            for (var i = 0; i < regs.length; i++) regs[i].unregister();
          }).catch(function () {});
        }
      } else if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
        navigator.serviceWorker.register("/Grammar-context-lab/sw.js", { scope: "/Grammar-context-lab/" }).catch(function () {});
      }
    } catch (e) {}
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      var btn = document.getElementById("egclInstallBtn");
      if (btn) btn.classList.remove("hidden");
    });
    window.addEventListener("appinstalled", function () {
      deferredInstallPrompt = null;
      var btn = document.getElementById("egclInstallBtn");
      if (btn) btn.classList.add("hidden");
      appendBotNotice(UI[currentLang].installedMsg);
    });
  }

  function appendMicHelpCard(kind) {
    var box = document.getElementById("egclAiMsgs");
    if (!box) return;
    var u = UI[currentLang];
    var env = detectBrowserEnv();
    var msg = u.micDenied;
    if (kind === "inapp-android") msg = u.micInAppAndroid;
    else if (kind === "inapp-ios") msg = u.micInAppIOS;
    else if (kind === "insecure") msg = u.micInsecure;
    else if (kind === "standalone") msg = u.micStandaloneDenied;
    else if (kind === "unsupported") msg = u.micUnsupported;

    var card = document.createElement("div");
    card.className = "egcl-help-card";
    var textEl = document.createElement("div");
    textEl.textContent = msg;
    card.appendChild(textEl);

    var actions = document.createElement("div");
    actions.className = "egcl-help-actions";

    if (env.isAndroid && (kind === "inapp-android" || kind === "unsupported" || kind === "denied")) {
      var openA = document.createElement("a");
      openA.className = "egcl-help-btn primary";
      openA.href = chromeIntentUrl();
      openA.textContent = "🌐 " + u.openChrome;
      actions.appendChild(openA);
    }

    if (!env.isStandalone && kind !== "standalone") {
      var inst = document.createElement("button");
      inst.type = "button";
      inst.className = "egcl-help-btn" + (env.isAndroid && kind === "inapp-android" ? "" : " primary");
      inst.textContent = "📲 " + u.installApp;
      inst.addEventListener("click", triggerInstallApp);
      actions.appendChild(inst);
    }

    var copyB = document.createElement("button");
    copyB.type = "button";
    copyB.className = "egcl-help-btn";
    copyB.textContent = "📋 " + u.copyLink;
    copyB.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(location.href).then(function () {
          copyB.textContent = "✓ " + u.copied;
        }).catch(function () {});
      }
    });
    actions.appendChild(copyB);

    if (kind !== "unsupported" && kind !== "insecure") {
      var retryB = document.createElement("button");
      retryB.type = "button";
      retryB.className = "egcl-help-btn";
      retryB.textContent = "🎤 " + u.retryMic;
      retryB.addEventListener("click", startMic);
      actions.appendChild(retryB);
    }

    card.appendChild(actions);
    box.appendChild(card);
    scrollBottom();
  }

  function startMic() {
    if (isListening) {
      stopMic();
      return;
    }
    var inp = document.getElementById("egclAiInput");
    if (hasNativeAndroidVoice()) {
      if (window.AndroidBridge && window.AndroidBridge.stopSpeak) {
        try { window.AndroidBridge.stopSpeak(); } catch (e) {}
      }
      var nativeFinal = "";
      var nativeErr = false;
      nativeMicActive = true;
      window.__androidVoiceEvent = function (type, text) {
        if (type === "start") {
          setMicUI(true);
        } else if (type === "interim") {
          if (inp) inp.value = String(text || "").trim();
        } else if (type === "final") {
          nativeFinal = String(text || "").trim();
          if (inp) inp.value = nativeFinal;
        } else if (type === "not-allowed") {
          nativeErr = true;
          appendMicHelpCard("standalone");
        } else if (type === "no-speech") {
          nativeErr = true;
          appendBotNotice(UI[currentLang].micNoSpeech);
        } else if (type === "unsupported") {
          nativeErr = true;
          appendBotNotice(UI[currentLang].micUnsupported);
        } else if (type === "error") {
          nativeErr = true;
          appendBotNotice(UI[currentLang].micError);
        } else if (type === "end") {
          nativeMicActive = false;
          setMicUI(false);
          if (!nativeErr && nativeFinal) {
            if (inp) inp.value = "";
            handleQuery(nativeFinal, false, true);
          }
        }
      };
      try {
        setMicUI(true);
        window.AndroidBridge.startSpeech(LANGS[currentLang].voice);
      } catch (err) {
        nativeMicActive = false;
        setMicUI(false);
        appendBotNotice(UI[currentLang].micError);
      }
      return;
    }
    var env = detectBrowserEnv();
    if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      appendMicHelpCard("insecure");
      return;
    }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      appendMicHelpCard(env.isInApp ? (env.isAndroid ? "inapp-android" : "inapp-ios") : "unsupported");
      return;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    var inp = document.getElementById("egclAiInput");
    var rec = new SR();
    activeRec = rec;
    rec.lang = LANGS[currentLang].voice;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    var finalText = "";
    var hadError = false;

    rec.onstart = function () {
      setMicUI(true);
    };
    rec.onresult = function (e) {
      var interim = "";
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var piece = e.results[i][0] ? e.results[i][0].transcript : "";
        if (e.results[i].isFinal) finalText += piece + " ";
        else interim += piece;
      }
      if (inp) inp.value = (finalText + interim).trim();
    };
    rec.onerror = function (ev) {
      hadError = true;
      var code = ev && ev.error;
      if (code === "not-allowed" || code === "service-not-allowed") {
        if (env.isStandalone) appendMicHelpCard("standalone");
        else if (env.isInApp) appendMicHelpCard(env.isAndroid ? "inapp-android" : "inapp-ios");
        else appendMicHelpCard("denied");
      } else if (code === "no-speech") {
        appendBotNotice(UI[currentLang].micNoSpeech);
      } else if (code !== "aborted") {
        appendBotNotice(UI[currentLang].micError);
      }
    };
    rec.onend = function () {
      var spoken = (finalText || (inp ? inp.value : "")).trim();
      activeRec = null;
      setMicUI(false);
      if (!hadError && spoken) {
        if (inp) inp.value = "";
        handleQuery(spoken, false, true);
      }
    };

    try {
      rec.start();
    } catch (err) {
      activeRec = null;
      setMicUI(false);
      appendBotNotice(UI[currentLang].micError);
    }
  }

  function buildUI() {
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "egcl-ai-fab";
    fab.id = "egclAiFab";
    fab.setAttribute("aria-label", "Open AI Grammar Tutor");
    fab.innerHTML = '<span class="dot"></span><span id="egclFabLbl"></span><span class="langpill" id="egclFabLang"></span>';

    var panel = document.createElement("aside");
    panel.className = "egcl-ai-panel";
    panel.id = "egclAiPanel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "AI Grammar Tutor");
    panel.innerHTML =
      '<div class="egcl-ai-head">' +
        '<div><h3 id="egclAiTitle"></h3><p id="egclAiSub"></p></div>' +
        '<div class="egcl-head-actions">' +
          '<button type="button" class="egcl-install-btn' + (isStandaloneApp() ? ' hidden' : '') + '" id="egclInstallBtn">📲 Install</button>' +
          '<button type="button" class="egcl-ai-close" id="egclAiClose" aria-label="Close">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="egcl-ai-langs" role="group" aria-label="Explanation language">' +
        '<button type="button" data-egcl-lang="en">English</button>' +
        '<button type="button" data-egcl-lang="bn">বাংলা</button>' +
        '<button type="button" data-egcl-lang="hi">हिन्दी</button>' +
      '</div>' +
      '<div class="egcl-ai-chips" id="egclAiChips"></div>' +
      '<div class="egcl-ai-msgs" id="egclAiMsgs"></div>' +
      '<div class="egcl-mic-bar" id="egclMicBar" aria-live="polite"><span class="egcl-mic-dot"></span><span id="egclMicTxt"></span></div>' +
      '<form class="egcl-ai-form" id="egclAiForm">' +
        '<input type="text" id="egclAiInput" autocomplete="off" />' +
        '<button type="button" class="egcl-ai-mic" id="egclAiMic" aria-pressed="false">' + MIC_ICON + '</button>' +
        '<button type="submit" class="egcl-ai-send" id="egclAiSend"></button>' +
      '</form>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    fab.addEventListener("click", function () {
      panel.classList.toggle("open");
      if (panel.classList.contains("open")) {
        document.getElementById("egclAiInput").focus();
      } else {
        stopMic();
      }
    });
    document.getElementById("egclAiClose").addEventListener("click", function () {
      stopMic();
      panel.classList.remove("open");
    });
    var instBtn = document.getElementById("egclInstallBtn");
    if (instBtn) instBtn.addEventListener("click", triggerInstallApp);
    document.getElementById("egclAiMic").addEventListener("click", startMic);
    panel.querySelectorAll("[data-egcl-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopMic();
        setLang(btn.getAttribute("data-egcl-lang"));
      });
    });
    document.getElementById("egclAiForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (isListening) stopMic();
      var inp = document.getElementById("egclAiInput");
      var q = inp.value.trim();
      if (!q) return;
      inp.value = "";
      handleQuery(q, false, false);
    });

    refreshChrome();
    appendWelcome();
  }

  function refreshChrome() {
    var u = UI[currentLang];
    var fl = document.getElementById("egclFabLbl");
    if (fl) fl.textContent = u.fab;
    var fg = document.getElementById("egclFabLang");
    if (fg) fg.textContent = LANGS[currentLang].pill;
    var ti = document.getElementById("egclAiTitle");
    if (ti) ti.textContent = u.title;
    var su = document.getElementById("egclAiSub");
    if (su) su.textContent = u.subtitle;
    var inp = document.getElementById("egclAiInput");
    if (inp) inp.placeholder = u.placeholder;
    var se = document.getElementById("egclAiSend");
    if (se) se.textContent = u.send;
    var ib = document.getElementById("egclInstallBtn");
    if (ib) ib.textContent = "📲 " + u.installApp;
    setMicUI(isListening);

    document.querySelectorAll("[data-egcl-lang]").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-egcl-lang") === currentLang);
    });

    var chips = document.getElementById("egclAiChips");
    if (chips) {
      chips.innerHTML = "";
      pageSuggestions().forEach(function (s) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "egcl-ai-chip";
        b.textContent = s.label[currentLang] || s.label.en;
        b.addEventListener("click", function () { handleQuery(s.q, true); });
        chips.appendChild(b);
      });
    }
  }

  function scrollBottom() {
    var box = document.getElementById("egclAiMsgs");
    if (box) box.scrollTop = box.scrollHeight;
  }

  function appendWelcome() {
    var box = document.getElementById("egclAiMsgs");
    if (!box) return;
    var d = document.createElement("div");
    d.className = "egcl-msg bot";
    d.textContent = UI[currentLang].welcome;
    box.appendChild(d);
  }

  function appendBotNotice(txt) {
    var box = document.getElementById("egclAiMsgs");
    if (!box) return;
    var d = document.createElement("div");
    d.className = "egcl-msg note";
    d.textContent = txt;
    box.appendChild(d);
    scrollBottom();
  }

  function appendUser(txt) {
    var box = document.getElementById("egclAiMsgs");
    var d = document.createElement("div");
    d.className = "egcl-msg user";
    d.textContent = txt;
    box.appendChild(d);
    scrollBottom();
  }

  function speakText(text, langCode) {
    if (window.AndroidBridge && typeof window.AndroidBridge.speak === "function") {
      try {
        window.AndroidBridge.speak(String(text || ""), (LANGS[langCode] || LANGS.en).voice);
        return;
      } catch (e) {}
    }
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = (LANGS[langCode] || LANGS.en).voice;
    u.rate = 0.94;
    window.speechSynthesis.speak(u);
  }

  function appendTopicCard(topic) {
    lastTopic = topic;
    var u = UI[currentLang];
    var box = document.getElementById("egclAiMsgs");
    var d = document.createElement("div");
    d.className = "egcl-msg bot";
    var title = topic.title[currentLang] || topic.title.en;
    var body = topic.body[currentLang] || topic.body.en;
    var ex = topic.example[currentLang] || topic.example.en;
    var tip = topic.tip[currentLang] || topic.tip.en;
    d.innerHTML =
      "<h4></h4>" +
      "<div class='fbox'></div>" +
      "<div class='btxt'></div>" +
      "<div class='ex'></div>" +
      "<div class='tip'></div>" +
      "<button type='button' class='egcl-speak'>🔊 " + u.speak + "</button>";
    d.querySelector("h4").textContent = title;
    d.querySelector(".fbox").textContent = u.formulaLbl + ": " + topic.formula;
    d.querySelector(".btxt").textContent = body;
    d.querySelector(".ex").textContent = u.exLbl + ": " + ex;
    d.querySelector(".tip").textContent = u.tipLbl + ": " + tip;
    var spk = d.querySelector(".egcl-speak");
    var capturedLang = currentLang;
    spk.addEventListener("click", function () {
      speakText(title + ". " + body + ". " + ex, capturedLang);
    });
    box.appendChild(d);
    scrollBottom();
  }

  var chatHistory = [];

  function findExactTopic(query) {
    var q = query.toLowerCase().trim();
    for (var i = 0; i < KB.length; i++) {
      var t = KB[i];
      if (q === t.id) return t;
      for (var j = 0; j < t.keys.length; j++) {
        if (q === t.keys[j]) return t;
      }
    }
    return null;
  }

  function renderMdSimple(text) {
    return String(text || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\n/g, "<br>");
  }

  async function liveTrToEn(text) {
    var clean = String(text || "").trim().slice(0, 480);
    if (!clean) return "";
    var gUrl = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=" + encodeURIComponent(clean);
    try {
      var r = await fetch(gUrl);
      if (r.ok) {
        var j = await r.json();
        var out = (j && Array.isArray(j[0])) ? j[0].map(function (seg) { return seg && seg[0] ? seg[0] : ""; }).join("").trim() : "";
        if (out) return out;
      }
    } catch (e) {}
    return clean;
  }

  async function askRealAI(question, autoSpeak) {
    var box = document.getElementById("egclAiMsgs");
    var loading = document.createElement("div");
    loading.className = "egcl-msg bot";
    var thinkingTxt = currentLang === "bn" ? "AI উত্তর তৈরি করছে…" : currentLang === "hi" ? "AI उत्तर बना रहा है…" : "Thinking…";
    loading.textContent = thinkingTxt;
    box.appendChild(loading);
    scrollBottom();

    // If the student spoke or typed in Bengali/Hindi, translate to English first so the LLM answers accurately.
    var enQuestion = /[^\x00-\x7F]/.test(question) ? await liveTrToEn(question) : question;

    var pageCtx = document.title ? ("Current lesson page: " + document.title + ". ") : "";
    var sysPrompt = "You are a friendly, expert English grammar teacher on Grammar Context Lab. " + pageCtx +
      "Answer the student's EXACT question clearly and accurately in simple English (3-6 short sentences with 1-2 concrete examples). " +
      "Never switch topics or give a canned answer.";

    chatHistory.push({ role: "user", content: enQuestion });
    var recent = chatHistory.slice(-8);

    var enAnswer = "";
    try {
      var res = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "openai",
          messages: [{ role: "system", content: sysPrompt }].concat(recent)
        })
      });
      if (res.ok) {
        var data = await res.json();
        enAnswer = data && data.choices && data.choices[0] && data.choices[0].message
          ? String(data.choices[0].message.content || "").trim()
          : "";
      }
    } catch (e) {}

    if (!enAnswer) {
      // Honest error message — never fake a wrong canned answer!
      chatHistory.pop();
      loading.textContent = currentLang === "bn"
        ? "এই মুহূর্তে AI সার্ভার ব্যস্ত আছে। অনুগ্রহ করে কয়েক সেকেন্ড পরে আবার চেষ্টা করুন।"
        : currentLang === "hi"
        ? "इस समय AI सर्वर व्यस्त है। कृपया कुछ सेकंड बाद फिर से प्रयास करें।"
        : "The live AI server is temporarily busy or unreachable. Please retry in a few seconds — I will never show a wrong canned answer.";
      return;
    }

    chatHistory.push({ role: "assistant", content: enAnswer });
    var translated = "";
    if (currentLang === "bn" || currentLang === "hi") {
      translated = await liveTr(enAnswer.replace(/\*\*/g, ""), currentLang);
    }

    var u = UI[currentLang];
    var capturedLang = currentLang;
    var mainHtml = "";
    if (translated) {
      mainHtml =
        "<div class='btxt'>" + renderMdSimple(translated) + "</div>" +
        "<details style='margin-top:7px;font-size:12.5px;color:#4b4940'><summary style='cursor:pointer;font-family:\"IBM Plex Mono\",monospace;font-size:10px'>Show English original</summary><div style='margin-top:4px'>" + renderMdSimple(enAnswer) + "</div></details>";
    } else {
      mainHtml = "<div class='btxt'>" + renderMdSimple(enAnswer) + "</div>";
    }
    loading.innerHTML =
      mainHtml +
      "<div style='display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:7px'>" +
        "<button type='button' class='egcl-speak'>🔊 " + u.speak + "</button>" +
        "<span style='font-family:\"IBM Plex Mono\",monospace;font-size:9px;opacity:.65'>Live AI</span>" +
      "</div>";
    var spokenOut = (translated || enAnswer).replace(/\*\*/g, "").replace(/[`*_#]/g, "");
    loading.querySelector(".egcl-speak").addEventListener("click", function () {
      speakText(spokenOut, capturedLang);
    });
    if (autoSpeak) {
      speakText(spokenOut, capturedLang);
    }
    scrollBottom();
  }

  async function lookupWord(word) {
    var box = document.getElementById("egclAiMsgs");
    var loading = document.createElement("div");
    loading.className = "egcl-msg bot";
    loading.textContent = UI[currentLang].lookingUp;
    box.appendChild(loading);
    scrollBottom();

    var clean = word.toLowerCase().replace(/[^a-z'-]/g, "");
    var out = { en: "", bn: "", hi: "" };

    try {
      var rEn = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(clean));
      if (rEn.ok) {
        var j = await rEn.json();
        var m = j && j[0] && j[0].meanings && j[0].meanings[0];
        if (m && m.definitions && m.definitions[0]) {
          out.en = "(" + (m.partOfSpeech || "word") + ") " + m.definitions[0].definition;
        }
      }
    } catch (e) {}

    try {
      var rWd = await fetch("https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&limit=1&search=" + encodeURIComponent(clean));
      if (rWd.ok) {
        var wd = await rWd.json();
        var id = wd && wd.search && wd.search[0] && wd.search[0].id;
        if (id) {
          var rEnt = await fetch("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=labels&languages=bn|hi&ids=" + id);
          if (rEnt.ok) {
            var ent = await rEnt.json();
            var lbls = ent && ent.entities && ent.entities[id] && ent.entities[id].labels;
            if (lbls && lbls.bn) out.bn = lbls.bn.value;
            if (lbls && lbls.hi) out.hi = lbls.hi.value;
          }
        }
      }
    } catch (e) {}

    if (!out.en && !out.bn && !out.hi) {
      loading.remove();
      askRealAI("Explain the English word '" + word + "' simply with one example.");
      return;
    }

    var u = UI[currentLang];
    loading.innerHTML =
      "<h4></h4>" +
      "<div class='btxt'></div>" +
      "<div class='fbox'></div>" +
      "<button type='button' class='egcl-speak'>🔊 " + u.speak + "</button>";
    loading.querySelector("h4").textContent = u.dictLbl + ": " + clean;
    loading.querySelector(".btxt").textContent = out.en || ("English word: " + clean);
    loading.querySelector(".fbox").textContent =
      "বাংলা: " + (out.bn || "—") + "   ·   हिन्दी: " + (out.hi || "—");
    var capturedLang = currentLang;
    loading.querySelector(".egcl-speak").addEventListener("click", function () {
      speakText(clean + ". " + (capturedLang === "bn" ? out.bn : capturedLang === "hi" ? out.hi : out.en), capturedLang);
    });
    scrollBottom();
  }

  function handleQuery(raw, fromChip, autoSpeak) {
    var q = String(raw || "").trim();
    if (!q) return;
    appendUser(q);
    // Only use instant curated cards for explicit quick-topic buttons / exact ID clicks!
    if (fromChip) {
      var topic = findExactTopic(q);
      if (topic) {
        appendTopicCard(topic);
        return;
      }
    }
    // Single dictionary word (no spaces, no question mark) -> live dictionary + BN/HI
    if (/^[a-zA-Z'-]+$/.test(q) && q.length >= 2 && !autoSpeak) {
      lookupWord(q);
      return;
    }
    // ALL free-form user questions (and spoken questions) go directly to the REAL AI model!
    askRealAI(q, !!autoSpeak);
  }

  window.egclAsk = function (query, forceLang) {
    var panel = document.getElementById("egclAiPanel");
    if (!panel) return;
    if (forceLang && LANGS[forceLang] && forceLang !== currentLang) {
      currentLang = forceLang;
      try { localStorage.setItem(STORE_KEY, forceLang); } catch (e) {}
      refreshChrome();
    }
    panel.classList.add("open");
    handleQuery(query, true);
  };

  /* Inline Bengali + Hindi grammar explanation translator for #stageCard
     on prepositions.html (45 words) & conjunctions.html (31 words). */
  var SXL_PREFIX = "egcl.sxl.v1.";
  function sxlKey(lang, text) {
    var h = 5381, s = lang + "|" + text;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h) ^ s.charCodeAt(i);
    return SXL_PREFIX + lang + "." + (h >>> 0).toString(36);
  }
  function liveTr(text, lang) {
    var clean = String(text || "").trim().slice(0, 480);
    if (!clean) return Promise.resolve("");
    try {
      var c = localStorage.getItem(sxlKey(lang, clean));
      if (c) return Promise.resolve(c);
    } catch (e) {}
    var gUrl = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=" + lang + "&dt=t&q=" + encodeURIComponent(clean);
    return fetch(gUrl)
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var out = (j && Array.isArray(j[0])) ? j[0].map(function (seg) { return seg && seg[0] ? seg[0] : ""; }).join("").trim() : "";
        if (!out) throw 0;
        try { localStorage.setItem(sxlKey(lang, clean), out); } catch (e) {}
        return out;
      })
      .catch(function () {
        var mUrl = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(clean) + "&langpair=en|" + lang;
        return fetch(mUrl)
          .then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .then(function (j) {
            var out = (j && j.responseData && j.responseData.translatedText) ? String(j.responseData.translatedText).trim() : "";
            if (!out || /MYMEMORY WARNING/i.test(out)) return "";
            try { localStorage.setItem(sxlKey(lang, clean), out); } catch (e) {}
            return out;
          })
          .catch(function () { return ""; });
      });
  }

  function attachStageTranslator() {
    var card = document.getElementById("stageCard");
    var ruleEl = document.getElementById("stageRule");
    var titleEl = document.getElementById("stageTitle");
    if (!card || !ruleEl || !titleEl) return;

    var box = document.createElement("div");
    box.id = "egclStageTr";
    box.style.cssText = "margin-top:10px;padding:9px 11px;border-radius:11px;background:rgba(255,255,255,0.78);border:1px solid rgba(31,75,74,0.14);font-size:13.5px;line-height:1.5;display:flex;flex-direction:column;gap:6px";
    var anchor = ruleEl.parentElement && ruleEl.parentElement.parentElement === card ? ruleEl.parentElement : ruleEl;
    anchor.insertAdjacentElement("afterend", box);

    var lastKey = "";
    function update() {
      var title = (titleEl.textContent || "").trim();
      var rule = (ruleEl.textContent || "").trim();
      var sig = title + "::" + rule;
      if (!rule || sig === lastKey) return;
      lastKey = sig;

      box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">' +
          '<span style="font-family:\'IBM Plex Mono\',monospace;font-size:9.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#163736">Explanation · বাংলা &amp; हिन्दी</span>' +
        '</div>' +
        '<div data-st="bn" style="background:rgba(15,118,110,0.08);border-left:3px solid #0f766e;padding:6px 9px;border-radius:7px"><strong style="font-family:\'IBM Plex Mono\',monospace;font-size:9.5px;color:#0f5c56">বাংলা:</strong> <span class="st-val">লোড হচ্ছে…</span></div>' +
        '<div data-st="hi" style="background:rgba(180,83,9,0.08);border-left:3px solid #b45309;padding:6px 9px;border-radius:7px"><strong style="font-family:\'IBM Plex Mono\',monospace;font-size:9.5px;color:#92400e">हिन्दी:</strong> <span class="st-val">लोड हो रहा है…</span></div>';

      ["bn", "hi"].forEach(function (lang) {
        liveTr(rule, lang).then(function (tr) {
          if (sig !== lastKey) return;
          var span = box.querySelector('[data-st="' + lang + '"] .st-val');
          if (!span) return;
          if (tr) {
            span.textContent = tr;
          } else {
            span.textContent = lang === "bn"
              ? "বিস্তারিত বাংলা ব্যাখ্যার জন্য নিচে AI শিক্ষকে ট্যাপ করুন।"
              : "विस्तृत हिन्दी व्याख्या के लिए नीचे AI शिक्षक पर टैप करें।";
          }
        });
      });
    }

    var obs = new MutationObserver(update);
    obs.observe(ruleEl, { childList: true, subtree: true, characterData: true });
    obs.observe(titleEl, { childList: true, subtree: true, characterData: true });
    update();
  }

  function init() {
    setupPWA();
    injectStyles();
    buildUI();
    attachStageTranslator();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
