# ryanlamare.com

Personal academic site for J. Ryan Lamare (LSE), served by GitHub Pages from this
repo at the domain in `CNAME`. Pushing to `main` publishes; the site is live
roughly 30 seconds later.

`.nojekyll` at the repo root turns Jekyll off — the site is plain hand-written
HTML and used no Jekyll features, while Jekyll *silently* refused to publish any
path beginning with an underscore (which 404'd `teaching/_template/`). Don't
delete it. Anything that works locally but 404s live is worth checking here first.

## The one rule

**Publications live in exactly one place: `cv_data.py`.** Edit that, run
`python3 build_cv.py`, commit. Everything else regenerates.

`cv/index.html` and the marked regions of `index.html` are **generated files**.
Editing them by hand works until the next build silently overwrites you.

## How it fits together

```
cv_data.py          <-- the only file you edit for CV/publication content
     |
     |  python3 build_cv.py
     v
cv/index.html       web CV  (also the print source for the PDF)
index.html          only between <!-- BEGIN:featured --> / <!-- END:featured -->
                    and <!-- BEGIN:fullpubs --> / <!-- END:fullpubs -->
     |
     |  GitHub Actions (.github/workflows/build-cv.yml), on every push
     v
Lamare-CV.pdf       rendered from cv/index.html by weasyprint
```

`cv_template.html` holds the CV's chrome and CSS with a `<!--CV-BODY-->`
placeholder. Change how the CV *looks* there; change what it *says* in
`cv_data.py`.

WeasyPrint is **not** installed locally and does not need to be — the Action
renders the PDF. To preview locally anyway: `weasyprint cv/index.html out.pdf`.

## Adding or updating a publication

Find the right group in `PUB_GROUPS` (`Books`, `Journal Articles`,
`Articles Under Review`, `Working Papers`, `Book Chapters`,
`Reports, Reviews &amp; Other`) and add a `dict(...)`, newest first — entries are
listed in the order they appear.

```python
dict(
    y="2026",
    authors=["J. Ryan Lamare", "Jane Coauthor"],   # in order; ME is bolded on the site
    t="Title Without Quote Marks",
    u="https://doi.org/10.1234/abcd",              # None -> plain text, no link
    venue_cv="<i>ILR Review</i> 78(1): 1–25.",     # CV form, italics allowed
    venue_home=None,                               # None -> derived automatically
    icon="ic-factory",
    featured=True,                                 # optional: also in Featured Publications
    award="LERA 2027 Prize",                       # optional badge
),
```

Then:

```bash
python3 build_cv.py
```

### Conventions the builder relies on

- **Authors** are a plain list. The CV renders `A, B, and C`; the site renders
  `A, B, &amp; C` with `J. Ryan Lamare` bolded. Never hand-write those strings.
- **`venue_cv` is authoritative.** `venue_home` is derived from it: journal form
  `<i>J</i> 12(3): 4–5.` becomes `J, 12(3), 4–5.`, and chapter form
  `In A, B, eds., <i>Book</i>. City: Pub.` becomes `In A &amp; B (Eds.), Book. Pub.`
  Set `venue_home` explicitly only when the derivation gets it wrong.
- **Icons** (site only): `ic-factory` `ic-ballot` `ic-protest` `ic-scales`
  `ic-chart` `ic-megaphone` `ic-briefcase`.
- **Flags**: `eds=True` for edited volumes, `etal=True` for truncated author
  lists, `book=True` for books (title italicised instead of quoted).
- `Articles Under Review` and `Working Papers` use `dict(raw="...")` — a single
  HTML string, CV-only, not shown on the site.
- Update `UPDATED` (e.g. `"July 2026"`) when making a substantive change; it
  prints in the CV header.

### Status changes

A paper moving from under review to accepted means **two** edits: remove its
`raw=` entry from `Articles Under Review`, and add a full `dict(...)` to
`Journal Articles`. Papers do not move themselves.

## Verifying

`python3 build_cv.py --check` exits non-zero if the generated files are out of
date, and writes nothing — useful before committing.

After a push, confirm the Action went green; it commits the rebuilt PDF itself.

## Talks

`talks/finra/` is the DI talk deck (LSE Digital Innovation Speaker Series, 12 Jan 2027), added 9 Dec 2026. It is
unlisted like `exec/`, its page carries noindex, and `talks/` has no index. **It is a copy:** the deck lives in the
research repo (`~/research/finra_analysis/talk/deck`, private), whose `build/site_sync.py push` copies the files the
page loads here and pushes. Ryan edits its text live with `?edit`: the deck's own `edit.js` (not `/edit.js`, which would
save the page as drawn and freeze its charts) places each edit and commits `talks/finra/index.html` through the GitHub
API with the token `/edit.js` keeps in the browser. `site_sync.py pull` carries those edits back. Never edit the
copy here by hand: change the research repo and push, after a pull.

