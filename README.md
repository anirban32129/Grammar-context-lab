# English Grammar Context Lab

A tap-a-word English grammar learning site. Every lesson is a real paragraph
where specific words and phrases are annotated — tap one to see its part of
speech, a plain-English definition, the grammar rule behind it, a comparison
to a similar construction, and more examples.

Live at: **https://mathintphys.com/Grammar-context-lab/**

---

## How this site is built

There is no build step, no server, and no shared JavaScript or CSS file.
Every `.html` file is **fully self-contained** — its own CSS, its own
JavaScript, and (for lessons) its own lesson data, all inlined in that one
file. This was a deliberate choice: it means lessons can be uploaded one at a
time from a phone, in any order, and nothing ever breaks because a shared
file changed.

```
index.html          Homepage — part-of-speech / length / topic picker
tools.html           Lesson library — filterable by level, length, topic
paragraph-001.html   
  … through …         19 standalone lesson pages
paragraph-019.html   

about.html            How the site works
practice.html         How to use the built-in practice tests
progress.html         Notes on tracking your own progress
faq.html               Frequently asked questions
contact.html           Contact form (placeholder — needs a backend)
feedback.html          Suggest a lesson / report an error (placeholder)
privacy.html            Privacy policy
terms.html               Terms of use
accessibility.html       Accessibility statement
sitemap.html              Human-readable page directory
404.html                   Not-found page

CNAME                 GitHub Pages custom domain file (mathintphys.com)
robots.txt             Crawler rules + sitemap pointer
sitemap.xml             Machine-readable sitemap for Search Console
```

---

## Features

**Tap-to-explain lessons.** Every single word in a passage is tappable —
not just the specially annotated ones. Words with a curated grammar
annotation get a colored underline and open a full explanation panel (a
sidebar on desktop, a bottom sheet on mobile) with:
- a short definition
- what the word/phrase is doing in *this specific* sentence
- the grammar rule
- a comparison to a similar construction
- a few more examples

Every other word in the passage is also tappable — it just gets a lighter
dotted underline and a quick note instead of the full breakdown, so nothing
in the text is ever a dead end.

**Part-of-speech focus filter.** On the homepage, a learner can choose which
parts of speech they want to focus on (articles, verbs, prepositions, etc.).
That choice is saved in the browser (`localStorage`, key `egcl.focus`) and
applies across every lesson page — only the chosen categories keep their
full annotation; everything else (including previously-annotated words
outside the current focus) falls back to the lighter, quick-note tap. It can
be changed or cleared from any lesson page or the library.

**Length and topic filters.** Lessons are tagged by length (`short` /
`medium` / `long`) and genre (`everyday` / `science` / `history` /
`fiction`). These can be pre-selected on the homepage or filtered live on
the `tools.html` library page.

**Optional practice test.** Every lesson has a collapsed "Take the test"
section at the bottom. It's generated live from that lesson's own fully
annotated words — multiple-choice, instant feedback, a final score. Nothing
to configure; it can never drift out of sync with the lesson content because
it's built from the same data.

**Glassmorphism design.** Frosted-glass panels (`backdrop-filter: blur()`)
over a soft multi-color gradient background, consistent across every page.
The header logo has a subtle animated color shimmer and light-sweep effect,
which respects `prefers-reduced-motion`.

---

## The 19 lessons

| # | Title | Level | Length | Topic | Grammar focus |
|---|---|---|---|---|---|
| 001 | The Cat Near the Window | Beginner | Short | Everyday | Articles, prepositions, verbs |
| 002 | The Meeting That Almost Didn't Happen | Intermediate | Short | Everyday | Tense/aspect, clauses |
| 003 | The Bridge That Was Rebuilt | Advanced | Short | History | Passive voice, relative clauses |
| 004 | You Should Carry an Umbrella | Beginner | Short | Everyday | Modal verbs |
| 005 | The Most Beautiful Hike | Intermediate | Short | Everyday | Comparatives, superlatives |
| 006 | Instead of Complaining | Advanced | Short | Everyday | Gerunds, infinitives |
| 007 | If the Factory Had Installed Better Filters | Advanced | Short | Science | Third conditional, passive voice |
| 008 | Octopuses: Aliens of the Sea | Advanced | Medium | Science | Relative clauses, gerunds, comparatives |
| 009 | The Library That Tried to Hold Every Book | Advanced | Medium | History | Reduced relatives, participial phrases |
| 010 | How a Black Hole Is Born | Advanced | Medium | Science | Modal passive, correlatives |
| 011 | Grand Slam at the Diner | Intermediate | Short | Fiction | Interjections, phrasal verbs |
| 012 | The Lights on Willow Lane | Advanced | Long | Fiction | Indefinite pronouns, inversion |
| 013 | Why Memory Isn't a Recording | Advanced | Medium | Science | Negation, modal passive |
| 014 | A Walk Through the Old Quarter | Advanced | Medium | Fiction | Advanced vocabulary |
| 015 | In Spite of the Delay | Intermediate | Medium | Everyday | Compound prepositions |
| 016 | She Never Mentioned the Delay | Advanced | Short | Everyday | Reported speech, backshift |
| 017 | The Question She Didn't Ask | Advanced | Short | Fiction | Question inversion, embedded questions |
| 018 | The Summers We Used To Have | Intermediate | Short | Everyday | used to / would, past habits |
| 019 | The Suitcase That Wouldn't Close | Intermediate | Short | Everyday | Quantifiers |