## Teaching decks

Slides are hand-written HTML, one self-contained file per deck, under
`teaching/<affiliation>/<course>/<week>/<lecture|live>/index.html`. There is no
framework and no build step. **Start a new deck by copying `teaching/_template/`**
— it carries the real engine and house styles, lifted from the week 6 lecture.

**The top level is affiliation, not course** (`lse/`, `illinois/`), because
keeping the three bodies of work separate is the organising constraint, and it
has to be visible in the URL. The structure does that job on its own — don't add
prose explaining the separation.

### The hub

`/teaching/` is a generated index: affiliation → course → weeks. Same pattern as
the CV, one layer thinner:

```
teaching_data.py    <-- affiliations, courses, how each reads
     |
     |  python3 build_teaching.py          (--check exits non-zero if stale)
     v
teaching/index.html                  the affiliation hub
teaching/<affiliation>/index.html
teaching/<affiliation>/<course>/index.html   the week list
```

**Weeks are in no data file.** The builder walks the course directory, finds
`week<N>/lecture/` and `week<N>/live/`, and takes each deck's name from its own
`<title>` — so the house title format (`LER 565 · Week 4 — Topic`,
`… Week 4 Live Session — Topic`) is load-bearing. Add a week folder and it
appears; there is nowhere else to update. Those four `index.html` files are
**generated** — editing them by hand works until the next build.

**Only lectures and live sessions are indexed.** Games, quizzes, brackets and
shortlist rounds stay reachable from inside a live deck during a session, and
nowhere else. The executive programme (`teaching/exec/gt/`) is deliberately
**unlisted** — no entry in `teaching_data.py` is what keeps it off the hub, and
its URLs are sent to a client rather than browsed to. (An earlier attempt lived
at `teaching/exec/rrpf/`; it failed review, was superseded by `exec/gt/`, and
was deleted on 24 Aug 2026 — it exists only in git history. Do not resurrect
its *text* as a source — with one Ryan-endorsed exception: its pd deck
(`teaching/exec/rrpf/pd/index.html` at `f945b7a^`, "Module 4 — Prisoner's
Dilemmas") is a good design reference — game staged first across several
slides, theory named afterwards, business cases in the back half, 25–95
words a slide.)

**The programme page is `teaching/exec/programme/`** (5 Oct 2026): the
client's front page for the training (agenda, the eight modules, pre-reading,
practicalities), with no client in it. It is Ryan's own 28 July proposal page as
RRPF had it before the training, with RRPF's name and dates taken out. For a new
client, copy the folder to `exec/<client>/programme/` and fill in the name and
dates; the comment at the top of the page says where. Client copies sit outside
`exec/gt/` so that trimming the URL does not land on the gt hub and spoil the
games, so never link a deck from one before the training. Ryan edits these pages
live with `/edit.js`, which commits straight to GitHub even from localhost: pull
before touching them. The agenda's fixed points are the start, lunch and the
finish; slot lengths inside them are his to bend on the day.

**`teaching/exec/rrpf/programme/` is RRPF's hub, and nothing else** (5 Oct
2026): the masthead, then every module's slides and Extra resources, then the
two follow-up sessions. It was RRPF's programme page until then, which is why
it sits at that address. The module list is written into the page from the
frozen decks, so it needs no script. Never give `exec/rrpf/` an index.

**RRPF's decks are frozen under `exec/rrpf/`** (2 Oct 2026, after day two):
`m1/`–`m8/` and `world/` are a copy of `exec/gt/` as the training ran, with the
room's answers and first names left in (his call), so `exec/gt/` can keep
growing for other clients without changing what RRPF were given. RRPF's hub
(`exec/rrpf/programme/`) links these copies. Each page loads `frozen.js` first, which answers
every poll-server call from `rooms.json` (every room as it stood at the end of
day two) and drops every write, so a Poll Desk reset changes nothing here.
Don't edit the copies or sync them with `gt/`; there is no `?edit` on them.

**`teaching/exec/demo/` is a sandbox for family and friends** (2 Oct 2026), a
hand-written landing page with two halves. **The class** (`demo/m1`–`m8`) is `exec/gt` as RRPF had it, playable: `demo.js` sends every
poll-server call to the same room with `-demo` on the end and answers the
attendee list from `demo/names.json`. **The blooper reel** (`demo/reel/`) is the
19 Sep full build (tag `gt-full-production-2026-09-19`), the only place the
scenes the plain pass removed still run; the landing page opens six of them,
in module order, under "My favorite slides that didn't make the final cut",
and `reel/reel.js` uses `-reel` rooms with names from `reel/go/roster.json`.
The reel rooms are seeded with that build's own bots (`trial/m3–m7.js --room
reel`, run from a checkout of the tag; the car lot runs its in-memory
`?demo=1`), so a reset of the reel rooms empties the scenes until they are
seeded again. The landing page credits Claude Code, at Ryan's ask.
Neither half touches a real session's rooms, and each has its own `poll-desk/`.
The QR codes were regenerated to point inside each half. Like `exec/rrpf/`, it
is a snapshot: don't sync it with `gt/`.

**`teaching/exec/game-theory/` is the open set** (28 Nov 2026): the eight modules
with no client in them, for anyone Ryan sends the link to after a class (alumni,
students, a past exec class). The front page is RRPF's hub with RRPF taken out,
opened with the first paragraph of the programme page. `m1/`–`m8/` are a copy of
`exec/gt` as RRPF had it, less the RRPF chips, the venue Wi-Fi, "RRPF management"
(now "your company", his call) and the follow-up line on the thank-you slide; the
phone pages its codes open are copied beside them, with their own `go/` (no Two
Deals page). Every page loads `open.js` first, which never lets a call reach the
poll server: decks show their DEMO DATA, phones answer as an empty room and keep
nothing, so there is nothing to reset. A snapshot like `exec/rrpf/`: don't sync it
with `gt/`. Every game's twist is in it, so it goes out after a class, never before.

Everything under `teaching/` carries `<meta name="robots" content="noindex,nofollow">`,
including the decks. `robots.txt` does **not** disallow the path, and that is on
purpose — a crawler has to fetch a page to see its noindex, so blocking would
leave bare URLs indexable instead. The reasoning is written into `robots.txt`
itself. None of it restricts *access*: while this repo is public, every deck's
source is on GitHub. Only a private repo changes that.

### The exec game-theory programme

`teaching/exec/gt/` is the eight-module Applied Game Theory executive
programme (unlisted, like everything under `exec/`; it supersedes the deleted
`exec/rrpf/` attempt — never use that as a source). Unlike the LSE
decks, the suite shares one `deck.css` + `deck.js` — deliberate: all eight
were built together as one system, so a restyle is one edit, and Ryan approved
the centered-caps title geometry for the whole suite. **Module 1 is the
design-approved reference** — Ryan's LER 550 wording, exec-adapted with his
sign-off, an interactive beat every 3–6 slides. Modules 2–8 are faithful HTML
transfers of the 550 decks awaiting the same design pass, one module at a
time, sample-first. **Each module is a merge of LER 550 and LER 565 for
executives, minus the HR-course framing** (Ryan, 23 Aug 2026): the 550 master
supplies the wording, and the matching 565 week's lecture *and* live web decks
(`teaching/illinois/ler565/week<N>/`) supply designed figures and widgets to
lift directly — never redraw a treatment a 565 deck already has.
Slides marked COMPANY SLOT and `.swapchip` tokens are the
only client-specific parts — swap those to retarget the programme at a new
client. The 550 source pptx live in OneDrive (`Work/Teaching/LER 550/`,
read-only). **Extract only from the master, `LER 550 slides spring 2024.pptm`**
— the per-topic pptx (e.g. `Sequential Strategies powerpoint.pptx`) are student
handout versions that silently omit the games and interactive slides (Ryan,
23 Aug 2026). A module transferred from a per-topic deck must be checked
against the master's section before its design pass.

Live polls run through **`gt-poll`** (`teaching/exec/gt/poll-worker/`, a
Cloudflare Worker at gt-poll.rlamare.workers.dev — separate from the Pavilion
relay on purpose: a poll outage must never take down game night). Participants
answer at **`/go/`** (site root for a short URL, same reasoning as
`/pavilion/`); poll questions live in `/go/polls.json`, so a new poll or quiz
is a JSON entry plus a deck slide. The deck fetches counts and reveals only on
a keypress — hidden-until-reveal is client-side, and the slide falls back to
marked DEMO DATA if the Worker is unreachable. **Answers lock** (Ryan, 13 Sep
2026): a choice is picked, then sent once with LOCK IT IN, and the phone never
offers a change; the deck takes a snapshot at the reveal keypress and stops
refreshing that tally, so nothing can move the bars once the room has seen
them. The Worker stays last-vote-wins — the lock lives in the phone and the
deck, and a Poll Desk reset of a room unlocks the phones that voted in it (a reset of `gt-names` makes phones ask their name again, 24 Sep 2026).
Write-in polls stay open on purpose. The exception is a game on a clock
(chicken, from 13 Sep 2026): there one tap commits, because the clock is
the commitment device and a confirm step under a countdown would be cruel. The `/reset` admin secret is a
Wrangler secret, deliberately not in this repo.

### The negotiation programme

`teaching/exec/negotiation/` is the Strategic Negotiation programme (Oct 2026), unlisted like
everything under `exec/`: `programme/` is the client-free programme page, `s2/` the sample
session (the deck, `deals.js`, and `deal/`, the participants' phone page), `sample/` an older,
unlinked sample.

The programme is BADM 590 Negotiations as Ryan taught it (15 Oct 2026): every session is a 590
session, except day four, which is his exec game-theory material and is what the four-day version
leaves out. Don't add sessions, topics or examples his course never had; to shorten, cut. His LER 543
(workplace dispute resolution) is in the pool too, at his call: Session 1 carries its two conflict slides and Ugli
Orange (18 Oct 2026). The
sample is Session 2, Creating and Claiming Value, at `s2/`. It was Session 3 under an earlier plan,
and `s3/` now holds only forwarders to the same pages under `s2/` (query and key kept), because
the old address is in links already sent.

The sample's Job Offer is our own exercise, played entirely on phones. **Its real points and
BATNAs never go in the repo in the clear.** Phones open them from `s2/numbers.enc` (AES-GCM)
with the key in the session link's `#k=…`, and the deck takes the points, the BATNAs and the
key from a private scoring file dropped on it. The source tables, the key and the script that
rebuilds both live outside the repo, in `~/Documents/Job Offer exercise - PRIVATE, never send/`
(kept apart from the proposal folder that goes to LSE). Its `source/encrypt.mjs` and its links file
still name `s3/`: change them to `s2/` before rebuilding `numbers.enc`, or the new file lands in the
forwarder folder and the phones keep the old one. `deals.js` carries only invented demo numbers. Never commit the key, a
link containing it, or a plaintext table. Licensed exercises' briefs and tables never go in at all.