All lesson content — every passage, character, and scene — is original
writing, not sourced from any existing show, book, or article.

---

## Adding a new lesson

1. Copy the structure of any existing `paragraph-0NN.html` file.
2. Replace the `LESSON` JavaScript object near the bottom of the file with
   your own `title`, `level`, `length`, `genre`, `description`, and
   `paragraphs` (each paragraph has `text` and an `annotations` array).
3. Every annotation needs `start`/`end` character offsets into that
   paragraph's `text` that match `display` exactly —
   `text.slice(start, end) === display`. Double-check this before uploading;
   it's the one thing that will silently break if it's wrong.
4. Give the new page its own `<link rel="canonical">` tag (see below) —
   every page should point to itself, not to the homepage.
5. Add a card for it to `tools.html`, a link in `sitemap.html`, and a `<url>`
   entry in `sitemap.xml`.
6. Upload the new file(s) — no build step, nothing to regenerate.

### What actually needs updating when you add a page

| Change new page requires | Needed? |
|---|---|
| New HTML file | Yes |
| Its own `<link rel="canonical">` | Yes |
| Title + meta description + Open Graph tags | Yes |
| Internal link from `tools.html` (or wherever makes sense) | Yes |
| `sitemap.xml` entry | Yes |
| `sitemap.html` entry | Yes |
| Homepage link | Only if it should be featured there |
| `robots.txt` | Normally no |
| `CNAME` | No |
| DNS / domain settings | No |

## Canonical URLs

Every page in this site has its own self-referencing canonical tag, e.g.:

```html
<link rel="canonical" href="https://mathintphys.com/Grammar-context-lab/paragraph-001.html" />
```

placed right after the viewport meta tag. This tells search engines the
"official" URL for that exact page — which matters here because a static
site like this can sometimes be reached by more than one URL variant (with
or without a trailing slash, `?query` params from the filter chips, etc.).
Without a canonical tag, search engines have to guess which version to
index; with one, there's no ambiguity.

The homepage (`index.html`) canonicalizes to the folder root
(`https://mathintphys.com/Grammar-context-lab/`), not to `.../index.html` — every other
page canonicalizes to its own exact filename. **Never** point every page's
canonical tag at the homepage; that would tell Google all 32 pages are
"really" just the homepage, and everything except the homepage would drop
out of search results.

---

## Deployment (GitHub Pages + custom domain)

1. Push all files in this zip to the repository root.
2. Repo → **Settings → Pages** → Source: **Deploy from a branch** → `main`,
   `/ (root)`.
3. The `CNAME` file here already points to `mathintphys.com` — GitHub Pages
   should pick it up automatically once DNS is configured (see below).
4. At your domain registrar, point `mathintphys.com` at GitHub Pages with
   four A records:
   ```
   185.199.108.153
   185.199.109.153
   185.199.110.153
   185.199.111.153
   ```

## Search engine setup

- `robots.txt` and `sitemap.xml` are included. Note that `robots.txt` is
  only ever read from a domain's true root
  (`https://mathintphys.com/robots.txt`) — if this site lives in a subfolder
  alongside other unrelated content on the same domain, that file may need
  to move to the actual root separately.
- In Google Search Console, add `mathintphys.com` as a property, verify
  ownership (HTML tag, HTML file, or DNS TXT record — whichever Search
  Console offers you), then submit
  `https://mathintphys.com/Grammar-context-lab/sitemap.xml` under **Sitemaps**.

---

## Known limitations

- A handful of annotations are clause-level and overlap with a shorter,
  word-level annotation inside them (e.g. a relative clause containing an
  already-tagged relative pronoun). Only the shorter span is currently
  clickable in those cases.
- The contact and feedback forms are static placeholders — they need to be
  wired up to a real form backend (e.g. Formspree) or email service before
  they'll actually deliver messages anywhere.