`s2-draft/` is Session 2 as delivered (18 Oct 2026, Ryan's call): New Recruit, bought, read on paper in the session,
with the deal recorded on phones and the sample's debrief. It replaces `s2/` once the Academy decides (its paths name
`s2-draft/` until then). Its phones take the case's wording from `s2-draft/forms.enc` (built with `encrypt-forms.mjs`
in the private folder) and its deck the issues, points and key from the private scoring file; both have templates
there. Opened plain it shows the sample's invented issues. Its second exercise, Chiptech (moved from Session 10,
19 Oct 2026), runs on the kit beside it: `s2-draft/session.js`, phones at `s2-draft/chiptech/`, room
`neg2-chiptech`. The deck has one drop handler for both: Chiptech's part of the private file (under `steps`) loads
whenever it is dropped, New Recruit's only in a live room and only once its points are filled in.

`s2/deck.js` is a copy of the gt engine plus one addition: a click or tap advances, for people
browsing the sample on their own. Don't sync it with `gt/deck.js` in either direction.

**The other nine sessions** (first designs, 17 Oct 2026, for Ryan to change; merged to main on 18 Oct and
live but unlinked, for him to review with `?edit`, so pull before touching them): `s1/`, `s3-draft/` (Session 3: it becomes `s3/` only once the
forwarders can go), `s4/` to `s10/`. Sessions 1, 3, 4, 5, 9 and 10 are built on a shared kit, `kit/`:

- `deck.css` is an exact copy of the gt suite's, and `kit.css` holds the kit's own components (only kit
  decks load it: several of its names mean something else in the gt modules).
- `deck.js` is `s2/deck.js`; `neg.js` holds a session's steps, the poll-server wire and the demo data;
  `boards.js` draws the deck's live boards; `phone.js` is one phone page for every session (`<session>/deal/`).
- Every session has two ten-minute breaks (20 Oct 2026, his call: his LER 543 habit, so he can pace the session), each a
  break slide whose clock starts on the first press; `break.js` draws it, and all ten decks load it, the game-theory
  copies and `s2-draft/` included.
- Each session's steps are in its own `session.js`. A step can read another session's room (`prefix`), and
  `phone:false` keeps it off the phones: that is how Session 10 debriefs Session 9's Harborco.
- A deal step can ask for the other terms in several boxes (`extras`: Session 1 asks for any other money, then
  anything non-financial), and the number line can draw each side's range of settlement (`ranges`), its limits
  from the private file.
- Early finishers (19 Oct 2026, his LER 543 outcome sheets): a deal step's `wait` questions (each side's interests;
  Harborco's are what made agreement hard and what helped) show on the phone once the deal is recorded, and come
  back as `w` lines. A slide with `<div class="waitwall" data-waits="<step>">` and one `waitStep` hook a question
  shows the room's answers a column a press; those slides carry `data-short="out"`. Demo answers are generic, never
  a case's own. Every debrief board also opens with a WITH YOUR NEIGHBORS step (`.talk.tables`; his label, 19 Oct: "at
  your tables" only works if several pairs share a table) that goes when the board fills; AT YOUR TABLES stays for
  real table work, the closers.

Sessions 6 to 8 (the game-theory day) are copies of gt Modules 2, 4/7 and 5/7 behind `kit/gtrooms.js`,
which moves every poll-server room to `<room>-neg`, so they never touch the rooms `exec/gt/` runs; they
have their own `/teaching/exec/negotiation/go/`. Session 6 opens with Module 1's introduction and added-value
game (20 Oct 2026, his call), its offers on phones at `s6/offers/` (a copy of `gt/m1/game/`).

**Session 7 plays PON's Oil Pricing Exercise** (9 Nov 2026, his call, "keeping it tethered to PON"), in place of
Price Wars, which was his re-creation of it and still runs in `exec/gt/m4`. `s7/oil.js` holds the rules and the room's
log (room `neg7-oil`): eight months, $30/$20/$10, his two BADM 590 memos word for word (month 4 pays double; in months
7 and 8 the more profitable country's profit is quadrupled; a meeting before months 4 and 7 if both boards ask). A
board sets its price on one phone at `s7/oil/` and keeps its profits on PON's paper record; he moves the game on from
`s7/desk/`, never the phones; the memos are at `s7/memo/`, off the deck on purpose. **PON's profit schedule is never
in the repo**: the deck takes it from "Session 7 - Oil Pricing (private).json", dropped on it, and draws an invented
one marked DEMO until then. `node teaching/exec/negotiation/s7/trial/bots.js <x> [stage]` plays a rehearsal room.

The running order changed on 22 Oct 2026: the structure he locked, with the five-day and four-day versions, is in
`~/Documents/Negotiation programme - working files (PRIVATE)/Oman programme options - locked 22 Oct 2026.md`
(Session 3 out of both, game theory in both, folders and rooms keep their names when the decks are renumbered).
He amended it on 9 Nov 2026: four days is the five-day version without day four (`s8/` and `info/`), so mediation
(`s5/`) is in both lengths. The same day `s4/` became Hiring a Newtonian, Pink Towels and the biases (The Performance
Interview is out, and Pink Towels left `s10/`), and `s1/` teaches first offers from Sally Soprano's fees.
The first six sessions carry the same number at both lengths, so since 10 Nov the decks in `s4/`, `s5/`, `s6/` and `s7/`
print SESSION 3, 4, 5 and 6. **Folders, poll rooms, `n` in each `session.js` and the private files keep their old
numbers** (a private file is matched to its deck by that `n`); `s8/` and `info/` run only at five days, so they print
SESSION 7 and 8 (10 Nov); `s9/`, `s10/` and Session 1's week slide wait for the length. `s9/` is Harborco and nothing
else (10 Nov, his go-ahead: Claude's three clip slides went to Extra resources, so the tables get nearer PON's two hours).
**`info/` is the five-day version's new session** (29 Oct 2026), Information Asymmetries in Negotiations: gt
Module 8's lecture slides around two role plays, the PON's Appleton v. Baker and the PON's DS-30 (his pick, in place of
the Zalada Crisis), in its own rooms `neginfo-*`. Appleton v. Baker replaced Ugli Orange on 10 Nov 2026 (his call: the
same case never runs twice, and Session 1 keeps Ugli). It is the half-lot case his BADM 590 Walter and GG was adapted
from, so its exercise slide and debrief questions are his 590 ones; the pairs record a price and what each told the
other side, see each side's limit, then negotiate again (step `ab2`, which has `same:'ab'` so a phone keeps its pair
and role). DS-30's private facts and inspection wording reach the
phones only from `info/forms.enc` (`encrypt-forms.mjs … info`); the deck takes them, the case's standards, the reveal,
the preparation memo's questions, Appleton v. Baker's limits and the key from the private file
"Information - Appleton v. Baker, DS-30 (private).json". A phone field can carry `head`, a heading above
a group of fields, which a forms file can override with `<k>:head`.

Opened plain, a deck runs on invented DEMO DATA; `?live` reads real phones, and `?room=<x>` a rehearsal
room (`node teaching/exec/negotiation/kit/trial/bots.js s5 <x>` fills one; `bots.js s2-draft <x> chiptech`
for a phone page that is not `deal/`). The same rule as the Job
Offer holds for every licensed case: each session's private file (zones, marks, Harborco's scoring, the
key to Harborco's wording) lives in `~/Documents/Negotiation sessions - PRIVATE, never send/` and is
dropped on the deck. Harborco's issue wording reaches the phones only from `s9/forms.enc`, rebuilt by
`encrypt-forms.mjs` in that folder. Demo numbers are invented, and no deck states a case's twist in its
own text (whether the Blue Buggy has a bargaining zone comes from the private file).

Decks shown to the client never name BADM 590 or MBA students (his edits to the programme page): his
class's results are "professionals I have taught in the United States". The programme is off the
shelf (Ryan, 29 Oct 2026): nothing is screened or adapted for the client's setting, and a case or clip is
judged on its teaching merit and his own concerns. The Muscat filter Claude had applied in
October was undone on 10 Nov 2026 at his yes: Session 5's deck (`s6/`) has Levitt's audio, the Cartman slide and the
whole Pay It Forward clip again, and Session 3's survey (`s4/`) is his 590 survey again (the rich uncle, the beer, the
homicides question, the "Asian disease"). The clips that still play only a stretch (`data-start`/`data-end`) are ones
Claude picked, cut to the part the slide is about.

### Preview while editing

```bash
./serve.sh            # http://localhost:8000
```

Always preview through the server, never by opening the file directly: the decks
use root-absolute paths (`/brand.css`, `/edit.js`) which only resolve when served
from the site root. In VS Code, the Live Preview extension (`ms-vscode.live-server`)
renders a deck in a side panel and reloads on save. `serve.sh` also prints a LAN
address so you can check a deck on your phone or the lecture-room machine.

### Deck anatomy

The engine is ~1.8 KB of inline JS at the bottom of every deck. It expects:

- **`<section class="slide" data-i="N">`** — one per slide, `data-i` zero-based and
  matching document order. Add `cover` for a title slide (flips the tick bar to
  light). Exactly one slide carries `active` at load.
- **`<div class="ticks">`** — the progress bar, with **one `<span class="tick">` per
  slide**. These are static markup, not generated: add a slide, add a tick.
- **`[data-step="N"]`** — progressive reveal. Items with no attribute (or `0`) show
  immediately; `1, 2, 3 …` appear on successive presses. Arrow/space advances the
  step first, then moves to the next slide once the highest step has shown.
- **`<section class="sr-only">`** — **required accessible transcript**: one nested
  `<section>` per slide, in order, describing the slide *including what any figure
  shows*. Screen readers cannot follow the visual deck. Keep it in sync when
  slides are added or reordered; a deck without it is not finished. **Course
  decks only.** The exec `gt/` suite carries no transcript (Ryan, 20 Sep 2026:
  it is a private programme he presents in a room, not a class); the blocks
  were removed from all eight decks and their outtakes that day. Do not add
  them back or mention them in build reports.
- Slides are laid out on a fixed 1280×720 canvas and scaled to the viewport via
  the `--scale` custom property. Design to that canvas, not to a screen size.

House idioms: `.kicker` / `.tag` for the small label (with an empty `<i></i>` for
the red square), `<span class="r">` for the red word in a cover `h1`, `.sub` for
the cover subtitle, `.cap` for the caption under a figure, `.fig` for the figure
area. Icons come from an inline `<svg style="display:none">` sprite referenced by
`<use href="#id">` — copy symbols from an existing deck rather than redrawing.

### Slide voice — read before writing any deck text

**Two modes, and knowing which one you're in matters more than either rule.**

**LSE course decks — the authorship contract (22 Aug 2026): Ryan writes all
deck text himself** — in PowerPoint or plain text, with bracketed markers such
as `[pic: …]` or `[reveal one by one]`. Claude's job is mechanical conversion:
his words verbatim, visuals only where marked or where an existing 565 slide
type directly fits, and any suggestion goes back to him as a question, never
as a change. Do not draft slide text unprompted.

**The exec gt suite — the design-pass mode (23 Aug 2026, Module 1 is the
worked example):** Ryan's *existing* 550/MG478 slides are the text source
(extraction replaces authorship — he does not write fresh text), and he has
authorized: adapting delivery-context words ("this class"→"these sessions",
"students"→"people in the room"), consolidating for time *when he asks*, and
design treatments from the 565 system plus interactive widgets. Two hard
conditions: **every wording change is enumerated for his veto in the build
report** (retired 23 Sep 2026, his word: he tweaks wording himself with
`?edit`, so a build report says what is new and where, not a veto list), and
each module goes **sample-first** — a short block he drives and
redlines before the full build. Put open design questions to him as questions
in prose and let him answer at whatever length he likes — do **not** package
them as lettered picks or ask for "one line back" (Ryan, 31 Aug 2026: that
habit outlived whatever it was for; it takes a day to get a game right and he
wants to talk it through). Never call anything "approved" that he hasn't
approved.

Deck text is Ryan's speaking script, not display copy. Start from his own
wording in the source decks (LER 550 / MG478 / the 565 web decks) and trim;
never restyle, never re-sequence his slide order, and never invent structural
devices (planted arcs, withheld reveals) he doesn't teach with. When a source
slide carries a photo, the photo is often the joke — pull the real image from
the pptx (`ppt/media/` in the zip) instead of re-illustrating it.

Phrasings that read as AI-written are banned everywhere, titles included:

- Staccato or inverted titles ("This Morning, in Order"). Titles are complete
  headlines he would say out loud ("Roadmap for Today's Session").
- Em-dash bolt-on clauses ("A decision or a game? — and a quick poll"). If a
  dash is doing a comma's job, use the comma; if it's appending an
  afterthought, write the sentence properly or cut the afterthought.
- Quip fragment pairs ("Ten points. Well played.") and tag-on words
  ("…, promise.").
- Verbless fragments anywhere a line is spoken.

Agendas are running orders, not schedules — no clock times. The test for every
line, titles included: can Ryan say it verbatim and sound like himself?

Before drafting any deck line, read `~/Papers/SLIDE-VOICE.md`: his slide voice, learned from his own live
edits of Claude's drafts (what he cuts, what he adds, by slide element, with before/after pairs). It is for
the lines Claude has to write, never for "improving" his. `~/Papers/slide-voice/mine.py` re-mines his newer
edits.

### Known wrinkle: the CSS is duplicated

Each **LSE/Illinois** deck inlines its own ~20 KB of CSS, and the decks have
drifted (week 1 and week 6 are only ~79% identical). There is deliberately no
shared `deck.css` for them: extracting one means deciding, per rule, whether a
difference is drift or intent. New course decks inherit the template's copy. If
you restyle, **you are editing one deck, not all of them** — say so rather than
implying a global change. The exec `gt/` suite is the exception, on purpose: it
shares one `deck.css`/`deck.js` because all eight decks were built together.

### Games

`teaching/*/games/`, plus the in-lecture ones (Titan Wars, the alarm-clock and
chicken games). Plain HTML/JS, no dependencies, no build. They work offline and on
any student device, which is the point — keep it that way. State lives in the page;
GitHub Pages is static hosting and cannot run a backend, so anything genuinely
multiplayer-across-devices needs an external realtime service.

**Pavilion** (`pavilion/`, live at `/pavilion/`) is the in-house Azul-style
game, mid-build — two to four nations hiring workers from one crowd to build rival
exhibits at the 1893 Chicago World's Fair. It lives at the site root rather than
under `teaching/ler565/` so students get a short URL — it is still an LER 565
activity. Its specs are `pavilion/PAVILION.md` (design, why) and
`pavilion/PAVILION-RULES.md` (engine spec, what) — read both before touching it.

⚠️ **The code below the copy layer is deliberately theme-neutral, and that is
not drift.** A tile has a `kind`, it comes from a `source` or the `pool`, and it
goes to a `line` or the `floor` — through `engine.js`, `bot.js`, `relay/`, the
wire format and the tests. The game is *called* Pavilion and the player sees
disciplines, agencies, the gate, scaffolds, First Pick and idle, but **every one of those words
lives in `ui.js` and nowhere else**, so a fourth theme is an edit to one file
rather than a migration of the archive (rules spec §10). Read *Theme* in
`PAVILION.md` before writing any player-facing string, and don't rename an
identifier to match the theme — that is the thing this arrangement exists to
prevent. Two exceptions, both commented: the deployed Worker's host name and its
`HeadcountRoom` class are the *deployment's* names, with live rooms behind them.

⚠️ **Theme changes are expensive and this one has moved three times.** The rule
Ryan set: **every proposed term gets a paragraph, read aloud — if the paragraph
needs "because the rules say so", the term is wrong.** Write the paragraph
before proposing the word. The three failed themes and the mechanic each one
couldn't explain are recorded in `PAVILION.md`; don't reopen them.

The **records site** (`pavilion/records/`, live at `/pavilion/records/`) is the
public half: a hand-written hub, and one stub file per league that loads
`records.js`. Each page's header carries `data-masthead` and the page loads
`scene.js`, which draws the masthead's one panorama of the Fair at night. Every table, record and honour is a pure query in
`relay/stats.js` — if you find yourself computing a standing in a page, it
belongs there instead. Two rules that look like details and are not: the hub's
hand-written list **is** the listed/unlisted flag, and the top-five-never-a-full-
ranking rule is enforced at the point of display, not by the API.

An empty archive shows you nothing, so `node pavilion/relay/seed.js` starts a
dev relay full of plausible games (`--live` plays real ones into the deployed
relay, and refuses any term that isn't a `demo`/`test`/`trial`).

`pavilion/scene.js` is the front door's animated World's Fair (PAVILION.md, *The
front door's Fair*): decorative, wordless, outside the engine and the copy layer,
and since 3 Oct 2026 it is the front door for everyone. Its menu's **Learn to play** is
`ui.js`'s coach: a guided first game on the fixed seed `lesson-7`, hooked into
the game through `coachOn` (a no-op outside the tutorial), every line in
`LESSON_LINES`. A change to the engine or the bot that alters that seed's first
month breaks the script; the coach then falls back to plain hints, but re-pick
the seed rather than live with it. The game itself wears the Fair's
dress too (`body.fair`, on the page from the start, in `style.css`), in Abril
Fatface, Libre Franklin and Old Standard from `pavilion/fonts/` (OFL, never
fetched from Google). **There is one game**: since 5 Oct 2026 the old versions
(`?plain`, the August game, and the 3 Oct dress) are gone from the code and run
only at the git tag `pavilion-before-gilded-default-2026-10-05`. Links can carry their own
names (`?names=Mary,Jim,…`, which never record), `&clock=0`, and `?join=CODE`
(what the lobby's invite link sends). The music is Bandcamp's embedded player
for a track Ryan bought, set at the width of its play button so it is one
click and shows no title: **never commit the audio file**, a purchase is a
personal licence, everything in this repo is public, and a takedown would land
on his whole site (he asked on 5 Oct; the answer stands). The
3 Oct polish pass is the default since that night (PAVILION.md, *Opening
night*): the end of the game as the Fair at night with the players' pavilions
and the judges' medal (`pavilion:finale` from `ui.js` to `scene.js`), the
month's sky, the hire preview, the crews carrying their displays, and the
records site in the Fair's dress; `?finale` jumps straight to the end.
**The gilded pass** (5 Oct 2026, the game since that night): the board played
at the Fair under a day that keeps the month's hours, each board the front of its
pavilion (four nations, each with its own colours and roof), the big moments and
the winner in the title's lit letters (`letters.js`), the menu as an 1893 bill,
period buttons, "workers", and no Rehearsal (PAVILION.md, *The gilded pass*).
The tiles' five **shapes** are load-bearing (readable at 24px, in greyscale, to a
colour-blind player); redraw their dress, never their silhouettes, and judge any
change on a specimen plate at playing size (PAVILION.md, *Tiles*). The
sandwich-board man on the promenade is Ryan's H. H. Holmes easter egg, on
purpose: leave him be.

The engine is a pure seeded ES module; run the headless suites
(`node pavilion/test/engine.test.js` and `test/bot.test.js`)
before committing engine or bot changes. The board UI (`index.html`/`style.css`/`ui.js`) previews through
`./serve.sh`; `?smoke=1` on the game URL plays a full game headlessly and
stamps `SMOKE OK` into the DOM — check it in headless Chrome after UI changes.
The UI stages animations from engine state-diffs (`applyTake` vs `apply`) and
must never re-implement rules; legality always comes from `legalMoves`.

Two-device play goes through `net.js` (transport) and `relay/`
(`PROTOCOL.md` is the wire format, `README.md` is how to run it). The relay
**never runs the engine during play** — a game is `seed + move list`, so clients
decide every rule question identically and the server only orders messages and
stamps who sent them. `relay/room.js` is one state machine shared by the laptop
relay and the Cloudflare Worker; change the protocol there, not twice.

Once a game is **over**, `relay/result.js` replays it through the same
`engine.js` and derives the winner — which is a different job, and the one that
makes an archived result unforgeable. `relay/archive.js` holds the term, the
roster, every stored game and the API's one route table (shared by both hosts
the same way `room.js` is); `admin/` is the instructor's page, behind one
`ADMIN_SECRET`. **Nobody reports a result, including the instructor**, and a
game records only when a term is set and every seat picked their name off the
roster — everything else plays identically and simply doesn't record.

The **term key is the only partition**: rosters are stored per term so each
cohort keeps its own class list, but player **ids are bare name slugs and
deliberately not scoped**, so the same name is the same person across years and
an all-time Record Book is possible at all. **Voiding and deleting are different
things** — a void happened and can be restored (re-derived from the moves); a
delete should never have been archived and goes outright.

After touching any of it run `test/relay.test.js` (headless clients over real
WebSockets), `test/archive.test.js` (results, roster, storage, the API),
`test/stats.test.js` (tables, records, honours — pure, no server) and
`test/online.test.js` (the real UI in headless Chrome, including a mid-game
disconnect). They start their own relay where they need one, so nothing needs to
be running first.

## Everything else

- `index.html` outside the two marked regions (About, Media, Teaching, Contact)
  is hand-written.
- The Media and Teaching sections overlap with the CV's, but **this is
  deliberate, not drift** — the CV entries and the homepage entries serve
  different purposes and audiences, and are meant to read differently. Do not
  unify them into `cv_data.py` without being asked. Only publications are
  single-source.
- `teaching/` holds self-contained lecture decks and in-class games.
- `edit.js` is an in-browser editor for those teaching decks, authenticated with
  a GitHub token kept in the browser's localStorage. Unrelated to the CV.
- `teaching/exec/gt/edit.js` is the exec suite's own editor (`?edit` on a deck),
  and it is separate from `/edit.js` on purpose. `/edit.js` saves a copy of the
  live page; the gt decks redraw themselves while they run (boards, counts, the
  room's names), so that would commit participants' names to a public file. The
  gt editor patches the one edited stretch of the *source* fetched from GitHub,
  verifies that nothing else moved, and refuses what it cannot place. Text only.
  A commit headed "Live text edit" names the slides he changed; it is his
  wording, and there is nothing to bring into line afterwards.
