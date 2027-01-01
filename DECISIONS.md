# DECISIONS

Open UX and technical choices, and one line of reasoning each. Where the brief
said "pick the option with fewer taps", that is what won.

---

**Cover crop is stored as focal point + zoom, not four edges.**
`{ x, y, zoom }` in 0..1 carries the same information as a rectangle but maps
directly onto CSS (`object-position` + `transform-origin` + `scale`), so a card,
a thumbnail and the full-width entry header all agree without recomputation. The
uploaded image is never cropped on disk, so the crop can be redone forever. The
crop tool is a square viewfinder; cards render 3:4 around the same focal point.

**No "Save" button anywhere, and no confirm dialog on delete.**
Autosave at 800 ms plus an undo-able soft delete. Fewer taps, and §12 forbids
confirm dialogs for reversible actions.

**Revisions coalesce within five minutes for the same author.**
Autosave would otherwise write a revision every time someone paused typing, and
History would be unreadable. A distinct author, a five-minute gap, or an explicit
note (a restore) always starts a new revision.

**Search ranks names in JS and only sends body text to FTS5.**
A campaign wiki is a few thousand short strings, so scoring every name in memory
is both fast and far more forgiving than an FTS prefix query — it survives typos
("harbourmster"), diacritics and initialisms ("wkl" → Westkapelle Lighthouse).
Body text still goes through FTS5, as a clearly separate second section.

**Visibility filtering was built in Phase 1 even though the UI is Phase 3.**
One `visibleEntryCondition()` sits in front of every query — lists, search,
autocomplete, backlinks, feeds, previews and direct URLs. Retrofitting that later
is exactly how something leaks. Keeper notes are stripped server-side before the
props are serialised, so they never reach a player's HTML.

**The type of an existing entry cannot be changed.**
Not in the brief, and the default answer is no. Easy to add later if it turns out
players file things under the wrong chip.

**Dates are free text, not a date picker.**
In-world dates are things like "the night of 9 February 1934" and "three days
after the drift". A calendar widget would fight the fiction.

**Tag counts are computed in JS rather than with `json_each`.**
Keeps the visibility rule in exactly one place, at a cost that does not matter at
this size.

---

## Phase 2

**Empty type tabs are hidden, so Overview carries a universal add box.**
§7 hides empty tabs, but §15's flow 3 asks to add entries "from the People tab
search" — which on a brand-new case would not exist yet. Overview's box adds an
entry of any type; each type tab appears as soon as it has something in it, with
its own scoped search. Fewer taps than a tab strip full of empty tabs, and
nothing becomes unreachable.

**One tab per entry type that has entries, not only the six §7 names.**
People merges characters and investigators exactly as the brief says. Factions,
events, lore and session reports get a tab of their own when a case holds one,
rather than being filed somewhere invisible.

**Whoever opens a case is assigned to it.**
Otherwise flipping a case to "assigned" would lock its own author out until a
Keeper intervened.

**A new board card lands on a free patch of cork, not exactly at the centre.**
§8 says the viewport centre. Taken literally, the second card buries the first
and its pin becomes unclickable. Cards land at the centre when it is free and
otherwise step outward on a grid, preferring spots still on screen.

**A drag on empty cork pans; shift-drag draws a marquee.**
§8 asks for both "pan with drag on empty cork" and "multi-select with … a
marquee". Panning is the far more frequent action, so it gets the bare drag.

**Dropping a string is hit-tested by geometry, not by what is under the cursor.**
A card overlapping another, or a transparent overlay, would otherwise swallow the
drop and silently lose the connection.

**A drag that moves a card does not also open its entry.**
The card follows the cursor, so a drag ends with press and release on the same
cover — which the browser reports as a click. Movement past a few pixels
suppresses it.

**A board save whose response is older than the screen is discarded.**
Every local change bumps a counter; a merge response carrying a stale counter is
thrown away rather than applied. Without it, a save that was already in flight
when a drag started would snap the card back to where it was.

**Board strings are drawn on one large SVG layer aligned to board coordinates.**
A zero-sized `<svg>` with `overflow: visible` does not reliably paint in
Chromium, and offsetting every path to a small viewport would be worse.

**Pointer handlers read their refs before calling a state updater.**
`setViewport(current => ({ ...current, x: pan.current.from.x + … }))` reads the
ref when React runs the updater, not when the event fired — by which time
pointerup has set it back to null, and Strict Mode runs it twice for good
measure. Every handler now computes its numbers from the ref up front and passes
plain values into the updater.

**`E2E_DEV=1 npm run test:e2e` runs the same specs against `next dev`.**
The default run builds for production, where React does not double-invoke
updaters — so a whole class of development-only bug is invisible to it. Worth a
slower run after touching anything that holds state in a ref.

**Board cards carry no `data-entry-id`.**
That attribute is what summons the hover preview, and a floating copy of the
card you are already looking at is noise on a corkboard. Chips in prose keep
theirs.

**The viewport is stored on the board but only applied on first load.**
`boards.state` carries it as §8 says, but yanking another player's view to
wherever you scrolled would be hostile.

---

## The board's editing suite

**One inspector, docked to the board, rather than a menu on every element.**
Strings need a label, a colour and a delete; cards need crop, photo and delete.
Two separate mechanisms — a kebab on each card and a popover on each string —
would be two things to learn and twice the clutter, so there is one bar at the
foot of the cork showing whatever is selected. The per-card kebab is gone.

**Selecting works on a phone; the first tap selects and the second opens.**
§8 turns *dragging* off under 768 px, not selecting. Without selection the
inspector would be unreachable there, which would mean no cropping, no photos
and no deleting on a phone at all. A card's cover and name still open the entry
— one tap later. The guard is asked at click time, not render time: the
pointerdown that precedes a click has already selected the card, so a boolean
prop would always read "selected" by then.

**String colours are a palette of six, stored as a key.**
`red · ink · blue · green · gold · violet`, all at home on this board. Storing
the key rather than raw CSS keeps a client from putting arbitrary text inside a
style attribute, and lets the palette move with the theme.

**String labels are HTML chips above the cards; the string itself stays behind.**
A string running behind a card is what a real board looks like, but its label
has to stay readable when two cards sit shoulder to shoulder — and a chip you
can tap beats eleven pixels of SVG text with a stroke around it.

**A newly drawn string selects itself.**
The inspector is then already open on the label field, which is what you wanted
to type next anyway.

**A card's picture is stored as focal point and zoom, exactly like an entry
cover.** Same shape, same maths, same gestures — drag to reposition, scroll or
pinch to zoom. Notes and photo cards converge: any card that is not an entry can
carry a picture, gain one later, be re-cropped, or have it taken off again.

**A string's colour is set on the element, and the CSS class must not name one.**
An SVG presentation attribute loses to any CSS rule, so `.board-string { stroke:
… }` silently overrode every per-string colour — the label picked it up, the line
did not. The class now carries width and cap only. The test that missed this
asserted the `stroke` attribute rather than the painted colour; it reads
`getComputedStyle(...).stroke` now, which is the thing a player can see.

**Thumbnails are a wrapper that clips, never a class on the image.**
A crop with zoom above 1 puts a `transform: scale()` on the `<img>`, and a
transform paints outside the element's own box. As a bare class on the image
there was nothing to clip against, so one zoomed cover sprawled across the whole
home feed. `<Thumb>` in `components/Cover.tsx` is now the single way to draw a
small cover, and `tests/e2e/thumbnails.spec.ts` pins the invariant.

**Undo now cancels queued deletions.**
Deletions are sent to the server as explicit ids, and the merge applies them
after the upserts. Undo restored the card locally but left its id in the queue,
so the next save deleted it again on the round trip. `forgetDeletions()` clears
the queue whenever undo runs. `tests/e2e/board-editing.spec.ts` removes a string,
undoes, and reloads.

---

## Borders, per-place crops and string anchors

**A border is a thing, not a line style.**
Ten treatments, each a physical object from the period rather than a CSS
keyword: a photograph's white margin (people), a warrant card's rounded double
rule (investigators), a map's dashed edge with a compass rose (places), an
evidence tag's perforation and reinforced hole (objects), a ledger's thick-and-
thin rule (clues), a censor's hatching (abnormalities), gummed tape across the
top corners (factions), an album page's photo corners (events), a foxed old page
(lore), and plain. One neutral ink throughout — the type colour already carries
the icon, and several of the seeded colours are too pale to read as a hairline.
Every treatment draws inside a border-box card, and anything laid over the
picture is a pseudo-element with `pointer-events: none`, so switching one never
reflows a grid, moves a pin, or steals a click. The keys in the database stayed
the same; only the drawing and the labels changed.

**A single click on a board card never opens it.**
§8 said the cover opens the entry. In use, one stray click on the wall threw you
off the board, and every drag started with a click. One click now selects — the
inspector's "Open entry" is right there — and a double-click on the picture or
the name opens. Photos open full size the same way. On a phone, where double-tap
is unreliable, the first tap selects and the second opens, as before.

**A press only reaches the undo stack once something moves.**
Every press on a card used to push a snapshot, so a double-click left two
"drags" in undo that did nothing. The snapshot is taken at press time and pushed
only when the pointer has moved a few pixels.

**A board card inherits its entry type's border and may override it.**
Inheritance is the default and the picker says what it is inheriting
("Border: from type (Dashed)"), so a wall of cards reads by type until someone
deliberately makes one different. A note with no entry behind it simply picks its
own; there is nothing to inherit.

**The entry shows the whole picture; only lists crop.**
A tall portrait, a wide map and a scan of a letter are all different shapes and
all worth seeing whole. Lists are the opposite problem — they need one uniform
shape or the grid falls apart — so the 3:4 crop moved behind a "Crop for lists"
control and stopped being what the entry page shows. The cover column widened to
220 px to give a whole picture somewhere to be legible.

**Every placement keeps its own crop.**
The entry's crop is the default; `case_entries.crop` is that case's own; a board
card's `crop` is that card's own. A face cropped tight on one board leaves every
other list alone, and clearing a placement's crop falls back to the entry's. The
file on disk is still never touched, so any of them can be redone forever.

**A lead with no card is a bare pin — a thing on the wall, not a loose end.**
The first cut stored a string end dropped on cork as a bare coordinate. That
was invisible until you happened to drop something there, could not be moved
without moving the string, could not be labelled, and could not have a second
string tied to it. The right mouse button was floated for placing one, but the
right button is the context menu on every platform and fighting that is a losing
game. So a pin is now a *card kind*: a red head to run string from and a paper
tag to drag it by and write on. There are two ways to get one, and neither is a
mode or a modifier: the toolbar's **Pin** button pushes one in at the centre of
the view, and dropping a string end on bare cork pushes one in right there and
ties the string to it. Old boards with coordinate ends still load; moving such
an end turns it into a pin.

**An unlabelled pin comes out with its last string.**
Pull the only string off a bare pin that nobody has named and the pin goes too —
nobody leaves an empty pin in the wall on purpose. A labelled pin stays put,
because someone wrote on it.

**Filing an entry into the case is offered, not done.**
A board hanging off a case is that case's wall, so pinning someone to it usually
means they belong in the file — but not always, and quietly filing things is how
a case file fills up with things nobody put there. The offer is a toast with one
button, it only appears when the entry is genuinely not filed yet, and it is
asked once. Turning a note into an entry on a case board asks the same question.

**The picture frame can be switched off.**
A card that is only a name and a line of text is a legitimate thing to want on a
board, and hiding an empty grey frame is better than filling it with a
placeholder nobody chose.

**Cards are served a 900 px picture, not the 400 px thumbnail.**
§6's 400 px thumbnail is right for the feed's 42x56 and the search list, and
wrong for a 3:4 card that can be 260 CSS px wide on a 2x screen with a 2x crop
on top — that is an eightfold blow-up, and it looked like one. There are three
variants now: `thumb` (400) for the small lists, `card` (900) for every card on
a page or a board, `full` (1600) for the entry page, the lightbox, the crop
frames and any board card zoomed past 1.05. The card variant is made at upload
and, for pictures uploaded before it existed, once on first request.

**A case file has the same picture box as an entry.**
`cases.cover_asset_id` was in the schema from the start but nothing drew it.
The dossier now has the entry's cover editor on the left — whole picture, "Crop
for lists" — and `cases.cover_crop` squares it off on the Case Files grid.

---

## Dutch, and a polish pass

**The interface is Dutch, and the glossary is the contract.**
`GLOSSARY-NL.md` fixes the words: a wiki entry is a *fiche* (an index card in
the archive), a case is a *dossier*, a board is a *prikbord*, a bare pin a
*punaise*, red string *draad*, and the Keeper stays the Keeper. Informal `je`,
sentence case, real ellipses. Code comments, identifiers, database keys and the
developer docs stay English. §12's Phase-4 "Dutch toggle" would now mean
extracting these strings into a table; that was not built, because a toggle
nobody asked for is a setting, and §16 says no.

**The seed owns the seeded types' words until a Keeper can edit a type.**
Labels, field labels and select options are updated to the Dutch seed on every
start, and entries filed with the English option values ("alive") are brought
over once ("levend"). Phase 3's type editor must switch this off the moment it
lands, or it would overwrite a Keeper's edits.

**One string between any two things.**
A second string between the same pair is never what anyone meant. The model
drops the later twin (keeping the first with its label and colour), and on the
board dropping onto an already-joined pair selects the existing string and says
so, rather than silently doing nothing.

**Home lists the open dossiers.**
The "Phase 2 arrives later" placeholder had outlived Phase 2 by three commits.

**Filter chips scroll sideways on a phone.**
Two rows of types and four of tags were pushing the first card below the fold.
On a desktop they still wrap.

**Cards that are links lift on hover; buttons and chips darken.**
Small, consistent, and honoured `prefers-reduced-motion`. A case card is a
working surface with its own menu, so it stays put.

**The boards index shows a scrap of cork with a pin per card.**
A board is the one thing here that is a picture rather than a text, and the list
looked like a list of files. The counts come from SQLite's `json_array_length`
over the stored state, so nothing is parsed on the way to the index.

---

## Phase 3 — Keeper tools

**A section revealed to named players writes nothing to the feed.**
§9 says hidden things must not leak into activity feeds. The home feed has one
rule per *entry*, not per section, so a row saying "de Keeper onthulde iets in
Het Gemaal" would tell everyone who can see the entry that a secret exists — and
which entry to go looking at. A section switched to `all` is genuinely public
news and does get a row; a reveal to named players is silent, and those players
find it by opening the entry.

**A player is handed only the sections they may read.**
`listSections` filters on the server, so a hidden section is not in the props,
not in the HTML, and not in the client bundle's hands. The reveal lists and the
pickers are Keeper-only for the same reason: who a secret was told to is itself
a secret. Golden flow 5 asserts the raw HTML, not just what is on screen.

**The reveal picker offers cases as a shortcut, not as a stored rule.**
§9 asks for "all assigned investigators of case X". Storing that as a live rule
would mean a reveal that silently widens when someone joins the case later.
Instead the case chip ticks its members' boxes right now, and what is stored is
the list of people. What the Keeper saw is what the Keeper gets.

**Approving a proposal applies it as the Keeper.**
An approved edit runs back through `updateEntry` with the Keeper as the actor —
which is the only way it lands at all, since the entry is locked and any other
actor would just queue it again. It also means the revision history records the
change honestly, with the Keeper as the one who let it in.

**The review queue diffs per field, not the whole entry.**
A proposal is a per-field patch (§6's last-write-wins), so the queue shows only
the fields it actually touches, each with what the entry says now beside what
the proposal would make it. Fields whose before and after match are dropped —
they are usually the ones the player never touched.

**A type with entries under it cannot be deleted.**
The entries would have nothing to be. There is no "move them all somewhere else"
flow, because that is a second screen for a rare act: refile them first, and the
button only appears once the count is zero.

**The seed stops writing type labels the moment the Keeper can edit them.**
Until this phase the seed owned those words, and rewrote them on every start —
which is how the English archive became Dutch without a migration. With the type
editor in place that would overwrite a Keeper's work every restart, so the
changeover now runs exactly once behind a marker row in `schema_migrations`.

**Admin is eight panes behind one chip strip.**
§11 asks for eight. One long scroll buries the useful ones and eight nav entries
is a second navigation to learn, so they share the chip idiom the case dossier
already uses: wraps on a desktop, scrolls sideways on a phone. Every pane is
rendered on the server; the chips only choose which is on screen.

**The accent colour repaints the stamp red, and nothing else.**
§11 asks for an accent colour. Letting a Keeper repaint the whole palette is a
theme editor; letting them change the one rubber-stamp red is the setting they
actually want, and it cannot make the archive illegible.

**The board's case tray is a list of rows, not a grid of cards.**
Building a board for a case meant typing every name into the search box from
memory. The drawer shows what the case holds that is not on the wall yet — drag
one onto the cork and it lands where you dropped it, or tap it and it lands in
the middle, which is the only thing that works on a phone. It started as a
column of 3:4 cards and two of them filled the drawer; a 34 px thumbnail and a
name fits ten, and ten is the point. No border treatments in there either: at
that size they are noise, and the type is spelled out on the row.

**A soort fiche decides what its page is made of, not just which fields it has.**
The type editor could rename a soort and give it fields, but every page was the
same five blocks in the same order. "Leden van deze factie" was a thing a Keeper
could only get by typing every member into a list by hand and then keeping it
true. So a soort now owns its page: which blocks, in what order, and two kinds
of list it can have as many of as it likes — one filled by hand, one that fills
itself out of a field on other fiches. Rearranging a page is now a five-minute
job in Beheer rather than a change to this repository, which is the whole point.

**The five built-in blocks can be hidden but never deleted.**
An empty `blocks` column has to mean "the standard page" — that is what every
existing soort has — so it cannot also mean "a page with nothing on it".
`cleanBlocks()` puts back any built-in a saved list is missing, which makes the
column safe to trust everywhere downstream and makes a page with no body to type
in unreachable, however the JSON got mangled. Hiding a block is a flag, so
turning it back on returns it to where it was in the order.

**A hand-filled list stores its values in `entries.fields`, under its own key.**
It could have had a table. It did not need one: a list of chosen fiches is
exactly what an `entry_links` field already is, so a list block borrows the
field's picker, the field's chips and the ordinary autosave, and gains the
field's best property for free — remove the block and put it back and the values
come with it. The key is assigned once, from the heading, and never changes
again: renaming "Bondgenoten" to "Vrienden" must not orphan what is filed there.

**A self-filling list is a query, run per page, and nothing is stored.**
The alternative was a reverse-index table kept in step on every save, which is a
second source of truth and a new way for the archive to be quietly wrong. A
campaign wiki is a few thousand rows; one indexed scan per block per page view
is nothing, and the list is never stale. It goes through
`visibleEntryCondition()` like every other read, so a Keeper-only member is
absent from a player's page rather than greyed out on it.

**The JSON path is validated *and* bound.**
The field a derived list follows comes from a Keeper's dropdown, but it is stored
JSON and reaches SQLite as a path. It is checked against `/^[a-z0-9_]+$/` on the
way in and passed as a bound parameter on the way out — either alone would do,
which is why it does both. The `json_type` guards around `json_each` are the
other half: handed a field holding a bare string where a link was expected,
SQLite raises "malformed JSON" and takes the page with it, so the query never
walks anything it has not first established is an array.

**Every word the interface repeats lives in one file, with the Keeper on top.**
`lib/words.ts` is a list of about forty terms — fiche, dossier, prikbord,
punaise, the menu, the main buttons, the names of the Beheer tabs — each with the
Dutch the archive shipped with as its default. Beheer → Woorden overrides any of
them. Only the *changes* are stored: a word that merely agrees with its default
is dropped on save, so clearing a box is how a word is undone, and improving a
default still reaches an archive that had once re-typed it. The file is pure so
client components can import it; `lib/admin/words.ts` is the half that touches
the database.

**Boards are live, and the merge rule did not have to change to do it.**
`mergeBoardState` had merged by id, kept cards the sender had never heard of and
applied deletions explicitly since phase 2 — the hard half of collaborative
editing, with 42 tests pinning it down. What was missing was any reason to
*look*: a client only learned about someone else's card when it happened to save
its own. So this is one open line per board and two rules about when to listen to
it, and not one line of the merge changed.

**Server-sent events, not a WebSocket.**
SSE is a `Response` with a stream in it, so it lives in an ordinary App Router
route handler, behind the same session cookie and the same `getBoard()` check as
every other read. A socket would need a custom Node server, which means a new
Dockerfile, a new dev script and a second thing to authenticate — real cost, for
a channel that only ever needs to talk one way. The client writes back over
plain POSTs. If entry bodies ever go collaborative, that calculation changes and
this is the paragraph to revisit.

**The wire carries a signal, never the document.**
"The board moved" is broadcast; each client then asks for its own copy. That
looks like an extra round trip and it is: it is also the only way to keep rule 1.
Board cards are *resolved per viewer* — a card whose entry the viewer may not
see comes back stamped MISSING — so one merged state fanned out to every
listener would hand a player the name of a Keeper-only fiche through a channel
nobody thinks of as a query. The extra GET is the price of not having two
visibility rules.

**Presence lives in memory and never touches SQLite.**
Who is at a wall and which card they are holding is worth nothing a second after
it stops being true, and writing it would mean a table churning once per drag
under a database whose whole point is that it fits in one file. It is a `Map` in
the process, reaped after thirty seconds so a closed laptop stops holding a card.
One container is the deployment (see the README), so the hub is the whole of the
infrastructure; `lib/boards/live.ts` is also the single file that would have to
grow a real bus if that ever stopped being true.

**A person's colour is a hash of their account, not their arrival order.**
"The green one is Anneke" has to stay true across boards, sessions and reloads,
which a palette handed out in join order cannot manage. Six pigments that all
read on cork.

**Nothing lands while a hand is on the board.**
Two guards, and between them the whole reason live editing is not maddening:
*paused* (a drag, a crop, a string, a marquee) and *dirty* (unsaved local work).
A change that arrives during either is remembered, not dropped, and applied the
moment the board goes quiet — a dirty client is about to save anyway, and the
save returns the merge. Without this, someone else adding a card yanks the card
you are holding back to where it started.

**Last write still wins on a single card, and that is the right answer.**
Two people dragging the same card is the one case this does not solve, and
solving it properly means a CRDT. Cards are discrete objects that people
naturally divide between themselves, so the fix is not consensus but *sight*:
a coloured border round whatever someone else is holding, which is what a
spreadsheet does for the cell someone else has selected. You can see it coming.

**Fixed while building the tray: `.brd` decorations anchored to the wrong box.**
Tape, photo corners, the evidence-tag hole and the compass rose are
pseudo-elements, so they position against the nearest *positioned* ancestor.
`.brd` deliberately does not set `position: relative` (that would override
`.board-card`'s `absolute`), so a bordered element that was not positioned
itself threw its decoration into whatever ancestor was — in the tray, the punched
hole landed in the drawer's header. `.brd:not(.board-card)` now positions the
host.

---

## Phase 4 — Rights, characters, maps

**Rights are two dials, not a role system.**
Who may *look* and who may *touch*, each Iedereen / Gekozen personen / Privé.
Groups, roles and inheritance were all considered and all rejected: a campaign
has six people in it, and "these three" is a row of checkboxes, not a group to
name and maintain. Both dials default to Iedereen — the archive was open before
this and stays open until someone closes a door on purpose.

**Editing implies viewing, and the Keeper's secrecy is a separate layer.**
An edit grant on something you cannot see is nothing (`canEdit` asks `canView`
first), so nobody can be handed a pen for a page they are not allowed to read.
§9's *zichtbaarheid* (Keeper-only, revealed to chosen players) is not folded
into the dials: it is the Keeper's, they are the owner's, and a fiche is shown
only when *both* say yes. Two layers with one owner each is simpler than one
layer with two.

**Rights follow the account, not the character.**
A character is a name a person wears. If a private dossier were shared with
"Onderzoeker Van Dijk", it would open or close with a costume change — and a
player with two characters could see it as one and not the other. The
checkboxes show the character beside the account name so the owner can still
pick "Bram, who plays Van Dijk", but what is stored is Bram.

**Look-but-not-touch on a fiche is a proposal; on a dossier or a prikbord it is read-only.**
A fiche is prose, and §10 already had a queue for edits that need a second pair
of eyes — so a reader's change goes there, and the owner judges it on the fiche
itself instead of the Keeper in Beheer. A prikbord is a hundred small moves and
a dossier is a set of buttons; a proposal for "move this card left" is absurd,
so those simply lose their tools (403 from the API, no buttons on screen).

**One rule module, applied on the way in and on the way out.**
`lib/access.ts` gives every reader a SQL condition (`viewableCondition`) and
every writer a boolean (`viewerCanEdit`). The condition is ANDed into the two
visibility conditions the rest of the code already used, so the sixty places
that read entries did not need to learn a new rule — rule 1 of the README
simply got a second clause. A right enforced only in the UI is decoration.

**A Keeper can bolt the dials, not override them per person.**
The one thing a Keeper needed beyond "sees everything" was to stop an owner
from re-opening what the Keeper closed (or closing what the Keeper needs open).
`access_locked` freezes the dials as they stand; the owner still sees them, and
sees why they are grey. Per-person Keeper overrides would have been a third
layer for a case nobody described.

**The two prikbord buttons exist because a private wall must never be public first.**
"Create, then find the setting" leaves a window in which everyone saw the
board in the list. Openbaar / Privé at the moment of making it closes that
window and is one tap either way. Dossiers and fiches did not get the same
treatment: a fiche is empty at birth and a dossier is a name, so the window is
harmless there.

**A character is worn, not recorded.** *(Reversed in Round 11 — see §18b
below. The reasoning is kept because the old behaviour is still the fallback
for every row written before the change.)*
Attribution is resolved at display time from `users.active_character_id`, not
written into each activity row. Switching character therefore re-labels a
person's past as well — and for a campaign wiki that is the honest reading:
the person did those things, and this is who they are being. Recording the
character per act would have meant two names for one person in one feed, and a
migration for every existing row. The account name stays one tooltip away, and
Beheer shows who plays whom.

The thing that broke it was two windows. "Two names for one person in one
feed" was listed above as a cost; once a browser window may choose its own
onderzoeker it is the *point*, because it is two investigators at one table.
Round 11 writes the karakter into the row and keeps this paragraph as the
fallback: NULL means "written before the archive asked", nothing was
backfilled, and such a row still reads exactly as it read the day before.

**A Keeper is always the Keeper.**
`activeCharacter()` returns nothing for a Keeper and `addCharacter` refuses
them, so no log row can ever say "Van Dijk onthulde iets" when it was the
Keeper. The brief said Keepers always have Keeper selected; the code cannot say
otherwise.

**The switch lives under the masthead on a desktop and on the Jij page on a phone.**
It had to be visible without being in the way. Under the masthead it reads as a
byline — "Je speelt als Van Dijk" — which is what it is. The phone tab bar had
no room, and a person switches character once an evening, so the Jij tab is
where the wardrobe lives; the first fiche tied on is worn at once, so nobody has
to find a second button to start being someone.

**A map is a picture; pins are fractions of it.**
No tiles, no projection, no coordinates: the Keeper uploads a drawing and a pin
is `(x, y)` in 0..1 of that drawing. A redrawn map keeps every pin; a map twice
the size keeps every pin. The picture is kept to 3200 px rather than a cover's
1600 because a map is the one image people zoom into.

**A pin is a fiche or a note, and a fiche pin is behind the fiche's rules.**
The lighthouse on the map *is* the lighthouse's fiche, so the map is another
reader and `listPins` runs behind `visibleEntryCondition`. A Keeper-only fiche
pinned on the map would otherwise announce itself by its icon. Notes are for
everyone: they are the map's own margin.

**Whoever set a pin owns it; everyone may set one.**
A map with a hundred spelden is a shared thing, and "anyone may move anything"
would have made it a shared mess. Owner-or-Keeper for move, edit and pull is the
same shape as the rights on everything else, without a third pair of dials.

**The legend is remembered in the browser, per map.**
Which kinds of pin are switched off is a viewing preference, not a fact about
the archive, so it lives in `localStorage` under the map's id and is read
inside a `try` — a private window simply starts with everything on.

**The dossier prompt became a sheet because a toast is easy to miss.**
"Also file this in the dossier?" is the whole point of pinning to a case wall,
and a line in the corner was ignored. `ui.confirm()` is the app's own yes/no
sheet — never the browser's `confirm()`, which cannot be styled, cannot be
worded, and blocks the tab — and any screen may now ask a question with it.

**Sorting and filtering live in the URL.**
The bar writes `?sort=&status=&show=` and the page reads it back, so a filtered
list survives a reload and can be sent to someone. Filters are chips, not
dropdowns: a chip shows its state, and several of them show the whole state at
a glance. A single-choice group behaves like a radio that can also be switched
off; a multi-choice group joins its values with commas.

**Every filter is applied behind the visibility rules, never instead of them.**
"Van mij", "vertrouwelijk", "op een landkaart" — each is another `AND` on a
query that already carries `visibleEntryCondition`, so a filter can never show
someone a thing they could not open; `list-filters.test.ts` checks each one
from a player's seat as well as the Keeper's. The Keeper's secrecy filter is
simply ignored for a player who types it into the URL.

**"Landkaart", not "kaart".**
The board already calls its index cards *kaarten*, and a menu with two
different *Kaarten* in it is a menu nobody can use. *Landkaart* is
unambiguous, fits the island, and is one word in the list for a Keeper who
disagrees.

---

## Phase 5 — Live: hands on the wall, shared text

**A pointer frame is ephemeral and goes round the document entirely.**
Where someone's mouse is, and where the card in their hand is *right now*,
travels as its own event on the board's existing line — sixteen a second at
most, fanned out to everyone else, remembered by nobody. It is not a fact about
the board, so it never touches the merge, the tombstones or the save; the drop
that follows is what makes the position true. That keeps rule 3 ("the wire
carries a signal, never the document") intact: positions of cards are not
per-viewer secrets, and a frame contains nothing that is.

**A carried card stays where the hand left it until the save has been pulled.**
The obvious thing — clear the ephemeral position on mouse-up — snaps the card
back to where it started for one round trip and then jumps it forward. So the
receiver keeps carried positions until the `change` signal from *that* tab has
been pulled, and only then lets the document take over. A tab that dies
mid-drag is caught by a timeout.

**The drop saves now; typing still waits.**
A card everyone has just watched travel must not then lag its landing by a
debounce, so a drop goes out at once. Typing in a note card keeps a (shorter)
debounce because a keystroke is not a moment anyone is waiting for.

**Shared text is Yjs, over the same kind of line a board uses.**
A CRDT is the only honest answer to two people in one paragraph: last-write-wins
per field (§6) is fine for a name, and unacceptable for prose. Yjs is small,
proven, and Tiptap ships bindings for it. The transport is the one the boards
already have — server-sent events down, POSTs up — so there is still no second
server, no socket, no new port on the VPS, and every message goes through the
same session cookie.

**The room's membership is the visibility rule.**
Fanning one CRDT document out to everyone in a room would break README rule 1
if "everyone" were a loose word. It is not: a room admits exactly the viewers
`visibleEntryCondition`, `canSeeSection` and `visibleCaseCondition` admit, and
a hidden section has its own room — so a Keeper drafting "what is really in
the cellar" is seen by other Keepers and by nobody else, until it is revealed
and the players who may read it join that room. Keeper notes are deliberately
not a room.

**The archive stays the truth, and the room follows it.**
`entries.body` is what search, revisions, links, exports and the feed read, so
the room writes itself back through `updateEntry` like any other save — as the
last person who typed — and keeps its own CRDT state beside it only so a tab
that was away merges instead of clobbering. When the body is written around the
room (a revision restored, a proposal approved), the room is rewritten to match
and open tabs see it as one more update. The other direction never happens.

**Looking is live too; proposing is a copy.**
Someone who may see a fiche but not type in it gets the same live text,
read-only — they watch it change — and a button that opens their own copy to
edit and send as one proposal. The old behaviour (a proposal per autosave) would
have flooded the owner with fragments; a copy sent once is what "voorstel"
means.

**The document goes into the HTML.**
The page hands the editor the Yjs state as a prop, so the text is there before
the line is open and nothing flashes empty. It also means the room is warm by
the first keystroke. A Yjs update is idempotent, so the `sync` that follows
does no harm.

**Exactly one Yjs on the server, and none in the server-side render.**
Bundled, the server ended up with a copy of Yjs per chunk group — three — and
Yjs says so at start-up because a document that crosses copies fails its own
`instanceof` checks. `yjs` is now a server external (one module in Node's
cache) and the live editor is loaded on the client only (`next/dynamic`,
`ssr: false`; Tiptap renders nothing on the server anyway).

**Fixed by React's development double mount, twice.**
Strict Mode mounts, unmounts and mounts again, which is also what a reconnect
does. It found (1) a room's `leave()` deleting the *new* line's subscription
because both lines share a tab id — now only the line that owns the entry may
remove it, on boards as well; and (2) `awareness.setLocalStateField` being a
silent no-op once the local state has been cleared, so a remounted tab never
announced itself — the state is now set whole. Both would have bitten in
production on any reconnect.

## Phase 6 — Nick's list of 5 September

**"Fiche" became "artikel" by changing defaults, not keys.**
The word list was built for exactly this: the defaults in `lib/words.ts` now
say artikel, the keys still say `entry`, and a Keeper's override still wins.
The hard-coded sentences that had grown outside the list were moved into it
or rewritten, so rule 8 is closer to true than it was. Comments and internal
names keep saying fiche where they always did; renaming the code would have
been churn without a reader.

**"Personen" is a data change, so it has a marker.**
The soort's label lives in `entry_types`, which the Keeper can edit, so the
seed cannot simply overwrite it. A one-time marker (`seed:personen-label`)
renames "Personages" to "Personen" on the archives that still have the shipped
word and leaves any other word alone — the same trick as the Dutch-labels
changeover.

**A dossier's chosen few are "Toegewezen"; an artikel's stay "Gekozen
personen".**
The old dossier called its view list "toegewezen onderzoekers", and that is
the word that fits a case: people are assigned to it. On an artikel or a
prikbord the owner *chooses* who may look, which is a different act. The
`AccessEditor` takes the word as a noun (`nouns.some`) rather than knowing
about dossiers; `assigned` is in the word list so the Keeper can change it.

**A `Sheet` binds its handlers once and reads the latest `onClose` through a
ref.**
The focus-restore effect depended on `onClose`; every caller passes an inline
arrow, so the effect tore down and re-ran on each render — each keystroke
handed focus to the button that opened the sheet, then remembered *that*
button as the place to return to. A ref is the standard cure and fixes every
sheet at once; the alternative, asking each caller to memoise, would have
been forgotten by the next one.

**Pins are drawn in stage pixels, never inside the scaled picture.**
Counter-scaling a child of a transformed layer keeps its *size* right and its
*resolution* wrong: the browser rasterises the layer at the picture's scale,
so at 4x a pin was drawn at a quarter size and blown up. The pins now sit in
a layer of their own, positioned from the same view state, and the picture
alone is transformed. The e2e asserts a pin's box is the same before and
after zooming.

**"Speld zetten" is a list in the flow, not a dropdown.**
A floating suggestion list inside a sheet that scrolls is two scrolling things
fighting; the sheet grew a scrollbar for eight results. The list is now part of
the sheet, so the sheet grows with it, and the note and the new-artikel
choices are rows in the same list rather than a second tab. The note's text is
typed on the pin once it stands — one decision per screen.

**The legend folds, and starts folded.**
It covered a corner of the picture on every visit for a choice most visits
never make. Folded by default, remembered per browser (not per map: a person
who likes it open likes it open everywhere), and the folded button says "n uit"
when it is hiding something so a filtered map never looks like an empty one.

**Filters live behind one button; the ones that are on are chips.**
Six rows of chips between a title and its cards were the whole problem. The
groups moved into a panel (popover on a desktop, sheet on a phone) with a
badge for how many are on, and active filters are shown on the page as chips
with a × — visible status, hidden machinery, which is the shape list pages on
the web have settled on. The URL is unchanged, so every bookmark and every
test that reads the URL still holds. The soorten became tabs because they are
navigation between pages, not a filter on one.

**The artikel page borrows shapes people already know.**
Infobox beside the prose (Wikipedia, Fandom), an outline that scrolls along
(Notion, Craft, Google Docs), settings kept away from content (all of them).
The fields as a full-width form had pushed the text below the fold on every
artikel; as an infobox they are a glance. The outline is measured on scroll
rather than with an observer per heading, and the Keeper's block order still
decides the column. Nothing moved server-side: the reads are the same slots,
and the bin came along as one more.

**Two ceilings for uploads, and the proxy is part of the answer.** *(The two
numbers are 2 MB and 20 MB since Round 11, and the browser now shrinks rather
than refuses; everything else below still stands, including the probe and the
413-without-JSON reading.)*
10 MB for a player, 100 MB for a Keeper, decided by `uploadLimitFor(viewer)`
and checked twice (declared size, actual bytes). The number the browser can
send is also bounded by whatever sits in front of the server — nginx defaults
to 1 MB — so the deploy notes say so; a limit the app enforces but the proxy
refuses first would look like a broken button. It did, the same evening:
nginx's 413 is an HTML page, every upload did `response.json()` on it, and
the person read "Geen verbinding met het archief". Uploads now go through
`lib/upload.ts`, which reads the answer as text first and names the web
server when a 413 comes without JSON; and Beheer → Site has a probe that
posts growing bodies to `/api/health/upload` and prints the nginx line to
add. The probe's steps can be set in the URL (`?probe=1.5,11,25`) — for
pinning a ceiling down, and because a browser harness cannot carry 101 MB.

**The welcome is the Keeper's text, with a default that follows the word list.**
A column on `site_settings` (migration `0007`), edited in Beheer → Site next to
the name and tagline it belongs with. The default is built from the word list
so an archive that renamed "artikel" is not welcomed with the old word.

---

## Phase 7 — Live everywhere

**One line per tab, not one per thing.**
A board had its own line, and every piece of shared text its own. That is
fine for one editor and fails at an artikel with six sections: browsers allow
about six connections to one host, and the seventh waits for ever. The shell
now opens one `EventSource` (`/api/live/site`) and everything rides it —
change signals, presence, pointer frames, and every room of shared text as
multiplexed `room` frames. `useLiveDoc` kept its shape and lost its socket.
The board's own line was left alone: it works, it is tested, and a second
line on a board page is a cost we can afford.

**Every write announces itself at the database, because that is the only
place every write goes through.**
The alternative — a `touch()` in each service function — would have held
until the first function someone forgot. Drizzle has a `logger` hook that
sees every statement; `lib/live/changes.ts` reads the verb, the table and the
ids out of the SQL and turns them into change keys. It fires *before* the
statement runs, which is only safe because SQLite is synchronous and the
queue flushes on a zero timer, after the transaction. That is a real
dependency on the database being SQLite, and it is written down as rule 16.

**A change signal is gated like the record it names.**
"entry:abc moved" tells a player that entry abc exists and is being worked
on. So a tab does not receive signals for the world; it *watches* keys, and
each key is checked with the page's own visibility rule before it is watched.
The wire still never carries a document — rule 3 (boards) became a rule for
the whole site.

**Every page renders `<LivePage>`, and a test says so.**
"Deeply ingrained and universal" was the ask. A convention would have lasted
until the next page; a unit test that walks `app/(app)` and fails a page
without `<LivePage>` lasts. A page that wants less (a board draws its own
strip and hands) turns parts off with props rather than being exempted.

**Short fields are shared documents, not last-write-wins.**
Nick chose "true shared typing" over "last save wins, but live". A Y.Text per
field in one `fields` room per record; an `<input>` bound to it by turning
every browser change into one delete and one insert (`textDelta`); the caret
kept through other people's edits with Yjs relative positions. The room
persists through the same service functions as before (`updateEntry`,
`updateCase`, `updateMap`, `updatePin`) with `{ live: true }`, and a plain
write of a field resets *that field* in the room — never the whole record,
or the field someone is typing in would be pulled from under them. Board
note-card text is the one short text left as it was: it lives inside the
board's state JSON, and a room persisting into `mergeBoardState` needs a
"text only" patch that does not exist yet.

**The room half of the fields is client-only.**
`Awareness` starts a timer per instance; a Y.Doc made during a server render
is a leak per request and a second copy of Yjs on the server is what rule 13
forbids. `LiveFields.tsx` (imported by every page) carries no Yjs;
`LiveFieldsRoom.tsx` does, behind `next/dynamic(…, { ssr: false })`. Until it
loads, a `LiveField` is a plain input.

**A tab ignores its own echo.**
The home page watches `entries`; creating an artikel writes `entries`; the
page's refresh on that signal landed in the middle of the `router.push` to
the new artikel and cancelled it — found by an existing e2e test, on the
first run. The provider notes the tab's own non-GET fetches and `LivePage`
ignores a `changed` within 2.5 s of one. The tab has already refreshed
itself after a write wherever it needed to.

## Phase 8 — Two faces for an artikel

**A page that asks everyone to fill in a form.**
Every artikel was an editing page. The title was an input, the one-liner was a
textarea with a placeholder in it, and the infobox was a form with a blank row
for every field the soort could hold — whether you had come to write the thing
or to look up which street the lighthouse is on. Most visits to a wiki are
reads. So the page has two faces now: *lezen*, shaped like any wiki article a
reader has ever seen, and *bewerken*, the page that was already there.

**The setting is a preference, the toggle is a face.**
`users.article_mode` holds `''`, `'view'` or `'edit'`, and the empty string —
the default, and what migration 0008 gives every existing row — means "whatever
my role does". A Keeper writes the archive, so a Keeper lands in bewerken;
everyone else came to read, so they land in lezen. Both may say otherwise in
Jouw account, and the answer is a preference about *landing*, never a right:
the toggle in the header crosses over for anybody signed in, including a player
who may only propose. Their changes travel as proposals exactly as they did
(§10, §17); what the faces separate is intent, not permission.

A per-artikel toggle rather than a sticky one, on purpose. Wikipedia's Read and
Edit tabs work that way and the mental model is worth more than the two clicks
it costs a Keeper who is on a writing session — and that Keeper has a setting
that puts them in bewerken every time. The one override is `?new=1`: you have
just made this artikel, so you are here to fill it in.

**Amended in round 13: the setting is gone and everybody lands on lezen, a
Keeper included.** This is left standing because it is what was decided here,
and because the half of it that mattered still holds — the two faces, the
per-artikel toggle, and `?new=1` as the one override. What went is the *landing
rule* underneath: "a Keeper writes the archive, so a Keeper edits" turned out to
be a sentence about a job rather than about a visit. A Keeper reads the archive
far more often than they write it, and the setting that was supposed to fix that
was a thing nobody found. `users.article_mode`, `articleModeFor`,
`ArticleModePref`, `ArticleModeForm` and `setArticleModeAction` are all deleted;
`lib/entries/mode.ts` is now one paragraph of prose and a two-word type. The
column stays on the table, unread, with a comment saying why. Nothing about
rights moved: the toggle was always rendered for every signed-in viewer. See the
Round 13 chapter for what it cost the tests, and for the half of `?new=1` that
had to be built rather than kept.

**Reading has to be a harder no than "you may not edit".**
`LiveBody` took its answer from the room — `live.canEdit ?? canEdit` — which is
right for rights, because rights can change while you sit on the page and the
room is what knows. It is wrong for a face: a Keeper who chose to read would
have been handed a caret anyway, since the room quite correctly says they may
type. So `readOnly` is a separate, stronger prop that no room overrules, and
`SectionsEditor` takes the same one and falls into the read-only path it
already had for players. The two questions were being answered by one boolean;
they are different questions.

**An infobox is not a form with the labels showing.**
A form has to show every slot, because you cannot fill in a slot you cannot
see. An infobox only has to show what is *in* them — that is the whole
difference, and it is why a wiki's infobox is short. So `FieldsView` prints the
fields that are filled and drops the rest; an artikel whose fields are all
empty has no infobox at all while reading, rather than a box of blank labels in
its margin. The same rule runs down the page: a hand-filled list with nothing
in it is not rendered, an artikel with no picture has no empty frame, and the
editor's own furniture — its border, its paper, its 160 px of room to type
into — is gone, because an article that keeps it looks like a form somebody
forgot to submit.

**The picture moved to the right, and its tools went with it.**
It was 220 px in the header, beside the title. It is now the top of the box
whose lower half is "Meer info", in the sidebar that already held the infobox
and — at that point — the outline as well: the shape Wikipedia, Fandom and
everything after them settled on, so a reader arriving from any of those
already knows where to look. The frame lives on the wrapper rather than on each
half, so the two read as one box; either half may be missing. Below the width
at which there is a sidebar at all, the wrapper gives up its frame and the
picture sits under the header at its own width, where a phone wiki puts it.

Two numbers in that paragraph have since moved, and are left standing here
because they are what was decided *here*. §25, the next day, took the outline
out of the sidebar and stood it beside the text, so the sidebar holds the
picture and "Meer info" and nothing else; and round 12 moved the width from
1024 px to 1280 px. Both are in "Round 7", below.

The three image tools — replace, crop for lists, remove — were a row of three
buttons under the picture. In a 320 px column that wraps to three lines of
chrome standing between the reader and the facts, so they went behind one
"Afbeelding" button, with the Filters popover's manners: closes on an outside
click, closes on Escape. With no picture yet there is only one thing to do, so
that case stays a plain button rather than a menu of one.

**What it cost the tests.**
Four e2e specs assumed a signed-up player lands on an editing page, which is
exactly the assumption that changed. They ask for the face now, through
`editArticle()` in the helpers — which is what a person does. One of them got
*better* for it: `flow-5-keeper` asserted the player could see an artikel by
finding an input with its name in it, and now asserts the heading, which is the
stronger claim.

## Dependencies

§13 says to ask before adding a dependency. Three additions, all of them serving
requirements rather than adding features. Say the word and any of them can go.

**`@fontsource/source-serif-4`, `@fontsource/source-sans-3`,
`@fontsource/archivo-narrow`** — §12 asks for a humanist serif, a legible sans
and a condensed grotesk, all self-hosted; §13 forbids fonts from a CDN. These are
build-time asset packages: the woff2 files are bundled into the app, and nothing
is fetched at runtime. The alternative was shipping a system font stack, which
would not have matched §12.

**`@node-rs/argon2` instead of `argon2`** — the same argon2id, but it ships
prebuilt binaries for Windows, macOS and Linux, so `npm install` never needs a
native toolchain. §13a is explicit that a dependency which fails to compile on
Windows or macOS should be swapped for one that does not.

**`yjs`, `y-prosemirror`, `y-protocols`, `@tiptap/extension-collaboration`,
`@tiptap/extension-collaboration-cursor`** (Phase 5) — shared text needs a
CRDT, and writing one is not a weekend. Yjs is the one Tiptap binds to, pure
JavaScript, no native code, no runtime fetch. Added with the helm let go;
the transport around it is our own (no `y-websocket`, no extra server).

Deliberately *not* added, though each would have been the obvious reach:

- a positioning library (Floating UI, tippy.js) — the `@` / `[[` popup and the
  chip preview are positioned from the caret rect by hand;
- an icon package — `components/Icon.tsx` is 25 hand-written paths;
- a zip library — `lib/zip.mjs` is a small deflate writer and reader;
- `next/image` — assets are already resized by `sharp` and served by our own
  route handler behind the login.

---

## Round 7 — 5 September 2026: soorten, en de indeling van de artikelpagina (§25)

Round 7 (`47b9225`) changed 73 files and wrote not one line in this file, which
is how a decision that was made on purpose comes to look like a regression a day
later. Most of what it did is written down in the project note
`claude/round-7-soorten-en-indeling.md` and left there: two `case_only` soorten
and migration `0010`, the dossier printed in front of a clue's name rather than
stored in it, a bin for prikborden and landkaarten, and the two rights panels
merged into one with a line saying that both have to agree (README rule 24, the
other half of §25). What belongs *here* is the one thing somebody has since had
to reconstruct from a diff: why "Op deze pagina" stands where it stands.

**The title and the one-liner belong to the text, so they moved into the text
column.** The header used to run the full width above the grid, which pushed the
picture and *Meer info* a title-and-a-lead down the page: a lot of empty paper
beside a heading, and the two halves of the artikel beginning at different
heights. Nick's ask was "titel en korte beschrijving smaller, afbeelding en Meer
info bovenaan uitgelijnd", and moving the header inside `.entry-main` answers
both at once — everything starts at the top edge together, and the title wraps
at reading width instead of at screen width. It is also the truer statement: a
title is the first line of the text, not a banner over the furniture.

**The outline moved into the gap that opened, because it is a signpost for the
text and not a fact about the artikel.** An infobox is a list of facts; "Op deze
pagina" is a list of places in the prose. Standing it under the infobox said the
first thing about it and standing it beside the text says the second, and Nick
had already asked for it "naar links, in de negatieve ruimte" — which is exactly
where the space was: the 2.5rem gutter between the two old columns was the widest
piece of nothing on the page. So the wide artikel is three columns, left to
right: **text, signpost, facts**.

### 6 September: one wide layout, not two (round 12)

Nick reported that "Op deze pagina" was "again" sitting between the picture and
the text and feared the round-7 move had been undone. It had not: there is one
move in the history and no move back. What he was looking at was worse in a
quieter way — **the page had two different wide layouts**. `WIDE` in
`components/useIsPhone.ts` said 1024 px and the `@media` block around
`.entry-layout-wide` said 1280 px, so between those two widths React rendered
the rail and the stylesheet had nowhere to put it: the outline dropped back
under the infobox. Drag a window across 1280 px and the page rearranged itself
in front of you, which is indistinguishable from a bug. The top-of-file comment
in `EntryView.tsx` still described the pre-round-7 two-column design as well, so
the file contradicted itself for anyone checking.

So there is one wide layout now. The three columns begin at **1280 px**, the
1024–1279 exception is deleted, `WIDE` is 1280, and the dead
`.entry-aside-sticky` rule (nothing has carried that class since §25) went with
it.

**Why 1280, in numbers, because the exception existed for a real reason.** The
grid gets the screen less the 220 px sidenav and two 2rem page gutters —
`min(1200, V − 220 − 64)`. Three columns cost a fixed 563.2 px of that: a 12rem
rail, a 320 px sidebar and two 1.6rem gutters. What is left is the measure the
prose is read at (counting a character as the usual ≈8 px at 16 px type):

| Screen | Grid | Text measure | ≈ characters |
|---|---|---|---|
| 1024 px | 740 | 177 | 22 |
| 1208 px | 924 | 361 | 45 |
| 1280 px | 996 | 433 | 54 |

At 1024 px the text column is 22 characters wide, which is a newspaper column
with the newspaper taken away — that is why round 7 wrote the exception rather
than simply letting three columns run down to the sidebar's own breakpoint. The
true floor is about 1208 px, where the measure reaches the 45 characters a line
of prose wants at the bottom of its range; 1280 is the first round number above
it and leaves the reader some air. The cost is stated plainly: **a screen
between 1024 and 1279 px loses its sidebar** and reads at full width, with the
picture and the facts folded under the header and the outline as a row of chips
— which is not a new shape, it is the shape every screen below 1024 px already
had.

**Two numbers that have to be one number.** This is the general lesson and it is
worth more than the layout. `WIDE` in `useIsPhone.ts` decides whether the rail
and the sidebar are *rendered at all*; the `@media` block decides where the grid
*puts* them. Neither is wrong on its own and neither can be read from the other,
so the only thing keeping them honest is that somebody remembers. They are
1280 px in both places now and both places say so in a comment pointing at the
other. A layout split between a hook and a stylesheet has this failure mode
permanently available; the fix is to write the pairing down where each half
lives.

And an assertion that was simply missing. `round-7.spec.ts` checked the column
order at one width, which cannot see a page that has two wide shapes. The new
test asserts the order — and that the three columns still start level — at
**1300 px and 1440 px**, either side of nothing in particular, which is the
point: nothing may change shape anywhere above the breakpoint.

---

## Round 8 — 5 September 2026

Five things were wrong at once and they were fixed together. What follows is
why each was decided the way it was, in the order the answers matter.

**A picture arrives by one road.** Pasting worked in two places out of six, and
where it worked it read `clipboardData.files` only — so a screenshot, which is
the commonest picture anybody pastes, was silently ignored everywhere. The fix
was not six paste handlers but one reader (`imageFromClipboard`) and, per
place, the upload the file dialog already used. The temptation the code now
resists is checking the size in the paste handler: a second ceiling and a
second wording for "too large" is precisely how the two roads drift apart.
`lib/assets.ts` keeps both ceilings and the server weighs the bytes that
actually arrived, exactly as before.

**A frame with nothing in it is not a frame.** A notitie on a prikbord came
into the world with its picture frame open and nothing to put in it. Decided
twice on purpose: a creation default per card kind (`defaultShowImage`, pure)
and a render guard that refuses to draw an empty frame whatever the saved flag
says. No board was migrated — old walls repair themselves at draw time, which
is the version of this fix that cannot go wrong halfway.

**The cork stopped being text, and stopped scrolling.** Text selection on a
board fought the board's own selection rectangle over the same drag. Switching
it off exposed the older bug underneath: `.board-viewport` was `overflow:
hidden`, which still makes a *scroll* box, so any browser-initiated "reveal
this" slid the whole wall out from under the transform that is supposed to be
its only position — and nothing put it back. `overflow: clip` removes the scroll
box; the `onScroll` reset covers Safari 15. In the same family: a new card is
now laid down where you can see it, overlapping a little if it must, rather
than in the first clear spot which on a 390 px phone was reliably off-screen.
That one was found by a golden flow failing on the phone project only, and it
had been latent for months — the card used to be forty pixels taller, which was
just enough to keep its middle inside the view.

**Herkomst is a living reference.** §24 gave a voorwerp or a clue the dossier it
was born in, printed in front of its name so that two knives in two
investigations are two knives. It was written once and never again, so moving
the knife left the wiki lying. It now follows `case_entries` by itself — out of
the last dossier and the prefix goes with it — with `origin_pinned` for the
person who chose one on purpose. The alternative, deriving the prefix live from
`case_entries` and storing nothing, was rejected for one reason: then nobody can
*decide*, and a clue in three dossiers would take whichever the query answered
first. An artikel in no dossier at all keeps its plain name and gains a "Zonder
dossier" chip rather than a stale prefix, because the archive saying "this is
adrift" is more use than the archive quietly remembering somewhere it no longer
is.

**A soort's address is a Keeper's to change.** `Relieken` shipped as `object`
and `Voorwerpen` as `item`: the labels moved and the slugs could not. Renaming
was chosen over a redirect table — for forty people an old `/wiki/object` in
somebody's notes is worth a plain warning, not a second table and a permanent
migration path. `entry_types.id` *is* the slug, so it is a small cascade in one
transaction, and `seedBaseline` has to remember the rename or a restart puts the
old address back as a second, empty soort.

**"Genoemd in" counts everything now.** A dossier's notes, an infobox field, a
section, a card on a wall and a speld on a map all name artikelen and none of
them said so. `entry_mentions` is derived exactly like `entry_links` — rebuilt
from the source on every save, disposable, rebuilt from scratch at start-up when
empty. The one decision worth writing down is what a mention the reader may not
follow does: it is **absent**, not MISSING. Rule 19 stamps MISSING on a board
card because a wall you are already looking at has to say something; a list of
mentions has no such duty, and "an investigation you cannot see mentions you"
gives the investigation away whether it is named or not.

**A dossier's tabs became a decision.** They followed what happened to be filed,
so a fresh investigation had no Clues shelf until a clue existed somewhere else
to file — backwards. `cases.tab_types` null keeps the old behaviour for every
dossier that never asks; a list pins those shelves open. It is deliberately not
a filter: a soort with something filed here keeps its tab whatever the list
says, so a change of mind can never hide what is in a file.

**Two more fonts, and the stamps keep theirs.** Atkinson Hyperlegible and
OpenDyslexic, both bundled through `@fontsource` (nothing fetched at runtime,
§13). Two rather than one because the evidence for OpenDyslexic is thin and
people differ; the default stays the archive's own. `--stamp-face` is
deliberately untouched — a dyslexia setting that flattens the whole archive into
one font takes the archive away rather than making it readable.

**Requires `npm ci`.** `@fontsource/atkinson-hyperlegible` and
`@fontsource/opendyslexic`, both `^5.3.0`, both build-time asset packages like
the three already here.

## Round 9 — 6 September 2026: tijdlijnen (§32)

Nick asked for a tijdlijnen tool "like landkaarten and prikborden": its own tab,
live, linkable from anywhere, gebeurtenissen that are artikelen and
gebeurtenissen that are nothing but a mark, measured in anything from years to
seconds, folding out up-down-up-down along the axis. Three questions were put
to him first and the answers shaped everything below: *any* artikel may go on a
tijdlijn (not only the Gebeurtenissen soort), rights are the prikbord's (not
the landkaart's), and time is real calendar time (not a bare counter).

**Time is one integer and a precision, not a string and not six columns.**
Sorting needs one number; printing needs to know how much of it is known. So a
moment is seconds since 1970 in a proleptic Gregorian calendar with no time
zone — negative for the 1930s, which SQLite and JavaScript take in their stride
— and `precision` is which unit the person actually filled in. Both are read
through `lib/timelines/time.ts`, which is pure so the browser and the server
cannot disagree about what "12 maart 1931" is. A six-column shape was
considered and rejected: every list would need to build the number anyway, and
a nullable `hour` column says "unknown" no better than a precision does.
`Date.UTC` was rejected inside the conversion because it reads a year under a
hundred as nineteen-something; `setUTCFullYear` does not.

**The scale is a *measure*, and it clamps at read time.** A tijdlijn's `scale`
decides which boxes the date form offers and how the axis is ruled, and an
event on it is never printed finer than that measure. But the stored precision
is left alone: set a tijdlijn of a night back to days and every "14:30" is
hidden, not erased; set it to minutes again and it is all back. Rewriting the
rows on a scale change was the obvious alternative and the wrong one — a slip
of the radio button would have destroyed data nobody could get back.

**A note gebeurtenis is not a thing in the archive.** Nick's line was "non-
article events must be on a timeline and cannot be referenced somewhere else",
and the cleanest way to make something unreferenceable is to give it no
identity outside its table: a note has a row in `timeline_events` and nothing
else — no slug, no page, no card kind, no mention row *about* it. What it
*says* can still mention artikelen, exactly like a note card on a wall. And
like that card and like a speld, it turns into an artikel in place when it
turns out to matter (`convertEventToEntry`), so "was it important?" never has
to be answered up front.

**The tijdlijn keeps its own words.** "The details of an event on the timeline
are curated on the timeline, even if it has a grander article behind it" —
which is §8 for cards on a wall, re-stated. So `text`, the picture frame and
(for a note) the picture are columns of the gebeurtenis, and the artikel
behind an artikel gebeurtenis is read for its name and cover and never written
to from here. The one place the two touch is on the way *in*: picking an
artikel whose infobox has a date reads that date into the boxes, once, as a
courtesy (`parseDutchDate`, best-effort, prefill only).

**Alternating up, down, up, down — in time order, with lanes.** Nick asked
for it in those words. In time order rather than creation order, because a
tijdlijn is read left to right and the eye expects the rhythm to follow the
axis. Two tags on one side that would still collide step out a lane (three
lanes each side, then they overlap and the folded-out window sorts it out),
which is the smallest rule that keeps a busy week readable without a layout
engine. The geometry is pure (`placeTags`) and tested.

**The windows start folded, and they are not state.** Which windows are open
lives in the tab alone: a tijdlijn of forty gebeurtenissen with every window
open is a wall of paper, and two people would otherwise fight over which are
open. "Alles tonen" / "Alles inklappen" is one button that reads the current
answer. A window opens *away* from the axis and measures itself after the
first paint, because one near the top of the stage was climbing off the page —
the first e2e run caught a "Lees verder" button that was visible, stable and
outside the viewport. With no room above it is pushed down over its tag: a
window you can read beats one that keeps its place off screen.

**Rights are the prikbord's, not the landkaart's.** A landkaart is a picture
the Keeper hung and a speld belongs to whoever set it; a tijdlijn is something
anyone builds, in a dossier or loose, and a gebeurtenis on it belongs to
whoever may work on that tijdlijn — like a card on a wall. So `timeline` is the
fourth `AccessTargetType`, with the two dials, the bolt, the public-or-private
choice at creation, and the dossier's own rule on top. This is also why the
`event:{id}:fields` room is gated on the tijdlijn's edit dial rather than on
who set the gebeurtenis.

**Linkable from anywhere means four things.** A URL (`/timelines/{slug}`, and
`?event=` to land on one gebeurtenis); a fourth card kind on a prikbord with a
fourth resolver and no name in the JSON (rule 19); an "Op de tijdlijn" row and
a "Zet op …" action on the artikel page, mirroring the landkaart's; and a
"Genoemd in" group, derived like every other (rule 26). A dossier gets a
Tijdlijn tab beside Prikbord.

**A frame with nothing in it stays shut — on a wall now too.** Round 8 shut the
empty frame on a notitie. Nick asked for the same on a gebeurtenis *and* on the
prikbord: an artikel with no cover used to open every card with a grey box
holding its soort's icon. `defaultShowImage(kind, hasPicture)` says no when the
caller knows there is no picture, and the "Foto tonen" button is where the
soort's icon waits. Creation-time only, as before: no wall was migrated, and a
card whose caller did not know (`undefined`) gets the old answer.

**Two bugs found on the way, both older than this round.**
`tests/unit/entry-origin.test.ts` imported `lib/entries/origin` statically,
which opened `./data/app.db` — the real one — before the test set `DATA_DIR`;
it passed on a checkout with no `./data` and failed on the second run, once
that file held the keeper it inserts. (On a machine with a real archive it was
inserting three dossiers into it.) Fixed by importing after the environment is
set, like the rest of the file. The second was in `LiveFieldsRoom`: a sheet
that joins a fields room *without* a snapshot (`state=""` — a speld's, and now
a gebeurtenis's) has an empty local document until the line answers, and the
rule-25 handover took that emptiness for "nobody has typed here" and seeded
the parent's text into it — which the server's copy then landed on top of.
Every opening of a note speld's sheet doubled its name ("ProefspeldProefspeld"
on the second, three copies on the third). The handover now waits for
`synced`; `tests/unit/live-field-handover.test.ts` has the case. Existing
spelden whose names were doubled this way need a hand: nothing rewrites them.

**Not done, on purpose.** No dragging a gebeurtenis along the axis (the date
form is the one road, so a moment cannot be nudged by a slip of the hand). No
durations — a gebeurtenis is a moment; "from … to" would be a second column
and a bar, and nobody has asked. No crop on a gebeurtenis's picture (it fills
its frame). No `timeline:{id}:fields` room for the name and description — the
settings sheet saves with a button, like a landkaart's. Field rooms and
existing spelden with a doubled name are not repaired by the code.


## Round 10 — 6 September 2026: de tekenlaag (§33)

Nick asked for free-hand drawing on prikborden, landkaarten and tijdlijnen: a
simple brush with colours and sizes, a gum, everyone able to rub out everyone
else's lines, the strokes *behind* the cards, and a Keeper's switch per wall,
map and axis that stops all drawing universally. Eight questions were put to
him first and the answers shaped everything below: a **pixel-precise** gum
(not stroke-at-a-time); drawing for **everyone who may see** the thing (not
only who may edit); the switch **freezes** what is there rather than hiding or
wiping it; a **fixed row of eight** colours; on a tijdlijn ink **sticks to the
years**; a **potlood button** that stays on until Esc; strokes **anonymous** on
screen; Ctrl+Z, a Keeper's wipe and pen pressure in, an eye to hide the layer
out.

**A stroke is a record, and the gum is a stroke.** The pixel-precise gum was
the one answer that could have made this hard: cutting strokes in two means
geometry, splits that two people make at once, and a merge that is no longer
"append". Instead a gum is a stroke with `mode: 'erase'`, painted with
`destination-out`, and everything is painted in the server's time order — so
a gum takes away exactly what was under it when it was made, and a line drawn
afterwards sits on top again, which is what a real gum does. Nothing is ever
modified after it is saved; the merge is append, drop what is tombstoned, sort.
The cost is that erased ink stays in the row, invisible, which is why the layer
has a ceiling (2 000 strokes) and a Keeper's wipe, and why the message at the
ceiling says whom to ask.

**Seeing is the gate, and this is written down as an exception.** Every other
write in the archive asks `viewerCanEdit` (README rule 10). Nick's answer was
that a viewer without edit rights may draw and may rub out — the layer is a
shared scribble, not the work — so `lib/ink/service.ts` asks only whether the
viewer may *see* the prikbord, landkaart or tijdlijn. README rule 33 says so in
so many words, so that a future reader does not "repair" it, and
`tests/unit/ink-service.test.ts` asserts it from the side of a viewer the edit
dial shuts out.

**Its own table, its own key, its own line.** The first plan put the layer in
`boards.state` and in a column on `maps` and `timelines`. That would have made
every saved stroke a change to the prikbord (a pull of the whole wall for
everyone on it) and to the landkaart or tijdlijn (a `router.refresh()` of the
page for everyone watching it) — once a second while somebody draws. So the
layer lives in `ink_layers`, keyed by the thing's id, moves only `ink:{id}`
(gated like the thing it hangs on, in `lib/live/gate.ts`), and every one of the
three places pulls it through `useInk` on the site line. The board hub
(`lib/boards/live.ts`) is untouched; README rule 7 of §21 still holds.

**Frames are sight.** While a hand draws, the new points go out on the site
line every 60 ms as `ink` frames — the same idea as pointer frames — so the
others watch the line appear. A frame carries an id, a look and coordinates,
nothing about who; the save that follows the hand lifting is what makes the
stroke true, and a finished stroke is kept on the receiving screen ("settling")
until the pull brings the real one, so it never blinks out in between. One
pull when the line comes up closes the gap between the page's render and the
line being open (a stroke saved in that moment would otherwise be missed until
the next signal).

**Coordinates are the place's own.** A stroke on a prikbord is in board units,
on a landkaart in picture pixels, and on a tijdlijn its x is *seconds* and its
y a fraction of the stage's height — so a circle round 1887 stays round 1887
when the axis is shifted or zoomed, and still sits on the axis on a narrower
screen. Widths are stored in the same units (a tijdlijn's in screen pixels,
since the axis has no zoom in the cork's sense) and scale with the zoom like
the picture does. `InkCanvas` draws in screen pixels through a `project`
function the place hands it and knows nothing else; the saved part of the
layer is painted once into an offscreen canvas and copied, so a wall with a
thousand strokes is not repainted sixty times a second while someone draws.

**The hand.** The tekenmodus lays a transparent sheet over the stage that takes
the pointer; the cards, spelden and gebeurtenissen underneath get nothing, so
a drag draws instead of moving. Esc, the potlood again, or the Keeper's switch
going off under you takes it away. One pointer draws; a second one (a pinch)
abandons the stroke rather than drawing a line to wherever the second finger
landed — on a phone you pan and zoom with the potlood off. Pen pressure widens
the line (0.4–1× the chosen width); a mouse or a finger draws at 1.

**Undo is your own, this sitting.** Ctrl+Z in the tekenmodus lifts your own
last stroke by tombstone — the corkboard's rule, so a screen that still shows
it cannot send it back — and only the strokes of this tab-session, so a
reloaded page has nothing to undo. No redo. A viewer's Ctrl+Z is the ink's
even on a wall they may not edit; outside the tekenmodus it is the cards'.

**Not done, on purpose.** No shapes, no text, no straight lines. No layers per
person, no "only my strokes". No name on a stroke on screen (the row keeps the
account for the logbook). No eye to hide the layer for yourself. No export as
a picture (trivial later: canvas → PNG). No migration of anything: the table
is new and empty.


## Round 11 — 6 September 2026: gummen, draden, het volle scherm, de as (§34, §35), en wie er schrijft (§18b)

Seven things at once, and only two of them are new features. The rest are
places where an earlier answer had stopped being true: a gum with one size, a
draad with one thickness, an upload ceiling nobody could get under, a canvas
in a column built for prose, and — the one that runs through everything — an
account that was assumed to be one person.

**Three gummen, on the strip the brushes already had.** The single 22 px gum
was a compromise between rubbing out a stray line and clearing a corner, and
it was bad at both. Nick's numbers are 12, 24 and 48: each wider than the
brush of the same rank, because you erase a mistake rather than trace it, and
the widest takes a whole line away in one sweep. They live on the *same* three
dots as the brushes — with the potlood those dots are `INK_BRUSHES`, with the
gum they are `INK_ERASERS` — because a second row of dots wraps the toolbar on
a telephone and the two are never wanted at once. Three small things make the
strip honest about which of the two is in the hand: the eight colours dim while
the gum is out, the gum's dots are drawn as rings rather than discs (a disc is
ink you put down; a ring is ink you take away), and the group's name for a
screen reader changes from *Dikte* to *Gumdikte*.

Nothing on the wire changed, which is worth writing down because it is not
luck. A stroke's `width` was always a number clamped to 0.1–4000 in
`lib/ink/merge.ts`, never one of an enumerated set, and `/api/ink` never looks
at it at all — so every stroke drawn with the old gum still reads back as 22 px
and needs no migration and no special case. `ink-tool` in `localStorage` gained
an `eraser` index; a stored value from before it simply gets the middle gum.

**Four thicknesses and five kinds of draad, and no migration.** A wall of red
string all the same weight is a wall where nothing is emphasised. Four presets
rather than a slider (1.5 · 2 · 4 · 6.5, named *Dun · Normaal · Dik · Extra
dik*) because picking a thickness is a decision, not a dial, and *Normaal* is
exactly the 2 every board was already drawn with. The stored range is wider
than the presets (1–8, rounded to a tenth) so a value off the wire is clamped
rather than refused. Five kinds — *Vol · Streepjes · Stippels · Dubbel ·
Streep-stip* — stored as a key for the same reason a colour is: nothing a
client sends should end up inside a style attribute.

No migration, and none was needed: a board's state is one JSON blob normalised
on every read, so a board saved last month gets the defaults applied to it each
time it is opened and looks exactly as it always did.

Three things about the drawing were decided by a trap the colour fell into
once already (see "A string's colour is set on the element", above): a CSS
`stroke-width` rule beats a presentation attribute. So width and dash travel
as `--string-w` and `--string-dash` custom properties, and selection now
*adds* two units instead of replacing the width — a selected extra-thick string
must not go thin. The invisible hit path is the plain unbroken centre curve for
every kind, widening with the string (`max(18, width * 3)`), so a dashed thread
can be caught in its gaps as well as on its dashes. And a *dubbel* string is two
offset copies of the quadratic rather than a thin stripe knocked out of a thick
one — there is nothing to knock it out of, because the layer is transparent and
the gap would show the cork and whatever card is behind it.

Widths are **board units**, so a thread grows and shrinks with the zoom.
(The sentence that stood here — "deliberately unlike the tekenlaag, whose
widths are screen pixels: a piece of string is a thing on the wall, ink is on
the glass" — was wrong about the prikbord, and is corrected in Round 12 below.
Ink on a wall has always been in board units too, and always grew with the
zoom; the screen-pixel width was the *tijdlijn's* alone.) The string bar gave up
its "Sleep een uiteinde…" hint to make room (slepen still works, it was simply
the least useful thing in a bar that now holds a label, six colours, four
thicknesses, a kind and a delete), and between 768 and 1199 px it wraps
upward rather than pushing its delete button off the cork.

**Shrink rather than refuse.** The ceilings came down to 2 MB and 20 MB. On its
own that would have made the archive worse: a phone's photograph is three or
four megabytes, and a person handed "Die afbeelding is groter dan de limiet"
has no way to make the file smaller and no idea that they should. So the
browser makes it fit — `fitUpload` re-encodes to JPEG at 0.82, which alone
often halves a phone picture without losing a pixel, and only then walks down a
ladder of sizes (1 → 0.85 → 0.7 → 0.55 → 0.42 → 0.3), sending the first step
that fits so the picture keeps every pixel it can. It is throwing away nothing
anybody would have seen: the archive stores a 1600 px webp in the end anyway.

Two pictures are left alone on purpose. A **GIF** may be animated and a canvas
knows only its first frame, so a silently flattened animation is worse than a
refusal; an **SVG** has no pixels to shrink. Both get the ordinary sentence.

The shrinking sits at the single §30 gate — the one place the file dialog and
the clipboard both arrive at — and nowhere else, which is rule 30 doing exactly
the job it was written for: a second place that weighed a picture would be a
second wording for "too large". It is a courtesy in *front* of the ceiling and
never the ceiling: the server still weighs the declared size and the bytes that
arrived, and would refuse a browser that ran none of this.

The numbers themselves moved out of `lib/assets.ts` into `lib/upload.ts`.
`lib/assets.ts` opens the database and loads sharp, so a client component could
never import from it — and the browser needs the ceiling now. It re-exports
them, so every route reads them where it always did. Which ceiling applies is
the server's to know, so it travels down as `uploadLimitFor(me)` → `AppShell` →
`UiProvider` → `ui.uploadLimit`, and the sentence under the map field says the
reader's own number instead of a hard-coded one. The proxy line is
`client_max_body_size 25m;` (Apache `LimitRequestBody 26214400`) and the probe
climbs 1.5, 3 and 21 MB.

**Near-full-bleed, with a one-line header.** Nick's answer to "how much of the
screen should a landkaart have?" was: all of it bar a thin margin, with one
line of heading above it. Three things were eating that screen in plain sight,
and none of them knew about the other two — `.page-wide`'s 1200 px cap, the page's own gutter,
and a magic stage height that was a guess at what stood above it
(`.map-stage`'s `calc(100dvh - var(--tabs-h) - 12rem)`; the tijdlijn's was two
constants in TypeScript). `.page-canvas` undoes all three in one place: a
viewport-tall flex column that gives back half the gutter either side (a thin
margin, so the canvas's border still reads as a border rather than as the edge
of the screen) and stops at the tab bar plus `env(safe-area-inset-bottom)`.

**There was a fourth, and it hid behind the other three.** `.live-strip` — the
dot in the corner that says the line is open — is a `float: right` inside
`main.main`, and a `.page-canvas` is a flex container, which is to say an
independent formatting context, and a browser keeps one of those *clear* of a
float rather than letting it flow round. So the canvas was laid out beside the
strip in what was left: 26 px of column (the strip's 21.4 plus its 8 px left
margin, less its −3.2 right one) **and** both of the half-gutter negative
margins that had just been given back, on every screen and at every size. It
answers the same way the paddings did — by being named rather than guessed at:
on a page that is a canvas the strip leaves the flow altogether
(`.main:has(.page-canvas) .live-strip`, absolutely positioned in the column's
top-right corner, which `.main`'s own `position: relative` was already good
for) and `.canvas-head` reserves that corner with `padding-right: 2.5rem`. A
strip that has grown a word — "geen verbinding" — lies over the tail of the
description, which is what its own background is for.

The guessing is what made the old height fragile, so `.main`'s three paddings
are named (`--page-pad`, `--main-pad-t`, `--main-pad-b`) and the canvas
measures against them: change one and the canvas follows. `.page-canvas:last-child`
takes the bottom padding back, so a page that is *only* a canvas does not
scroll at all, while a page with the Keeper's tools after it keeps that padding
and puts them below the fold — right, because a landkaart is looked at far more
often than it is re-hung. `.canvas-head` is one wrapping baseline row (about
64 px against the old stacked block's 140), and the description is the first
thing to go under 768 px, where every line of it is a line off the canvas.

`MapCanvas` already measured itself. `TimelineCanvas` had `STAGE_H_DESKTOP =
460`, `STAGE_H_PHONE = 400` and an inline height, and now measures width and
height with one `ResizeObserver`. The measured height is used **exactly**,
unclamped in TypeScript, and that is the one decision in this half worth
defending: the ink canvas is drawn at those very pixels, so a floor applied in
the component and not in the CSS (or the other way round) puts everybody's
drawing out of register with the stage under it. The floor therefore lives in
`.timeline-stage`'s own `min-height` and nowhere else. Everything reckoned from
the old constant is reckoned from the measurement now, including how many lanes
of tags there is room for — never fewer than the three a short stage always
had, so a tall stage really uses its height rather than leaving it empty.

**And then the Keeper's switch came off the map.** The tekenlaag switch stood
in the canvas column, above the fold, where it is 132 px of *tool* on a
telephone — the difference between a map that has three-quarters of the screen
and one that has five-eighths. It belongs with the Keeper's other tools, so
`MapCanvas` portals `InkKeeperControls` into `#map-underfold`, an empty div the
map page renders between `.page-canvas` and `MapKeeperTools`. A portal rather
than a prop because the switch is wired to the canvas's own ink state and
moving the state would have been the larger change; put there after mount
rather than rendered where it stands, so the block never shows in the column
and then jumps out of it; and Keeper-only like the slot itself, so a player's
page is still nothing but the canvas and still does not scroll. The tijdlijn
never had the problem — its ink switch has always lived in the Instellingen
sheet, which is the same answer to the same question.

The numbers, because the whole claim is a measurement. A desktop stage of
1188 × 758 is 84% of the screen; a phone landkaart is 374 × 634, 75% of it,
where before the strip and the switch were dealt with it was 61.7%; a phone
tijdlijn is 374 × 574, 68%, the difference being the tab bar and the one line
of heading on a shorter screen. Nothing overflows sideways anywhere. And the
width has an invariant worth stating as one, because it is what says the strip
and the cap are really gone: **the stage is the main column less exactly one
page gutter** — the half-gutter margin on either side, and nothing else taken
off it.

Two things the tests taught. A new spec measures the whole claim
(`canvas-fills-the-screen.spec.ts`: most of the screen tall, the column wide
bar a margin, stopping *at* the tab bar on a phone, and nothing running off
sideways at any size — including a phone held sideways, where the stage's
`min-height` is more than the column has to give). And `placeAt` in
`maps.spec.ts` had to stop taking its fraction from the stage and take it from
`.map-world`: on a full-screen stage a fitted map leaves bare cork beside the
paper, and a tap there places nothing at all.

The prikbord is deliberately **not** in this round. `.board-viewport` still
carries its own magic numbers and should adopt `.page-canvas` when somebody has
the appetite to re-test the whole wall.

**A drag snaps to the gebeurtenis's own precision.** Round 9 wrote down "no
dragging a gebeurtenis along the axis (the date form is the one road, so a
moment cannot be nudged by a slip of the hand)". Nick asked for the drag
anyway, and the answer to the slip is not to refuse the gesture but to make it
coarse: a tag lands on a whole unit of **its own precision**, so an artikel
known only as "1931" steps a year at a time however finely the axis is ruled.
A drag must never invent a precision nobody has — that would be the archive
claiming to know the hour because somebody's hand was steady.

**The last drag wins.** Moving an artikel gebeurtenis rewrites
`entries.fields.date`, and editing that field moves every gebeurtenis of that
artikel on every tijdlijn. An artikel on four tijdlijnen therefore has one
date, the one the hand last put it on, and the other three tags follow — each
re-snapped to *its* gebeurtenis's precision and re-anchored to *its* tijdlijn.
The alternative was a per-tijdlijn moment, which is a second truth about when
a thing happened, and the whole point of §32 was that a moment is one integer.

Both legs go through one writer, `lib/timelines/moment.ts`, which moves rows
with plain drizzle rather than through `updateEntry`. Twice deliberate:
`updateEntry` calls into this module, so importing it back would be a cycle;
and `updateEntry` routes somebody who may see an artikel but not edit it into
`pending_edits`, which would have turned a drag by a person who *may* edit this
tijdlijn into a proposal against an artikel they were not editing. The
consequence is stated plainly in README rule 35 rather than left to be
discovered: **whoever may edit a tijdlijn may move an artikel's date through
it.** A module-level `busy` flag is what stops the two legs circling.

**The anchor fences the axis.** A tijdlijn measured finer than a day may say
which day it is *of* — "deze tijdlijn speelt op 3 oktober 1931" — as
`anchor_at` + `anchor_unit` (migration `0014_timeline_anchor`, null together,
always coarser than `scale`). It does two small total things. `applyAnchor`
overwrites every moment's components from the year down to the anchor's unit,
so a new gebeurtenis is asked only for its hour and minute and the rest is
printed as the fact it is. And the anchor is a **fence**, not a default: the
origin is clamped to its span and the zoom has a floor of one span in the view,
so 4 October cannot be panned or zoomed into sight. That was Nick's call, and
it is the right one — a tijdlijn *of* one night that will happily show you the
following week is not of anything. The same clamp is applied in the service,
because a fence that exists only on screen is decoration.

**And the fence is built on a ref, which is the fence and not a tidying-up.**
It was written the ordinary way — `fence()` a `useCallback` over `[span,
width]`, `moveView` a `useCallback` over `fence` — and the ordinary way was
wrong here. Both of those take a new identity the moment a tijdlijn is anchored
or the stage is measured, and by then `zoomAt` and `addEvent` have long since
closed over the *first* `moveView`: the one made on the first render, when
there was no span and no measured width, whose fence returns its argument
untouched. So panning was clamped and zooming was not, which is exactly the
shape of the bug — eight presses of the zoom-out walked an anchored tijdlijn
clean off its day and out to 22 sep – 15 okt, while dragging the same axis
sideways refused to leave it. Reading the span and the width out of a ref
instead makes `fence` and `moveView` stable for the life of the canvas, so
every caller, however old its closure, fences against the anchor *as it is
now*. What moves in the other direction is the effect that re-fences a view
already on screen: with `moveView` stable it has to name `span` and `width`
themselves, because they are what changed. The general lesson is worth keeping:
a callback that is captured once and called for ever must read the world it
guards, not the world it was born in.

**Placing is one click.** A double-click on the axis now hands the sheet a
finished moment, shown as a line of print with a *Wijzig* behind it rather than
an open form: you already said when, and the form is there for when the click
was not quite right. `?place=` reads the artikel's own date (or, failing that,
the tijdlijn's anchor) and simply puts the gebeurtenis down, folded open and
ready to be nudged.

**A canvas on a server-rendered page must ask for the page again after every
write.** `/timelines/[slug]` is a server component, so what the browser's own
Back button lands on is the RSC payload Next has cached since the moment that
URL was pushed. Every write on the canvas was a `fetch` plus a change to local
state — right for the screen in front of you, invisible to that cache — so
somebody who put a gebeurtenis down, opened the artikel behind it and pressed
Back found the tijdlijn as empty as they first found it, and reasonably
concluded that nothing had been saved. `addEvent`, `patchEvent` and
`removeEvent` therefore end with `router.refresh()`, which is what the
settings sheet had been doing all along; the rule is simply that the two have
to agree. Known and left for now: `components/maps/MapCanvas.tsx` does not do
this when a speld is moved, and has the same cache behind it.

**A radio's name is the word; the sentence under it is its description.** The
scale pickers in both tijdlijn sheets are a `<label>` wrapping a radio, a
`<strong>` with the word and a small line of hint — so the accessible name was
the whole lot. "Seconden — Tot op de seconde. De laatste twee minuten." is a
radio called *Minuten* every bit as much as the one above it, and "Uren — Tot
op het uur. Eén dag, één nacht." is one called *Eén dag*, colliding with the
anchor's own *Eén dag* two fieldsets down. The radios now carry `aria-label`
with the word alone and point at the sentence with `aria-describedby`. This is
not a concession to the tests, though it is what let `getByLabel` mean one
thing: a screen reader wants the choice announced and the explanation
available, in that order, which is the same thing the eye gets. The Dutch copy
on screen is unchanged.

Not done, on purpose: no ghosting of a drag in progress on other people's
screens (the drop is one PATCH and the change signal is what they see — a live
frame per drag is §8's pointer frames all over again, for a gesture that lasts
a second); no dragging between lanes, which are a layout result and not a
place; no dragging between tijdlijnen; no rubber-band; and
`convertEventToEntry` does not push its moment into the new artikel's date,
because a note becoming an artikel is not the same act as saying when it was.

**One window, one onderzoeker.** Everything above is small beside this one.
§18 gave an account a wardrobe and one karakter worn at a time, and that was
enough while one account meant one investigator. It stopped being enough at
the table it was built for: two players sharing a laptop, or one player
running two onderzoekers in two windows, and the archive filing all of it
under whichever costume was last picked.

So the choice moved off the account and onto the **browser window**. Every
window asks a player once — "Met wie ben je nu aan het schrijven?" — at the
first attempt to *type*, never on arrival, because somebody who opened the
wiki to look up a name should not be interrogated for it. `sessionStorage` is
exactly the lifetime the answer should have, and it travels on every
same-origin request as `X-Character`.

The header is never trusted. `lib/auth/author.ts` resolves it against the
fiches that account actually holds and it lands on `SessionUser.characterId`,
so not one route signature had to grow a parameter, and a forged header simply
writes as nobody in particular rather than raising. A Keeper always resolves to
null: a Keeper is always the Keeper, and now that is true of the wire as well
as of the wardrobe.

**Everything a player does is attributed, and nothing was backfilled.**
Migration `0015_character_attribution` adds a nullable `character_id` to
`entry_revisions`, `activity`, `audit_log`, `pending_edits`, `case_revisions`,
`board_revisions`, `map_pins` and `timeline_events`. Nullable and never filled
in, deliberately: NULL means "written before the archive asked" and keeps the
old display-time behaviour, so a feed from last month reads exactly as it read
last month, and everything from now on keeps its own name. `attributed()` and
`displayNames()` prefer the recorded id and fall through to the live lookup
when there is none.

One account may now appear twice in one feed under two names. That is the
feature, not a bug: two investigators at one table. It is also why the
revision-coalescing window — and the prikbord's once-a-minute revision — now
compares the karakter as well as the account. Coalescing on the account alone
would have quietly merged two investigators into one revision under whichever
name happened to be first, which is precisely the mis-filing this whole round
exists to stop.

**The gate is one line, in three kinds of place.** `requireAuthor` sits at the
top of every mutating handler under `app/api/` that a player can reach (the
Keeper-only ones pass it by definition) and answers a plain 400 carrying
`needsAuthor` — a *question*, not a failure, read once in the `fetch` patch
that already sees every request rather than at fifty call sites that each have
their own way of showing an error. The same rule reaches shared text through
one line in `admit()` in `lib/live/rooms.ts`, which drops `canEdit`: a player
with no onderzoeker may read a room and watch other people's carets and may not
type in it.

It is deliberately **not** in `lib/access.ts`. Rights there are per account,
and a Keeper never has a karakter, so every Keeper in the archive would have
failed the check. Three doors are open on purpose: `/api/characters`, which is
where a person *gets* an onderzoeker and where a gate would lock out exactly
the people it is meant to help; `/api/client-error`, because a browser that has
just thrown must still be able to say so; and the live and presence lines,
which are sight and not writing. `EventSource` cannot set a header, so
`/api/live/site` GET also takes `?as=<id>`, resolved by the same check and only
ever a name on a strip.

**A player may make their first onderzoeker.** The rule above, applied to
`POST /api/entries` as well, closes a circle round every new speler: they may
not write until they have an onderzoeker, and an onderzoeker *is* an artikel
somebody wrote. Until now the Keeper wrote it for them, which made the first
evening of a campaign wait on one person's keyboard. So
`requireAuthorOrFirstCharacter` lets a player who holds **none** create
artikelen — that route only — and tie one on. The exception is keyed on
holding none, so it closes behind them the moment there is a name to write
under; and it counts *visible* fiches (`listCharacters`) rather than tie rows,
so a fiche in the prullenbak cannot go on locking somebody out of the only road
they have. An artikel made this way records `character_id` NULL, which is the
honest answer: it was written before there was a name to put on it.

**Presence is a different question from a log, and it now answers per window.**
A log says what the Keeper *did* — one voice, one word, README rule 11 — so a
Keeper is always the Keeper's word there. A presence strip says *who is here*,
and a room full of identical "Keeper" arrows is not a name: two Keepers at one
prikbord could not tell each other apart, and neither could anyone watching
them. So `displayNames` was left exactly as it is and the live layer got its
own pair (`presenceNames` / `presenceNameOf`), where a Keeper is their account
name and a blank username falls back to the word. A page that needs both jobs
now builds two name maps where it used to build one; the maps and timelines
pages are the worked examples.

`presenceNameOf` was overtaken within the round by `windowPresenceName`, which
answers per *window* rather than per account, and every caller uses that one
now — otherwise a person playing two onderzoekers in two tabs would have stood
on the strip as one name twice. The per-account version is kept because it is
the honest primitive the window version is built on, and its own test is what
holds it.

**The order of two effects is load-bearing.** `AuthorProvider` sits *above*
`AppShell`, and calls `setWritingAs` from a `useState` initialiser **and** a
`useLayoutEffect`. The initialiser runs during that component's own render,
before any child renders; the layout effect runs before every passive effect in
the tree, including the one that opens the live line. Both are needed because
the window's answer has to be in the module box the `fetch` patch reads before
the first request leaves and before the `EventSource` is opened — otherwise the
first live line, and the name on the presence strip, carries the account's
default instead of this window's onderzoeker. Both writes are idempotent, which
is what makes React's Strict Mode double invocation a non-event.

And the account's `active_character_id` is deliberately **not** written when a
window answers. It is shared between windows: window B choosing would change
what window A paints on its next first render, which is exactly the confusion
the window-level choice exists to remove.

**A player with no onderzoeker gets a banner, not a locked door with no
handle.** Not a toast — gone before the person has worked out why the page will
not take a letter — and not a dialog either, because there is nothing to
answer. It stands at the top of every page inside the shell, says what is
wrong in one line, and points at the one thing they *can* do. Everything else
on the screen is switched off.

**The question is a sheet, so it is never asked from inside one.** This is the
part of §18b that took two goes. The gate has two doors and they are shaped
differently on purpose. `ask()` is for an editing *surface*: a caret lands in a
paragraph, the question comes up over the page, and the page is still there
when it is answered — nothing was held back, because nothing had started.
`ensureAuthor(then)` is for anything that would itself open a sheet, which in
practice means the two "nieuw …" roads. There the order is turned round: the
action is held, the question is asked alone, and the answer releases it in the
same commit that closes the question, so there is never a moment with two
sheets on the screen. Asked the other way about, the question arrived *on top
of* "Nieuw artikel", and Escape — which the blocking question rightly refuses —
went to the sheet underneath, closed that, and left the question standing over
a bare page. A window with nothing to answer (a Keeper, one that has already
chosen, a speler with no onderzoeker at all) runs `then` **synchronously**, so
the click that was going to open the sheet is not lost.

That fixes every road the app itself walks, and one road cannot be walked:
the archive's `needsAuthor` refusal arrives asynchronously, from a request
somebody started a moment ago, and it can land while any sheet is open. So the
primitive has to survive a pile whether or not we ever mean to build one, and
`lib/sheetStack.ts` is what settles the things two sheets had been sharing
silently. Escape and Tab belong to the top sheet alone — they used to belong to
all of them at once, because `stopPropagation` on a capture listener does not
silence the *sibling* listener on the same node (only `stopImmediatePropagation`
would, and that is a race over who registered first). So does the backdrop. The
scroll lock is taken by the first sheet to open and put back by the last to
close, where each sheet used to save and restore `overflow` for itself and the
first to unmount handed the page its scrollbar back underneath a sheet that was
still standing. And `z-index` counts up with the depth, because two portals at
the same one are ordered by the accident of which mounted first — before this
both backdrops sat at 60. The pile is module state rather than context: the
sheets are portals opened from providers at different heights and share no
parent, and the handlers read it at *event* time, where a render-time value is
already stale. No DOM in the module on purpose — the ordering is the part worth
testing and it is testable in a plain node (`tests/unit/sheet-stack.test.ts`).
The `n` shortcut joins in: it reached straight past an open sheet, because the
focus a sheet leaves behind is not a field and the "is somebody typing?" check
waved it through.

Worth writing down as debt rather than leaving to be discovered: the call sites
that stack sheets today now *survive* it, which is not the same as being right.
`MapCanvas` puts a confirm up from inside the speld-sheet (`removePin`) and
opens the new-artikel sheet from inside the new-speld sheet; `TimelineCanvas`
does the same with `removeEvent` and with the ink-clear confirm in its
Instellingen; `EventSheets` opens the new-artikel sheet from the
new-gebeurtenis sheet; `BoardCanvas` confirms the ink-clear from inside the
access sheet. `AddToCaseButton` is the one that already does it the right way
round. Turning the rest into ask-then-open is a candidate for a future round.

**Three gaps left open on purpose.** The "gezet door {naam}" labels on a
landkaart and a tijdlijn still re-derive per account, because the prop is keyed
by user rather than by pin or event — the rows now carry a `character_id`, so
this is a change to the props and not to the schema. An ink stroke still names
an account inside the layer JSON, which is what §33 always said it did (the row
keeps the account for the logbook; nothing is shown on screen). And
`updateEvent` / `updatePin` write no activity row at all, which is pre-existing
and unrelated to this round.

**What it cost the tests.** The existing e2e for presence passed for the wrong
reason: the seeded account is literally called *Keeper*, so "the account name"
and "the Keeper's word" were the same string. A new spec renames the word to
*Spelleider* first, after which the two claims can finally fail independently:
the feed row must say *Spelleider* with *Keeper* in its tooltip, and the strip,
the arrow and the hand on a card must all say *Keeper*. A feed row reading
"Keeper", or an arrow reading "Spelleider", is now a bug rather than a pass.
Several map and timeline specs had to
give their signed-up players an onderzoeker before they could write: a refusal
that is meant to be about *not being a Keeper* now meets the other question
first.

Two of the failures turned out to be product-shaped mistakes wearing a test's
clothes, and both are worth keeping as rules rather than as fixes.
`waitForURL('**/e/**')` is **already true** when the browser is standing on an
artikel, so the helper that makes three fiches one after another matched the
address it was on and handed back the previous path every time — every fiche
after the first was the first one again. A helper that navigates repeatedly has
to wait for the address to *change*, not for a shape it already has. And a gum
is a streek (§33): somebody who gums twice has two strokes on their own undo
stack, so the spec that gums twice presses Ctrl+Z twice before the undo button
is allowed to go dead. Asserting it after one press was asserting that the
second gum had never happened.

The rest was timing, and it has one house answer: do it again until it answers.
Two specs — round-6's "a card pinned from the artikel still asks about the
dossier" on a desktop, and `thumbnails` on a phone — failed once and passed on
a re-run, which is the same race in both cases: a page that has just navigated
is on the screen before React has picked its inputs up, and a `fill` that lands
in that gap is wiped by the render that follows. A person is far too slow to
hit that window; Playwright is not, which is why it shows up on one desktop run
in ten and never on the phone. So the e2e helpers gained `fillWhenReady` — fill,
wait a beat, and fill again until the field is still holding what it was given
— the counterpart of the press-it-until-it-answers loops the sheet helpers have
had since Phase 3. It is not applied everywhere on principle: on a field where
every change is a write, a second fill would be a second voorstel in the queue,
so a page that has already answered a click keeps its plain `fill`.

**Where Round 11 finishes.** 157 passed and 25 skipped across desktop and phone
against a production build (Round 10 finished at 137 / 21), 539 unit tests in 40
files (Round 10: 450 in 37), `tsc --noEmit` clean and `npm run build` clean.

---

## Round 12 — 6 September 2026: één brede indeling (§25), en inkt die met de as meegroeit (§33)

Two fixes Nick reported, and nothing else, on purpose. Round 11 was seven items
and ran to six hours; this one was scoped at two and about four, so that each
could be understood all the way down instead of patched at the surface. Both
turned out to be the same species of fault — **one thing measured in two units
at once** — which is worth saying before either is described, because that is
the shape to look for next time.

**"Op deze pagina" had not moved. The page had two shapes.** Nick saw the
outline back between the picture and the text and reasonably read it as the
round-7 layout being undone. It was not: there is one move in the history and no
move back. What there was is a hook and a stylesheet holding different numbers —
`WIDE` at 1024 px, the grid's `@media` at 1280 — so between those two widths
React rendered a rail the CSS had nowhere to put, and the page had a *second*
wide layout in which the outline stepped back under the infobox. The whole
argument, the arithmetic behind 1280 px and the assertion that was missing from
`round-7.spec.ts` are in the Round 7 chapter above, where the original decision
now lives as well.

The part worth keeping here is the diagnosis rather than the fix. Nobody
introduced a regression and nothing was moved back. Round 7 wrote its
`@media (max-width: 1279px)` exception into the stylesheet and left `WIDE` in
the hook at the 1024 px §22 had put there — so the page's shape was decided in
two files that had never been asked to agree, and one of them was updated. A
layout split between a hook and a stylesheet has this failure permanently
available, and the only defence is to name the pairing in both files, which is
now done in both files.

**A drawing on a tijdlijn was stretched by the zoom.** Nick: *"Op de tijdlijn is
het zoomen echt een probleem met de drawings. Die worden helemaal gestretched."*
A tijdlijn stroke was written in two spaces at once — its x an absolute moment
in seconds, its y a *fraction of the stage's height*. On the glass that is
`x·pxPerSecond` against `y·stageH`, and only one of those two factors is the
zoom. So a circle drawn round 1887 was an ellipse at every zoom but the one it
was made at, stretched horizontally by exactly the ratio of the two, and the
ratio is not small: a jaren-tijdlijn's zoom already spans 200×, and the whole
range from `MIN_PX_PER_SECOND` (a thousand years across a thousand pixels) to
200 px per second on a seconden-tijdlijn is nearly ten orders of magnitude. The
same mismatch squashed a drawing vertically on a telephone against a desktop,
because `stageH` is a measured height and not a shared unit at all.

**Nick's decision: a drawing grows and shrinks with the tijdlijn**, like ink on
a prikbord. The alternative — ink that keeps its size while the years slide
under it — is defensible for an annotation but wrong for a drawing: a circle
round a decade is a claim about that decade, and it has to stay round it and
stay the same shape. That needs both axes in one unit, and the only unit a
tijdlijn has is the second. Hence **format v1**: x is the absolute moment
(unchanged), y is *seconds from the axis*, the width is in seconds, and all
three are multiplied by the one `pxPerSecond` on the way to the screen. One
scalar on both axes and on the thickness is a similarity, so every angle and
every ratio survives every zoom, the drawing no longer knows how tall the stage
is, and the gum stays exactly over what it took away.

The arithmetic is a new pure module, `lib/timelines/inkSpace.ts` — `projectInk`,
`inkFromScreen`, `inkWidthScale`, `TIMELINE_INK_FORMAT` — with no React and no
canvas in it, so `tests/unit/timeline-ink-space.test.ts` (16 tests) can pin down
the shape of a drawing without a browser. That is where it belonged anyway: it
sits beside `time.ts` and `moment.ts`, the other two pure pieces of a tijdlijn.

**Old strokes are not rewritten, and the flag rides on the stroke.** Rule 33
says a stroke is immutable once saved and the merge is append, sort and
tombstone; a migration here would be the first thing in this archive to edit a
saved stroke. It would also have to *guess*: converting a v0 y back to seconds
needs the `stageH` it was drawn at, which is not recorded and was never the same
twice — a telephone, a desktop and a rotated telephone are three different
numbers. So `v` lives on each stroke (`v: 1`, absent means v0), never on the
layer, and a tekenlaag holds both formats side by side for ever. `normaliseStroke`
copies it deliberately, because a whitelist that dropped it would read an old
stroke back as v0 — or a new one as v0 — and draw it in the wrong place for good.

**The seam is accepted and named.** A v1 gum drawn over v0 ink drifts apart when
the axis is zoomed, because the two are no longer in one space. It can only
happen to a drawing that was already on disk before this round, it is visible
only *while* zooming, and the answer if it ever bites somebody is a Keeper
wiping that layer — which is one click and already exists. Writing that down is
the point: an accepted seam that nobody has written down is just a bug waiting
to be rediscovered.

**The clamp was the trap in this round.** `INK_MAX_WIDTH`'s 0.1–4000 is a fence
around a number of board units or picture pixels, and it is nonsense around a
number of seconds. A 3 px brush at the finest zoom is 0.015 s, which the 0.1
floor would have fattened to twenty pixels on the glass; the same brush at the
coarsest is about 10⁸ s, which the 4000 ceiling would have shaved to something
invisible. Three decimal places are equally meaningless at 10⁻². So v1 has
bounds of its own (`INK_V1_MIN_WIDTH` 1e-6 … `INK_V1_MAX_WIDTH` 1e12) and keeps
six *significant figures*. And the same treatment had to reach `readInkFrame`,
not only `normaliseStroke`: a frame is what everybody else's screen draws while
a hand is still moving, so a v1 stroke read back through v0 bounds would arrive
twenty pixels thick and snap to its real size the moment the hand lifted.

**`InkCanvas` still knows nothing about places, which is what made this cheap.**
It was already given a `project` from the place; it is now also given each
stroke's `v` as an opaque third argument, and `widthScale` may be a number (one
rule for the whole layer) or a function of `v` (a layer holding two formats).
`BoardCanvas` and `MapCanvas` were **not edited at all** and still compile,
because a function of two parameters satisfies a type of three and a number
still satisfies the union. A component that had learned what a tijdlijn is would
have had to learn what a prikbord is too.

**Which corrects something Round 11 wrote down.** That chapter says the
tekenlaag's widths are screen pixels, "a piece of string is a thing on the wall,
ink is on the glass". That was never true of a prikbord: `useInk` stores
`screenWidth / widthScale` and `BoardCanvas` passes `viewport.zoom`, so ink on a
wall is in board units and has always grown with the zoom exactly as a draad
does. Round 10 had it right — "widths are stored in the same units … and scale
with the zoom like the picture does" — and the tijdlijn's screen-pixel width was
the one exception, because `widthScale` there was the literal `1`. After this
round there is no exception left: on all three surfaces a streek is in the
place's own units and grows with the view.

**The test that could not have caught it.** "a tijdlijn takes ink that sticks to
the years" pans the axis and reloads the page, and neither can see this bug: a
pan leaves `pxPerSecond` alone, and it is the *only* factor that differs between
the two spaces. It zooms now, and asserts the two things v1 promises — the
y-extent grows with the axis, and the aspect ratio holds (a ratio because
zooming about the middle of the stage also moves the drawing, and a ratio is
blind to that). A second spec draws a line, gums across it, zooms out and
asserts that the share of the line that is gone is the share that was gone
before — which is the gum's *width* being in the same space as the ink, and
would drift the moment it was not. Both were proved by reverting to v0 and
watching them fail, which is the only way to know a regression test regresses.

**Where Round 12 finishes.** Deliberately small: one new pure module, one new
unit file of 16 tests, a new column-order assertion at two widths in
`round-7.spec.ts`, and two zoom assertions in `ink.spec.ts` — plus the two
comments that had been contradicting the code they stood on. No migration, no
new dependency, no schema change, and nothing on the wire that an old client
could not read. The suite figures belong with the round note for this round in
the Claude project, where they are the number the full run actually produced.

## Round 13 — 6 September 2026: zeven dingen (§38, §39, §40, §41, §18c)

Seven items from Nick, in one go. He was told what it came to before it started
— about twenty-seven hours, three of the seven a round on their own — and asked
for all of it anyway, on the reasoning that the four small ones are worth
nothing separately and that the two map items are one item pretending to be two.
That is his call to make and it is written down here because CLAUDE.md §2 exists
precisely so it *is* his call: the size goes next to each line, and then the
person paying for it chooses. Eight agents built it in four waves, none of them
allowed to touch these four documents; this chapter is the fold-in, checked
against the code rather than against what the agents said they did.

Five of the seven earned a numbered rule: **38** the typed infobox, **39**
spelden that stand for landkaarten, **40** a landkaart's own dials, **41** a card
that can be made bigger, **42** (§18c) who hands out an onderzoeker. The other
two — the "nieuw artikel" button in a dossier, and everybody landing on the
reading face — are a button and the *removal* of a rule, and neither wants a
number: the second is an amendment to rule 18 and to the Phase 8 chapter above,
where it is written down as an amendment rather than as a contradiction.

**A dossier had no visible way to make anything.** The box at the top of a
dossier said "Voeg iets toe aan dit dossier…" and was a full-width unlabelled
input, which on a page of cards reads as layout rather than as a control. The
road to making something new existed but only *after* you typed — it was the
last suggestion under the box — so the one thing a fresh investigation needs
most was invisible until you had already guessed it was there. The box is half
width now in a `row-wrap` with a `btn-primary` beside it, and the two are
deliberately different sentences: **the bar attaches something that exists; the
button makes something that does not.** The button's words are built from
`words.entry` and `words.case` (rule 8), never typed.

One asymmetry in there is on purpose and looks like a bug. The button omits
`onCreated`, so the sheet lands you on the new artikel; the "'X' aanmaken"
suggest-row keeps it, so the new thing is attached and you stay on the dossier.
The difference is where the answer belongs: you typed into a box *on this page*,
so the result belongs back on this page — where a button that says "maak" should
end up where the thing is. And the placeholder string is byte-identical on
purpose: five e2e specs locate that box by it, and a copy change would have been
five unrelated test failures in a round that already had enough.

**Nick's decision: everything scales with a card.** A card on a prikbord can be
made bigger — 50% to 500%, one number and not one per axis, so a card zooms like
a photograph rather than reflowing. The border and the shadow scale with it,
which was the question actually asked, and the answer is that the wall's own
zoom has always done exactly that to a card's border: a card at 200% should look
like the same card seen at 200% zoom, and a magnified photograph magnifies its
frame. The alternative — a hairline that stays a hairline — makes a big card
look like a different kind of object.

The interesting part of that feature is not the size, it is the **seam**. A
scaled card is painted with a CSS `transform`, and a transform grows a box about
its *centre*, so `card.x` stops being the card's corner the moment the scale is
not 1. Every piece of geometry on that wall reads `card.x` — the hit test, the
marquee, "Alles in beeld", `freeSpotNear`, the held-by overlay someone else's
hand draws, `headOf` where a string ties, the grip itself — and each of them
would have been subtly wrong in its own way. So `cardBox(card)` is the one place
allowed to work it out, everything goes through it, and at scale 1 it returns
the old numbers to the pixel. The same slip in a second place: the crop divisor
needed `card.scale` beside the board's zoom, or dragging the picture inside a
250% card moved it two and a half times too fast.

Two controls, and the second one is the point. A corner grip is the natural way
to resize something and a phone has no drag to spare — the board already turns
dragging off there — so the four presets in the inspector (Klein · Normaal ·
Groot · Extra groot) are not a convenience, they are the only road on a
telephone. No migration: board state is one JSON blob normalised on every read
(rule 5's §5), so a card with no `scale` reads back as 1 and always will.

**A punaise's label had been lying.** Clipped at 76 units with an ellipsis and
no tooltip, so "de man met de grijze jas" arrived as "de man met…" and nothing
on the wall said the rest existed — a note taken during play, silently truncated.
The tag wraps now and the pin grows downward, capped at 132 so a long label does
not lay a banner across the cork. The wrap is *estimated*, in a pure module,
which is a compromise worth naming: `lib/boards/merge.ts` has no DOM to measure
against and must not grow one. It guesses the line height generous (18 against a
painted 15.1) because guessing short is the dangerous direction — the whole
document reasons in `cardSize`, and a tag that paints taller than the model says
leaves gaps in the geometry that nothing knows about.

**Everybody lands on the reading face, and the setting is gone.** The Phase 8
chapter's landing rule — "a Keeper writes the archive, so a Keeper lands in
bewerken" — was a sentence about a job, not about a visit. A Keeper reads the
archive far more often than they write it, and the account setting that was
supposed to answer that was a thing almost nobody found. So the whole dial goes:
`ARTICLE_MODE_CHOICES`, `articleModeFor`, `cleanArticleModePref`,
`ArticleModePref`, `ArticleModeForm`, `setArticleModeAction`. `mode.ts` is now a
paragraph of prose and a two-word type.

Nothing about rights changed, and it is worth saying why not: the toggle was
always rendered for *every* signed-in viewer (`canToggle` is `Boolean(viewerId)`),
so a player who may only propose could always open the editing face and always
had their changes travel as proposals. The face was never a permission.

`?new=1` is the only override left, and removing the role fallback is what
turned it from a convenience into load-bearing. `UiProvider` pushed a new
**dossier** to a bare `/c/${slug}` and let the Keeper's role do the rest — which
worked for exactly as long as a Keeper landed in bewerken. It pushes `?new=1`
now, and `CasePage` reads it, so making a dossier still puts you in front of the
form you just asked for. The column `users.article_mode` stays on the table,
unread, with a retirement comment on it: this repo never edits an old migration,
and SQLite's `DROP COLUMN` on an indexed table is fragile for no gain.

What it cost the tests: **nine e2e specs** needed an `editArticle()` or
`editCase()` inserted before they could type — the helpers already existed from
Phase 8, which is the tell that this reverses a Phase 8 decision rather than
inventing a new problem. A tenth (`round-6`) asserts the opposite, that reading
shows neither the add-box nor the new button.

**Nick's decision: the larger of the two field-type options.** The infobox could
have had three new kinds and nothing else, in about an hour. He took the bigger
one, and it is the right shape: the kinds are the visible half, and the gate is
the half that makes them mean anything. Without it a `number` is a suggestion —
`updateEntry` merged whatever arrived into `entries.fields`, so a hand-rolled
PATCH or a client that dropped `field.whatever` into a live room could store a
key and a shape the archive has no word for, and the new kinds would have been
three more shapes nobody was holding to.

The gate is pure, and it sits at the single `updateEntry` / `createEntry` seam
so that one check covers every door — the artikel page's autosave, the §21
fields room (whose `field.*` sweep out of the Yjs document is precisely the road
that could invent a key), an approved voorstel, the roads that change a soort.
Two decisions inside it are the ones to remember. **A key has two sources**:
`entry_types.fields[].key`, and every hand-filled `links` block's own key. A
gate that knew only the first would have quietly emptied every hand-filled list
on every artikel on its next save — a data-loss bug that would have looked like
a UI bug for a week. And **a refusal is silent in a live room and named on a
PATCH**: a CRDT handed a 400 resends for ever, while a person saving a form
deserves to be told which key went nowhere, so the PATCH answers 200 with
`rejectedFields` beside the saved artikel.

Nothing stored is destroyed by any of it. Only the incoming patch is filtered,
so a field taken away in Beheer → Soorten keeps its value and brings it back
when the field returns — `TypeEditor` has always promised that — and a *retype*
is not a coercion: a `text` that becomes a `number` leaves the old `"veertien"`
exactly where it was. Two writers stay outside the gate deliberately and are
commented as such: `writeEntryDate` (§35's one writer, which would be a cycle
through `updateEntry` and would turn a drag into a voorstel) and
`restoreRevision` (putting a version back is meant to be exact, not corrected).
The one road that deletes is the new **"Oude waarden"** panel in Beheer →
Soorten, which counts what is still stored under a key the soort no longer has,
per key, and asks before it wipes — because the courtesy of keeping orphaned
values was also completely invisible, and a Keeper who renamed a field twice had
no way to know the archive was carrying the first two.

Three kinds, each with a small decision in it. **Getal** stores a real number
rather than the text of one, so a page can print it in Dutch and a sort could
one day compare it. **Ja/nee** is a real boolean and nothing that resembles one
— not `1`, not `"ja"`, not `"true"`, because a page that had to guess which of
those counted as yes would guess differently in two places — and on the reading
face `true` prints "Ja" while `false` prints **nothing at all**, which follows
rule 18: an infobox lists what is so, and "nee" is the empty answer, not a fact.
**Meerkeuze** drops a member that is off the Keeper's list and keeps the rest,
following `entry_links` rather than `select`: taking an option away in the type
editor must not start refusing every save of every artikel that still names it.

**A Datum stays free text.** This one was decided against the obvious: a native
date picker is right there, and it would forbid "oktober 1934" and "ergens in de
zomer", both of which are dates somebody means in a 1930s archive. §35 depends
on the field keeping exactly what was typed — `writeEntryDate` puts `formatWhen`
output in and `parseDutchDate` reads it back — so a picker would have broken the
round trip as well as the prose. What the field gets instead is a quiet hint,
after the box is left, saying that a tijdlijn will not be able to place what is
in it. A hint, never a refusal.

**Nick's decision: landkaarten need dials before landkaarten can be nested.**
The two map items arrived as two requests and were built as one, in that order,
because the second is unsafe without the first. A landkaart had **no `view_mode`
at all** — the one thing in the archive with no dial — so every signed-in person
saw every map, a plattegrond could not be kept back until the players found the
house, and `resolveBoardMaps` had been carrying a `_viewer` argument it never
used. A speld pointing at another landkaart, built on top of that, would have
been a second way to publish the name of a map the Keeper was keeping back.

The defaults are the whole of the migration's argument. `view_mode = 'all'`, so
**every landkaart already hanging stays exactly as visible as it was**: a dial
nobody has touched must change nothing, and a migration that hides work people
are already using is an outage with a version number. `edit_mode = 'private'`,
because §19 has always said only a Keeper renames, redraws or takes down a
landkaart and every map's owner is a Keeper — so the dial writes an existing rule
down rather than loosening it, where `'all'` would have handed every player the
rename and the delete. `access_grants` needed no new table; it has been one table
for every kind since 0005.

What the round actually cost was the *finding*: thirteen reads across five
modules had to be tracked down and given the viewer — the shelf, the map's own
URL, board cards, "Genoemd in", the fields room, the tekenlaag, the two
`…ForEntry` lookups. That is the lesson worth having as rule 40 rather than as a
war story: a new kind of thing gets its `visible<Thing>Condition` on the day it
is built, applied to every read, with a `viewer` argument that is **required and
not optional**. An optional viewer is how a dial goes missing for four rounds,
and a `_viewer` nobody uses is the tell that it already has.

**A speld may stand for a landkaart, and cycles are allowed.** One column,
`map_pins.target_map_id`, never a second meaning for `entry_id` — the same
separation a card on a prikbord already keeps. Three decisions in it. The
target resolves through the **viewer's own** `visibleMapCondition`, in the
join's `ON` clause, so a speld to a map you may not open is absent rather than
stamped: this is the sight rule, and the whole reason the dials came first. The
speld's **name is read from the target on every read and never stored**, so a
rename travels — the same reasoning as rule 23's "stored short, printed long".
And **only the self-pin is refused**: A→B→A is not a cycle bug, it is the way
back up, the speld on the harbour map that returns to the island, and nothing
renders recursively — navigation is a click and `listPins` is one level deep.
A speld on itself is refused only because it opens the page you are on.

Two smaller shapes went with it. A tap on such a speld opens the **sheet**, not
the other map, because everything a speld has — "gezet door", the drag hint,
"weghalen" — lives in the sheet, and the button inside it is the road; that also
makes it word for word the entry speld's behaviour. And `listMapsPinningMap`
gives the chip in the other direction ("Op de grotere landkaart: Zeeland"),
derived and behind the same condition, because a plattegrond with no way out is
a dead end and a phone does not always have a Back button. Dossier and tijdlijn
spelden are deliberately out of scope: this is one column, not a polymorphic
target, and the moment it is two the column has to become a pair.

Fixed in passing, and it belongs to that chip: `MapCanvas` now calls
`router.refresh()` after a speld is **created** and after one is **removed**.
Walking down a landkaart speld and coming back up is a navigation, and the RSC
payload the browser held was from before the speld existed — so the road §39
had just built ended on a page that did not have the door on it. A speld that
has merely been **moved** still does not refresh; that gap is real and stays
named in CLAUDE.md §5 and §8, narrowed rather than closed.

**Nick's decision: the Keeper hands out onderzoekers, but nobody waits to
start.** A speler who could tie any fiche they can see to their own account
could give themselves a second, a third, the NPC in the next dossier, and the
archive would go on printing each of those names as if the Keeper had meant it.
Casting is a decision about the table. But the door round 11 opened stays open —
a speler holding **nobody** may still make their first onderzoeker and tie it on
— because an onderzoeker *is* an artikel somebody tied on, and closing that too
would leave every new arrival waiting on the Keeper's keyboard for their own
beginning. This **narrows** rule 36's exemption; it does not reverse it, and the
exemption is unchanged in its own terms: keyed on holding none, so it shuts
behind them.

Both halves ask the question the same way on purpose — `listCharacters`, the
fiches this person can actually see, never a count of tie rows — because a fiche
in the prullenbak leaves its knot behind, and a knot to a fiche nobody can see
must not be what locks somebody out of the only road they have. One unit test
runs both gates over the same people so they cannot drift apart later. The
Keeper's screen is the account list in Beheer, which is where the `userId` that
`whose()` and `addCharacter` have always accepted is finally sent from: the
argument had existed for rounds with no screen behind it.

**One thing here was the building agent's judgement, not Nick's instruction**,
and it is flagged rather than buried: `removeCharacter` is Keeper-only. The
argument for it is real — a player who could untie their last onderzoeker would
be back at "holds nobody", which is the one state that opens the door above, so
the self-assignment road would never actually close, and you could take one off
and put a different one on as often as you liked. But nobody asked for it, and
taking a karakter *off* in the sense a player means it is `setActiveCharacter
(null)`, which is untouched and still theirs. If it costs more than it buys it
is one line.

**The autosave patch flattened the infobox, and only somebody else could see
it.** Found by the fix pass at the end of this round, and it is the one failure
of the eight that was the product's rather than a spec's. `useAutosave` collects
changes for 800 ms and merged them with `{ ...pendingPatch.current, ...patch }`.
That is exactly right for a name, a body or a cover — one value, and the second
answer to it is the answer — and it was wrong for `fields` from the moment the
infobox held more than one box. Filling in a Getal and then ticking a Ja/nee
inside one window sends `{ fields: { tonnage } }` and then
`{ fields: { vermist } }`, and replacing the bag threw the Getal away before it
had ever been sent: **one PATCH went out carrying only the last box anybody had
touched.** The editing face still looked correct, because it renders its own
state — the loss showed on **somebody else's screen**, which is why no existing
test caught it and why the new typed-fields e2e did.

The principle worth recording is the one that decides which keys get the new
treatment: **`fields` is a bag of independent answers, so two boxes filled in
one window are two answers and not two versions of one; every other patch key
still replaces, deliberately, because a body or a cover is one value and the
second answer to it is the answer.** The fix is therefore an opt-in and not a
deep merge: `mergePatch(waiting, arriving, mergeKeys)` — pure and exported, so
the rule can be read and tested without a component around it — merges a key
named in `mergeKeys` one level deeper when both its old and its new value are
plain objects, and leaves every other key replacing. `EntryView` passes
`mergeKeys: ['fields']`, which is the whole of the list so far. The merge stops
at one level on purpose: a list *inside* the bag still replaces, or unticking a
Meerkeuze option would never reach the server — `tests/unit/autosave-merge.test.ts`
holds that case among its seven.

This is the twin of §38 and belongs beside it. The gate says **what** may be
stored; `mergeKeys` says **that all of it arrives**. A gate is no use on a patch
that has already lost half the infobox on the way to it.

The other three causes behind those eight failures were the specs' own, and each
is now a bullet in CLAUDE.md §6 rather than a story here: the "'…' aanmaken" row
of a suggest list is on screen before the real suggestions are, so a
`.suggest-item` filtered on the name you typed picks the *create* row;
`?new=1` lands on the editing face, where the name is `#entry-name` and there is
no heading to assert on; and a bare `getByText` can match the side menu's hidden
copy of a karakter's name exactly as a bare `data-testid` has always been able
to. Rule 37 said it first and this round said it again — a spec that fails is a
wrong sentence about the product about as often as it is a race.

**Where round 13 finishes.** Two migrations (`0016_map_access`,
`0017_pin_targets`), one new pure module (`lib/entries/fieldValues.ts`), one new
visibility module (`lib/maps/visibility.ts`), four new unit files
(`field-values.test.ts`, `map-visibility.test.ts`, `map-pins.test.ts`, and
`autosave-merge.test.ts` from the fix pass), one unit file deleted
(`article-mode.test.ts`, whose subject no longer exists), and no new dependency.
Nothing on the wire an older client cannot read: a card with no `scale` is a
card at 1, a speld with a null `target_map_id` is the speld it always was, and a
landkaart with `view_mode = 'all'` is the landkaart everybody could already see.

## Round 15 — 6 September 2026: het web (§43)

One item from Nick, and a big one: *"een reference viewer, zoals Obsidian of
Unreal — in één oogopslag zien wat allemaal verbonden is aan het ding waarnaar
je kijkt, met een diepte, en lijntjes die zeggen hóe."* He asked for the
questions first, and answered twelve of them before a line was written; the
answers are the shape of what was built, so they are the shape of this chapter.

**Where it lives: on every page, and on one page of its own.** An artikel, a
dossier, een landkaart, een prikbord and een tijdlijn each carry a
*Verbindingen* button (`ConnectionsLink`) that opens `/web?focus=<kind>:<id>`
with that thing in the middle; the hoofdmenu has *Het web*, the whole archive.
Nick chose both over either — a local graph you reach from what you are reading
is the everyday tool, and the whole web is the thing you show a new player. The
menu entry is desktop-only: nine tabs do not fit a phone (§32's arithmetic
leaves LANDKAARTEN exactly enough at eight), and on a phone the whole web is a
search box anyway — five hundred knots on six inches is never legible — while a
focus is drawn, with the panel as a sheet.

**Two shapes, one renderer.** With a focus the web is drawn in **columns**
(Unreal's shape): the focus in the middle, what points at it to the left, what
it points at to the right, one column per step, ordered by barycentre so the
lines cross less, and a column past forty rows folded into "… nog n" that a
double-click unfolds. Without a focus — or on request, the *Web* button — it is
**organic**, a force-directed web (Obsidian's shape), which is the only shape
that makes sense for the whole archive because it has no middle. Both are
painted on one `<canvas>`; the DOM would have been five hundred elements and
two thousand lines stuttering on every hover.

**No dependency.** Nick was offered d3-force and a WebGL graph library and chose
neither, in keeping with a repository that self-hosts its fonts and hand-rolls
its icons. The simulation in `lib/web/force.ts` is ~300 lines and does three
things differently from the textbook, all on purpose: repulsion runs over a
uniform grid rather than a quadtree (simpler, and sufficient at this size),
**it stops at 300 px** (repulsion is what keeps neighbours apart, not what
spreads the web thin — with 1/d² to infinity a 560-knot web became a uniform
disc where no cluster could show), and a knot starts on a spiral seeded by a
hash of its id, so the same archive lays out the same way twice. Knots that
survive a change of graph keep their place, which is what makes a legend tick
or a depth step feel like the web *rearranging* rather than being redrawn.

**The depth is one stepper, 1 to 4, default 1.** Unreal has two (referencers and
dependencies apart); Nick chose one. At 500+ artikelen depth 3 is often the
whole archive, and above 4 nothing arrives that was not there at 4. A hard
ceiling of 600 knots (`WEB_FOCUS_NODE_LIMIT`) stops a hub at depth 4 from
shipping the archive twice; the page says so when it bites.

**Click chooses, double-click centres, a button opens.** A click shows the
panel — what it is, its picture, and every line into and out of it with the
*how* in the line's own colour; double-click makes it the middle; *Openen* is a
link. Hover lights a knot's neighbourhood and dims the rest, and puts the
phrase on each of its lines. Shift-click and a shift-drag box select several.
Nick's reason for choosing this over Obsidian's click-to-open: you leave the
web on every click, and the web is a place to *stay* for a while.

**After seeing it: the organic shape first, smaller labels, pictures on
request.** Nick's first look at a focus web was a ball of overlapping names —
labels drawn at 12–14 px *world* size grew with the zoom, cut long names to
"The missing body of…" three times over, and a five-knot web was packed as
tightly as a five-hundred-knot one. Three changes: a label is now a caption at
a constant 10 px on the screen whatever the zoom, on at most two lines, on a
slip of paper no wider than the words; the simulation spaces a small web out
(`ForceSim.optionsFor`: link distance 95 under forty knots, 60 under a hundred
and twenty, the tight constants above that); and the focus web opens
**organic** rather than in columns, with *Kolommen* one click away. Omslagen
inside the knots (and beside the name in a column) are a checkbox in the
legend, **off by default** — his own worry, that pictures make it busier, is
right for the whole web and wrong for a focus of ten, so it is a choice.

**Sixteen kinds of line, one colour each, and words on hover.** Every way the
archive already ties things together is a `WebEdgeKind`: the four from an
artikel's own words (genoemd in de tekst, a labelled relation, the infobox, a
sectie), four with dossiers, three on prikborden (a card, a notitie that
names, a draad), two on landkaarten, one on tijdlijnen, and two with karakters.
Ink for the written ones, the draad's red for prikborden, the speld's blue for
landkaarten, the folder's gold for dossiers, the axis's green for tijdlijnen,
violet for people; a dash says "a fact about it" rather than "in its text". The
legend ticks each on and off (remembered per browser), grouped, with a count,
and the word for a kind comes from `Words` so a renamed "artikel" renames the
legend. Labels on every line all the time was offered and refused — at depth
2 it is a cloud of text — and is a checkbox instead.

**Which things are knots.** Artikelen, dossiers, landkaarten, prikborden,
tijdlijnen; **karakters** as well, which are artikelen already, tied to a
dossier by the grant that puts their player on it (`investigator`) and to an
artikel by a *speler* infobox field (`player`) — Nick's addition, "karakters
kunnen ook verbonden zijn in de details panel". Loose notities on prikborden
are knots too, off by default: they are many and mostly say little. Two
deliberate limits, written down so they are not rediscovered as bugs: an
`investigator` line is drawn for *every* karakter a member holds, not only the
one they are wearing (the grant is per account, §17), and a draad with a loose
end or tied to a punaise is not a line.

**What the web may do: put a selection on a prikbord.** Nick's framing was
*"inspiratie voor de prikborden van de spelers"*, and of the three offered —
look only; a selection becomes cards; a selection becomes cards *and* draden —
he chose the middle. The lines do not come along because a draad is a claim the
investigator makes and the web's lines are the archive's; a wall that arrives
with eighty red threads already on it has been investigated by nobody. It is
the same road as *Op prikbord prikken*, and the wall's own question — *…en in
het dossier?* — is asked once for the batch, about the artikelen the web
already knows are not in that dossier (`filed` edges), and posts only those.

**Rule 1, by construction.** The graph is built per viewer: knots first, each
kind through the condition it already has, and a line only when both ends are
knots. Nothing this viewer may not open is in the answer — not as a MISSING
knot, not dimmed, not as a name — because "there is a dossier you cannot see
and it is about you" is the leak §24 and §27 already worried about, and a
web would print it in colour. The unit test asserts the hidden thing's *name*
is absent from the serialised JSON; the e2e test does the same as a player.

**Live, the cheap way.** The page fetches the whole visible graph once and
slices it in the browser (`focusSlice` is the same function the API runs), so
depth, legend and a new middle are instant. It watches the five list keys and
refetches, coalesced to once per 1.2 s, so a card pinned in another window is a
line here a moment later — without `router.refresh()`, which would re-render a
page that holds nothing.

**A second look, with a UX eye.** Four questions, four answers, all yes: a
knot has the **shape of its kind** (round artikel, folder with a tab, square of
cork, diamond for a landkaart, pill for a tijdlijn; a karakter a dashed second
ring) so what a thing is reads without colour and without zooming, and the
column view carries the same silhouette where its stripe was; the panel groups
a knot's lines **by kind of tie** — the legend's own groups, in the line's
colour — with a ← → ↔ per row for the direction, because "in which dossier"
is the question and the direction a detail; a **trail** of the last five
middelpunten (Terug, and a row of chips) lives in the tab and nowhere else; and
the legend **folds away the kinds that are not in this web** under one line,
so a small web has a five-row key rather than a sixteen-row form. Three
smaller things came with it: a phrase sits sixty percent of the way from the
lit knot to its neighbour, off the knot's own name; a depth step re-fits the
drawing; a first visit gets one card on how to read it, gone after a click and
remembered. On a phone the zoom buttons are gone (pinching is the zoom) and
the panel above twelve rows gets a filter box.

**Not done, and named.** Labels at depth 2 in columns are readable only after
zooming in; that is inherent, and the fold at forty rows is the mitigation.
The organic web on a random archive is a hairball — a real archive has hubs and
clusters and looks like one; the seeded demo does not. A karakter's *activity*
(every revision, card and speld with its `character_id`) as a line was offered
and not chosen; it is a fifth violet kind waiting on a decision. Keeper-only
ghosts for the Keeper (see what a player would *not* see) were not asked for.

## Round 17 — 7 September 2026: het web ademt (§43)

One complaint from Nick, with a screenshot of a filled archive (round 16's
`seed-wereld`, fifteen artikelen per soort): the web and anything more than one
step deep were "kleurenkots", low framerate, unreadable, and the knots sat in a
clot he could not move — a dragged knot sprang straight back. He likes the colour
code and said so; nothing about which colour means what changed.

**Why it clotted, and the three knobs that fix it.** Every spring pulled with the
same strength (0.4), so a hub with thirty lines pulled thirty times as hard as
anything pushed back, and repulsion (`90/(d²+60)`) was a fraction of one spring.
Round 17 divides a spring by the smaller degree of its two ends — d3's
`1 / min(count)` — so thirty lines on a hub add up to about one; puts a hard
collision floor of `r + pad` round every knot (`pad` is room for a label) that is
resolved as a *move*, because a force is scaled by alpha and a cooling web let
knots drift back together; and raises repulsion and link distance for the large
web. Radius was `4.5 + 2.4√degree`, cap 22; in a filled archive nearly everything
is a hub, so nearly everything was forty pixels wide. Now `3.5 + 1.6√degree`,
cap 14, and the middle alone may reach 20.

**Rings, then bands.** Nick chose "ringen + rustige rand" for depth ≥ 2. The first
cut pulled each depth to a circle wide enough for its knots at 64 px of arc each;
measured on the seeded archive, depth 2 wanted a radius of 1436 and sat at 420,
because 141 knots on one circumference is a radius every spring fights. The
second cut is what shipped: each depth gets an **annulus** with enough *area* for
its knots, a 70 px gutter between annuli, and the pull acts only on a knot that
has left its band — inside it the springs and collisions arrange things as they
always did. The gutters are shaded a shade darker on the paper and carry
"1 stap" / "2 stappen", so the steps read without a legend. In the whole web,
which has no middle, there are no bands.

**A dragged knot stays.** Options offered: pinned where dropped, or Obsidian's
gentle spring-back. Nick chose pinned. `ForceNode` gained `pinned` beside `fixed`
(a hand on it); the sim moves neither. A pinned knot wears a speld; a tap on it
lets that one go, the toolbar's "n losmaken" lets all go. Drag reheats to 0.12
instead of 0.25, so the far side of the web no longer bobs on every drag.

**The rustige rand.** A line between two knots that are both two or more steps out
says nothing about the middle, and there are hundreds of them at depth 2. At rest
they are drawn at 0.12 alpha, in their own colour; on hover full. In the columns
the same rule applies to a tie inside one column, and to lines into a fold row —
a hundred lines landing on "… nog 100" made a black fan. The column limit went
from 40 to 28, and a column fit never goes below zoom 0.45: a column of needles
is worse than a column you scroll.

**Names.** `showLabel` used to fire at `zoom ≥ 1.25 || r·zoom ≥ 15`, and `fit()`
zooms an organic focus web to 1.6, so a focus web that fit the window labelled
every knot, on a paper slip, with no collision test. Names are now a pass after
the knots: sorted by rank (middle, chosen and hovered, lit, hubs, the rest), a
name is skipped if its box would sit on another name or on a knot (the middle,
the chosen and the hovered always speak); the rest fade in between zoom 0.7 and
1.05; the slip became a stroke of paper behind the letters.

**The frame.** Three things made a hover frame on 600 knots cost tens of
milliseconds, none of them the simulation. `ctx.font` was assigned per labelled
knot with `10/zoom` in the string — a font parse per knot, and a `measureText`
cache keyed on that string that missed on every zoom step; text is now measured
once at 20 px per (weight, text) on a context of its own and scaled linearly, and
the drawing font is set only when the string differs (`Type`). Covers were
`clip()`-ed per knot per frame; a cover is now cut once to its knot's shape into a
sprite and stamped, at most twenty-four new sprites a frame. Line buckets were
keyed on `alpha.toFixed(2)` times each knot's birth scale, so during a depth step
almost every line was its own `Path2D`; alpha is quantised to 0.05 and the birth
scale to quarters. `devicePixelRatio` is capped at 2, not 3; the column card's
canvas shadow became a second offset rectangle.

**Not done, on purpose.** The whole web of a filled archive is still a hairball
with hubs; that is what it is, and round 15 said so. No dependency was added.
Ring/band gravity does not touch the whole web. The e2e suite gained one spec
(drag → pinned → losmaken) and the unit suite three (pins, a hub that cannot
swallow its neighbours, bands).

## Round 18 — 7 September 2026: het web op 4K, en zes dingen eromheen (§43, §27)

Nick, after round 17: better, but on his 4K screen a focus web at two steps ran
at three frames a second. Plus six things, all of them "cruciaal": the text line
thin and yielding, private walls private, draadjes with their own words, a wall
that can opt out of the web, and `@` in the plain boxes. A plan first, four
questions, then the build. Four answers, all the recommended way.

**The three frames a second were measured, not guessed.** On a 4K-class canvas
(2560×1350 CSS px at dpr 2) a hover frame cost **133 ms**. JS-side it cost four:
the time was in the raster. Switching things off one at a time: no dashes, 111;
no text halos, 133; **no line strokes, 19**; half the pixels, 77. Nine hundred
anti-aliased lines over eight million pixels, redrawn on every hover, every pan,
and every one of the simulation's three hundred ticks — and because the
simulation cools per tick, a slow frame stretched the settling into a minute of
"3 fps". `window.__web.stats` now carries the per-section timing so the next
person measures too.

**Two canvases.** The resting lines and the step rings moved to a canvas of their
own under the drawing. First cut: an offscreen canvas blitted into the main one
each frame — 133 → 49 ms, and 30 of the 49 were the blit itself (a full-canvas
`drawImage` in software raster). Second cut, what shipped: the layer is a
`<canvas>` element in the DOM, and the compositor stacks the two — dimming under
a lit knot is CSS opacity, a moving camera is a CSS transform, and a hover frame
costs the compositor's floor (16 ms measured, which is what an *empty* frame
costs in headless). The layer is rebuilt on a key of everything under it: mode,
layout, palette, size, a motion counter the simulation and the tweens bump, the
edge count, and the layer's own resolution. While knots move it is drawn at half
a pixel per CSS pixel without dashes or the faint lines; while only the camera
moves the last layer is reused under a transform and redrawn sharp 160 ms after
the hand stops. One bug on the way, worth writing down: "did the camera move"
was first measured against the *layer's* camera, so a reused layer looked like a
moving camera forever and the sharp redraw never came. It is measured against
the previous frame's camera now.

**The simulation ticks several times a frame** while hot (four above alpha 0.3,
three above 0.05, two below), and a warm graph change — a depth step, a legend
tick — takes thirty ticks off-screen before the first frame. Full reheat to rest:
10.1 s → 2.9 s in software raster; on a GPU far less.

**A text line yields.** Nick's words: "meteen weggaan als er ook maar ergens
anders een andere lijn is die de twee verbindt". `collapseMentions` in
`slice.ts` drops a `mention` or `section` edge between two knots when any edge
of another kind ties the same pair either way round; two text edges between the
same pair both stay, having nothing stronger to yield to. Applied once, when the
graph is built, so the count, the panel and the drawing agree — and the legend
cannot bring a collapsed line back by hiding the kind that collapsed it, which
is accepted. What remains is 0.8 px at a third of the resting alpha. Nick chose
mention + section; an infobox field stays a full line because it is a fact, not
a mention.

**Private walls were already private.** A wall on *privé* is its maker's, on
*sommigen* the granted people's; the web is built per viewer through the same
`viewableCondition` every reader uses. What was not private was the Keeper's
web, which held every player's private wall because a Keeper may open anything.
Nick chose "off, with a switch": the Keeper's web now reads the containers —
dossiers, prikborden, landkaarten, tijdlijnen — *as a player* (`containerViewer`
in `service.ts`: the same dials minus the skeleton key), unless the legend's
"Ook privé van anderen" is on (`?others=1`). Artikelen and sections keep the
real viewer, so the Keeper's own hidden pages stay in. A player's web ignores
the flag.

**A draad brings its own words.** "Not 'draadje op prikbord' but 'heeft gelogen
over'." The line's phrase is the string's label verbatim, "draad" when empty. And
two things Nick chose on top: a labelled draad points from its from-card to its
to-card (`focusSlice` places it accordingly, the panel shows → or ←; an
unlabelled draad keeps its ↔ and its place on the out side), and the line is
drawn in the colour the draad has on the wall — `WebEdge.colour`, one of the six
`STRING_COLOURS`, mapped through `LINE_COLOURS` to the same inks the kinds use,
with `--web-line-<colour>` for the panel. A wall's red draad is still red; a
blue one is blue in the web too.

**A wall can opt out.** `boards.in_web`, default 1, migration 0018, a checkbox
"Telt mee in het web" in the wall's Rechten sheet for whoever manages its rights
(`PATCH /api/boards/{id}` with `inWeb`, refused for a mere editor). Nick chose
"web én Genoemd in": `buildWebGraph` filters the walls on it and `listMentions`
adds `eq(in_web, true)` to the wall query — a schizo wall leaks nowhere. The
wall itself is untouched and as visible as its rights say.

**`@` in the plain boxes.** Nick's question was whether notities, empty
tijdlijn-gebeurtenissen and the scribbles under cards *should* be able to
reference with `@`. They could, half-way, since round 6: `entryIdsInText` reads
`@Naam` and `[[Naam]]` out of a notitie's text, a notitie-speld and an event's
text — but nothing ever offered a name, so nobody knew, and a name one letter off
matched nothing; and the scribble under an *artikel* card was not read at all.
So: `MentionPopover` (`components/ui/`), which attaches to a textarea it does
not own, offers names from `/api/suggest` on `@` or `[[`, and inserts `[[Naam]]`
— the exact form, so a two-word name or a name inside a name is read back
whole. It writes through the native value setter plus an `input` event, which
is what a keystroke is, so the plain box (React's onChange) and the Yjs-bound
`LiveField` (its diffing onChange) hear it the same way; a `LiveField` gets it
with `mentions`. The popover is portalled to `body`: a `position: fixed` box
inside a transformed prikbord canvas is fixed to the canvas. `MentionText`
prints `[[Naam]]` as a chip where the text is shown; `@Naam` stays as typed,
because where that name ends is only known to the reader with the index. The
scribble under an artikel card now counts (never for its own artikel), and
migration 0019 empties the walls' mention rows so `ensureMentionsBackfilled()`
rewrites them at start-up. Two things the popover's spec found that are older
than this round and left as they are: a keystroke in the first ~100 ms after a
bound field's room arrives can be lost while the seeded text is still landing,
and an edit made inside the last 80 ms before a sheet closes leaves with the
sheet (`UPDATE_BATCH_MS`). Both are noted in the spec's comments.

**Chosen against.** Storing an id in the plain text (`[[id|Naam]]`) would survive
a rename but makes the raw box unreadable; the name-based match and its rename
weakness stay, as they were. A monochrome web at rest was proposed in round 17
and declined — the colour code is Nick's and stays.

## Round 19 — 7 September 2026: zoom tot 12, kolommen op hun plek, wat en hoe, drie uitsneden (§43, rule 5)

Nick, after round 18: the web could not be zoomed in far enough to see a face;
columns "sometimes" came out as a web with S-curves for lines; the legend could
switch a kind of *line* off but not a kind of *thing*; the panel said what a
knot was called and nothing about it; and cropping a picture meant cropping it
three times in three places. Five things, all refinements of §43 and rule 5;
no new rule.

**Kolommen staan waar de layout ze zet.** The columns bug was real and could not
be reproduced with animations on. The layout effect used to leave a node at
its *prior* position and trust the tween to carry it to the column; under
`prefers-reduced-motion` no tween is made, so every card stayed at its organic
coordinates for ever — columns that looked like a web, with the S-curved lines
the fold draws between two points that are not in a column. Now
`columnLayout`'s x/y go straight into `placed`; a tween, made only when motion
is allowed and the node actually moved, is a way of *showing* the move and
nothing more (`currentPos` walks it and lands on the layout). Alongside, the
layout key gained a fingerprint of the graph — every node's step and side and
a hash of the edges — because a legend tick or a live respin can change what
the columns depend on without changing a single id, and before this the layout
never re-ran for it. The second field of the key stays the focus, because
`nodePoint()` in the e2e specs reads it; `tests/e2e/web.spec.ts` now runs the
refocus-then-columns road with reduced motion on and off.

**Zoom tot 12 in plaats van 4.** Three things had to give for that not to be
mush. A cover sprite is rasterised at 2 texels per world pixel, which is sharp
at zoom 1 on a retina screen and a blur at 12; so the sprite is also keyed on a
bucket (1, 2, 4, 8 — `zoomBucket(zoom, dpr)`), chosen so the sprite has at
least the screen's texels per world pixel, capped at 8 and at 1024 px so a hub
at zoom 12 is a 1.5× upsample rather than a canvas the size of the screen.
Four buckets and not a continuous scale, because every bucket is another
sprite per cover in the cache. From bucket 4 up the 900 px `?s=card` is
fetched instead of the 400 px thumb, the thumb drawing meanwhile so a knot
never blanks; never for a whole web at zoom 1, so nothing gets slower for a
reader who never zooms in. A line used to grow with the zoom like everything
else, and at 12 a line was a rope; now its on-screen width grows as √zoom up
to 4 — the old maximum, so nothing below it changed — and then stops
(`lineZoom`, dashes and arrowheads too). And the cull margin is 200 *screen*
pixels rather than world pixels, so a zoomed-in knot whose centre is just off
the glass still draws its body. A fourth showed up in the sandbox: a name under a knot at zoom 12 was a row of scattered letters, because a canvas places glyphs at the *nominal* font size and `10 / 12 px` is below a pixel — so past zoom 2 a caption is drawn at 10 px on a context scaled back down (`crispText`).

**Het web: een verborgen soort knoop is afwezig, niet gedimd; het middelpunt is
uitgezonderd.** The legend's new "Wat" block — dossiers, prikborden,
landkaarten, tijdlijnen under *Verzamelingen*, and every soort in the web
under the artikelen word, each with its count — could have dimmed the knots it
switches off. Dimming keeps the lines and the layout, and a web of a hundred
personen with the personen dimmed is still a web of a hundred personen. So
the filter runs in the slice (`hiddenNodeKinds` / `hiddenTypes` in
`SliceOptions`, `hiddenNode()`), *before* the focus walk: a hidden knot is
absent, its edges go with it, and a knot reachable only through it is not in
the web either — which is what "without the dossiers" means. The focus is
exempt, because the page *is* that thing (`?focus=` would otherwise draw
nothing) and "hide personen while looking at one persoon" means the other
personen. Two more `localStorage` keys beside the lines' one; the "Hoe" block
is the old legend, renamed by a heading and nothing else. The panel shows the
knot's short description under its name (`summary` on the node: an artikel's
`short_description`, a dossier's `summary`, a landkaart's or tijdlijn's
`description`; a prikbord has none).

**Drie uitsneden per afbeelding.** This reverses "Every placement keeps its own
crop" (under "Borders, per-place crops and string anchors", above). An artikel's crop was set for the 3:4 card and
borrowed by every other shape, and a dossier's filing and a prikbord card could
each keep their own — three UIs for one decision, and a face still did not
look the same on every list, because the tijdlijn's window is wide and a knot
is round. Now a picture carries one set of three — liggend 3:2, staand 3:4,
vierkant 1:1 (`lib/images/shapes.ts`, the only place a ratio lives) — set once
under "Afbeelding › Bijsnijden" on the artikel (and on a dossier's own
picture) and drawn by every list, card, thumb and knot in the shape it uses.
Still no server-side derivatives: each crop is a focal point and a zoom,
applied by CSS at render or, on the web canvas, as a source rect
(`drawCover`); the artikel page still shows the whole picture; nothing on
disk changed shape. A bare `{ x, y, zoom }` from before is read as the staand
crop, in the drizzle column type, so nothing that showed yesterday shows
differently today. `case_entries.crop` is nulled by `0020_one_crop_per_picture`
and the column stays so an old backup restores; a card's `crop` is dropped
on read, board state being one JSON blob. A shape not among the three is a
fourth key in the bag, not a fourth column.

**Chosen against.** A continuous sprite scale (a sprite per zoom step is a
sprite per cover per step). Lines that keep growing past zoom 4 (a rope). A
dimmed knot for the "Wat" filter (see above). Cropping the file on disk, or a
crop per placement kept "just as an override" — one set, or the three UIs
come back.

## Round 20 — 7 September 2026: de foto's in het web mogen scherp zijn (§43, rule 5)

Nick, the same day: *"Image qualiteit in het connecties web mag echt wel
normaal zijn, dat was iets teveel voor performance. Nu issie lelijk."* The
covers in the knots were blurred and speckled. Both halves were round 19's
sprite ladder, and both are undone here without touching what round 18 bought.

**The ladder runs to 16.** `zoomBucket` stopped at 8, "so a hub at zoom 12 is a
1.5× upsample rather than a canvas the size of the screen" — which is exactly
what a reader sees when they zoom in on a face: half again more screen pixels
than the sprite has texels. The sixteenth rung is one more sprite per cover,
and only for the handful of knots that are on the glass past zoom 8; below
that nothing changes, so a whole web at zoom 1 costs what it cost. Two things
had to move with it: `SPRITE_MAX_PX` from 1024 to 1280, because the middle
knot (radius 20) at bucket 16 asks for 1280 and a cap under that silently
gives the top rung back for the one knot the eye is on; and from bucket 16 the
1600 px `?s=full` is fetched, because a card's 900 px is 600 across a square
crop — enough for zoom 12 on a flat crop, nothing left for a crop that zoomed
in. The unit test no longer pins the cap; it pins the property, that a bucket
never has fewer texels per world pixel than the screen, across the zoom range.

**And the filter.** `imageSmoothingQuality` was never set, so every reduction
in the web ran on the default `'low'`: four texels deciding a pixel while a
900 px card is cut down to a 200 px sprite, or a 400 px thumb squeezed into a
column card's 26 px. That is the speckle — not blur, aliasing. It is now
`'high'` on the sprite context, where the picture's own pixels are chosen, and
on the canvas, where sprites are stamped and column thumbs are drawn.

**A line is on the glass when its box is.** Nick, in the same breath: lines
sometimes appear and disappear, no reproduction. An edge was culled unless one
of its two ends or its midpoint was in view — three points on a line that can
be a screen long at zoom 12. Zoomed in on the belly of one, all three are off
the glass and the line vanished. `spansView` overlaps the edge's box with the
view instead: it can draw a line too many, never one too few.

**Chosen against.** Raising the `devicePixelRatio` cap of 2 (round 17), which
would sharpen everything for a 3× screen and cost 2.25× the fill on every
phone — the sprites now carry their own sharpness and the cap can stay.
Fetching the card earlier than bucket 4: at bucket 2 a sprite is 100 px and
the thumb has 267 to give, so the thumb is not what is missing there. A
continuous sprite scale, still (round 19's reason holds).

## Round 21 — 7 September 2026: een naam in een plat vak is een artikel (§27, §6)

Nick: *"Wanneer ik een referentie artikel plaats in een description van een
notitie of event dan kan ik er niet op klikken. Ook in het editing menu zou ik
erop moeten klikken net zoals overal dat kan. Momenteel ziet het er gewoon uit
als [[Ding wat het refereert]]."*

**One chip everywhere.** Round 18 printed `[[Naam]]` in a plain box as a flat
highlight (`.mention-chip`) that was not a link, and left `@Naam` as prose. Both
followed from one fact: the browser has no name index and must not be given
one. So the browser stopped asking. It now asks about the text it is already
showing — `POST /api/mentions` takes the texts on the screen and answers with
*spans*: where each piece of shorthand stands, and what it means. The reading
that answers is the same one a save uses; `mentionSpans` is now the truth and
`entryIdsInText` a view of it, so what a chip claims and what `entry_mentions`
recorded can never drift apart. What comes back is drawn as `.entry-chip` with
`data-entry-id` — the exact markup the rich editor writes — so the hover
preview, the long-press on a phone and the click all arrive for free, and
`@Jan Vermeer` can be a chip too: where a name ends is the index's business,
and the index is the one answering.

**Resolve archive-wide, then hold it against the reader.** A name means one
artikel — the oldest that carries it, the same one the mentions table recorded
— and only then is that artikel put through `visibleEntryCondition`. Never the
other way around: resolving on "the artikelen you may see" would quietly hand a
player a *different* "De brief" than the writer meant, and the chip would lie
about what the sentence says. A name that lands on nothing the reader may open
is a dead chip, `.entry-chip-missing` — which is exactly what a typo gets, so
the two cannot be told apart and rule 1 of `mentions.ts` still holds: no id, no
slug, no name of an artikel the reader may not see leaves the server. The name
in the sentence was the writer's to show either way.

*(Reversed in round 56 (§95) for the short boxes — de korte beschrijving, de
samenvatting, Tekst en Lange tekst. There a mention is a handle to one artikel,
chosen by the hand, so "the oldest that carries it" no longer decides anything,
and a chip the reader may not follow is drawn as nothing rather than as a dead
chip with the writer's name in it. The reading above still holds for the boxes
that write `[[Naam]]`: a kaartje, a speld, a gebeurtenis, the maakbladen of a
landkaart, a tijdlijn and a stamboom, and an overzicht's lead.)*

**A textarea cannot hold a chip.** So the two sheets whose only face is a box
being typed in — the gebeurtenis sheet, the notitie-speld sheet — print the
chips underneath it ("Verwijst naar …", `MentionRow`), clickable while you
write, settled 400 ms after the last keystroke. A prikbord kaart needs none:
it is a box only while you are in it, and shows its chips the moment you leave.
A canvas cannot hold one either, so a knot's name in the web has its brackets
taken off server-side (`plainMentions`); the panel's short description keeps
them, because there `MentionText` can do its work.

**Found on the way.** The `@` scan matched a hundred and twenty characters from
the first `@` and read only the longest name at its head, so the second name in
a sentence — "@Jan en @Piet" — was never looked for at all. Every `@` now gets
its own look. Silent since round 6; the new spans are what made it visible.

**Chosen against.** Giving the browser a name index (it would be the whole
archive's names, to every reader). Rendering chips inside the textarea with an
overlay — a `LiveField` is bound to a Yjs room and owns its own value; a second
thing drawing on top of it is the bug factory rule 4 was written about. A
"maak dit artikel" button on a dead chip: a dead chip is also what a hidden
artikel gets, and offering to create one there would say so out loud.

## Round 22 — 7 September 2026: de Keeperkant, en vier kleurschema's (§44, §45)

Two features in one round, and they meet in one place: a page that is the
Keeper's own is painted in the Keeper's colours.

**§44 — the archive has two sides.** Until now only an artikel could be the
Keeper's alone (§9's `visibility = 'keeper'`, Phase 3). A dossier, a prikbord,
a landkaart and a tijdlijn had nothing but the §17 dials, where the nearest
thing to "only the Keeper" was `private` with a Keeper for an owner — which is
not the same claim, and quietly stops being true the moment somebody else makes
the thing. Migration `0021_keeper_side` gives those four a `keeper_only` flag,
`0` on every existing row, AND-ed **in front of** the owner's dials inside
`viewableCondition()` and `canView()`. Not folded into them: this is not a
strict setting, it is the Keeper deciding whether the table may know the thing
exists, and the owner deciding who among them. Two spellings of one idea are
kept, and `isKeeperSide()` is the only place the difference is written down —
one column for all five would have been a migration of `entries` and a second
way to say what §9 already says, which is how a leak gets written.

**A twin is a pair; a touwtje is everything else.** The pair is the thing Nick
asked for — a Keeper's version of a page, one button away from the players'
one. It is exactly one per side, enforced by two partial unique indexes rather
than by `ties.ts` promising it, and `createTwin` copies only what makes the new
page make sense: the soort and the origin-dossier, a landkaart's picture, a
tijdlijn's scale and anchor. Deliberately **not the text** — a Keeper's face
that opens as a copy of the page you just read is a page nobody rewrites.
Everything else is a touwtje: any number, both directions, across kinds, for
the Keeper page about a conspiracy that touches five artikelen and a landkaart.
`counterparts` is polymorphic on *both* ends, which is the shape §39's warning
about a single `target_map_id` column asks for.

**A tie is not a permission.** Every end of every tie is read through
`keeperRef()`, which asks that kind's own visibility rule; null means "gone, or
not for you" and the caller may not tell those apart. That is what makes the
switch, the touwtjes menu and the Keeperkant list safe by construction rather
than by each of them remembering to filter.

**One text per pair.** Keeper notes moved out of `entries` and `cases` into
`keeper_notes`, keyed by `(kind, id)`: all five kinds have them now, and a twin
shares **one** row, kept on the Keeper's side. `notesTarget()` is the whole
rule. This **reverses** the decision recorded in `lib/live/rooms.ts` that
"Keeper notes are deliberately not a room — a private scratch field one person
edits does not need a CRDT". The reasoning was right; its premise stopped being
true. The same note is now open on two pages at once, and two Keepers preparing
a session are two people typing — without a room the second save silently threw
the first away. Its gate is the only one in that file that is a role rather than
a visibility rule, and its key is the only one a page must resolve before
asking for.

**404, not "u mag dit niet zien".** A keeper-only page answers the same nothing
a made-up id gets, because a refusal would itself confirm the thing exists
(§40). `/api/access` was answering 403 and now answers 404 for the same reason.
That made `app/(app)/not-found.tsx` necessary: `notFound()` fell through to
Next's own page, which is drawn above this group's layout and therefore without
the shell — and the shell is where the "kijk als speler" banner lives, so a
Keeper with the preview on who walked into Beheer landed on a page with no menu
and no way back. It prints the number 404 on purpose: a spec reads it, and a
reader who lands there by accident can repeat it to somebody.

**"Kijk als speler" becomes a player rather than pretending to be one.**
`getSessionUser` turns `isKeeper` off for the whole request when the cookie is
set, so every read, every room and every API answers the way it would for the
table — a per-page flag would have needed every surface to remember it, and one
of them would not have. `isRealKeeper` exists for one thing only: the banner
that offers the eyes back.

**§45 — four palettes.** Spelers licht en donker, Keeper licht en donker;
nineteen tokens each; **the page picks the side, the person picks the light**.
Four, because a glance should say which side of the archive you are standing on
before you have read a word. Nineteen and not the hundred the stylesheet has,
because the rest are `var()` aliases onto these — the web's sixteen
`--web-<kind>` properties became aliases onto its six line colours, so a Keeper
turns "wat op een prikbord hangt" once and the legend, the panel and the canvas
cannot disagree. Nothing stores "this account uses the Keeper colours": a
keeper-only page renders `data-side="keeper"` and *is* Keeper-coloured, for
whoever is looking at it, which is only ever a Keeper.

**One emitter, two callers, and a test between them.** `schemeCss()` writes the
block; `app/globals.css` carries its output for the defaults between two
markers, and `app/(app)/layout.tsx` renders the Keeper's saved palettes as a
server-rendered `<style>` later in the document, so no screen is ever painted in
the wrong palette first. `tests/unit/schemes.test.ts` reads the stylesheet and
fails if the two drift. That test is the reason for the arrangement: a token
added to the module and forgotten in `globals.css` would leave every archive
whose Keeper never opened the Kleuren pane one round behind in exactly one
colour, with nothing broken, nothing thrown, and nothing to notice.

Four smaller decisions inside §45, so nobody has to rediscover that they were
decisions. The selectors are `:root:has(…)` and not a class, for §29's portal
reason — a `Sheet` renders onto `<body>`, and only a variable named on the root
reaches it. The `@media (prefers-color-scheme: dark)` block is fenced with
`:not(:has([data-theme='light']))`, because a person who chose Licht means it,
even at midnight. `--accent` stays an alias of `--stamp-red` rather than
becoming a twentieth token, and §11's old single accent is folded in as the
stamp of all four schemes until the pane is opened, so an archive that set one
keeps it. And the cork speck's alpha is baked on by the emitter as two more hex
digits, so what a Keeper is shown is a plain colour and not a colour with an
opacity attached to it.

**Stored in full, and warned rather than refused.** Words (§11) are stored
sparsely so that a later change to a default still reaches a Keeper who never
touched that word. Colours are stored whole — all four palettes, all nineteen
tokens, defaults included — because a palette *is* a whole: a Keeper who tuned
three colours does not want the other sixteen moving under them in a later
round. The pane warns below WCAG's 4.5:1 for ink on paper and saves anyway: the
archive is theirs, but nobody should be able to make the whole thing unreadable
by accident and find out on a phone in a tent.

**Found on the way: four leaks, and one rule.** An audit of everything §44
touched found four, each now pinned by `tests/unit/keeper-leaks.test.ts`. A
dossier's Activiteit tab named the Keeper's own prikbord out loud ("Keeper
maakte prikbord *Wie het werkelijk deed* aan") because `createTwin` copies the
source's `case_id` and the query left-joined `boards` with no rule; board rows
now go through `viewableCondition('board')` and timeline rows through the same
on `meta.timelineId`, and both are dropped rather than merely unnamed. "Op de
kaart" in the wiki listed an artikel because it is pinned on a landkaart the
Keeper is keeping back; the EXISTS subquery now carries `visibleMapCondition`.
`loadAccessRow` selected `keeper_only` in the SQL but not into the row
`canView` / `canEdit` / `canManageAccess` are fed from, so the rechten panel
opened on a keeper-only board for its original owner and named everyone who may
see it. And the voorstel queue let an owner read pending edits for an artikel
the Keeper had since hidden — a payload carrying that artikel's current name,
body, tags, infobox and cover. The rule underneath all four, written into rule
44: **a check that asks "is this yours?" must ask "may you see it?" first.** Two
of them were leaking a *private* prikbord and a *private* landkaart before §44
existed.

**Found on the way: two bugs only a browser finds.** The "kijk als speler"
cookie was set through `cookies()` on a route handler that returns a plain
`Response`, where the jar's edits are simply dropped — they belong to the
response Next builds for you, and a redirect is not that response. Fixed, and
then the second one appeared behind it: `NextResponse.redirect(new URL(back,
url.origin))` sent the browser to a *different origin* than it came from,
because a route handler's request URL carries the address the server is bound to
(`0.0.0.0`, or `localhost`) and not the one the browser typed — so the cookie
was stored on `127.0.0.1` and never sent to `localhost`. Both times the redirect
worked, the page rendered, and the preview silently never came on, with no error
anywhere. The route now answers 303 with a **relative** `Location`. Neither
would have been caught by a unit test or a type; both are the argument for
running the browser suite before declaring a feature done. And a third, cheaper
one: `saveSiteAction` wrote `theme: accent ? { accent } : {}`, harmless while
`theme` held one key, and a wipe of all four palettes the first time the site's
name was saved. It reads, merges and writes now.

**Deliberately left undone.** `page:/keeper` is not in `PAGE_PLACES`, so the
Keeperkant list refreshes like every other collection but hands out no presence
— a one-line fix in `lib/live/keys.ts` on the day somebody wants a dot on it.
"Kijk als speler" is in the desktop side menu only; the banner that turns it off
is everywhere, which is the half that matters. Collection-key change signals
still fire for a keeper-only record (they name no row; accepted since §21).
`isAdrift` in `lib/entries/caseName.ts` and `SUMMARY_COLUMNS`, which ships
`originCaseId` to a player's HTML, were both looked at and left. `/api/assets/[id]`
still serves any asset to any signed-in account, which pre-dates all of this. And
an open `/api/live/site` connection keeps the rights it was opened with, so
"kijk als speler" does not reach that one stream until it reconnects.

**Chosen against.** A single `keeper_only` column on all five kinds, including
`entries` (two ways to say one thing, and §9 already says it). A polymorphic
`target_kind` on ties that could point at anything (the five kinds are the five
kinds; a sixth is a row in `KEEPER_KINDS`, not a new shape). Copying the
players' text into a new twin. A 403 with a reason on a keeper-only address. A
class on `<body>` for the palettes, which a portalled Sheet never sees. And a
Kleuren pane that refuses to save an unreadable palette.

**Where round 22 finishes.** 772 unit tests in 52 files, where main had 49
files: the three new ones are `schemes` (25), `keeper-side` (23) and
`keeper-leaks` (10), and no existing test file changed. One new browser spec, `tests/e2e/keeper-side.spec.ts` — a twin sharing one
text, a touwtje appearing at both ends, a player being told nothing, and the
road in and out of "kijk als speler" — four cases on both projects, all eight
green. `tsc --noEmit` silent and `npm run build` clean.
The full browser suite: **200 passed, 34 skipped, 2 failed** on desktop and
phone together. One of the two is `thumbnails.spec.ts:13` on the phone, which
passes on its own and has failed in three of five long runs under load in both
directions — a flake, not a fault. The other is `per-place-crops.spec.ts:13`, which
fails the same way on untouched `main` (verified in a worktree at `1d67f5c`).
It tests the per-placement crop round 19 removed and nobody retired the spec
with the feature; it is named in CLAUDE.md §8 so the next round does not
diagnose it again.

---

## Round 23 — 7 September 2026: de spiegel (§46)

Nick, after a day with round 22's Keeperkant: *"De Keeperkant moet een hele
site zijn, niet alleen een wiki. Een echte mirror van de website. En de knop
mag niet in de sidebar zitten maar ergens een toggle."* Four decisions came
with it, and they are the whole round: (1) on the Keeper's side every list
shows only the Keeper's own things, on the players' side only what the table
sees — two clean worlds; (2) the page you stand on decides the side, so
following a link across turns the site over with you; (3) one fixed toggle
top-right, outside the menu; (4) the side is remembered per browser, in a
cookie, the way "kijk als speler" is. The flip should be "satisfying en cool,
don't overdo".

**Two clean worlds, not "everything plus".** The obvious reading of "a mirror"
is that the Keeper's side is the players' side with the Keeper's things added
on top — everything, plus the secrets. That was rejected. A Keeper preparing a
session is not looking for one extra artikel among forty-nine; they are looking
at *their* wiki, and forty-nine player-facing pages in the way is the same
problem round 22's list page had, only bigger. So the Keeper's side is
keeper-only and nothing else, and the players' side is what a player would see
— which also makes the players' side testable as itself: what is on it is
exactly what the table gets.

**The one rule: a list filters by side; a lookup never does.**
`sideCondition(kind, viewer)` in `lib/keeper/side.ts` is one WHERE fragment in
§44's two spellings, AND-ed **after** the visibility rule and never instead of
it — a player's side is still gated by §9 and §17, and a viewer with no side at
all (a test, an API patching one record, a room's gate) gets `1 = 1`. It is
applied in eleven list functions (`browseEntries`, `listTagsWithCounts`,
`countEntriesPerType`, `recentActivity`, `listCases`, `countEntriesPerCase`,
`listBoards`, `listMaps`, `listTimelines`, `searchEntries`, and `buildWebGraph`
for the whole web) and in nothing that finds a single record. That asymmetry is
deliberate and it is the reason the round is safe: a Keeper walks across a
touwtje from either side, and the page has to be there when they arrive.
`getEntryBySlug`, `getCaseBySlug`, `getBoard`, `getMapBySlug`,
`getTimelineBySlug`, `keeperRef`, `tiesFor`, the live rooms' gates and every
API that patches one thing are all side-blind — including the Keeper notes
room, which is a role gate on a pair and has nothing to do with which side the
reader is standing on.

**`bothSides` is the named exception, and every use of it says why.** Pickers
("In het dossier", "Op het prikbord", the tie picker, `/api/keeper/search`),
autocomplete, and a record page's own sub-lists are lists in shape only: they
are reached from a record, and a Keeper filling in a landkaart on their own
side must still be able to point at a player-facing artikel. `suggestEntries`
and `searchEntries` share `visibleEntries`, and a single `sided` flag is all
that separates Zoeken (a list, filtered) from the suggestions (a picker, not).
`listTimelinesForCase` is `listTimelines(viewer, { where: caseId })` — a lookup
in a list's clothes — and is opted out for that reason. A **focus** web is
unfiltered too (`bothSides: Boolean(focus)`), because a focus web is about one
record and its ties cross the two sides on purpose; the whole web is a list and
is not.

**The page wins over the cookie.** The browser's side is a cookie
(`zcf_side`), honoured only for a real Keeper who is not previewing as a
player. A record's page renders its own side through `KeeperSideMark` — and
since this round it says `player` as well as `keeper`. `lib/theme/schemes.ts`
reads the two together:
`:has([data-side='keeper']):not(:has([data-side='player']))`, Keeper-coloured
when something says keeper and nothing says player. That single selector change
is the whole of "the site turns over with you" — a player-facing artikel opened
from the Keeper's side is painted as what it is, without a redirect and without
the server having to know where the reader came from. The cookie catches up
afterwards: `SideSync` in `KeeperStamp` posts the page's side and calls
`router.refresh()`, only when the two actually differ, so the *next* list is
the side the reader ended up on. The alternative — bouncing the reader to the
twin, or refusing the page — would have made a touwtje across the two sides
useless, which is exactly what §44 built it for.

**The `containerViewer` exception, and why it is safe.** CLAUDE.md §5 says the
Keeper's web reads containers *as a player*: dossiers, prikborden, landkaarten
and tijdlijnen come back through the owner's dials without the Keeper's
skeleton key, so the web is about the archive and not about who is thinking
what. That rule now has one exception. Since §44 the `keeper_only` flag lives
*inside* those dials, so reading as a player on the Keeper's own side would
leave the Keeper's web without a single container. On that side the real viewer
is used, and the side filter then narrows the result to keeper-only records —
which are the Keeper's by definition, so nobody else's private thinking can
arrive by this road. The trap for the next round is in the same lines:
`containerViewer` strips `isKeeper`, which makes `sideCondition` answer `1 = 1`
for it, so the side has to be read off the *real* viewer.

**A wipe, not a cross-fade.** The flip is the View Transitions API: a circle
grows out of the button's own centre over 550 ms while the old side lies still
underneath it, and the button turns half a circle with a small overshoot.
Cross-fading was tried in the head and rejected on the same grounds the whole
round rests on: the two sides are two archives, and one is *over* the other —
dissolving says they are the same thing at different opacities. Nothing else
moves, there is no sound and nothing page-wide, which is the "don't overdo".
The transition is held open until the new page has actually rendered (Next's
`useTransition` is the only honest signal) with a 1500 ms safety timeout, so a
slow list does not flash the old side back before the new one arrives.
`prefers-reduced-motion: reduce` gets no animation at all, in the component and
again in the stylesheet.

**Round 22's list page became an address.** `/keeper` is now
`redirect('/api/keeper/flip?side=keeper&to=/')`. It keeps its meaning — take me
to the Keeper's side — and stops being a screen, and it grants nothing the
toggle does not, because the flip route is the only place the cookie is
written. For a player, or a Keeper looking as a player, it sets nothing and
drops them on the ordinary Start page, which is what they would have seen
anyway. The ninth item round 22 put in the side menu is gone with it: the two
sides are not a place you visit but the face the whole archive wears, so the
control is one small round button fixed to the corner of the viewport, present
on a desk and on a phone, rendered only for a real Keeper — absent from anyone
else's HTML, not hidden by CSS. The keyboard shortcut is `k`, guarded in
`UiProvider` beside `n` and `/`.

That also retires round 22's leftover about `page:/keeper` not being in
`PAGE_PLACES`: there is no page to give presence to any more.

**One existing spec changed, and it is the rule working.**
`tests/e2e/phase3-keeper-tools.spec.ts` — "a Keeper-only entry leaks nowhere" —
ended by asserting that the Keeper still sees the hidden artikel in
`/wiki/location`. It now flips to the Keeper's side before looking, because the
players' side of the wiki is now exactly what the players see. That is not a
regression; it is the thing the round was asked for, and the assertion is
stronger than it was.

**Deliberately left.** The wiki's "Geheimhouding" filter (Voor iedereen ·
Onthuld aan gekozen · Alleen de Keeper) still exists and now overlaps the side:
on the players' side "Alleen de Keeper" returns nothing, and on the Keeper's
side everything is already keeper. It was left alone rather than removed —
`browseFilters.ts` is a Keeper-only group and doing nothing is not the same as
being wrong, but it is a wrinkle a Keeper may notice, and it is named in
CLAUDE.md §8. A phone gets no masthead stamp: the name block lives in the
desktop side menu, so there the button (and the colours) is the only sign of
which side you are on. Firefox has no `startViewTransition`, so it gets a plain
navigation — the flip is an ornament on a thing that works without it, and the
alternative was carrying an animation library for one browser.
*(Zie ronde 65, §102: de cirkel is terug als cross-document view transition,
en de reden voor Firefox is nu een andere.)*

**Chosen against.** "Everything plus the Keeper's things" as the Keeper's side.
A second set of `/keeper/...` routes mirroring every list (two of every page to
keep in step, for a difference that is one WHERE clause). Putting the side on
the account instead of the browser, which would have made the laptop at the
desk and the phone in the tent disagree with each other for ever. Filtering
lookups by side and redirecting a Keeper to the twin, which breaks a touwtje
across the sides. And a cross-fade.

**Where round 23 finishes.** 782 unit tests in 53 files (round 22: 772 in 52) —
the new file is `tests/unit/keeper-mirror.test.ts` with 10 cases, pinned
against a real SQLite file because all of it is SQL, and
`tests/unit/schemes.test.ts` updated for the new selector. One new browser
spec case, "de spiegel klapt om" in `tests/e2e/keeper-side.spec.ts`.
`tsc --noEmit` silent, `npm run build` clean. Verified by hand against a
production build: `/wiki` on the players' side listed 49 artikelen in the
players' palette; one press of the toggle gave 6 keeper-only artikelen, the
Keeper's palette and the masthead stamp; opening a player-facing artikel from
the Keeper's side painted it in the players' colours and the toggle read
`player`, and `/wiki` afterwards was the players' 49 again.

The full browser suite, desktop and phone: the first run came back **190
passed, 10 failed**, and nine of the ten were one bug — Beheer carried a
`browserSide` and so moved the browser to the Keeper's side on every visit,
which is exactly the walk the bin's specs make (into Beheer from the players'
side, put the prikbord back, out again to `/boards`, where it was now on the
other side). Beheer is painted as the Keeper's but is not a *side*; it no longer
touches the cookie, and the nine specs (`round-7`, `timelines`,
`phase4-pages-and-words`, on both projects) pass again on a targeted re-run of
54 cases. The tenth is `per-place-crops.spec.ts:13`, red on untouched `main`
since round 19. One more, `characters.spec.ts:298`, timed out in both full runs
and passes alone and in file order — the same "not yet listening" race that
took `:244` in round 22, not this round's.

---

## Round 24 — 7 September 2026: vier dingen die niet klopten (§47)

Nick's four, in his words: the web's lines and background do not follow a
left-button pan until the mouse is let go; a card whose artikel is missing
should be able to write it again, wherever the card is; a connection made
through a loose punaise does not show up at all; and it must be possible to
tie prikborden to dossiers and untie them.

**The pan was not slow, it was short.** The first read of "the lines only
update when I let go" was a frame-rate problem, and it was not: a headless
Chromium follows the hand exactly, and Nick's own answer named the real thing —
"the strings and the background just don't render, so they are cut off at the
previous border from where I started dragging". Round 18's resting layer is a
canvas the size of the glass, moved with a CSS transform while the camera
moves; there is nothing outside the glass to move *in*, so a drag uncovers bare
paper. The fix is a bleed of lines around the layer while the camera is the
thing moving (0.35 of the longer side, capped at 420 px), and a reuse that is
refused the moment the layer stops covering the glass — one function,
`placeLayer()`, returns both the transform and that answer so they cannot
disagree. Not a bleed at rest: that layer is the expensive one, and round 18
exists because of its cost. Not a bleed while the simulation stirs either: that
layer is restroked every frame regardless.

Rejected: making the idle timer shorter. It would have shortened the wrong
thing — the paper is uncovered the instant the hand moves, not 160 ms later.

**A punaise is a notitie with its writing on the tag.** So on the web it is
drawn as one, under the same "Notities" switch, rather than getting a node kind
(and a colour, and a legend row, and a hidden-things key) of its own. A punaise
with a bare tag still becomes a knot, named after what it is — the draad
through it is the whole reason it is there, and dropping it was the bug.

**"Opnieuw aanmaken" can write a second artikel, and that is the price of rule
1.** A card is stamped "Ontbreekt" both when its artikel was thrown away and
when this viewer may not see it, and those two must stay indistinguishable. So
the offer cannot know which it is, and a viewer without the rights to see the
original will write a duplicate. The alternative — offering it only to a
Keeper, or telling the viewer which case they are in — either loses the feature
or leaks. It is offered on any wall the viewer may edit.

**A prikbord moves with two rights, not one.** Whoever may edit the wall may
move it; but filing it in a dossier also puts it behind that dossier's view
dial (§17), so the dossier must be one this viewer may open. Asking the dossier
by id is a *lookup*, so it goes through `loadAccessRow` + `canSeeCase` with no
side condition (§46). Controls at both ends, because both are places a person
thinks of it: a picker in the prikbord's bar, and on the dossier's Prikbord tab
a list of the loose walls plus "Losmaken" beside each one it holds.

Deliberately not done: the same for landkaarten and tijdlijnen. `timelines`
carries the identical `case_id` and the identical gap, and one line of
`setBoardCase` would become three, but Nick asked for prikborden and this round
is four small things.

**Where round 24 finishes.** 784 unit tests in 53 files (round 23: 782) — two
new cases in `tests/unit/web-graph.test.ts` for the punaise, plus a fixture
punaise with no label and a thread count that went from three to five. One new
browser spec, `tests/e2e/round-24.spec.ts`, with three cases: the layer
covering the glass at every step of a pan (geometry, not pixels — the reported
failure stated as an invariant, and it fails on untouched `main`), a card whose
artikel is gone writing it again, and a prikbord hung in a dossier and taken
out of it. `tsc --noEmit` silent, `npm run build` clean. The full browser suite,
desktop and phone: **207 passed, 36 skipped, 1 failed** — the failure is
`per-place-crops.spec.ts:13`, red on untouched `main` since round 19.

One thing the suite caught, and it is the reason the bar's picker is
desktop-only: on a phone the extra control wrapped the board's bar to a second
line, `.board-viewport` is `calc(100dvh - 205px)` there, and the cork went off
the bottom of the screen — two existing board specs (`flow-4-board` and
`round-6`) failed on a double-tap that no longer landed. The magic height is
the known debt in CLAUDE.md §8; this round routed around it rather than
rewriting the board's shell, because the dossier's Prikbord tab carries both
halves of the control anyway.

## Round 25 — 7 September 2026: geboren op een kant, en `@` overal (§48)

Nick, in four lines: `@`-referenties in de beschrijvingen van artikelen "en
descripties anywhere"; voorwerpen en clues aanmaken met `@` of de `+` terwijl je
in een dossier zit, niet alleen via de pagina's ervoor en de grote groene knop;
gevraagd worden of een artikel dat je in de tekst van een dossier noemt ook in
dat dossier moet, "tenzij die er al in staat"; en de reden dit alles nu is:
*"als ik een prikbord maak van een dossier terwijl ik in keeper mode zit, is het
nogsteeds publiek. Zoek meer lekken en fix ze."*

### Het lek, en hoe diep het zat

Niet één knop. **Elke** maakroute in het archief zette de kant op de
spelerskant: `cases`, `boards`, `maps` en `timelines` schrijven `keeper_only`
nooit (kolomdefault 0) en `createEntry` schrijft `visibility` nooit (default
`'all'`). §44 gaf de vijf soorten een Keeperkant en §46 gaf de browser een kant,
maar geboorte kende geen van beide: de schakelaar op de *afgemaakte* pagina was
de enige weg erheen. Een Keeper die op zijn eigen kant stond, in zijn eigen
dossier, maakte dus een prikbord dat de hele tafel kon lezen — en het enige wat
dat had kunnen verraden, het palet, veranderde niet, want de pagina waarop hij
stond veranderde niet.

**De regel die het sluit** (rule 48): twee feiten beslissen, en het feit dat
*verbergt* wint altijd. De **houder** eerst — wat in een Keeper-only dossier
gemaakt wordt is van de Keeper, punt, want de naam van dat dossier reist met een
prikbord mee in iedere lijst die het toont (`BOARD_COLUMNS.caseName`) — en
anders de **kant waarop deze browser staat**. `bornSide()`,
`keeperOnlyForNew()` en `placeNewOnSide()` staan in `lib/keeper/side.ts`, want
dat is sinds §44 het enige bestand dat mag weten dat "van de Keeper" twee
spellingen heeft.

**Twee lekken erbij, gevonden bij het rondkijken.** Een prikbord dat je *later*
in een Keeper-dossier hangt (§47's `setBoardCase`) droeg de naam van dat dossier
naar de spelerskant; het gaat nu mee naar de Keeperkant. En een dossier dat de
Keeper naar zijn eigen kant haalt liet zijn prikborden en tijdlijnen achter, met
diezelfde naam eraan; die gaan nu mee. Allebei één kant op: uit het dossier
halen, of het dossier teruggeven aan de tafel, laat ze staan waar ze staan.
Onthullen is iemand die op een knop drukt, nooit een neveneffect — dezelfde
regel waarom `setKeeperSide` sinds §44 beide toestanden logt.

**Wat níét is aangeraakt.** Artikelen gaan niet mee met een dossier dat omslaat:
een artikel ligt in meerdere dossiers tegelijk en §9's dial erop is van hemzelf.
`entry_sections` staat al op `'keeper'` by default. `/api/assets/[id]` serveert
nog steeds elke asset aan elk ingelogd account — dat stond al in de lijst van
§44's ronde en is een ronde op zich.

### De schakelaar, niet het stempel

Nick koos "erven **plus** een zichtbare schakelaar". Stil erven zou het lek
sluiten en de verrassing houden; altijd vragen zou vijf sheets een vraag geven
die in negen van de tien gevallen al beantwoord is door waar je staat.
`SideChoice` is dus één regel in elke maak-sheet, alleen voor een echte Keeper
(afwezig voor de rest, niet verborgen — §44's gewoonte), aangevinkt waar het
archief hem zou aanvinken, met een zin eronder die zegt wat dat betekent. Waar
de houder al beslist heeft staat hij aan én uit, met de reden erbij: een
Keeper-dossier is geen mening.

### `@` overal, en waarom dat dezelfde vorm heeft

Een beschrijving is tekst, en tekst in dit archief kent `[[Naam]]` sinds §6.
`MentionPopover` kende alleen `<textarea>`; de eenregelige vakken — een
samenvatting, een Tekst-veld in de infobox — zijn `<input>`s, dus die kan hij nu
ook. En hij kreeg de rij die de rijke editor sinds §6 heeft: "'Jan' aanmaken".
Dat is wat punt 1 en punt 2 hetzelfde maakt: een naam die er nog niet is
aanmaken *uit het vak waarin je hem typt*, en in een dossier is dat precies de
weg naar een voorwerp of een clue.

**Lezen:** dezelfde chips, ook in kaartjes en lijsten. Daar `flat`, als `<span>`
in plaats van `<a>` — een kaartje is zelf al één grote link, en een anchor in
een anchor is ongeldige HTML waar React over klaagt en
`no-console-warnings.spec.ts` op valt.

### "Het dossier waar ik in sta"

De `+` in het menu en de FAB staan in de *shell*, boven de pagina, dus een
context die de dossierpagina zet bereikt ze niet. `useIAmTheCase` zet het daarom
in `UiProvider`: de dossierpagina meldt zich aan bij het opengaan en trekt het
weer in bij het verdwijnen. Bewust **niet** `PreferredCases`: dat is een
*rangschikking* over alle dossiers waarin een artikel ligt, en dit is er precies
één — het scherm zelf.

### De vraag, en waarom hij een sheet is en geen toast

`offerToFileEntry` bestond al, voor het prikbord (§31): "hij hangt op de muur —
moet hij ook in het dossier?" Dezelfde vraag, andere aanleiding, dus dezelfde
sheet met een `reason: 'text'`. Hij zwijgt in drie gevallen: het dossier heeft
het artikel al (Nicks "tenzij die er al in staat"), deze hand mag hier niets
opbergen (§17), of de sheet die het zojuist maakte heeft het al opgeborgen.
Eenmaal per artikel per bezoek: een "nee" die terugkomt zodra je dezelfde naam
nog eens typt zou de ergere bug zijn.

**Gemaakt in een dossier en opgeborgen in een dossier blijven één feit.** Dat
was de keuze die het geheel eenvoudig hield: §24's `originCaseId` volgt de
planken, dus als het vinkje uit staat wordt `caseId` helemaal niet meegestuurd,
en er bestaat nooit een artikel dat de naam van een dossier draagt waar het niet
in ligt. Voor een soort die alleen binnen een dossier bestaat staat het vinkje
aan en uit, met de reden eronder.

### Waar ronde 25 eindigt

791 unittests in 54 bestanden (ronde 24: 784 in 53) — `born-on-a-side.test.ts`
pint de vier zinnen vast die stilletjes onwaar kunnen worden: de kant van de
browser beslist, de houder overrulet, een speler krijgt nooit een kant, en
verbergen reist wél naar binnen en onthullen niet. Eén nieuwe browserspec,
`tests/e2e/round-25.spec.ts`, drie gevallen op beide viewports.
`tsc --noEmit` stil, `npm run build` schoon.

## Ronde 26 — 8 September 2026: het dossier voor de naam, de twee kanten los, en families (§49, §50, §51)

Drie dingen naast elkaar. Twee ervan draaien een eerdere beslissing terug, en
dat staat hieronder met zoveel woorden.

### Het dossierprefix verhuist van de soort naar het artikel (§49)

§24 stelde één vraag aan de *soort* — "wordt dit alleen in een dossier
gemaakt?" — en gebruikte het antwoord voor twee dingen: waar je zo'n ding mocht
maken, en of elke lijst de naam van het dossier voor de naam van het artikel
zette. Het tweede antwoord klopte voor al het andere niet: een persoon die in
een dossier lag kreeg ook een herkomst en heette daardoor overal "Zaak
Vlissingen: Jan".

**Dit draait §24 terug**, en wel de poort: de weigering in `createEntry` en in
`POST /api/entries`, het filter in `NewEntrySheet`, en de ontbrekende knop op
`/wiki/<soort>`. Elke soort is weer overal te maken. `entry_types.case_only`
blijft in de database staan — dit archief laat nooit een kolom vallen — maar is
geen regel meer; wat ervoor in de plaats komt is `entries.case_prefix` (één
vinkje per artikel) met `entry_types.prefix_default` als niet meer dan de
gewoonte van de soort bij het maken.

Het draait ook één zin van §48 terug: het vinkje "Opbergen in {dossiernaam}" in
de maak-sheet is weg. Het feit dat §48 vastlegde blijft — gemaakt in een
dossier en opgeborgen in een dossier zijn hetzelfde — maar nu zonder uitweg:
wat je in een dossier maakt ligt daar, en het enige vinkje dat er nog staat
gaat over de naam.

Eén beslispunt dat een andere kant op had gekund: het prefix wordt bepaald in
`nameTheirCases`, niet in `entryDisplayName`. `lib/search/service.ts` en
`/api/suggest` selecteren `case_prefix` niet, dus in `entryDisplayName` zou het
prefix stilletjes uit Zoeken en de autocomplete verdwijnen. Nu vult één plek
`originCaseName` alleen voor een artikel met het vinkje aan, en print alles
eronder wat het krijgt.

De migratie draagt een trigger (`entry_types_prefix_default_from_case_only`)
omdat migraties op een verse database vóór `seedBaseline` draaien en de seed nog
`case_only` zet; zonder trigger zouden Clues en Voorwerpen in een nieuw archief
geboren worden zonder de gewoonte die ze sinds ronde 7 hebben.

Loskoppelen is echt loskoppelen: `DELETE /api/cases/{id}/entries?entryId=…`,
dus een bewerking van dát dossier (§17), alleen waar de hand het mag, en een
403 komt als zin op het scherm. Het vinkje uitzetten haalt niets uit een
dossier — dat was de valkuil die dit expres niet heeft.

**Bewust gelaten:** de volgorde van de tabbladen in een dossier
(`TAB_ORDER`) en de tweedeling in `CaseTabsButton` lezen nog op `case_only`.
Dat is cosmetica geworden: het zegt niet meer wat er mag, alleen nog wat
vooraan staat.

### De twee kanten staan los (§50)

**Dit draait twee zinnen van §46 terug.** De eerste: `bothSides` als uitweg voor
de autocomplete en de kiezers. Die stond er omdat een kiezer een opzoeking is en
geen lijst — maar de suggestielijst onder élk tekstvak was daarmee de breedste
opening in de muur tussen de twee kanten. `suggestEntries` is nu standaard aan
één kant; `bothSides` heeft nog precies één gebruiker,
`/api/keeper/search`, de touwtjeskiezer.

De tweede: "voeg geen redirect toe om een pagina bij de cookie te laten passen".
Achteraf omklappen wás de bug. `SideSync` zette de cookie goed ná het renderen,
met een `router.refresh()`, dus er was één frame waarin de schil en de pagina
aan verschillende kanten stonden en elke kiezer op het scherm voor de andere
kant gebouwd was. De wissel staat nu op de server, vóór het renderen, in
`sideDetour()`, en loopt via `/api/keeper/flip` — de enige schrijver van die
cookie. Hij kan niet rondgaan; dat is een unittest, geen belofte.

Twee beslissingen van Nick, gevraagd en gegeven: **touwtjes en tweelingen
blijven** de ene brug over de grens, en **de wissel werkt in beide richtingen**
— een Keeperpagina neemt je mee naar de Keeperkant, een spelerspagina weer
terug.

De weigering staat op de server en niet in de kiezer: een kiezer is een
beleefdheid, de regel hoort op de weg die elke koppeling aflegt. Op het prikbord
worden alleen kaarten getoetst waarvan de verwijzing nieuw is voor die muur —
een autosave stuurt alles wat de browser weet, dus alles toetsen zou elke opslag
weigeren van een muur die al vóór deze ronde een kaartje van de overkant droeg.

**Bewust niet gedaan:** niets migreren. Een verwijzing die de grens al overstak
blijft renderen; alleen nieuwe worden geweigerd.

### Families, en waarom de soortenbeheerder er een knop bij kreeg (§51)

Een familie is een soort, geen factie met een achternaam: een factie heeft een
gezindheid en een leider, een familie een bloedlijn, een thuisbasis en een
wapenspreuk. Leden neemt drie soorten (personen, onderzoekers én
abnormaliteiten — een bloedlijn blijft niet altijd menselijk), en dat kon zonder
nieuwe bedrading, want `ofType` was al een lijst. `character` staat vooraan
omdat de "'X' aanmaken"-regel van de kiezer de eerste slug pakt.

Daarom kreeg de soortenbeheerder er eindelijk een chiprij bij: tot deze ronde
kon een Keeper wél de *soort* van een veld kiezen maar niet waarop het mag
mikken — dat stond alleen in de seed. Dat is de helft van deze ronde die een
eigen regel verdient (§51); Families zelf is er het uitgewerkte voorbeeld van.

Geen migratie: `INSERT OR IGNORE` zet de soort in een vers én een bestaand
archief, en de andere kant van de band (het veld Familie op persoon,
onderzoeker en abnormaliteit) wordt één keer aangeplakt achter de marker
`seed:round-26-families`, nooit overschreven. Families krijgt een eigen tab in
een dossier: je zoekt een familie op, zoals een factie, je leest hem niet af van
de lijst met personen.

**Bekende beperking, ouder dan deze ronde:** een `entry_link`-waarde bewaart de
naam zoals die was toen je hem koos.

### Waar ronde 26 eindigt

822 unittests in 57 bestanden (ronde 25: 791 in 54) — `case-prefix.test.ts`,
`two-sides.test.ts` en `families.test.ts` erbij; `case-only-types.test.ts`
blijft staan en pint nu vast wat er van §24 over is. `tsc --noEmit` stil.
Geen nieuwe browserspec: de drie dingen zijn met unittests vastgelegd, en dat
is een gat dat een volgende ronde mag dichten.

## Ronde 27 — 8 September 2026: het prikbord, de tweeling die gelinkt wordt, een chipje onder het vak, en Talen (§52, §53, §54, §55)

### Een prikbord op een prikbord, en de levende naam (§52)

Dossiers, landkaarten en tijdlijnen konden al op een muur hangen; een prikbord
niet, terwijl "het bord van die nacht" aan "het bord van de hele zaak" precies
de vorm is waarvoor die kaartjes bestaan. `board` is daarom de vijfde
`REFERENCE_KIND` geworden, en verder niets: een kaartje met alleen een id, per
kijker opgelost. Dat oplossen loopt met opzet door `listBoards` in plaats van
langs een eigen query — dan gelden §17 en de regel over het dossier eromheen
vanzelf, en hoeft geen van beide een tweede keer opgeschreven te worden. Een
muur staat niet in zijn eigen kiezer; twee muren die naar elkaar wijzen mogen
wél, want dat is geen lus maar twee touwtjes in het web.

Daarnaast een fout die er sinds §8 zat: een verwijzend kaartje drukte de naam
af die erop gekopieerd werd toen het gemaakt werd, dus een hernoemd artikel
bleef op de kurk onder zijn oude naam staan — op het kaartje, in de kop van de
inspector, in de titel van de lightbox en in de `alt` van de foto. Die vier
lezen nu `subject.name`. De kopie blijft staan en krijgt één taak terug: het is
wat er onder "Ontbreekt" staat en wat §47's "opnieuw aanmaken" in de sheet
zet. Een notitie, een speld en een foto dragen hun tekst zelf en veranderen
niet.

**Een touwtje dat je in het niets loslaat.** Dat zette al een speld neer en
knoopte het touwtje eraan vast. Nu gaat er ook een kiezer naast de plek open.
De volgorde is de hele truc: de speld eerst, het touwtje eraan, en het
antwoord op de kiezer maakt van díé speld het gekozen ding. Escape of ernaast
klikken laat de muur achter zoals hij vóór deze ronde was — een spoor met een
plek — en er wordt nooit een touwtje verlegd. De kiezer is daarvoor uit
`BoardCanvas` gehaald (`BoardPicker`), omdat de balk en de zwevende versie
alleen verschillen in waar ze staan en wat ze met het antwoord doen.

**"'X' aanmaken" staat alleen op de zwevende.** In de balk verscheen die regel
vóór het antwoord van de 160 ms gedempte zoekactie, dus een hand die naar het
net getypte artikel greep landde op "aanmaken" — elf specs werden er rood van.
In het niets is de vraag juist wél daar te beantwoorden, dus daar hoort hij.

**Het wiel.** React zet `wheel` en `touchmove` passief op de node, en
`preventDefault()` in een `onWheel`-prop is dan een stille no-op. Zowel de muur
als `CropFrame` zoomde dus én scrolde de pagina eronder. Allebei hebben nu een
echte listener met `{ passive: false }` — de vorm die `MapCanvas` al had — en
`overscroll-behavior: contain`. De muur laat zijn eigen meubels wel scrollen
(`.board-tray`, `.board-inspector`, `.ink-toolbar`, `.suggest-list`,
`.board-picker`), zoals de kaart zijn legenda. Een zijwaartse veeg pant nu de
muur in plaats van niets te doen en ondertussen de pagina mee te nemen.
`CropFrame` schreef bovendien per klikje van het wiel een uitsnede weg; dat is
300 ms gedempt en wordt bij unmount doorgespoeld. `MapCanvas`,
`TimelineCanvas` en `WebCanvas` stonden al goed.

### Een tweeling van twee pagina's die er al zijn (§53)

§44 kon alleen de tweede kant *maken*. Dat is de verkeerde deur voor hoe het
gereedschap gebruikt wordt: de Keeper zet zijn eigen pagina klaar terwijl de
tafel het wiki-artikel over hetzelfde ding schrijft, en die twee ontmoeten
elkaar later. `linkTwin()` is die ontmoeting — er wordt niets gemaakt en niets
gekopieerd.

Drie regels, en met opzet in het Nederlands geweigerd in plaats van door een
index in het donker: dezelfde soort, tegenovergestelde kanten, en aan elke kant
maar één. Die kanten worden aan de *records* gevraagd (`isKeeperSide`) en nooit
aan de pagina waar de knop op stond — anders bepaalt de plek van de hand wat
waar terechtkomt. `twinRow` op allebei de uiteinden is strenger dan de twee
partiële unieke indexen van `0021` en antwoordt eerder, dus de Keeper leest een
zin in plaats van een 500. Een touwtje dat ooit andersom geknoopt is wordt
eerst doorgeknipt: `counterparts` houdt de Keeperkant in de Keeperkolom, en één
paar mag geen twee rijen worden.

`addTie` gaf een bestaand touwtje ongewijzigd terug, dus "maak hier een
tweeling van" op twee dingen die al aan elkaar hingen deed niets en zei dat het
gelukt was. Dat touwtje wordt nu gepromoveerd.

**Notities worden samengevoegd, niet overschreven.** `moveNotesToTwin` is
geschreven voor een kant die een seconde oud en dus leeg is; hier heeft de
Keeperpagina meestal weken klaargestaan. `mergeNotesIntoTwin` stapelt daarom:
de tekst van de Keeper, een regel `— van de andere kant —`, en de tekst van de
spelerskant. Een Keeper kan een regel weggooien; een alinea die de app heeft
overschreven krijgt hij niet terug. Ontkoppelen zet ze niet terug, en de
bevestiging zegt dat.

Verder: de dode span "Geen spelersversie" is weg, allebei de *geen tweeling*
toestanden bieden nu "Link met bestaande …", een tweeling krijgt er
"Ontkoppelen" naast (het id van het touwtje reist daarvoor mee vanuit
`KeeperPanelServer`), en `/api/keeper/search` kreeg `onlyKind`, `side` en
`free=1`. Queryparameters en geen tweede route: het is dezelfde vraag, preciezer
gesteld, en een tweede zoekweg zou een tweede stel regels zijn over wie wat mag
zien.

### Twee reparaties zonder eigen regel (in de code als §53 gemarkeerd)

Onder een landkaart stonden drie blokken met drie verschillende bovenmarges, op
drie schalen, waarvan er één 44 rem breed en gecentreerd was terwijl de andere
twee de volle breedte namen — met daarboven drie hoofdletterstempels van gelijk
gewicht en niets dat zei wat de groep wás. Dat is nu één `.map-manage`, gekopieerd
van `.entry-manage` op de artikelpagina: één breedte, één `3px double` streep,
één kop ("Beheer van deze {landkaart}"), geen marges binnenin. `details.section`
zelf is niet aangeraakt.

En het kebabmenu op een dossierkaartje werd afgeknipt door
`.card { overflow: hidden }` — dat blijft, want een uitgezoomde omslag is een
`transform: scale()` die buiten zijn doos tekent, en geen `z-index` wint van een
overflow-clip. Het menu hangt nu aan `document.body`, `position: fixed` vanaf de
gemeten rechthoek van de knop, met een eigen breedte (232 px: de langste regel
moet passen, en een kolom in dat raster kan 150 px zijn) en met het
buiten-klikken en Escape die elk ander menu al had.

### Een chipje onder het vak (§54)

Een `<textarea>` bevat tekens en verder niets, dus een chip kan er niet ín. De
rijke editor kan het alleen omdat een Tiptap-mention een echte inline atoomnode
is, en de vier vakken die er het meest toe doen zijn `LiveField`s aan een
`Y.Text` per veld — die diffs een platte string. `MentionRow` bestond al voor
precies dit geval en stond onder de speld- en gebeurtenissheet; hij staat nu
onder elk plat vak dat een `[[Naam]]` kan opleveren, acht in totaal. 400 ms
gedempt, één chip per artikel, en niets als er geen naam uitkomt — een nette
infobox blijft netjes. Bewust op de aanroepplekken gezet en niet als vaste
staart van `LiveField`: de speld- en gebeurtenissheet tekenen hun eigen rij al
en zouden er twee hebben afgedrukt.

### Het web centreerde zijn rondjes verkeerd (geen nieuwe regel, wél een correctie op §43 en regel 5)

`crop.x` en `crop.y` zijn een `object-position`-breuk: het deel van de
*overschot* dat boven en links blijft staan. Dat is wat `CropFrame` schrijft en
wat `cropStyle` overal tekent. `drawCover` las ze als een brandpunt dat midden
in het kader moest landen (`crop.x * iw - sw / 2`, in de foto geklemd). De twee
zijn het eens bij 0, 0,5 en 1 en verder nergens, en onder `sh / (2·ih)` klemde
het canvas hard tegen de bovenrand: een staande foto van 900×1200 op y = 0,25
in een vierkant knoopje begon op y = 0 in plaats van op y = 75 — "het midden van
het rondje staat bovenaan". Het leek onregelmatig omdat een oude omslag naar
`{ portrait }` normaliseert, zodat een knoop die om `square` vraagt `CENTRED`
krijgt en er goed uitziet.

De rekensom is nu de pure, geëxporteerde `coverSourceRect(iw, ih, w, h, crop)`,
vastgepind tegen de CSS-lezing in `tests/unit/web-cover-crop.test.ts`. Twee
kleinere dingen erbij: de duim in Kolommen vroeg de staande uitsnede en tekende
hem in een kader van 0,87 breed (de breedte komt nu uit `SHAPES.portrait.ratio`),
en de volle-omslag-URL van het web was `?s=full` — het enige adres in de app dat
niet de vorm heeft die `assetUrl()` bouwt, dus dezelfde bytes op een tweede plek
in de HTTP-cache.

**Bekeken en met opzet gelaten:** het centreren en de sleutel van de
sprite-cache, de meetkunde van de ringen, en het feit dat een niet-rond knoopje
minder toont dan de hele vierkante uitsnede (een landkaartruit houdt ~58% over,
een tijdlijnpil een middenband). Dat laatste rechttrekken vraagt om een
bounding box per soort knoop en verandert hoe élk niet-artikelknoopje eruitziet
sinds §43 — een keuze voor Nick, geen reparatie. Zie de losse eindjes hieronder.

### Talen (§55)

De vorm is die van Families uit ronde 26, en dat is de reden dat het zonder
migratie kan. De soort (`language`, `sort_order` 95, naast Overlevering en
folklore) komt met `INSERT OR IGNORE` mee in een vers én een bestaand archief;
de andere kant van de band — het veld **Talen** op zes soorten — wordt één keer
aangeplakt achter de marker `seed:round-27-talen` en nooit overschreven.

Eén schaal voor spreken en lezen samen (*eenvoudig* tot *vrijwel onleesbaar*),
omdat een taal op dit eiland net zo vaak van een steen gelezen wordt als
gesproken. De zes soorten die het veld krijgen zijn Personen, Onderzoekers,
Relieken (`object`), Abnormaliteiten, Facties en Overlevering en folklore.
Voorwerpen (`item`), Locaties, Gebeurtenissen en Sessierapporten krijgen het
niet: de talen van een locatie zijn het veld *Waar gesproken* van de taal zelf,
van de andere kant bekeken. Voor `location`, `event` en `session` staat die
afwezigheid in een test.

Nick vroeg om "een details tab". Er ís geen tab op een artikelpagina — tabs zijn
iets van een dossier — en wat hij bedoelt is de infobox. Dat komt goed uit: een
infoboxveld is ook de enige vorm die gratis `entry_mentions` oplevert, dus
"Genoemd in" en het web vullen zichzelf. Talen krijgt dus géén tab in een
dossier, wél een zelfvullende lijst **Sprekers en geschriften** over
`viaField: 'talen'` met die zes soorten in `fromType`.

### Waar ronde 27 eindigt

852 unittests in 61 bestanden (ronde 26: 822 in 57) — `board-boards-on-boards`,
`twin-link`, `web-cover-crop` en `talen` erbij, en `board-references` uitgebreid
met het vijfde soort kaartje. Drie nieuwe browserspecs
(`tests/e2e/round-27-board|keeper|web.spec.ts`). `tsc --noEmit` stil. Geen
migratie: de laatste blijft `0022_case_prefix`.

**Losse eindjes, met naam:**

- **Een niet-rond knoopje toont minder dan de vierkante uitsnede.** Zie
  hierboven: bekeken, begrepen, en niet aangeraakt omdat het het uiterlijk van
  elk niet-artikelknoopje sinds §43 verandert. Het vraagt om een bounding box
  per soort knoop en om een beslissing van Nick.
- **De naam in een `entry_link`-waarde blijft de naam van toen** (ouder dan
  deze ronde; §52 heeft hem alleen op de kurk opgelost).


## Ronde 28 — 12 September 2026: een chipje ín het vak, één weg om om te slaan, en het pantheon (§56, §57, §58)

### Het chipje moest ín het vak (§56)

Ronde 27 zette de chips *onder* het vak en legde uitvoerig uit waarom ze er
niet ín konden. Nicks antwoord was drie woorden: *"nogsteeds het geval"*. Hij
had gelijk, en de uitleg was geen antwoord op de vraag: hij wil de naam
aanklikken waar hij hem geschreven heeft.

De redenering van §54 klopte wel — een `<textarea>` bevat letters en verder
niets, en de vier vakken die het meest tellen zijn `LiveField`s die een `Y.Text`
diffen, dus er kan geen echt element in staan en er mag geen contenteditable
voor in de plaats komen. *(Omgekeerd in ronde 56, §95: het vak blijft een
`Y.Text`, maar de editor erbovenop is een contenteditable, `ShortEditor`, die
zelf chips tekent. Zie het blok van ronde 56.)* Wat er niet stond is dat je er wél een *overheen* kunt
leggen. Dat is nu `MentionOverlay`: een spiegel met dezelfde tekst, die zijn
typografie en doosmaten van het element zélf afleest (`getComputedStyle`, niet
een gedeelde class — een class drijft weg zodra iemand één veld anders opmaakt),
met `pointer-events: none` behalve op de chips. Het vak eronder houdt de cursor
en de selectie en wordt doorzichtig van letterkleur.

**De ene regel waar alles aan hangt: de chip is de hele `[[Naam]]`, haakjes
inbegrepen.** Laat je de haakjes weg, dan schuift elke letter erna op en zit de
cursor niet meer onder de tekst. Dat is precies de "opruiming" waar een
volgende agent aan zal beginnen, dus het staat in de code, in de regel en hier.
`mirrorSegments` is puur en dekt de string letter voor letter; de unittest
schiet erop met aangrenzende vermeldingen, een vermelding op positie 0, een
onopgelost stuk, een ongepaarde `[[`, een regeleinde middenin en tekens buiten
het basisvlak.

De rij eronder blijft staan. Ze doet iets anders: het chipje in de tekst is de
klik, de rij is het bewijs dat de naam een artikel gevonden heeft.

**En het duurste uur van deze ronde zat in waar de spiegel hangt.** Hij hing
eerst in de `offsetParent` van het vak — netjes gedacht, want dan zijn het
layoutpixels en hoef je de zoom van een prikbord er niet uit te delen. Maar dat
is een container die React zelf aan het bijhouden is, en een knoop die je daar
tussen zet maakt die boekhouding stuk: de eerstvolgende wijziging aan het vak —
§7's overdracht, waarbij het platte vak wordt ingeruild voor dat van de kamer —
liep mis, de nog lege kamer won, en **wat er net getypt was, was weg**. Geen
foutmelding, geen mislukte opslag, niets op het scherm dat het zei. Precies wat
een versiering nooit mag kosten.

`MentionPopover`, tien regels erboven, had dat al geleerd en schrijft het ook op.
De spiegel gaat nu net als hij naar `document.body`, meet met
`getBoundingClientRect` en staat `fixed`. Twee dingen die daarbij horen: hij
hermeet bij elke scroll tussen het vak en de body (in de capture-fase, want die
bubbelen niet), en de `ResizeObserver` kijkt **alleen naar het vak** — de body
observeren was op een telefoon een hermeting van twintig berekende eigenschappen
per frame, en dát was waarom de telefoon nog omviel toen de desktop al groen was.

**En daarna is hij alsnog uit de live-vakken gehaald.** De verhuizing naar de
body haalde het regelrechte verlies weg, maar de kamers bleven op het randje:
opslagen die normaal in twee seconden landen liepen onder belasting nog steeds in
vijftien seconden dood, omdat een spiegel naast een vak die overdracht nu eenmaal
verschuift. Vier pogingen lang verplaatste elke reparatie de storing in plaats van
hem weg te nemen, en dat is het moment om te stoppen: een chipje ín het vak is een
versiering, de tekst is het archief. De spiegel hangt nu alleen boven de platte
vakken — de drie maak-sheets, een kaartje op de muur, een speld, een gebeurtenis —
en de live-vakken houden hun klikbare chips eronder (§54). Het is niet wat Nick
precies vroeg voor de korte beschrijving, en dat staat er met zoveel woorden bij:
wie het daar ook wil, moet eerst die overdracht veilig maken, niet de spiegel.

Het is twee keer misgegaan voordat het gevonden was, allebei de keren omdat het
timing is en alleen onder belasting bijt. De les die het waard is om op te
schrijven: **een portal hoort in de body, nooit in een stuk DOM dat React aan het
bijhouden is** — en als iets een opslag lijkt die niet komt, kijk dan eerst naar
wie er nog meer in dezelfde ouder zit.

### Eén weg waarlangs het archief omslaat (§57)

Nick: *"Als ik switch van een keeper pagina naar een speler pagina, maar de
speler pagina bestaat niet, dan switch ik naar het voorblad van de wiki. Maar de
knop rechtsboven denkt dat ik nogsteeds in de keeper side zit."*

Niet de cookie, niet de terugvaladressen, niet de flip-route. Een verouderd
laag-segment. `/e/<slug>` en `/wiki` hangen onder dezelfde `app/(app)/layout.tsx`,
en `router.push` hergebruikt de RSC-uitvoer van die laag uit de clientcache —
terwijl juist die laag weet aan welke kant deze browser staat. `export const
dynamic = 'force-dynamic'` gaat over servercaching en niet hierover.

**Het was niet alleen cosmetisch.** `UiProvider`'s `side` komt uit diezelfde
prop, en dat is §48's *geboren op een kant*: iets dat vanaf die verouderde schil
gemaakt werd, werd **keeper-only gemaakt terwijl de cookie speler zei**. Nick is
daar in dezelfde ronde uitgesproken over geweest — *"Ik wil niet dat standaard
artikelen keeper only zijn, nooit"* — dus dit was een lek van de verkeerde soort
en niet een schoonheidsfoutje.

Gekozen weg: de toggle stuurt de browser door `GET /api/keeper/flip`, de 303 die
§50 al gebouwd had voor de andere richting. Een documentlading, dus schil, palet,
masthead, knop en `UiProvider` komen allemaal aan de goede kant terug — er is
geen volgorde om goed te krijgen en geen cache om te slim af te zijn. `push` +
`refresh` was de kleinere ingreep en is afgewezen: dat is twee renders waarvan de
volgorde niet vastligt, en de fout die we repareren was er al eens één van.
De prijs is de view transition, die een documentlading niet kan omvatten. Bewust
betaald.

**Een omslag wordt nooit geweigerd.** De kant is een gezicht dat het hele archief
draagt, geen plek; de knop laten afhangen van het ding waar je toevallig op staat
maakt `k` onvoorspelbaar. Dus: wel omslaan, wel op de lijst landen, en het
zéggen — want ergens aankomen waar je niet om gevraagd hebt is wat als kapot
leest. `KeeperSideMark` zegt daarom of het adres de tweeling is
(`data-flip-to`) of de terugval (`data-flip-twinless`), en `SideSwitched` hangt
**één keer in `AppShell`** in plaats van in vijf lijstpagina's die het allemaal
moeten onthouden.

### Het pantheon, en Overlevering werd Geschriften & Kunstwerken (§58)

Vier soorten, één familie. Ze delen een rand en een kern (`PANTHEON_KERN`), en
staan tussen Abnormaliteiten en Facties in: wat je vereert komt na wat je ziet en
voor wie zich eromheen verzamelt.

**De hiërarchie is één veld, niet twee.** Wie dient noemt zijn meester — dat is
de kant waar het aantal klein blijft — en *Dienaren* is een zelfvullende lijst op
de pagina van de meester. Dezelfde vorm als Families' *Leden* en de *Sprekers* van
een taal, en om dezelfde reden: niemand tikt een band twee keer in. `Dienaar van`
staat ook op Abnormaliteiten, want een abnormaliteit is even vaak een dienaar als
een verschijnsel.

**Facties staan vooraan in `Vereerd door`.** Nick: *"Facties linken met creatures
zou ook nice zijn aangezien we cults bij facties plaatsen."* De kiezer maakt bij
"'X' aanmaken" een artikel van de *eerste* slug in de rij, dus die volgorde is een
beslissing en geen alfabet.

**Geen enkele van de vijf wordt keeper-only geboren.** Uitgesproken gevraagd, en
het is een assertie in `round-28-soorten.test.ts` — niet omdat iemand het van plan
was, maar omdat dit precies het soort regel is dat een volgende ronde per ongeluk
omzeilt.

**`lore` → `werken`.** Het adres verhuist mee, dus `/wiki/lore`-links van buiten
breken. Dezelfde ruil als bij Relieken in ronde 8, opnieuw en bewust gemaakt, en
opnieuw zonder redirecttabel. De hernoeming loopt door dezelfde cascade als die
van de Keeper zelf, niet door een kale `UPDATE`.

Eén valkuil die het bijna misging: de seed slaat een soort over zodra de Keeper
hem zélf verhuisd heeft, en onthoudt dat onder de **oude** slug
(`seed:type-renamed:<oud>`). Toen `lore` `werken` werd stond er geen `lore` meer
in `ENTRY_TYPES` om over te slaan — en dan zet `INSERT OR IGNORE` alsnog een lege
tweede "Geschriften & Kunstwerken" naast de volle rij die de Keeper al ergens heen
gebracht had. `VOORHEEN = { werken: 'lore' }` is de brug tussen de twee namen. Een
volgende hernoeming van een geseede soort hoort daar ook in.

### Waar ronde 28 eindigt

- **De niet-ronde knopen in het web** staan er nog: een landkaart-ruit houdt ~58%
  van de vierkante uitsnede over, een tijdlijn-pil een middenband. Het vraagt om
  een bounding box per soort knoop, en dus om een beslissing van Nick. Sinds
  ronde 27 onveranderd.
- **De view transition op de zij-knop** is weg, in ruil voor een schil die klopt.
  Als iemand hem terug wil: dat kan alleen als de laag zelf kan hertekenen zonder
  documentlading, en dat is een andere ronde.


## Ronde 29 — 12/13 September 2026: de co-op pass (§59, §60, §61, §62)

Deze ronde heeft geen nieuwe functie. De samenwerklaag hield zijn UX precies
zoals hij was en raakte zijn manieren van stukgaan kwijt: een tab die niet meer
kon navigeren, een muur die *Opgeslagen* zei terwijl er niets werd opgeslagen,
een tijdlijn die onder je handen omsprong. Vier regels, en één ervan
(§59) is een oude prikbordregel die eindelijk van de hele site is.

### Niets landt terwijl er een hand op de pagina ligt (§59)

Ronde 8 gaf het prikbord één regel over binnenkomend werk — *nooit toepassen
terwijl iemand sleept* — en elke pagina die daarna gebouwd is moest hem opnieuw
verzinnen of het zonder doen. `components/live/refreshHold.ts` is die regel voor
de hele site: wie bezig is neemt een *hold*, en zolang er één ligt onthoudt
`LivePage` dat er iets veranderde en ververst niet. Zodra de laatste hold
losgelaten wordt, ververst hij één keer.

Twee dingen die daarbij horen en die allebei een gemelde klacht waren. Een
wijziging van iemand anders die binnen `OWN_WRITE_MUTE_MS` van je eigen
schrijfactie valt wordt nu **uitgesteld tot voorbij dat venster, niet
weggegooid** — hem wegdempen liet een scherm staan tot er toevallig iets anders
gebeurde, en dat is precies wat leest als "op een bepaald moment update het niet
meer". En de herhaling na een herverbinding (`reason: 'resync'`) wordt nooit
gedempt: dat is niet je eigen echo, dat is alles wat je gemist hebt.

Het register staat met opzet op moduleniveau. Degene die de hold neemt is een
kind van de pagina en `LivePage` is zijn *buurman*, dus een context zou nooit
aankomen. Eén tab, één pagina, één register.

### Het prikbord heeft geen eigen hub meer (§60)

De beslissing die het opschrijven waard is: **een prikbord heeft geen eigen lijn
en geen eigen hub meer.** De abonnees, de presence, de roster, het uitwaaieren
van de pointerframes en het opruimen op TTL in `lib/boards/live.ts` zijn weg, en
een muur is nu een *plek* op de site-lijn, zoals een dossier of een landkaart.

Dit draait niets van ronde 8 terug. De drie regels daar — een wijziging is een
signaal en nooit het document; nooit toepassen terwijl er een hand op de muur
ligt; één pull tegelijk, de laatste wint — staan allemaal nog in `useBoardLive`,
en `tests/unit/board-live.test.ts` toetst nog steeds dat er een signaal over de
draad gaat, nu tegen de site-hub. Wat veranderde is alleen *door welke pijp* het
gaat, en de reden is rekenkunde: twee sockets per open muur, uit zes per
oorsprong. Een browser geeft er ongeveer zes, een open stream houdt er één voor
altijd vast, en wie het archief in een paar tabs open had kon niet meer van tab
wisselen tot elk venster van de site dicht was.

Daar hangen twee kleinere beslissingen aan. Het `changed`-frame draagt nu `by`
en de hub slaat de tab over die daarin genoemd wordt — dat is ronde 8's "vertel
het de schrijver nooit", één laag lager. En omdat het canvas zijn eigen tab-id
munt vóórdat de lijn bestaat, mag een lijn ook op een `alias` luisteren: zonder
dat hoort de schrijver zijn eigen opslag terug en boekt iedereen de `by` onder
een naam die in geen enkel pointerframe voorkomt, en dat is een kaartje dat een
rondje lang terugspringt.

Het derde stuk, de leiderstab, staat bewust achter één constante
(`ONE_LINE_PER_BROWSER`): het is het risicovolste van de ronde, en (a) en (b)
alleen al halveren het ergste geval. Zonder Web Locks of `BroadcastChannel`
valt het vanzelf terug op een lijn per tab.

De lijn hield ook op met opgeven. Wat daarvan een beslissing is en geen
reparatie: een backoff die **nooit 0 teruggeeft**. De 409-weg zette de teller op
nul, dus een server achter twee processen gaf elke tab een hete lus — zo neemt
één verkeerde instelling het hele archief mee. En `keepalive` wordt alleen nog
aan een klein afscheid besteed: het quotum is 64 KiB per oorsprong, en een
Tiptap-plak eroverheen werd geweigerd en dan eeuwig opnieuw gestuurd. Elk getal
dat hierbij hoort staat in `lib/live/wire.ts`, puur en getoetst, zodat
`LiveProvider.tsx` er zelf geen meer heeft.

Twee bestanden zijn weg: `app/api/boards/[id]/live/route.ts` en
`app/api/live/[room]/route.ts` — de tweede was al dood sinds de kamers op de
site-lijn gingen rijden.

### De muur stuurt alleen wat deze hand aanraakte (§61)

De client stuurde tot deze ronde zijn hele kaartenlijst mee met elke autosave.
De merge doet een upsert per id, dus die lijst is een bewering over *elke* kaart
op de muur — ook de veertig die deze persoon nooit aanraakte. Een scherm
waarvan het bijwerken is uitgesteld (een hand op een kaart stelt de merge uit,
met opzet, §8) postte daarmee een document van vóór andermans sleep, en
last-writer-wins draaide dat stilletjes terug.

Vandaar de dirty set: wat deze hand veranderde gaat mee, de rest niet, en het
gedeelde beeldvenster alleen als deze hand het verschoof. Serverkant hoefde er
niets voor te veranderen — afwezigheid was daar nooit een verwijdering, dat is
een grafsteen — maar dat is nu dragend en geen toevalligheid meer. (Het narrowt
ook §50's zin "een autosave stuurt alles wat de browser weet": dat is niet meer
waar, en de zijkant-toets daar blijft precies zo werken, want die toetst alleen
verwijzingen die nieuw zijn voor die muur.)

Daarnaast: opslaan is niet langer eenmalig. Een POST die nooit antwoordde hield
het slot voor de rest van de tab vast terwijl de strip *Opgeslagen* zei, en één
geweigerde kaart vergiftigde elke latere opslag. Nu: tien seconden en afbreken,
backoff met ruis (1, 2, 4, 8, 15 s), en de weigering leest het antwoord en
handelt ernaar — een geweigerde kaart (§50) gaat van de muur met de zin die het
archief zelf stuurde en de rest wordt gewoon bewaard.

Ten slotte deed de server per opslag van 300 ms een volledige
mentions-hertelling over het hele archief en een volledige revisie-snapshot
zodra een tweede hand meewerkte; beide zijn afgeremd (3 s en 10 s) zonder dat de
laatste stand ooit ongeteld of ongesnapshot blijft.

Onderweg gevonden en het opschrijven waard: **de draad die verdween.** Een
opslag onderweg plus een tweede gebaar op diezelfde draad → de merge
overschreef de lokale kopie → de volgende patch postte de verouderde draad
samen met de verwijdering van de speld waar hij aan hing, en de draad was overal
weg. De remedie is dezelfde regel één laag hoger: een binnenkomend document
wordt *om* alles heen toegepast wat nog niet opgeslagen is (`sync.pending()`).

**Bewust zo gelaten:** het ongedaan maken van een *toevoeging* verwijdert niets
op de server. De Ctrl+Z van de één mag geen kaart weghalen die de ander
ondertussen heeft opgehangen.

### De tijdlijn met z'n tweeën (§62)

Vier vragen aan Nick, vier antwoorden.

**Q1, elkaars hand op de as.** De hand van de ander wordt *op de as* getekend,
in de coördinaten van de as, met een klein tijdlabel onder de naam in de maat
van de tijdlijn zelf — dezelfde pijl die het prikbord en de landkaart gebruiken.
Afgewezen: de generieke handen van `LivePage` aan laten staan (een fractie van
de hoofdkolom zegt niets tegen iemand die op een andere zoom staat), en een hand
alleen tekenen tijdens het slepen. Een vinger meldt niets.

**Q2, "Alles tonen".** Vensters blijven vensters en krijgen banen zodat ze
elkaar niet overlappen; een klik brengt er één naar voren; een klik op de kale
as sluit het laatst geopende, een tweede klik het volgende, en de knop in de
balk sluit ze nog steeds allemaal. Afgewezen: een lijstweergave onder de as, en
"één klik ruimt de hele stapel op" houden.

**Q3, twee mensen in één blad.** Een vakje dat niemand heeft aangeraakt volgt
het archief; een vakje dat iemand heeft aangeraakt houdt hun versie en één
grijze regel zegt dat de ander iets verzette. Afgewezen: een dialoog die vraagt
wiens versie wint, een verzetting van de ander *Moment opslaan* laten oproepen,
en (voorlopig) een live veldkamer voor de naam en de beschrijving van de
tijdlijn zelf. Een gebeurtenis die onder een open blad wordt weggehaald houdt
zijn kop en ruilt zijn inhoud voor *Deze {gebeurtenis} is weggehaald.* +
*Sluiten*.

**Q4, telefoon.** Een lange druk op de kale as is de dubbelklik van de
telefoon. Afgewezen: een zwevende "+ hier"-knop en een dubbeltik.

Twee dingen die geen vraag waren maar wel een beslissing. De kant van een tag is
een **hash van zijn eigen id** en niet zijn plaats in de lijst: `index % 2` was
mooi en ondeelbaar — één gebeurtenis er middenin zetten klapte bij iedereen elke
latere tag naar de andere kant van de as, terwijl ze zaten te lezen. En typen in
een gebeurtenis is **geen wijziging aan de tijdlijn**: een `live`-schrijving die
alleen de woorden raakte laat `timelines.updatedAt` met rust, want dat is de
kolom waar elk ander scherm via `timeline:{id}` naar kijkt, en hem aanraken per
1,5 seconde typen liet iedereen zijn pan, zijn zoom en zijn open vensters
kwijtraken.

De 404 in plaats van de 403 op een weggehaalde gebeurtenis komt **na** de poort
van de tijdlijn zelf (`eventAccess`: tijdlijn → bestaat → gebeurtenis), zodat
iemand die de tijdlijn niet mag zien hetzelfde antwoord krijgt voor een id dat
bestaat en een id dat niet bestaat. Regel 44's "weg, of niet voor jou" geldt ook
hier.

### Waar ronde 29 eindigt

- **De leiderstab staat aan.** Als hij zich in het veld misdraagt is
  `ONE_LINE_PER_BROWSER` de uitknop en is de terugval een lijn per tab.
- **HTTP/2 op de VPS is van Nick.** Tot dat aanstaat is de leiderstab wat een
  browser onder de zes-socketgrens houdt; de nginx-regels staan in `README.md`.
- **`placeWindows` rekent lanehoogtes als een maximum per kant per baan**, niet
  per horizontale reeks: één hoog venster duwt elk venster in baan 1 zijn hoogte
  opzij. Cosmetisch.
- **Ongedaan maken van een toevoeging op een prikbord verwijdert niets op de
  server** — met opzet, zie hierboven.
- **De tijdlijn heeft nog geen live veldkamer voor zijn eigen naam en
  beschrijving.** Bewust uitgesteld (Q3).

## Ronde 30 — 13 September 2026: de voordeur, de wachtende punaise, en een geschiedenis die iets zegt (§63, §64, §65)

Zeven klachten van Nick, en geen ervan over iets wat niet werkte. Het waren
zeven plekken waar het archief *wel* deed wat het moest en er niets over zei, of
waar het onderweg iets weggooide dat van jou was. Drie ervan werden een regel.

### De voordeur (§63)

Twee klachten, en het waren dezelfde klacht twee keer.

**"Als ik enter en het zijn er te weinig dan resetten de andere velden ook."**
Dat is geen bug in dit formulier maar een ontwerpbeslissing van React: een
`<form action={…}>` is een formulieractie, en React roept er na afloop
`requestFormReset()` op, omdat het gewone geval een formulier is dat lukte. Een
wachtwoord van zeven tekens kwam dus terug met zijn zin én met een lege
uitnodigingscode en een lege naam.

Het had op drie manieren gerepareerd kunnen worden en het is alle drie geworden,
met opzet — dit is het eerste scherm van het archief en het mag niet slim zijn.
De regels worden eerst in de browser gevraagd (`run()` is een client-functie aan
`useActionState`), de vakjes lezen hun `defaultValue` uit de echo, en een
`useEffect` schrijft ze er ook nog met de hand in. Dat laatste omdat de tweede
manier ervan afhangt dat React in dezelfde commit reset; een effect loopt ná de
commit en heeft dus het laatste woord.

De beslissing die het opschrijven waard is: **de echo verlaat de browser niet.**
`run` heeft de `FormData` nog in handen nadat de server geantwoord heeft, dus het
archief hoeft nooit een wachtwoord terug te sturen om de vakjes te laten staan —
en de serveractie krijgt `{}` mee in plaats van de vorige staat, want argumenten
van een serveractie reizen mee in het verzoek en `prev` meegeven zou de hele echo
weer naar boven posten. Bij *inloggen* wordt het wachtwoord wél gewist en de naam
bewaard: het wachtwoord was het verkeerde, en het laten staan nodigt uit tot
dezelfde klik. De vakjes staan `readOnly` zolang de actie loopt, want een letter
die je tijdens de rit typt zou door het herstel stil worden weggegooid.

En de zin staat nu onder het vakje waar hij over gaat, niet als één rode regel
onder alles. Daarmee kwam ook de laatste Engelse hoek van het archief aan het
licht: `passwordProblem` en `usernameProblem` antwoordden *"Use at least 8
characters."* — op het eerste scherm dat een nieuwe speler ziet. Ze staan nu in
`lib/auth/rules.mjs` en `lib/auth/username.mjs`, twee bestanden die niets
importeren, zodat de browser dezelfde zin stelt als de server.

**"Een nieuw account aanmaken op de login pagina is ook heel erg onduidelijk."**
Het stond er wel: *"Nieuw hier? Gebruik je uitnodigingscode."*, acht grijze
woorden onderaan, in hetzelfde `.small .muted` als de waarschuwing erboven, en
het woord dat de bestemming beschreef stond waar een mens een *zelfstandig
naamwoord* verwacht in plaats van een werkwoord. Het is nu een paneel met een
stippellijn, een kop, een knop over de volle breedte (**Registreer je nu**) en
eronder de enige voorwaarde. Bewust geen tweede rode knop: het rode stempel op
die pagina is *Inloggen*, en twee rode knoppen maken van een pagina een vraag.
Dit paneel is hard te missen door zijn vorm.

Twee prijzen die we bewust betalen. `noValidate` staat aan, dus een leeg vakje
krijgt onze Nederlandse zin op dezelfde plek in plaats van een bel in de taal van
de browser. En een client-functie aan `useActionState` betekent dat het formulier
geen serveractie meer als `action` heeft, dus het verzendt niet meer zonder
JavaScript. Dat was nooit een ondersteunde manier om dit archief te gebruiken en
het was eerder per ongeluk waar.

### De punaise die wacht (§64)

**"Als ik vanuit een lege lijn een artikel toevoeg die nog niet onderdeel is van
het dossier … dan spawned hij in los van het einde."** De eerste agent zocht dit
in het web en vond daar niets, om de goede reden: in het web valt niets te
slepen. Het is §52 op het prikbord — een draad die je op kaal kurk loslaat duwt
een kale punaise in de muur, knoopt de draad eraan en opent de zoekdoos.

Wat er stuk was: die punaise werd alleen onthouden in de *state* van die doos.
Escape, een klik op het kurk en een binnengekomen pull van iemand anders maakten
hem allemaal leeg, en de zoekbalk bovenaan de muur gaf helemaal geen plek mee.
Dat is waarom de klacht precies over dit geval ging: een artikel dat al in het
dossier zit pak je uit de lade, en alleen een artikel dat er *niet* in zit loopt
via de doos en via "Toevoegen aan {dossier}".

De beslissing: **het wachtende spoor staat in een ref, en wordt op precies één
plek opgebruikt** — op het moment dat er echt een kaart hangt. Een blad dat
zonder opslaan dichtgaat laat de punaise, de draad en de vraag dus staan, en de
volgende keuze landt er nog steeds op. Afbreken laat ze ook staan: dat is wat
§52 altijd deed, een verkeerd getypte Escape mag geen net getrokken draad
vernietigen, en het is wat de balk in staat stelt te antwoorden. De kaart erft de
positie die de punaise *nu* heeft, niet waar de draad ooit viel.

En de les die de e2e-suite ons leerde en die niets met punaises te maken heeft:
de eerste versie zette een regeltje in de werkbalk zodra er een draad wachtte.
`.board-tools` ligt *boven* `.board-viewport`, dus de hele muur schoof omlaag, en
een spec die de kop van een speld één keer opmeet zat er bij de tweede sleep
twintig pixels naast — met een rood dat naar de zoekdoos wees en niet naar de
opmaak. Niets in die werkbalk dat aan en uit kan mag nog ruimte innemen.

### De geschiedenis (§65)

**"De edit history laat niet zien wat er aangepast is, het is gewoon een log met
bijna 0 info."** Klopt, en het kon ook niet anders: de regel printte een naam en
een tijd, en het enige dat erachter zat was een regeldiff van de lopende tekst.

Er hoefde niets nieuws voor weggeschreven te worden. `writeRevision` maakt al
sinds het begin een momentopname van het hele artikel, dus wat een versie *deed*
is het verschil met de versie eronder. Dat is `lib/entries/revisionDiff.ts`,
puur en getoetst, en het is puur omdat elke zin die de geschiedenis afdrukt een
beslissing is over wat een lezer mag weten — en zulke beslissingen horen niet in
een servercomponent te worden samengesteld.

Vier dingen worden niet gezegd, en de laatste twee zijn het interessantst. Een
koppeling wordt geteld en nooit genoemd (regel 7: een id naar een naam oplossen
zou een artikel verklappen dat het archief misschien dichthoudt).
Zichtbaarheid en Keeper-aantekeningen zijn van de Keeper, en de woorden van die
aantekeningen reizen niet eens mee uit de database — `listRevisions` selecteert
die kolom alleen voor een Keeper, want `getEntryBySlug` wist hem al en een tweede
weg die hem alsnog oplevert maakt die ene redactie ongedaan. Uit een **tijdvak
dat dicht stond** wordt niets geciteerd: de naamwoorden blijven staan, de
antwoorden niet. En een lege lijst levert een lege zin die als *niets* wordt
afgedrukt, want "geen zichtbare wijziging" zou juist het teken zijn dat de Keeper
aan de zichtbaarheid gedraaid heeft.

Dat tijdvak sloot ook een gat dat er al zat en dat deze ronde alleen maar vond:
het venster achter *Bekijken* printte de lopende tekst van elke versie aan
iedereen die het artikel mag lezen — inclusief een versie die geschreven is toen
het artikel op de Keeperkant stond en die leeggehaald was voordat het artikel
openging. Zo'n versie zegt dat nu, in plaats van zichzelf voor te lezen.

Twee reparaties in de momentopnames zelf waren nodig *voordat* die aftrekking de
waarheid kon vertellen, en allebei waren het stille fouten van jaren. De
ordening had een tiebreak nodig (`created_at` is hele seconden en terugzetten
schrijft er twee in dezelfde), en `writeRevision` coalesceerde op de notitie van
de *nieuwe* aanroep en nooit op die van de rij die hij overschreef — dus
"aangemaakt" hield in de praktijk vast hoe een artikel er vijf minuten ná het
maken uitzag, en een "teruggezet" werd stil overschreven door de eerstvolgende
typfout. Een rij met een notitie legt een gebeurtenis vast en wordt niet meer
overschreven. Terugzetten schrijft sindsdien ook een momentopname van wat het
opleverde, zodat de keten sluit.

Aan de leeskant: tien `json_extract`-kolommen in plaats van de hele blobs (de
grootste sleutel is `body`, het hele ProseMirror-document, en beschrijven heeft
daar niets van nodig — 0,75 ms tegen 6,36 ms op honderd opnames van 17 KB), één
rij voorbij de pagina lezen zodat de onderste rij die je ziet door iets
beschreven kan worden, en de tekst geteld als twee multisets van regels in plaats
van met `diffLines`, want een LCS honderd keer per pagina is een kwadratische
tabel honderd keer.

### Vier kleinere dingen

- **"Die artiekel".** In de eerste alinea van *Jouw karakters* stond twee keer
  een fout lidwoord bij een het-woord: "maak de {artikel}" en "op die {artikel}".
  De rest van het archief schrijft het goed, dus dit week als enige af.
- **Een verwijzing is een link.** Middel- en rechtermuisknop deden niets op een
  chip in de editor (daar stond `window.location.href`, die modifiers en
  muisknoppen volledig negeerde), op een kaart op een prikbord, op een knoop in
  het web en op een tag op een tijdlijn. Waar een echt `<a href>` kon is het er
  nu een — met de voorwaarde dat elke druk die de muur, de as of het doek zelf
  toebehoort de standaardactie van die link weigert, en dat een sleep nooit
  navigeert. Waar het niet kon (een knoop is een streek in een `<canvas>`) doen
  `auxclick` en de modifiers het werk. De prijs staat in
  `tests/e2e/web.spec.ts`: de rijen in het webpaneel waren `<button>`s en zijn
  `<a>`s, dus hun rol in de spec veranderde mee. Dat is de goede kant op —
  een rij die een artikel aanwijst *is* een link.
- **"Gespeeld op" heet "Verslagdatum".** Het enige veld op een sessierapport dat
  over de tafel ging in plaats van over de wereld. Nick koos uit vier
  voorstellen (*Opgetekend op*, *Dagtekening*, *Opgemaakt op*, *Verslagdatum*).
  Via een merkteken in de seed, en alleen waar het label nog woord voor woord het
  geleverde is: een Keeper die het zelf al anders noemde houdt zijn woord (§11).
  De sleutel `date_played` verandert niet — daar hangen de ingevulde datums aan.
- **Drie dingen uit de review die geen klacht waren.** Een legacy-uitsnede
  (`{x, y, zoom}`) naast een uitsnede van ronde 19 (`{portrait: …}`) liet elke
  oude versie "bijgesneden" roepen; `normaliseCrops` aan beide kanten lost dat
  op. Een snelheidslimiet op het inlogformulier gooide de cursor in het
  naamvakje, terwijl die zin van geen enkel vakje is. En `run` had geen
  `try/catch`, dus een verzending zonder verbinding kwam als een error-boundary
  terug in plaats van als een zin — met een uitzondering voor wat Next's eigen
  `redirect` over een `digest` laat rijden, want dát doorslikken zou iemand
  stranden op een formulier dat net gelukt was.

### Waar ronde 30 eindigt

- **Zonder JavaScript gaat de voordeur niet open.** Zie §63; bewust.
- **De geschiedenis leest honderd versies.** Bij meer dan honderd is de onderste
  rij die je ziet geen "aangelegd" meer maar een rij zonder samenvatting, wat
  klopt maar niet uitlegt dat er meer is. Een knop "ouder" is er niet.
- **Een tijdvak wordt afgemeten aan de zichtbaarheid van de twee momentopnames**
  rond een stap. Een artikel dat tussen twee opnames in heen en terug op de
  Keeperkant stond zonder dat er iets opgeslagen werd, is daarmee niet te zien —
  in de praktijk schrijft omslaan een opname, maar de regel is "wat de opnames
  zeggen", niet "wat er gebeurd is".
- **Het wachtende spoor is er één.** Twee kale punaises aan twee draden: alleen
  de laatste wordt vastgehouden, de oudere blijft staan zoals hij stond.

## Ronde 31 — de stamboom (§66)

Eén ding, en het grootste dat er sinds het prikbord bij gekomen is. Nick vroeg
om **stambomen als een nieuwe soort ding, met een eigen tabblad naast de
prikborden**, die net zo goed voor families als voor goden, entiteiten en
lovecraftiaanse dingen moeten werken — dus de artikelen erin moeten buigen.
Verder: fijne bediening, een eigen rand per soort, co-op die vloeiend werkt, en
de bomen moeten *overal* opduiken — op prikborden, in het web (vanzelf), in
dossiers. En de kern van de vraag: **het invullen van ouders, grootouders en
kinderen op de meer-details-kant van een artikel moet de boom vanzelf voeden.**
Achternaam misschien als los vakje. Eén boom moet meerdere families aankunnen.

### Vier ontwerpvragen, en Nicks antwoorden

1. **Wie staat er in een boom — iedereen die verwant is, of wie je kiest?**
   Gekozen leden *plus* schimmen: wie er volgens de velden bij hoort maar niet
   in deze boom staat, staat er vaag naast met een `+`.
2. **Mag er iemand in staan zonder artikel?** Ja — losse kaartjes, met
   "Artikel aanmaken" erop zoals een prikbord en een tijdlijn dat hebben, en ze
   moeten in het web verschijnen.
3. **Zet je de kaartjes zelf neer, of doet het archief dat?** Automatisch
   schikken, met slepen om iets vast te zetten.
4. **Welke velden worden er geleverd?** Ouders + Kinderen + Partner op personen,
   Achternaam als apart tekstveld, en op het pantheon daarbovenop Geschapen
   door / Schepselen / Aspect van — én gewoon Ouders/Kinderen/Partner op goden.
   Nick vroeg zich hardop af of Achternaam niet beter een verwijzing naar een
   Familie-artikel kon zijn. Antwoord: **allebei houden.** `familie` (§51) is de
   *band* — hij kleurt de rand, noemt de tak, en een Familie-artikel mag als
   banier in de boom staan. `achternaam` is de *geprinte naam*, van iemand die
   ingetrouwd is of als vondeling binnenkwam. Dat zijn twee verschillende dingen
   en ze horen niet in één vakje.

### De beslissingen

1. **Verwantschap staat op het artikel, niet in de stamboom.** Een
   koppelingsveld kan een rol dragen (`FieldDef.role`: parent | child | partner
   | kin) en een stamboom is een *venster* op wat die velden zeggen. Hij bewaart
   alleen wat van hemzelf is: wie erin staat, de vastgezette plekken, de losse
   kaartjes, en de lijnen die zo'n kaartje raken. `mergeTreeState` gooit elke
   lijn tussen twee *artikelen* weg — server én browser. Waarom: twee plekken
   die hetzelfde feit bewaren zijn twee plekken die het oneens kunnen worden, en
   dan is de vraag "welke van de twee liegt er?" niet te beantwoorden. Het maakt
   ook Nicks eigenlijke vraag waar: de infobox *is* de stamboom.
2. **Het label van het veld is het woord op de lijn.** "Geschapen door" heeft
   daarom geen eigen code nodig — het is een veld met de rol Ouder. Dat is de
   hele reden dat dezelfde tekening voor een familie en voor een pantheon werkt,
   en het houdt de vier rollen op vier.
3. **De server spiegelt.** Ouder ↔ Kind, Partner ↔ Partner; weghalen net zo
   goed. Zonder dat vult iemand "Kinderen: B" in op A, kijkt op B's pagina en
   ziet daar niets — en de helft van elke boom zou eenrichtingslijnen zijn.
   Verwant wordt met opzet **niet** gespiegeld: een aspect, een eed, een
   vermoeden is de claim van één kant, en een automatische andere kant zet
   woorden op een pagina die niemand gekozen heeft.
4. **De spiegeling zit binnen `updateEntry`, ná de §38-poort, en nooit
   recursief.** Ze schrijft met een rechtstreekse `db.update`. Een tweede
   `updateEntry` zou terugspiegelen (pingpong tussen twee rijen) en zou een
   *voorstel* indienen zodra de schrijver de andere pagina niet mag bewerken —
   een voorstel dat niemand gedaan heeft. Een voorstel spiegelt dus op het
   moment dat het goedgekeurd wordt, en niet eerder. De andere kant krijgt
   `updatedAt` en `recomputeFieldMentions`, maar bewust **geen** revisie, geen
   feed-regel en geen nieuwe `updatedBy`: B's geschiedenis (§65) hoort niet vol
   te lopen met wat A op zijn eigen pagina typte.
5. **Geen SQL-migratie voor de velden, wél voor de tabel.** De velden komen
   binnen achter het merkteken `seed:round-31-stamboom`, in de vorm die §51
   uitvond (aanplakken, bestaande sleutel overslaan, stoppen bij twintig velden,
   een handgezette rij met rust laten). `family_trees` is wél een migratie:
   `0023_family_trees`. De *staat* van een boom is één JSON-blok dat bij elk
   lezen genormaliseerd wordt — dat is de prikbordregel en dus ook zijn migratie.
6. **De opmaak wordt nooit bewaard, alleen de punaises.** `layoutTree` is puur
   en rekent hem elke keer opnieuw uit. Waarom: een bewaarde opmaak veroudert
   zodra iemand op een heel andere pagina een veld invult, en dan staat er een
   boom die niet meer klopt met de velden waar hij een venster op is. Een
   gesleept kaartje wordt precies teruggelegd en duwt met opzet niemand opzij —
   de automatische helft om de handmatige heen laten stromen is een veel groter
   idee, en het eerlijke simpele gedrag is dat je ziet dat je kaartje overlapt.
7. **Het `+`-handvat schrijft een veld, niet een lijn.** Via
   `POST …/relations` → `writeRelation` → `updateEntry`, met de hele array. Het
   recht dat gevraagd wordt is dat van het *artikel*: wie de stamboom mag
   tekenen maar het artikel niet mag bewerken, dient een voorstel in. Dat is de
   prijs van beslissing 1 en hij wordt met open ogen betaald.
8. **Promoveren gooit weg en telt hardop.** "Artikel aanmaken" op een los
   kaartje maakt van elke lijn een veld — bij voorkeur op het nieuwe artikel
   zelf, anders op het andere uiteinde. Een lijn waar geen van beide soorten een
   veld voor heeft kán nergens heen (zie 1) en wordt geteld: *"1 lijn is niet
   overgezet."* Stil laten verdwijnen zou erger zijn.
9. **De tekening is per lezer.** Een artikel dat je niet mag zien is *afwezig* —
   nooit een vage kaart, nooit een **Ontbreekt**-stempel (regel 1): "X heeft een
   ouder die je niet mag zien" is zelf een geheim. Schimmen komen daarom alleen
   uit de velden van de leden zelf (de spiegeling maakt dat compleet voor
   ouder/kind/partner), en er gaan er hoogstens zestig in beeld.
10. **`memberCount` is van de lezer.** Een plank die "12 personen" zegt over een
    boom met elf geheimen erin telt de geheimen hardop. Prijs: er is geen sortering
    op "meeste personen".
11. **`/stambomen` staat alleen in het menu op een computer.** De tabbalk van een
    telefoon zit vol bij acht. Op een telefoon kom je in een boom via een
    dossier, via "Genoemd in", of via de teller op de startpagina.
12. **In het web zijn het twee lijnen, niet één.** `inTree` (wie staat waar) is
    van de boom; `verwantschap` (`lineage`) wordt uit de artikelen gelezen, van
    *elke* knoop in het web, of er nu een stamboom omheen staat of niet — anders
    zou het web alleen verwantschap kennen die iemand toevallig getekend heeft.
    Daarom moest **een infoboxlijn wijken voor een verwantschapslijn**
    (`yieldToLineage`): zonder die regel wordt elke familie twee keer getekend,
    één keer als "infobox" en één keer als "verwantschap". Het gebeurt op build
    time, naast `collapseMentions`, want het aantal, het paneel en de tekening
    moeten naar dezelfde verzameling kijken.
13. **Ongedaan maken gaat over wat dit scherm bezit.** Plekken, kaartjes, lijnen
    en wie erin staat — nooit een veld op een artikel. Dezelfde redenering als
    §29's op het prikbord: één iemands Ctrl+Z mag niet weghalen wat een ander net
    ergens anders opschreef. En net als daar verwijdert het ongedaan maken van
    een *toevoeging* niets aan de serverkant.
14. **Inkt op een stamboom is in wereldmaten**, zoals op een prikbord
    (`screenWidth / zoom`) — de vierde plek met een tekenlaag, en met opzet
    géén vijfde manier om een breedte te meten. De Keeperschakelaar van die laag hangt onder de vouw
    (`#tree-underfold`), zoals bij de landkaart: in de rij nam hij 132 px van het
    doek af, en §34 zegt dat het doek het scherm krijgt.
15. **De site-lijn mag nu een `:` in een gedragen id.** `pointerFrame` liet
    alleen `[A-Za-z0-9_-]` toe, maar wat een stamboom draagt is `entry:{id}` of
    `loose:{id}` — de twee wonen in één tekening en een kaal id kan niet zeggen
    welke van de twee het is. Zonder die verandering werd de hand van de ander
    wél getekend en bleef het kaartje eronder stilstaan. Er wordt niets van
    geïnterpoleerd in HTML; het is een sleutel in een object en aan de andere
    kant een opzoeking.
16. **Twee dingen die de review vond en die niets met stambomen te maken hadden.**
    `KEEPER_NOTES_KEY` in `lib/live/rooms.ts` matchte `[a-z]+` en zou dus nooit
    een soort met een liggend streepje erin gematcht hebben — `family_tree` was
    de eerste, maar de fout stond er al. En `PinSelectionButton` maakte van een
    `board`-knoop (en zou van een `family_tree`-knoop) een kapotte tijdlijnkaart
    gemaakt hebben, omdat het einde van die functie "anders is het een tijdlijn"
    zei; allebei hebben nu hun eigen kaartsoort.

### Eén beslissing van ronde 24 die deels teruggedraaid wordt

De aantekening bij ronde 24 zegt: **"Alleen prikborden kunnen van dossier
veranderen"**, met `timelines` en `maps` als hetzelfde gat. Dat is nu
**"prikborden en stambomen"**: `setFamilyTreeCase` is er op de dag dat de
stamboom gebouwd wordt, met dezelfde twee rechten als `setBoardCase` (je mag de
boom bewerken, én je mag dat dossier openen) en met §48's verstoppen-reist-naar-
binnen erin. Het gat is dus één soort kleiner geworden en niet dicht:
**tijdlijnen en landkaarten kunnen het nog steeds niet.** De reden dat het hier
wél meteen gebeurde is dat een stamboom ín een dossier hoort — het is bijna
altijd het dossier van dat onderzoek — en dat een nieuwe soort ding zijn
volledige uitrusting hoort te krijgen op de dag dat hij gemaakt wordt (§40, §48).

### Wat er bewust niet in zit

- **Een `lineage`-lijn zonder richting krijgt toch een pijlpunt.** Partner en
  verwant zijn wederzijds, maar in het web krijgt elke soort lijn behalve een
  onbeschreven draadje een punt. Eén uitzondering is er al; een tweede maken was
  duurder dan het waard is.
- **Een soort met twee ouder-velden spiegelt in het bovenste.** Abnormaliteiten
  en het pantheon hebben zowel *Ouders* als *Geschapen door*, en de spiegeling
  schrijft in het **eerste** veld met de omgekeerde rol. "Schepselen: X" op een
  god landt dus in X's *Ouders* en niet in *Geschapen door*. Één veld dat één
  keer gekozen wordt is beter dan een waarde die in twee vakjes komt te staan; de
  Keeper kan het andersom krijgen door de velden in Beheer te verslepen.
- **Geen revisie of feed-regel op de gespiegelde kant** (beslissing 4, met opzet).
- **Een `kin` die alleen het andere artikel opschrijft levert geen schim.**
  Schimmen komen uit de velden van de leden zelf en uit de uiteinden van de
  eigen lijnen van de boom; `kin` wordt niet gespiegeld, dus "B zegt dat hij een
  aspect van A is" wordt nooit gelezen terwijl je naar A kijkt. Ouder, kind en
  partner zijn wél compleet, want die staan door de spiegeling op beide pagina's.
- **Het zwevende doosje en het menu worden onderaan afgeknipt** door de
  `overflow` van `.tree-stage`. Het doosje klemt zichzelf binnen het doek, het
  menu niet.
- **De dubbele partnerlijn staat 2 px uit elkaar, in wereldmaten**, dus onder de
  25 % vallen de twee strepen samen tot één.
- **`prefers-reduced-motion` laat een gedragen kaartje van beeld naar beeld
  springen** in plaats van te glijden. Dat is wat die instelling vraagt, maar het
  ziet er op een stamboom schokkeriger uit dan op een prikbord.
- **Schimmen zijn niet te slepen en niet vast te zetten.** Ze staan waar de
  opmaak ze zet; wie ze wil verschuiven haalt ze eerst binnen.
- **`viewerId`, `peopleNames` en `access` worden door het doek niet gebruikt** —
  de namen bij de handen komen van de live-lijn.
- **`family_tree.restored` heeft geen Nederlandse feed-regel** (en
  `board.restored` had er ook al geen).
- **`writeEntryDate` gaat nog steeds langs `updateEntry` heen.** Het schrijft
  alleen ooit `fields.date` en kan dus nooit een rol dragen, maar het is de ene
  weg naar `entries.fields` die de spiegeling niet passeert.
- **Geen e2e voor de stamboomknoop in het web zelf**; die kant is met unit-tests
  in `web-graph` vastgelegd.

### Wat de poetsronde erna nog veranderde

Een leftover van hierboven is **weer weg**: het doek haalde op een telefoon 0,55
van het scherm omdat de naam er twee keer stond (in de §34-kop én in een eigen
balk) en de knoppen met hun volle namen over twee rijen braken. De kop *is* nu
het invulvak (`TreeTitle`) en de knoppen laten onder 600 px alleen hun letters
vallen, dus het doek staat op 614 van 844 px (73 %) en
`canvas-fills-the-screen.spec.ts` heeft geen eigen ondergrens meer nodig — de
gedeelde 62 % van §34 volstaat. Bij dezelfde ronde: de eerste klik op een naam
kiest het kaartje en pas de tweede opent het artikel (Ctrl/⌘, middelklik en
Enter openen meteen), de vangst van de aanwijzer wordt pas op `DRAG_SLOP`
genomen omdat Chromium de muisgebeurtenissen naar het vangende element
verlegt — met een vangst op `pointerdown` kreeg de `<a>` in een kaartje zijn
klik nooit — een lijn van de boom naar een artikel dat er niet in staat maakt
van dat artikel een schim in plaats van de lijn stil te laten vallen, en de twee
losse kaartjes in `seed-wereld` hangen nu ergens aan (*De vader van Pier* als
ouder van het eerste lid, *Iets uit de diepte* als **Aspect van** bij de eerste
god).

### De cijfers

- vitest: 80 bestanden / 1250 tests (ronde 30 in deze sessie: 71 / 1033).
- `tsc --noEmit` stil, `npm run build` exit 0.
- Playwright per spec: `family-trees` 1:20 op desktop en 0:55 op de telefoon
  (8 + 3 gevallen), `family-tree-coop` 0:57 (2), `canvas-fills-the-screen` 0:54
  per project, `no-console-warnings` 1:03 / 1:49 onder `E2E_DEV=1`. Beide
  familie-specs samen onder `E2E_DEV=1`: 3:54 voor tien tests.

## Ronde 32 — het kaartje: zijn familie en zijn kleuren (§66, §45)

Een kleine naronde op ronde 31, met drie dingen die Nick vroeg toen hij de
stamboom voor het eerst echt gebruikte. Eén: **"Stambomen moeten gelinkt kunnen
worden aan families (niet altijd, maar families moet een link hebben
hiervoor)."** Twee: de kleuren van de stamboom moeten net als al het andere in
**Beheer → Kleuren** te verzetten zijn. Drie: de namen in een stamboom waren in
het donkere thema niet te lezen — er moest een kleurronde overheen zodat hij in
elk van de vier schema's werkt.

Geen nieuw regelnummer: dit rekt §66 (de stamboom) en §45 (de vier
kleurschema's) op, en de merktekens in de code zeggen daarom `§66` en `§45/§66`.

### Twee vragen, en Nicks antwoorden

1. **Waar horen de stamboomkleuren te wonen — in Beheer → Kleuren voor het hele
   archief, of per boom?** In **Beheer → Kleuren**, voor het hele archief. Een
   stamboom is geen ding met een eigen huisstijl; hij is een venster op het
   archief en hoort eruit te zien als de rest ervan. Per boom zou een tweede
   plek zijn waar kleur bewaard wordt, en dan is de vraag welke van de twee wint
   (dezelfde redenering als beslissing 1 van ronde 31, één laag hoger).
2. **Hoe wijst een familie naar een boom — een veld dat je invult, of iets dat
   het archief zelf afleidt?** Een **veld op Families**, met de hand ingevuld.
   Afleiden zou moeten raden: een boom met drie Boones erin is niet
   vanzelfsprekend "de stamboom van de familie Boone", en het pantheon is van
   niemand. En een geraden verband is niet weg te halen.

### De beslissingen

1. **Een kaart is een vlak van zichzelf, en draagt dus zijn eigen inkt.** Dit is
   de hele kleurhelft van de ronde in één zin. Het kaartje in een stamboom werd
   geverfd met `--card-face` — een licht papier in élk schema, ook de donkere,
   want zo was het prikbord bedacht — en de naam erop werd geschreven met
   `--ink`, dat in een donker schema bijna wit is. Wit op beige. Niets aan die
   twee tokens was fout; fout was dat iets dat op een kaart getekend wordt de
   inkt van de *pagina* las. Sindsdien geldt: niets dat op een kaartje staat
   grijpt naar `--ink` of `--paper*`. Wat er *naast* een kaartje op het doek
   staat — de kiezer, het menu, de handvatten, de lege melding, de werkbalk —
   houdt gewoon de paginatokens, want dat zijn geen kaarten.
2. **Vijf tokens, geen vier.** De stamboom kreeg er vier (`--tree-face`,
   `--tree-ink`, `--tree-line`, `--tree-accent`) in een eigen groep *De
   stamboom*, en het prikbord kreeg `--card-ink` erbij — want daar stond het
   antwoord al goed, maar als een hard ingetypte `#1f1b16` op `.board-card` en
   `.board-tray-card` die niemand kon verzetten. Dezelfde regel, twee plekken:
   hem op één plek repareren zou betekenen dat het prikbord de volgende keer
   dezelfde bug krijgt. Negentien tokens werden er zo vierentwintig.
   `--tree-rule` en `--tree-ink-soft` zijn met `color-mix` van de twee
   kaarttokens **afgeleid** en met opzet géén tokens: een Keeper hoort twee
   knoppen te draaien en niet vier, en een rand die niet meebeweegt met de kaart
   is precies het soort losgeraakte paar dat deze ronde repareert.
3. **De donkere kaart is *lichter* dan het doek, niet donkerder.** Dat was de
   ene keuze die eerst de andere kant op ging. Een kaartje donkerder dan de
   ondergrond leest niet als papier maar als een **gat** in het doek; papier
   ligt erop en vangt licht. `--tree-face` is dus `#2e2922` op een donkerder
   doek, en `tests/unit/tree-contrast.test.ts` legt vast dat het verschil met
   `--paper-dark` tussen 1,1 en 3 blijft: te weinig en het kaartje verdwijnt, te
   veel en het schittert.
4. **Het goud is `#9a7729` in het donker, en dat is met opzet niet lichter.** De
   banier van een huis draagt witte letters (`--house, var(--tree-accent)` met
   `color: #fff`), dus het goud moet donker genoeg blijven om die letters te
   dragen. Een lichter goud zou beter opvallen op het doek en de tekst erop
   onleesbaar maken — en een banier zonder leesbare naam is erger dan een banier
   die iets minder opvalt. `--house` blijft er overigens overheen gaan: een
   Familie met een eigen kleur houdt die.
5. **Het veld bewaart naam én slug, en niet alleen een id.** Een `case_link`
   bewaart een kaal id omdat de server het dossier per lezer opzoekt
   (`resolveCaseRefs`) voordat de infobox getekend wordt. Voor een stamboom
   bestaat die opzoeking niet, en het chipje wordt rechtstreeks uit de infobox
   getekend, dus reist `{ id, name, slug }` mee — de vorm van een `entry_link`.
   Prijs, met open ogen betaald: een verwijzing is een *kopie*, dus een
   hernoemde of weggegooide boom laat een chipje achter dat naar een 404 wijst.
   Dat is precies wat een verouderde `entry_link` ook doet, en het is beter dan
   een pagina die weigert te tekenen. Regel 19 in de README zegt "geen naam in
   de JSON"; dit is de uitzondering, en ze staat daar nu bij genoemd.
6. **Geen "'X' aanmaken"-rij in de kiezer.** `CasePicker` heeft er een,
   `FamilyTreePicker` met opzet niet: een dossier dat uit een infoboxvakje
   ontstaat is meteen een bruikbaar dossier, maar een stamboom is een doek met
   een eigen plank, en een boom die zo tevoorschijn komt is een lege tekening
   die niemand ooit opent. Wie een boom wil, maakt er een waar bomen gemaakt
   worden.
7. **De familie staat in het regeltje boven de kop, naast het dossier.** Eerst
   stond er een eigen regel *"Stamboom van Het huis Den Hollander"* onder de
   naam. Dat werkte niet: de §34-kop is **één rij**, en die extra zin duwde de
   titel eruit — de naam van de boom werd afgekapt om te kunnen zeggen van wie
   hij was. Het is nu een chipje in de `.eyebrow`, achter het dossier
   (`· ⛨ De familie Boone`, `data-testid="tree-head-of"`), want het is dezelfde
   soort feit ("dit hoort bij …") en het staat op dezelfde regel als het andere.
   Per lezer, zoals alles op die pagina: een Keeper-familie die hierheen wijst
   wordt voor een speler niet afgedrukt (regel 1).

### Wat er bewust niet in zit

- **Drie hard ingetypte kleuren op een prikbordkaart blijven staan**:
  `.board-card-kind` `#6d6357`, `.board-card-text-empty` `#8a8072` en
  `.board-card-text-input` met `background: #fff`. Ze staan alle drie op
  `--card-face`, dat vandaag in elk schema licht is, dus er is nu niets mis.
  Maar een Keeper die de kaart donker verft krijgt grijs op donker met een wit
  vak in het midden. De cure is dezelfde als bij `--card-ink`: een `color-mix`
  van `--card-ink` en `--card-face`, geen drie nieuwe tokens.
- **De Keeper-paletten zijn met de contrasttest nagerekend en niet met het oog
  bekeken.** De vier schema's staan in `tests/unit/tree-contrast.test.ts`, maar
  van de twee Keeper-paletten is alleen de rekensom gedaan; er is geen
  schermafdruk van een stamboom op de Keeperkant in het donker. Aan diezelfde
  kant hoort een tweede beperking die geen bug is: de kiezer haalt zijn lijst
  bij `GET /api/family-trees`, en die lijst is §50-gefilterd — op de Keeperkant
  staan er dus alleen Keeper-bomen in.
- **Kleuren per boom zijn niet gebouwd** (vraag 1). Wie een pantheon in een
  ander goud wil dan een familie, kan dat niet — en dat is het antwoord, niet
  een gat.
- **Geen `entry_mentions`-rij voor `family_tree_link`.** Hetzelfde als bij een
  `case_link`: het veld wijst naar een *record*, niet naar een artikel, en
  "Genoemd in" gaat over artikelen. De boom vindt zijn families via
  `linkedFamiliesOf`, en het web tekent de lijn zelf.
- **Eén boom per familie, en nooit een lijst.** "Welke" is de hele vraag die het
  veld stelt; een familie met twee stambomen is een familie met een probleem dat
  een tweede veld niet oplost.

### De cijfers

- vitest: 82 bestanden / 1290 tests (ronde 31: 80 / 1250).
- Playwright: `family-trees.spec.ts` 9 geslaagd op desktop (het nieuwe geval
  slaat de telefoon over — één beeldverhouding is genoeg voor een veld en een
  chipje).

## Ronde 33 — de stamboom, tweede pas (§67)

De tweede pas over de stamboom, en de eerste ronde waarin het meeste werk *naar
buiten* ging in plaats van erbij: drie dingen die op vier doeken los van elkaar
stonden zijn nu één ding. Nick vroeg acht dingen, in zijn eigen volgorde:

1. **Broers en zussen**, en halfbroers en halfzussen — de stamboom kende ze
   niet.
2. **Een kind moet aan één ouder kunnen hangen, of aan twee** — het moest niet
   zo zijn dat er een partner nodig is om een kind toe te voegen.
3. **De Achternaam** die ronde 31 leverde: weg ermee.
4. **Het tekengereedschap op de stamboom werkt niet** — de balk was er wel en je
   kon er niet op drukken.
5. **Meerdere kaartjes tegelijk kunnen kiezen en bewerken.**
6. **Hergebruik**: wat op het prikbord al bestaat mag niet nog een keer
   geschreven worden.
7. **Integriteit**: geen dode chipjes, geen lijnen die blijven hangen, geen
   velden die iets anders zeggen dan de tekening.
8. **Eerst een plan met vragen, dan pas bouwen** — geen ronde die halverwege
   ontdekt dat iets anders bedoeld was.

### Zes vragen, en Nicks antwoorden

1. **Welke broer-en-zuslijnen worden getekend?** *Alleen de expliciete en de
   halve.* Vol heeft de gedeelde balk al; onbekend is een gok.
2. **Bij het toevoegen van een kind: één ouder of twee?** *Allebei* — een
   optionele tweede stap in het doosje, én één gedeeld handvat als er twee
   gekozen staan.
3. **Waar hoort de potloodbalk op een stamboom?** *Rechtsonder*, zoals op het
   prikbord.
4. **Wat mag een selectie van meerdere kaartjes?** *Samen slepen, één
   bevestiging bij het weghalen, en anderen zien de selectie.* Uitdrukkelijk
   **niet**: een selectie op een prikbord prikken.
5. **Broers en zussen: een veld, een afgeleide lijst, of allebei?** *Allebei* —
   een veld voor wat je niet kunt afleiden, en de afgeleide lijst eronder.
6. **Dode chipjes in de infobox: opruimen bij het weggooien, of vers
   opzoeken?** *Vers opzoeken*, per lezer, bij elk lezen.

### De beslissingen

1. **Broers en zussen worden afgeleid, niet bewaard.** Twee mensen met dezelfde
   ouders zíjn broer en zus; dat vier keer laten typen om een lijn te krijgen is
   precies de dubbele boekhouding die §66 voor de andere drie rollen weigert.
   `lib/families/siblings.ts` is de hele uitrekening en is puur — dezelfde
   opzet als `lib/families/layout.ts`, zodat de tekening, de artikelpagina en de
   test naar hetzelfde antwoord kijken.
2. **Uit het *eerste* ouder-veld, en alleen daaruit.** Dat is het veld waar de
   spiegeling in schrijft, en de reden is een echt geval: een god draagt zowel
   *Ouders* als *Geschapen door*, allebei met de rol Ouder. Wie uit álle
   ouder-velden afleidt maakt van elk schepsel van één god de broer van elk
   ander — dat is geen familie, dat is een kluwen. Scheppen is ouderschap met
   een ander woord erop om er een *lijn* van te maken, niet om uit te rekenen
   wie iemands zus is. Een Keeper die het anders wil versleept de velden in
   Beheer, net als bij de spiegeling.
3. **Drie uitspraken, en de ondergrens van twee.** Vol vraagt twee gedeelde
   ouders: één gedeelde moeder en verder niets zegt niets over de vaders. Half
   is de enige vorm waarin het archief het écht weet. Onbekend is "we delen er
   één en de ene lijst is korter dan de andere" — waarschijnlijk broer en zus,
   maar van welke soort weet niemand, en dat is beter hardop dan geraden.
4. **Vol krijgt geen lijn.** De gedeelde balk zegt het al, en dezelfde waarheid
   twee keer tekenen is ruis; onbekend krijgt er ook geen, want een lijn die
   "misschien" betekent is erger dan de balk alleen. Wat overblijft is precies
   wat de tekening nog niet zei: half, en wat iemand zelf opschreef. **Niet elke
   afgeleide waarheid krijgt een lijn** — dat is de algemene vorm ervan.
5. **En toch een getypt veld.** Ouders zijn lang niet altijd bekend, en dan is
   "deze twee horen bij elkaar" een feit dat nergens uit volgt. `broers_zussen`
   (rol `sibling`) is dat doosje; hij spiegelt op zichzelf zoals Partner en
   maakt geen verbintenis. Een getypte koppeling die al als vol afleidt valt uit
   de *tekening* en niet uit het veld (`yieldToLineage`, §66, met een andere
   hoed op); een die de ouders tegenspreken blijft staan met `contested` — het
   archief overstemt geen mens, het zet er een ringetje bij.
6. **Weghalen spiegelt naar élk veld met die rol, erbij zetten in het eerste.**
   Ronde 31 koos "het eerste veld" voor allebei en dat is aan de weghaalkant
   fout: de waarde kan met de hand in het tweede vakje getypt zijn, of de Keeper
   heeft de velden sindsdien verplaatst, en dan blijft er een lijn staan die
   niet meer weg te krijgen is. Te weinig weghalen is een kapotte knop; te veel
   kan hier niet, want alleen het bron-artikel wordt ooit uitgeveegd. Dit sluit
   de leftover van ronde 31 half — de *asymmetrie* is nu met opzet.
7. **Een chipje wordt vers opgezocht, niet geschrobd bij het weggooien.** Een
   opruiming bij het vernietigen moet elke plek kennen waar een verwijzing kan
   staan (infoboxen, handgevulde lijstblokken, voorstellen, revisies) en is
   stuk zodra er een plek bijkomt; opzoeken bij het lezen is één query en kan
   niet verouderen. Het lost bovendien twee dingen op die schrobben niet lost:
   een hernoemd artikel, en — het echte — een artikel dat deze lezer niet mag
   zien maar wél met naam in hun HTML stond.
8. **Je kunt niet weghalen wat je niet ziet.** De keerzijde van 7: de bewerker
   stuurt de hele lijst terug (§5's `mergeKeys`), en een lijst die gebouwd is
   uit wat je kon zien is een lijst met het geheim eruit. `keepUnseenRefs` zet
   terug wat bestaat maar voor deze schrijver onzichtbaar is, laat vallen wat
   geen rij meer heeft, en doet bij een enkel vakje alleen iets als het
   *leeggemaakt* is.
9. **En de kopie gaat ook niet mee naar beneden.** Opzoeken bij het lezen
   bepaalt wat er *getekend* wordt, en dat is maar de helft van regel 1: de
   pagina geeft `fields` heel aan het clientonderdeel, dus de bewaarde naam van
   een artikel dat deze lezer niet mag zien reisde mee in de lading van de
   pagina. `scrubUnseenRefs` snijdt de waarden terug tot wat de opzoeking
   beantwoordde (`shownFields`), en daarmee heeft de regel drie helften:
   `resolveFieldRefs` wat een chipje tekent, `scrubUnseenRefs` wat de pagina
   meestuurt, `keepUnseenRefs` wat een opslag terugzet. Er wordt niets in het
   archief veranderd — dit is de vorm van de *pagina*.
10. **Achternaam gaat er weer af, en dit draait ronde 31 expliciet terug.** Daar
   stond: "allebei houden — `familie` is de band, `achternaam` is de geprinte
   naam." In de praktijk is het één naam op twee plekken, en twee plekken die
   hetzelfde feit bewaren kunnen het oneens worden (§66's eigen argument, tegen
   §66's eigen veld). Maar: **een ingevuld veld blijft staan.** De marker telt
   per soort of er ergens een niet-lege `achternaam` staat, en zo ja blijft de
   definitie waar hij is — dat is de tekst van de Keeper (§11).
11. **Eén potlood, één manier van kiezen, één pan-en-zoom.** De potloodbalk op
    de stamboom werkte niet en de oorzaak was geen toeval: het doek tekende de
    balk vóór het vangvel en zette hem neer met een eigen regel
    (`.tree-ink-toolbar`) zonder z-index erboven, dus met het potlood uit trok
    elke druk op de gum een streek. Vier kopieën van dezelfde bedrading is vier
    kansen om er één verkeerd te doen, dus staat de bedrading nu in
    `useCanvasInk` + `InkShell` (vangvel eerst, balk daarna) en is de hoek een
    *woord*. Regel: **een doek zet `.ink-toolbar` nooit in zijn eigen
    stylesheet.** Idem voor het kiezen (`lib/canvas/select.ts` +
    `useMarqueeSelect`), het beeld (`lib/canvas/view.ts`) en de rand van 1 px
    (`panZoom.ts`) — die laatste zat in alle drie de kopieën fout en legde elke
    streek één pixel naast de hand.
12. **De afstamming wint van een rij.** Een partner- of broerlijn waarvan de
    uiteinden al door een ouderpad verbonden zijn stemt niet mee over de
    generaties; anders duwden de twee regels elkaar tien rijen omlaag. Getekend
    wordt hij nog steeds.

### Wat er bewust niet in zit

- **`approvePendingEdit` meet tegen de beoordelaar.** Een goedgekeurd voorstel
  gaat door `updateEntry` met de rechten van wie het goedkeurt, dus
  `keepUnseenRefs` vraagt "kon de *Keeper* dit zien?" en niet "kon de indiener
  dit zien?". Een voorstel dat een Keeper-geheim mist verliest het bij het
  goedkeuren.
- **Het web heeft zijn eigen sleepvak gehouden.** `WebCanvas` is één `<canvas>`
  met een zak veranderlijke staat en zijn vak leeft in schermruimte; het naar
  `lib/canvas/select.ts` trekken zou een herschrijving zijn en geen hergebruik.
- **De drie hard ingetypte kaartkleuren van ronde 32 staan er nog** (zie daar).
- **Schimmen zijn nog steeds niet te slepen en niet te kiezen** — een schim
  staat niet in de boom, dus een veeg eroverheen pakt hem niet mee
  (`boxOf` geeft `null`).
- **Grote broer-en-zusgroepen worden niet afgetopt in de graaf.** Eén ouder met
  veertig kinderen levert 780 paren; de artikelpagina stopt bij honderd
  (`MAX_DERIVED_SIBLINGS`), de tekening niet — bijna alle paren worden als niets
  getekend, maar ze worden wél uitgerekend.
- **Geen geboortedatum en geen tweelingen.** De volgorde binnen een rij komt van
  het zwaartepunt, niet van wie ouder is, en een tweeling is niet te
  onderscheiden van twee broers.
- **Geen aanduiding voor adoptie of stiefouderschap.** De weg ernaartoe is een
  tweede ouder-veld met een eigen label ("Adoptiefouders"), precies zoals
  "Geschapen door" er een is — en dat is nú pas veilig, want tot deze ronde
  liet de spiegeling bij het weghalen zo'n tweede veld staan.
- **`ROLE_HINTS` wordt nog door geen scherm gelezen.** Vijf zinnen die zeggen
  wat een rol met de *tekening* doet, geschreven en getest in
  `lib/families/roles.ts`; onder het keuzevakje in Beheer staat nog steeds de
  ene gedeelde zin. Eén regel in `TypeEditor` sluit dat.
- **`m` in een aanwijzerframe blijft op veertig afgetopt en `holding` op
  zestig.** Een groep van meer dan veertig kaartjes reist niet compleet mee over
  het scherm van een ander terwijl hij gesleept wordt; wat gekozen is, is voor
  de eerste zestig te zien. Het frame is *zicht*, geen staat, dus de pull erna
  zet alles alsnog goed.

### De cijfers

- vitest: 88 bestanden / 1409 tests (ronde 32: 82 / 1290). Playwright volledig: 299 passed / 62 skipped / 1 failed (`per-place-crops`, rood sinds ronde 19).
- `tsc --noEmit` stil.
- Playwright: door de orkestrator gedraaid en daar genoteerd.

## Ronde 34 — 14 September 2026: de verwijzing, het wiel en het logboek (§68)

Vijf punten van Nick, na een avond lezen in zijn eigen archief. Geen nieuwe
tabel, geen migratie, geen nieuw pakket — vier bestanden code en één nieuwe
spec. In zijn woorden:

1. **De scroll in de tijdlijn is omgekeerd, moet andersom.**
2. **De middelste muisknop opent twee tabbladen in plaats van één** — de
   popup-blocker at er één op, "that might be why I logged it initially". "Ik
   zie dat het in artikelen gerepareerd is maar niet in dossiers."
3. **Het logboek van een artikel laat nog steeds niet zien wát ik bewerkt heb.**
   Het zou mooi zijn om erop te kunnen klikken en er een dichtgevouwen blokje
   onder open te krijgen. "Maar misschien is het er wel en zie ik het niet?"
4. **De rechtermuisknop op een verwijzing hoort hem niet in een nieuw tabblad te
   openen**, maar het gewone venster te laten zien dat je op wikipedia ook
   krijgt als je rechts klikt op een verwijzing.
5. **Het chipje is mooi tijdens het bewerken, maar bij het lézen halen het
   kadertje en de stip de leesbaarheid van een artikel omlaag.** Misschien
   gewoon blauw, net als wikipedia — en in het donkere thema een blauw dat daar
   goed tegen afsteekt.

### Drie vragen, en Nicks antwoorden

1. **Hoe ver draaien we de scroll om?** *Alleen het verticale wiel.* Een echt
   zijwaarts gebaar blijft doen wat het op het prikbord doet.
2. **Waar wordt een verwijzing blauw?** *Overal buiten de editor* — dus ook in
   de infobox, de tijdlijn-vensters en de "Verwijst naar"-rijen, niet alleen in
   de lopende tekst.
3. **Wat klapt er in het logboek uit?** *Alles van die bewerking* — de hele
   lijst én de tekst die er bij kwam en af ging.

### De beslissingen

1. **Punt 2 en punt 4 waren één bug, en hij zat niet waar Nick dacht.**
   ProseMirror vraagt `handleClickOn` niet vanaf `click` maar vanaf `mouseup`,
   en `mouseup` komt van elke knop. `RichEditor` las dat als
   `button !== 0 → tweede tabblad` en deed een `window.open`: de middelste knop
   opende er daardoor twee (één via `auxclick`, waar hij hoort, en één via
   `mouseup`), en de rechterknop opende het artikel in plaats van het menu van
   de browser te laten staan. `mineToAnswer(event)` — `event.button === 0` — is
   nu de eerste vraag die die haak stelt.
2. **"In artikelen is het al gerepareerd" klopte niet.** `handlers.mousedown` is
   in ProseMirror geen `editHandler`, dus hij loopt ook op een leesknop zonder
   caret. De twee muistesten in `tests/e2e/round-34.spec.ts` zijn tegen de oude
   `RichEditor` gedraaid en vallen daar allebei om — op de **leesknop** van een
   artikel. Er was daar één tabblad te veel dat niemand geteld had; het dossier
   was niet bijzonder, het was alleen de plek waar het opviel.
3. **Een gemodificeerde linkerdruk wordt op `click` beantwoord, niet op
   `mouseup`.** Een `preventDefault` op een mouseup annuleert niets van wat een
   link doet, dus het met de hand geopende tabblad kwam bovenop dat van de
   browser. Dat was hetzelfde tweede tabblad langs een andere weg, en het is de
   reden dat er nu een `click`-haak naast de `auxclick`-haak staat.
4. **`<a>` wordt blauw, `<span>` blijft papier.** Dat is geen opmaaktruc maar
   precies het verschil tussen een verwijzing en een etiket: §48 tekent binnen
   een link een `<span>`, en een dode naam, een gekozen Meerkeuze-antwoord en een
   dossier dat je niet mag inzien zijn alle drie een `<span>` omdat je er niet
   heen kúnt. Die blijven dus staan zoals ze stonden, en er hoefde geen enkel
   aanroeppunt verbouwd te worden.
5. **Drie plekken houden het chipje**: schrijfbare tekst
   (`.ProseMirror[contenteditable='true']`), een chipje met een verwijderkruisje
   ernaast (`a.entry-chip:has(+ button)` — dat is letterlijk de vraag "hoort er
   een kruis bij dít chipje", en hij slaat vanzelf om zodra `readOnly` het kruis
   weglaat), en een prikbordkaartje (`.board-card-text`). Dat laatste is §45/§66
   en geen smaak: `--card-face` is in elk schema licht papier, dus het lichte
   `--link` van een donker schema zou lichtblauw op licht beige zijn.
6. **Geen vijfde blauw.** `var(--link)` bestaat al in alle vier de schema's
   (#1f4e79 licht, #8fb8dd donker, en de Keeperkant heeft zijn eigen twee). Een
   eigen kleur hier zou het enige zijn dat niet meedraait als de Keeper Beheer →
   Kleuren openzet.
7. **Het logboek krijgt een tweede helft, geen tweede diff.** `bodyEdit` is
   dezelfde lineaire pas die §65 al deed om te tellen; hij geeft nu ook de regels
   zelf terug en `bodyPhrase` maakt er de zin van. Eén pas met opzet: twee
   manieren om dezelfde bewerking te tellen zijn twee antwoorden die het oneens
   kunnen worden, en dat zou gebeuren op de enige plek waar een lezer ze allebei
   tegelijk ziet. Een echte LCS is hier niet gedaan omdat een pagina dit voor
   honderd versies tegelijk uitrekent — dat is precies de reden die §65 al
   opschreef, en die reden is niet veranderd.
8. **Regel 2 van §65 geldt onverkort.** Uit een tijdvak dat dicht stond reist er
   geen regel mee: `lines` is er dan niet en de *telling* blijft staan, want een
   telling is geen citaat en de regel zegt door te bestaan al dat er iets
   gebeurd is. Dat wordt in twee unittests vastgezet, één per kant.
9. **Tien regels per kant en 240 tekens per regel.** Het blokje staat dicht,
   maar het staat wél in de HTML van elke bezoeker — een opslag die een hoofdstuk
   plakte mag dat hoofdstuk niet honderd keer meesturen. Wie de hele tekst wil,
   heeft *Bekijken* nog steeds.
10. **Het wiel op een tijdlijn sleept het papier, de kant van de hand op.** De
    as met de hand slepen deed dat altijd al (`origin: startOrigin - dx`); het
    verticale wiel las als een scrollbalk en sprak dat tegen. Eén teken. Een
    zijwaarts wiel blijft ongemoeid: dat gebaar heeft een eigen richting en het
    prikbord beantwoordt hem als een scrollbalk (`x - deltaX`).

### Wat er bewust niet in zit

- **Het chipje is niet omgedraaid in de CSS.** De basis (`.entry-chip`) is nog
  steeds het chipje en het blauw staat erbovenop op `a.entry-chip`; de nettere
  vorm — blauw als basis en een klasse voor het chipje — zou ruim twintig
  aanroeppunten raken en zou niets veranderen aan wat er op het scherm staat.
- **De kleurstip is bij het lezen verdwenen en komt niet ergens anders terug.**
  Hij zei van welke soort een verwijzing was zonder hem aan te wijzen, en dat is
  een echt verlies; het staat hier zodat het een keuze blijft en geen ongeluk.
  De weg terug, als Nick hem mist, is een stip die alleen in de infobox blijft
  staan — daar is het geen zin maar een rijtje.
- **`alt`+klik opent nog steeds een tabblad in plaats van iets op te slaan.**
  Dat deed het vóór deze ronde ook; het staat in `opensElsewhere` en het is niet
  aangeraakt, want binnen een contenteditable doet de browser er uit zichzelf
  niets mee.
- **Het uitklapblokje herhaalt de eerste acht regels die al open op de rij
  staan.** "Klap open en je ziet alles van deze bewerking op één plek" is een
  betere belofte dan "klap open en je ziet de stukjes die er niet bij pasten",
  en acht korte regels dubbel is geen probleem.
- **Er is niets aan de tijdlijn-scroll instelbaar gemaakt.** Eén richting, in de
  code, zoals elk ander gebaar in dit archief.
- **De dossierpagina is niet apart aangeraakt.** Hij deelt `RichEditor` met het
  artikel, dus hij is met dezelfde vier regels mee gerepareerd.

### De cijfers

- vitest: 88 bestanden / 1419 tests (ronde 33: 88 / 1409) — tien erbij in
  `tests/unit/revision-diff.test.ts`.
- `tsc --noEmit` stil, `npm run build` groen.
- Playwright volledig: 304 passed / 64 skipped / 2 failed. Eén spec erbij
  (`round-34.spec.ts`, vier tests waarvan twee alleen op desktop — een telefoon
  heeft geen middelste en geen rechter muisknop). De twee muistesten zijn tegen
  de **oude** `RichEditor` gedraaid en vallen daar allebei om, op de leesknop
  van een artikel.
- De twee rode zijn niet van deze ronde. `per-place-crops` is rood op onaangeroerd
  `main` sinds ronde 19 (CLAUDE.md §8). `keeper-side.spec.ts:59` op de telefoon
  bleef één keer op `?gewisseld=1` in de adresbalk staan en was groen in de ronde
  ervoor en erna; deze ronde raakt het omklappen niet aan. In de eerste volledige
  draai viel `phase3-keeper-tools.spec.ts:345` ook één keer om (de welkomsttekst
  die nog niet geland was) en was daarna twee keer groen.
- Twee specs zijn wél door deze ronde aangepast, allebei omdat er een tweede
  `<summary>` in de geschiedenis bij kwam: `characters.spec.ts:439` scoopt nu
  `> summary`, en de nieuwe spec leest het uitklapblokje met `toContainText` —
  de twee projecten delen één archief, en twee bewerkingen van dezelfde hand
  binnen vijf minuten worden één versie.

---

## Ronde 35 — 15 September 2026: één hand op elk canvas (§69)

Geen nieuwe functie. Vier tekenvlakken die los gegroeid waren, naast elkaar
gelegd en het toeval eruit gehaald — met, per verschil dat blijft, de reden
opgeschreven. De tafel is `docs/canvas-contract.md` (fase 1, geen regel code);
wat hieronder staat zijn de keuzes die fase 2 gemaakt heeft.

### De ronde begon met een tafel, en dat was de helft van het werk

Fase 1 leverde geen code: drie tafels, canvassen als kolommen, gebaren als
rijen, **een bestand en een regelnummer in elk vakje**, en 46 vakjes waar de
code niet eenduidig was met de hand nagemeten op 1440 px en 390 px en gemerkt
*gemeten*. Elk verschil kreeg een stempel: **TOEVAL** (87), **BEWUST** (14, elk
met de regel die het beschermt) of **OPEN** (11, Nick beslist).

Dat is waarom deze ronde niet over smaak ging. "De landkaart zegt *Passend
maken* en de rest *Alles in beeld*" is geen mening als er een tafel ligt waarin
staat wie wat zegt; het is een TOEVAL-vakje, en de vraag is alleen nog welke van
de vier het wordt. De vuistregel die het beslist staat in het contract en is
bewust saai: **de meerderheid wint, tenzij aantoonbaar fout — en dan staat er
waarom, in die woorden.**

### Weghalen: geen vraag vooraf, een melding erna — en dat is een terugkeer

Nick koos "weghalen met een ongedaan-melding" boven "altijd vragen". Dat is de
grotere helft van de ronde en het is géén nieuwe gedachte: bovenaan dit bestand
staat, uit de eerste week, *"No 'Save' button anywhere, and no confirm dialog on
delete — autosave plus an undo-able soft delete. Fewer taps."* De canvassen
waren daar van afgedreven, één blad tegelijk, en het prikbord — dat een kaartje
altijd zonder vragen van de muur haalde — was al die tijd de enige die zich aan
de afspraak hield.

De prijs was dat de afspraak alleen eerlijk is als er iets terug te halen valt,
en voor twee van de vier viel dat er niet. Vandaar migratie
`0024_soft_delete_pins_events`: een `deleted_at` op `map_pins` en
`timeline_events`, zodat *Ongedaan maken* dezelfde speld teruggeeft en niet een
tweede die erop lijkt. Drie dingen die een nieuwe `addPin`/`addEvent` niet kon:
het id blijft, de schrijver blijft (een remake leest hem af van wie op undo
drukt), en het plaatje blijft — de aanmaakroute van een gebeurtenis kan niet
eens een `assetId` dragen.

**Wat we niet gedaan hebben:** dit is geen prullenbak geworden. `lib/admin/trash.ts`
is voor de zes soorten houder die een Keeper bij naam terugzet; niemand bladert
door een bak op zoek naar één speld. Het is het geheugen achter één melding, en
`sweepDeletedRows()` ruimt het na een dag op — bij het opstarten, niet op een
timer, want het archief draait op één kleine machine en een interval is een ding
dat een proces wakker houdt en in tests afgebroken moet worden.

**En een houder vraagt nog wél.** Een heel prikbord, een hele tijdlijn: die gaan
naar de prullenbak, en de vraag daar is een andere vraag — niet "meende je dat?"
maar "weet je wat erin hangt?".

### De stapel van undo is niet overal hetzelfde ding, en dat is het punt

Het prikbord en de stamboom bezitten een *document*: een momentopname erop
leggen klopt. Een landkaart en een tijdlijn bezitten **rijen in een tabel waar
twee handen tegelijk in schrijven**, en daar zou een momentopname stilletjes de
speld van iemand anders terugzetten samen met de jouwe. Daar gaat dus een
*handeling om terug te draaien* op de stapel: waar deze speld stond, of welke
speld op te graven. §29 blijft overeind — undo verwijdert nooit aan de
serverkant, want één Ctrl+Z mag niet weghalen wat een andere hand net maakte.

### Elf vragen, acht antwoorden, en waar ze vandaan komen

Fase 1 eindigde met elf OPEN-vakjes. Nick beantwoordde er acht; de andere drie
waren in fase 1 al beantwoord en verwerkt.

| Vraag | Antwoord | Wat het meebracht |
|---|---|---|
| Weghalen: vragen of melden? | **Melden, met ongedaan** | migratie `0024`, twee herstelroutes, negentien gefilterde lezingen |
| Undo van een *verwijdering* erbij? | **Ja**, ook al wordt de ronde groter | hetzelfde |
| De 48 px lucht op de landkaart | **Landkaart vult het glas** | één constante terug; genoteerd als BEWUST met de reden |
| Dubbelklikken | **Overal iets maken** | `useMakeOnEmpty`, incl. de lange druk voor een telefoon |
| Vastklikken op een tijdlijn | **Vrij laten** | niets gebouwd; het vakje is nu BEWUST in plaats van OPEN |
| Aanmaak-rij in `FamilyTreePicker` | **Erbij** | `NewFamilyTreeSheet`, die de boom teruggeeft in plaats van ernaartoe te lopen |
| Ring voor "gekozen" | **`--link`, blauw** | de vloer in vier paletten nagemeten vóór de keuze |
| Prikbord via een blad? | **Ja** | zeventien specs door één helper |

De vraag over vastklikken is de moeite waard om te bewaren omdat het antwoord
*niets bouwen* was. Het vakje stond OPEN omdat de code er niet over besliste;
nu staat er dat een gebeurtenis op de pixel landt en waarom dat mag.

### Wat er onderweg gevonden is, en door wat

Drie afwijkingen die niemand gekozen had, alle drie gevonden door
`tests/e2e/canvas-contract.spec.ts` — en dat is het argument voor die spec:

- de maker van het prikbord hing aan `interactive` (`!isPhone && !readOnly`),
  wat de poort is op het **slepen** van een kaartje en niet op het maken ervan,
  dus een telefoon kon niets neerleggen;
- de tijdlijn beantwoordde de cameratoetsen alleen met focus op de stage, waar
  de andere drie op het venster luisteren;
- en een inkt-bewering las de eerste tekening ná een herlaadbeurt in plaats van
  de tekening die klaar was — één keer rood in een volle run, groen alleen.

Daarnaast liep de spec zelf in de eerste val van CLAUDE.md §6: een naam matcht
als **deelreeks**, en de stage van een stamboom is zélf een `role="group"` met
het woord *zoomen* in zijn label. `exact: true` is daar dragend, en er staat nu
bij waarom.

### Wat bewust niet gedaan is

- **De marquee van het web** blijft met rust gelaten, zoals in §67: het web is
  één `<canvas>` en een zak muteerbare toestand, en zijn kader leeft in
  schermruimte. Dat zou een herschrijving zijn, geen hergebruik.
- **De lange druk heeft geen e2e.** Playwright kan tikken en slepen, niet
  drukken-en-vasthouden — de reden dat §62's eigen lange druk vier rondes zonder
  spec stond. De regels van de timer staan in
  `tests/unit/make-on-empty.test.ts`; de e2e bewijst de bedrading via de
  dubbelklik, wat dezelfde hook en dezelfde poort is.
- **Drie gedempte kaartkleuren** in `app/globals.css` blijven hard-coded
  (ronde 32's restant). Deze ronde raakte de ring aan, niet het kaartje.

### De tweede helft van fase 2 (15 september, dezelfde ronde)

Het bovenstaande is wat er lag toen regel 69 geschreven werd. Daarna is de rest
van `docs/canvas-contract.md` afgebouwd. Vier beslissingen daaruit die het
waard zijn om op te schrijven, want ze wijken af van wat de tafel voorstelde:

- **Het speld-blad is `role="dialog"` zónder `aria-modal`, rechtsboven.** Het
  contract zei `role="group"`, linksonder, zoals `BoardInspector`. Vier specs
  zoeken dat blad op zijn naam, en een kolom met een kop en knoppen ís een
  dialoog — alleen geen modale. En linksonder kon niet: de legenda heeft de
  linkerbovenhoek van een landkaart en het potlood de linkeronderhoek (§67).
- **Het knoopmenu van de stamboom wordt niet geklemd, het wordt omgeklapt.**
  Het hangt aan een anker *in de wereld*, geschaald en verschoven onder een
  CSS-transform, en heeft dus geen eerlijke stage-coördinaten om mee te rekenen.
  Gemeten waar het landde, en met een klasse de andere kant op gestuurd. De
  kiezer wél met rekenwerk — die stáát in stage-coördinaten — maar op zijn
  gemeten hoogte in plaats van op de gok van 200 px die vier rondes bleef staan.
- **Shift wisselt op een tijdlijn op de stip en de steel, niet op de naam.**
  Nicks keuze, gevraagd omdat er geen goed antwoord vanzelf uit volgde: de naam
  van een tag is een `<a>`, en shift-klik op een link is van de browser (§68).
  Die weg afpakken zou een echte weg kwijtmaken; de stip en het steeltje zijn
  van de tijdlijn, en het kader over de as doet de rest.
- **De panelen die op een telefoon van onderen opkomen zijn géén `Sheet`.** Het
  contract zei "bottom `Sheet`" voor het venster van de tijdlijn en de inspector
  van het prikbord. Dat is gebouwd en teruggedraaid: een `Sheet` is modaal, en
  een modale laag over een canvas betekent dat je niets meer kunt aanwijzen
  zolang er iets openstaat — op precies de twee vlakken waar "kies het volgende"
  is wat je hierna doet. Ze zijn nu gedokt en niet modaal, zoals het speld-blad
  op een bureau. De legenda van de landkaart is wél een `Sheet` gebleven: dat is
  een filterpaneel, en een filter is een moment waarop je even niets anders doet.

En één ding dat niet gekozen maar gevonden werd, en dat een volgende ronde zal
tegenkomen: **een mediaregel die vóór de basisregel staat die hij overschrijft,
verliest**. De raakdoelen van 44 px stonden op `.ink-tool` en `.tree-handle`
zonder effect, omdat `.ink-tool` duizend regels verderop staat en `.tree-handle`
in een ander bestand. Twee klassen diep lost het op; de contract-spec op het
`phone`-project vond het, en geen mens.

## Ronde 36 — 15 September 2026: een sectie voor iedereen, een laag op een speld, een tabrij die wikkelt, en een deur voor de stamboom (§70, §71)

Vier punten van Nicks lijst. Twee ervan zijn een regel geworden, twee zijn
reparaties — en één van die twee reparaties is een bug die er al vier rondes
zat en waar niemand omheen kon werken.

### §70 — een sectie hoort bij een *ding*, en dit draait de helft van §9 om

**Dit spreekt een eerdere beslissing tegen, en dat staat er met opzet.** §9
bouwde een sectie als *de voorbereiding van de Keeper*: een stuk tekst met een
eigen kop en een eigen zichtbaarheid, aan een artikel, door een Keeper. De
eerste helft daarvan blijft staan — een sectie is nog steeds tekst met een kop,
en wie hem mag lézen wordt nog steeds door de Keeper bepaald. De tweede helft
is omgedraaid: **maken, schrijven, ordenen en weghalen is nu het bewerkrecht
van het ding zelf** (§17), en een sectie hangt niet meer aan een artikel maar
aan een *ding* — een artikel of een dossier.

Nick vroeg twee dingen die er één blijken te zijn: *"just like in articles,
dossiers should have extra sections you can add with different headers"* en
*"the dossier logboek is still not the same as article logboek and very
barebones, can we get them the same?"*. Een dossier had precies één vak tekst
(`cases.notes`, **Dossiernotities**) waar een artikel een lichaam had én zoveel
secties als iemand erbij zette. En wie geen Keeper was kon nergens opschrijven
wat één onderzoek opleverde zonder het vorige te overschrijven — het enige vak
dat een speler had, was het vak dat de vorige speler al gebruikt had.

Waarom dat één beslissing is en niet twee: als een dossier secties krijgt en
alleen de Keeper ze mag maken, dan is het nieuwe vak leeg voor precies de
mensen die erom vroegen.

**De migratie.** `entry_sections` → `sections`, met `owner_kind` + `owner_id`
(`0025_sections_and_pin_layer`). De ids reizen ongewijzigd mee, en dat was de
voorwaarde: de tekst van een sectie leeft in de kamer `section:{id}` (§20), dus
elke kamer en elk Yjs-document staat er na de migratie nog. Als de ids
vernummerd waren, was elke openstaande sectie in het archief een leeg vak
geworden, en dat had niemand gemerkt tot het eerste tabblad herlaadde.
`entry_section_reveals` houdt zijn naam: die tabel hangt aan een sectie-id
alleen, dus hij had niets nodig, en een tabelkopie om een voorvoegsel netjes te
maken is een risico dat je neemt voor een woord.

**Wat wél en wat niet van de Keeper blijft.** Schrijven is van het ding; de
geheimhoudingsknop en de onthullingen blijven van de Keeper. De reden is de
scheidslijn die §9 al trok: opschrijven wat een onderzoek opleverde is spelen,
beslissen wie er aan tafel bij mag is voorbereiden. De route weigert het ook en
niet alleen het scherm — *"Alleen de Keeper bepaalt wie een sectie mag
lezen."* — want een knop weghalen is geen poort.

**En daarom hangt af van wie hem maakte, wat een nieuwe sectie is.**
`startingVisibility`: die van een Keeper begint op `keeper` (klaarzetten), die
van ieder ander op `all`. Dat is het enige antwoord dat klopt: een speler heeft
geen knop om zijn sectie later aan te zetten, dus een sectie die op `keeper`
begint zou door de schrijver zelf niet meer te lezen zijn. Een aantekening die
niemand kan lezen is geen aantekening.

**Het slot van §10 moest erbij, en dat was bijna een lek.** Een sectie gaat niet
door `updateEntry` heen, en dáár wordt het slot van een artikel afgedwongen.
Zonder een eigen vraag in `canEditSections` bleven de secties van een gebout
artikel beschrijfbaar voor iedereen die het artikel vóór het bouten mocht
bewerken — het slot hield de tekst tegen en de kopjes eronder niet. Een dossier
heeft geen slot van zichzelf, dus voor `case` zijn het alleen de §17-knoppen.

**"Genoemd in" moest twee keer dezelfde vraag gaan stellen.** Een dossier zegt
een naam nu in zijn notities *of* in een sectie, en de knop van een sectie is
*fijner* dan die van zijn dossier. Dus wordt een `case`-rij bij het teruglezen
opnieuw tegen zijn bron gehouden met `canSeeSection` — in `listMentions` én in
`buildWebGraph`, want de telling op het artikel, het paneel eronder en de lijn
in het web moeten naar dezelfde verzameling kijken. Dat is dezelfde reden
waarom `collapseMentions` bij het bouwen loopt en niet in de browser.

**Eén rafelrand, en die is de veilige kant op.** De rij in `entry_mentions`
draagt alleen de *titel* van de bron, dus een sectie **zonder titel** is niet
van de Dossiernotities te onderscheiden. Beide lezers laten voor zo'n rij
allebei de bronnen gelden. Dat kan hoogstens een mention laten staan die uit een
titelloze keeper-sectie kwam terwijl de notities hem ook zeggen — en de notities
zijn per definitie leesbaar voor wie zover gekomen is. De andere kant op zou een
mention *weghalen* die er hoort te staan, en dat is erger.

**Wat níet gebouwd is, en het is de helft van Nicks tweede zin.** Een dossier
heeft nog steeds **geen geschiedenis** in de vorm die §65 een artikel gaf: geen
versies, geen *Wat er veranderde*, geen logboekregels per bewerking. Wat het nu
wel heeft is de schríjfkant van een artikel — hetzelfde component, dezelfde
kopjes, dezelfde kamers per sectie. De leeskant is een ronde op zich: `cases`
heeft geen revisietabel, en er is geen `updateCase` waar `updateEntry`'s
geschiedenis aan hangt. Het staat als open punt in `PLAN.md` en niet als
gedaan.

### §71 — een speld heeft een laag, en dat getal doet twee klussen

Nicks punt was de tekenvolgorde: een dorp kon onder een huis belanden en daar
was niets aan te doen. De beslissing die het karakter van de regel bepaalt is
**zijn** beslissing, en hij gaf zijn reden: *"it might be different per map how
the ranking works"* — dus de rang staat **per speld** en wordt niet afgeleid uit
de soort. Op de ene landkaart hoort een dorp boven een huis, op de andere is de
kamer het onderwerp en hoort díe bovenaan. Een `entry_types`-rang zou op precies
de landkaart fout staan waar het uitmaakt.

Datzelfde getal is meteen het antwoord op de tweede vraag, en dat is de enige
vondst van de ronde die niemand gevraagd had: als spelden op een kluitje staan,
wie van hen mag dan de groep vertegenwoordigen? De hoogste laag.
**Middelharnis (+10), niet het tiende huis.** Eén getal, twee klussen, en geen
tweede knop om uit te leggen.

**Niets verdwijnt ooit, en dat is de grens van de functie.** Er is geen
zoomband waarop een soort wegvalt. Een speld die er gewoon niet is leest als een
storing, en een lezer die weet dat er een huis staat gaat zoeken in plaats van
klikken. Spelden gaan alleen samen; het cijfertje zegt hoeveel; één druk zoomt
precies zo ver in dat die groep het glas vult. Je ziet ze uit elkaar gaan, en
dat is een beter antwoord op "hoeveel zijn het er" dan een lijstje.

**De beslissing van de bouwer, en die draait de opdracht om.** De opdracht was:
een nieuwe speld begint op `max + 1`. Dat is niet gebouwd — een nieuwe speld
begint op **0**, net als alle andere. Nicks eigen voorbeeld is de reden: een
huis dat je *in* Middelharnis zet zou met `max + 1` onmiddellijk boven het dorp
uitkomen en zelf de `+10` gaan dragen, dus je zou de ordening elke keer met de
hand terugzetten. Wat `max + 1` moest opleveren — de nieuwste ligt bovenop —
komt uit de tiebreak: bij gelijke laag ligt de nieuwste vóór. Dat is dezelfde
uitkomst zonder de schade.

**Drie dingen die met opzet niet gebeuren.**

- **Kiezen breekt een kluitje niet open.** Alleen *dragen* zet een speld buiten
  de indeling — deze hand of die van iemand anders — want een speld die
  halverwege een sleep onder een `+3` verdwijnt is een speld die je kwijt bent.
  Een speld alleen maar aanwijzen zou het kluitje uit elkaar laten springen
  terwijl je ernaar kijkt, en de `+n` van zijn buren veranderen; de weg naar wat
  eronder ligt is het cijfertje, en daar is het voor.
- **De `+n` zegt niet welke spelden eronder liggen.** Dat zou een tweede lijstje
  zijn over iets waar je heen kunt zoomen. Om dezelfde reden krijgt een gekozen
  speld onder een cijfertje geen ring: de ring hoort bij het kaartje dat je ziet.
- **Een groep die op precies één punt ligt gaat nooit uit elkaar.** `fit` heeft
  daar geen antwoord (het vakje is nul bij nul), dus de druk doet zijn ene stap
  en houdt op. Er beweegt iets, en dat is het eerlijkste dat er is; een klik waar
  niets van beweegt leest als stuk.

**En één ding dat uit §69 volgde.** De landkaart geeft `viewForCluster` zijn
eigen vloer, plafond en stap mee in plaats van `clampZoom`/`fitViewport` te
gebruiken. Die klemmen op 0,25–2,5, en op een landkaart betekent zoom 1 één
plaatpixel per schermpixel — een andere eenheid, dus een andere klem. Dat is
precies het restant dat ronde 35 opschreef: elk canvas heeft zijn eigen wereld,
en wat *rondt* of *klemt* is nooit te delen.

### De tabrij van een dossier wikkelt, en dat was Nicks keuze uit drie

Nick: veel soorten in een dossier gaf de tabrij een horizontale scrollbalk, *"I
think this is ugly"*. Er lagen drie antwoorden — een overloopmenu, een andere
indeling van de tabs, of wikkelen — en hij koos **wikkelen**, expliciet. Dus
`flex-wrap: wrap` met een `row-gap`, en de `overflow-x`, de scrollbalkregels,
`.case-tabs-scrollable` en `useOverflowing` zijn weg.

Wat dat kostte is het stukje waar de aandacht heen moest. Een tab was een
mapje: **geen** onderrand, en een pixel omlaag getrokken over de rand van de
*rij*. Die rij-rand is de bovenkant van het paneel, en die zit dus alleen onder
de láátste regel — op elke regel erboven zweefde een tab boven niets. Nu draagt
elke tab zijn eigen 1 px onderrand en schildert de actieve die rand in
`--paper-raised`, zodat het kerfje op de regel staat waar de tab landt.
**`column-gap: 0` is dragend en geen opruiming**: een gat tussen twee tabs zou
een gat in de plank zijn op elke regel behalve de laatste. De tabs houden hun
afstand met hun padding en hun 1 px doorzichtige zijranden.

`components/useOverflowing.ts` heeft nu geen aanroeper meer en blijft **met
opzet op de schijf staan**: een verwijderd bestand is niet te bezorgen over de
brug naar Nicks machine (CLAUDE.md §7, stap 4), en niets importeert het — dus
het kost een dood bestand in plaats van een gebroken build. `git rm
components/useOverflowing.ts` is de opruiming, wanneer hij hem wil.

### De bug: je kon geen stambomen verwijderen

*"Je kunt geen stambomen verwijderen."* Klopte, en klopte **alleen van de
stamboom**. `DELETE /api/family-trees/[id]` bestond, `softDeleteFamilyTree`
bestond, `lib/admin/trash.ts` kon een stamboom terugzetten en vernietigen — er
was nooit een scherm dat een van die drie aanriep. De andere drie tekenvlakken
hadden elk hun eigen knop: `BoardCanvas.removeBoard`,
`TimelineCanvas.deleteTimeline` in het Instellingen-blad, en
`MapKeeperTools.takeDown`.

De beslissing die de bouwer daar nam: **één gedeeld component bouwen en het op
één plek zetten.** `components/ui/BinSlot.tsx` is de lade van het dossier met
het zelfstandig naamwoord eruit gehaald — dichtgevouwen, met de ene zin dat
niets echt gewist wordt, en de rode knop erin. Die staat *alleen* op de
stamboompagina. Een tweede deur naar dezelfde prullenbak op de andere drie zou
erger zijn dan het gat dat hier gedicht werd: twee knoppen die hetzelfde doen en
anders heten is precies wat §69 een ronde lang aan het weghalen was. Echte
eenheid betekent alle vier op `BinSlot` zetten en hun eigen knoppen weghalen, en
dat is een ronde en geen reparatie. *(Uitgevoerd in ronde 55, §94: alle vier
staan op `BinSlot` onder de vouw, en de drie eigen knoppen zijn weg.)*

Twee dingen die erbij hoorden. Op een tekenvlak van schermbreedte staat de lade
**buiten** `.page-canvas`, onder de vouw, waar `#tree-underfold` de
tekenlaag-schakelaar heeft — een dichtgevouwen `<details>` in de canvaskolom kost
de tekening zijn eigen hoogte (§34). En `DELETE` op een prikbord en op een
stamboom doet nu ook `publishChange`, want dat zijn de twee waar een canvas op
die zin trekt: een hand die aan het tekenen is hoort het meteen en gaat niet
verder met opslaan in iets dat in de bak ligt.

**Wat open blijft.** De enige deur van een landkaart zit in het Keeper-blok, dus
een *speler* met bewerkrechten op een landkaart komt door `viewerCanEditMap` en
door `DELETE /api/maps/[id]` heen en heeft geen knop. Genoemd, niet gedicht:
het is dezelfde soort scheefheid als de rest van de vier en hoort in dezelfde
opruimronde.

## Ronde 37 — 16 September 2026: de knijp, lezen of bewerken, en een kaartje van onderen (§72, §73, §74)

Drie punten uit Nicks eigen telefoon-feedback, in één ronde. Vóór het bouwen
vier keuzes van Nick: Lezen zet **verplaatsen, maken en het potlood** uit (niet
alleen verplaatsen, en niet alles wat bewerken is); de stand is **elke keer
vers** (niet per apparaat onthouden); wat een tik opent wordt op een telefoon een
**klein kaartje dat groter kan** (geen zwevende kaart naast het ding, en niet
alleen de bestaande bladen afknippen); en het geldt voor **alle vier plus het
web**.

### §72 — waarom een eigen module en niet vier reparaties

Elk van de vier fouten was met één regel te dichten (een `pointerId` op de pan
van het prikbord, een `pointercancel` op de landkaart, `viewRef` in plaats van
`view` op de tijdlijn). Gedaan is iets anders: één zuivere `PinchTracker` en één
hook, omdat de vier fouten dezelfde vorm hadden — onthouden wat niet meer waar
is — en die vorm terugkomt zodra er een vijfde glas bij komt. De knijp is nu
**absoluut vanaf het moment dat het paar ontstond**; de stamboom en het prikbord
vermenigvuldigden per frame en pannen dus niet mee met twee schuivende vingers.
Dat is een gedragswijziging die elke foto-app al heeft.

**Na een knijp blijft de laatste vinger stil.** Ronde 35 liet de landkaart en de
tijdlijn met die vinger verder pannen. Omgedraaid, omdat precies die overgang
waar de tijdlijn zijn sprong vandaan had, en omdat een vinger die van het glas
gaat het beeld anders een zet geeft die niemand vroeg.

**Het web is niet omgezet.** Het is één `<canvas>` met zijn eigen knijp, neemt
de pointer capture op de heenweg en had geen van de vier fouten. Niets aan
aangeraakt behalve de §73-poorten.

### §73 — keuzes die de bouwers maakten

- **Een sleep op een ding schuift in Lezen het papier**, op prikbord, landkaart,
  tijdlijn, stamboom en web. Het alternatief (niets doen) laat op een vol glas
  de camera onbereikbaar. Ook wie helemaal geen bewerkrecht heeft krijgt dat
  nu: tot deze ronde deed een sleep op een kaartje voor een kijker niets, en op
  de tijdlijn opende hij na het loslaten het venster.
- **Wie alleen mag kijken houdt het potlood** (§33) en krijgt geen schakelaar.
- **De ongedaan-knop** wordt op prikbord en landkaart grijs in Lezen in plaats
  van te verdwijnen (de werkbalk verspringt niet); op de tijdlijn blijft hij
  staan (alleen Ctrl+Z gaat uit, `canvas-contract` vraagt de knop op de
  telefoon); op de stamboom verdwijnt de hele maakgroep inclusief de knop. Drie
  varianten van één ding — genoemd, niet gelijkgetrokken; het is het eerste om
  recht te zetten als iemand weer in de werkbalken zit.
- **Een link met `?place=`** zet Bewerken aan: daarmee vraag je om iets te
  zetten.
- **De velden in een paneel blijven in Lezen** (de naam en tekst van een
  notitie-speld, de knoppen van een tijdlijnvenster). Nicks keuze sprak van
  "de knoppen van een paneel blijven"; een veld is daar de uitgebreide lezing
  van. Het gevolg is dat een notitie-speld in de peek meteen twee invoervakken
  toont.
- **De naam van een stamboom** is in Lezen platte tekst; de kop hoort bij de
  pagina en niet bij het canvas, dus hoort hij de stand via een window-event
  (`announceTreeMode` in `TreeTitle.tsx`).
- **Nieuw gemaakte glazen** komen in de specs via de helpers meteen in
  Bewerken (`newBoard`, `newCaseFamilyTree`, `newTimeline` in
  `timelines.spec.ts`); de app zelf doet dat niet — een telefoon die net een
  prikbord maakte landt in Lezen. Open vraag voor Nick: moet een glas dat je
  zelf net maakte in Bewerken openen, zoals een nieuw artikel op `?new=1`?
  *(Beantwoord op 21 september 2026 (O1): ja. Gebouwd in ronde 55, §94.)*
- *(Ronde 55, §94: een notitie-speld toont in Lezen zijn tekst in plaats van
  twee invoervakken (O6).)*

### §74 — waarom een peek en geen `Sheet`

Een `Sheet` op een telefoon is modaal, en §69 leerde al dat een modale laag over
een canvas het canvas onbruikbaar maakt. Het blad van de landkaart was de laatste
plek waar dat nog zo was. Het kaartje van onderen houdt **alles in één
scrollend lijf** in plaats van een samenvatting en een tweede scherm: een duim
(en een spec) die *Speld weghalen* zoekt scrolt ernaar, en er is geen tweede weg
naar dezelfde knop. De lade van de tijdlijn (`.timeline-popout-dock`, §69 6.4)
is weg en opgegaan in dezelfde peek.

**Wat open blijft.** De bewerkbladen (gebeurtenis bewerken, los kaartje) zijn
nog steeds modale `Sheet`s van tot 92 %: dat is een formulier, een bewuste
stap. Een tijdlijnvenster in de peek heeft zijn eigen *Sluiten* naast het
kruisje van de peek; met één venster open doen die twee hetzelfde.

---

## Round 38 — 18 September 2026: het overzicht (§75)

**Een overzicht is een eigen tabel, geen soort artikel met een vinkje.**
Dit is de beslissing van de ronde en alles hangt eraan. De andere weg — een
`entry_type` met `is_portal`, of een vlag op `entries` — is korter om te
bouwen en duurder om te bezitten: een overzicht mag niet in het web, niet
onder "Genoemd in", niet in een stamboom, niet op een landkaart, niet in een
dossier, niet in de soortenlijsten en niet in de autocomplete, en elk van die
uitsluitingen zou een `if` zijn op een plek waar de volgende ronde hem vergeet.
Als eigen tabel volgen ze allemaal uit één feit (de rij staat niet in
`entries`), en blijft er precies één regel met de hand geschreven code over:
`recomputeOwnerMentions` slaat `owner_kind = 'overzicht'` over. De prijs is de
ruggengraat van een zevende soort ding — ongeveer twintig plekken, opgesomd in
`tests/unit/overzicht-spine.test.ts` — en die prijs is één keer betaald.

**`/wiki` is de voordeur, de lijst schoof op naar `/wiki/alles`.**
De alternatieven waren de voordeur op een eigen adres (`/wiki/start`) met
`/wiki` als lijst, of een blok bovenop de lijst. Het eerste betekent dat het
menu-item "Wiki" op de lijst blijft uitkomen en dus dat niemand de voordeur ooit
ziet; het tweede maakt de voordeur een randje van een lijst in plaats van een
pagina die iemand schreef. Nicks zin — *"the first thing that shows should be an
intro page"* — is letterlijk de eerste optie. De kosten zijn drie regels die
verhuisd zijn (`revalidatePath`, de `?deleted=1`-terugkeer en `flipList` op de
artikelpagina) en één spec die opnieuw gericht moest worden omdat hij anders
stilletjes niets meer zou testen (`access-rights`, "niet in de wiki te zien").

**`edit_mode` begint op `'all'`, niet op `'private'`.**
Een landkaart begint op `'private'` (§40) omdat alleen een Keeper er ooit een
ophangt. Hier is het omgekeerde waar: Nick vroeg expliciet om een wiki die de
spelers zelf inrichten, dus mag iedereen elkaars wegwijzer opruimen. De Keeper
houdt twee antwoorden die hij al had — `access_locked` (§17's grendel) voor één
overzicht, en de prullenbak — dus er is niets nieuws uitgevonden om dit terug te
draaien.

**De voordeur kan niet weggegooid worden, en leent zijn tekst.**
`deleteOverzicht` weigert `is_home`: `/wiki` moet ergens op uitkomen, en een
prullenbakknop die de voorpagina van de wiki opeet is geen functie. En zolang er
niets geschreven is toont de pagina `defaultIntro()` uit `lib/intro.ts` —
*getoond*, niet opgeslagen. De migratie schrijft dus geen Nederlandse zin in
SQL, de tekst blijft de woordenlijst (§11) volgen, en de eerste die typt
vervangt hem voorgoed. De startpagina (`/`) houdt zijn eigen welkom; dat waren
Nicks woorden ("both stay").

**Een overzicht heeft geen Keeperversie.**
De enige uitzondering op §44 die deze ronde maakt. Een tweeling bestaat zodat
één ding *in de wereld* twee gezichten kan hebben. Een overzicht is geen ding in
de wereld, dus zouden twee getouwde overzichten twee voordeuren zijn die beweren
dezelfde deur te zijn. Een Keeper die een eigen wegwijzer wil maakt er een op
zijn eigen kant, waar de tafel hem sowieso niet ziet (§46). `makeOfKind` gooit,
in plaats van stil te weigeren, omdat daar alleen de knop uit de Keeperkant
komt — en die wordt voor deze soort niet getekend.

**Wat deze ronde met opzet niet deed.**
- **Zoeken.** Een overzicht is niet te vinden via `/search`. De strip onderaan
  elke overzichtpagina en de Start-tab zijn voorlopig de hele vindbaarheid. Het
  is een eigen soort in `lib/search/service.ts` plus een chip in `SearchScreen`,
  en dat is een half uur dat niet in deze ronde paste. *(Omgekeerd in ronde 57,
  §96: een overzicht staat in `/search`, onder *Andere dingen*, gevonden via
  `listOverzichten` in `lib/search/others.ts`.)*
- **Een blok met kaartjes.** Verwijzingen in een sectie zijn chips in lopende
  tekst. Een echt *linkraster* (kies artikelen, toon ze als de kaartjes die de
  wiki al heeft, met een regel context per rij) is de volgende stap en de
  duidelijkste: het is wat "collect and group things" op een Fandom-wiki er in
  de praktijk uit laat zien.
- **Volgorde en pictogram.** `sort_order` en `icon` staan in de tabel en in de
  PATCH, maar er is geen knop om ze te zetten. De strip staat daarom op naam.
- **Een telefoonvariant van de spec.** Er is geen canvas, geen gebaar en geen
  §73-modus in deze ronde, dus de `phone`-variant zou dezelfde klikken op een
  smaller scherm zijn.

## Ronde 45 — 20 September 2026: het geld spreekt (§84)

*(Rondes 39 t/m 44 staan niet in dit bestand; hun beslissingen staan in
`README.md` regels 76–83 en in `claude/round-39-…` t/m `claude/round-44-…`.
Deze staat er wél in, om één reden: hij **keert een eerdere beslissing om**, en
CLAUDE.md §5 zegt dat dat hier met zoveel woorden moet staan.)*

**Omgekeerd: de winkel is niet meer gegroepeerd per soort plek (regel 82).**

§82 koos die groepering bewust. De redenering staat er nog en klopte:

> *"Een etalage wordt gelezen naar wáár een ding zou gaan — je staat in een
> kamer met een lege muur, en de vraag is wat daar hangt."*

§83 haalde de voorwaarde onder die redenering weg zonder het te merken. Sinds
ronde 44 past een ding op **meer dan één** soort plek, en een lijst die per
soort plek groepeert moet zo'n ding dan twee keer tekenen. Dat is niet alleen
dubbel: de twee rijen krijgen elk hun eigen toestand, want hun vrije plek
verschilt. Na één koop zei de rij onder *Muur* "geen vrije plek van deze soort"
en de rij onder *Bureau*, over hetzelfde voorwerp, "staat al in je kamer" boven
een levende koopknop. Twee rijen, één ding, tegengestelde boodschappen.

De vervanging houdt §82's vraag in leven en laat het antwoord ongedubbeld: één
lijst met een **filter** erboven (*Alles · Muur · Plank · Bureau · Kist*, met
tellingen) en **chips op de rij zelf** die zeggen waar het ding past. Je kunt nog
steeds vragen wat er aan een muur hangt; een ding staat maar één keer op het
scherm.

**Wat er bij die omkering niet mocht gebeuren**, en niet gebeurd is: de
ontdubbeling zit in de *pagina*. `shopFor` is ongewijzigd, `landsIn` blijft per
soort plek, en `tests/unit/winkel.test.ts` bleef zonder één aanpassing groen —
dat laatste is met opzet het bewijs. Een ontdubbeling in de service zou §17's
regel 4 geweest zijn met de verkeerde afloop: de lezer zou dingen verbergen die
de schrijver nog accepteert.

**Twee kleinere omkeringen in dezelfde ronde**, allebei van iets wat in §79/§80
bewust zo gekozen was:

- **Een knop die je niet kunt betalen verdwijnt, in plaats van uitgeschakeld te
  blijven staan.** §79 koos "held rather than vanishing: a control that
  disappears when you are two munten short teaches nothing", en dat argument
  klopt — maar de uitleg stond in een `title`, die op een telefoon niet bestaat.
  Nu staat de uitleg er als tekst en verdwijnt de knop, want een dode knop naast
  een zin die zegt waarom is er één te veel. De les van §79 blijft dus staan; de
  drager ervan is veranderd.
- **De Keeper die in andermans kamer een plek opent, betaalt nog steeds háár
  munten.** Dit is géén omkering — het is een uitgesproken *bevestiging*, want
  het was tot nu toe een gevolg van `canArrangeRoom` en niet een keuze.
  Nick, ronde 45: de kamer is van haar, de ladder is van haar; wil je haar een
  plek cadeau doen, dan geef je haar eerst de munten, en dat is één regel in het
  grootboek en dus navolgbaar. Wat erbij kwam is alleen de zin die het zegt.

---

## Ronde 46 (§85) — de tweede helft, en wat er bewust níét uit het contract kwam

De ronde zelf keert niets om: ze bouwt de tien vorm-beslissingen uit
`claude/prompt-round-45-de-kamer-in-de-hand.md` die ronde 45 liet liggen. Wat
hier hoort staan zijn de drie plekken waar van die opdracht **afgeweken** is, en
één keuze die daarin verborgen zat.

**1. De catalogusrij is geen `WinkelRij` geworden, en dat is bewust.**

Het contract zei: *"Catalogusrij = dezelfde component als de winkelrij
(`WinkelRij` met `compact`)"*. De redenering erachter is goed — één rij, één
stel staten, één plek om ze te veranderen. Maar `CatalogueEntry` is `ShopItem`
mínus `plekken`, `unique`, `owned`, `ownedCount`, `takenElsewhere` en
`landsIn`, en dat zijn precies de zes velden die de plek-kiezer al wéét omdat
hij vóór één bepaalde plek staat. Hergebruik had dus betekend: een `ShopItem`
verzinnen met een `landsIn` die de kiezer al in handen heeft en een
`unique: false` die niet waar hoeft te zijn.

**Een leugen in een type is duurder dan een tweede component**, en hij wordt
pas duur op de dag dat iemand hem gelooft — precies het patroon van §83's
fouten. Wat het contract er werkelijk mee wilde (dezelfde staten, dezelfde
woorden, dezelfde zichtbare tekortzin) is er wél: allebei de rijen lopen door
`shortfall()`, `withPrice()`, `MEANING.munt` en `.winkel-short`. Het staat als
open punt in `docs/kamer-contract.md`, met deze reden erbij.

**2. De tap-vloer van 44 px bleef aan de pagina's van déze feature hangen.**

Het contract zei *"alle knoppen in scope"*, en dat is ook wat er gebeurd is —
maar de verleiding was om `.btn-small` app-breed op 44 px te zetten, want dat is
wat §69 6.1 eigenlijk vraagt. Dat is niet gedaan, om dezelfde reden als in ronde
35: Nicks keuze toen was dat de rest van het archief er precies zo uit blijft
zien. Het nieuwe blok hangt daarom aan `.kamer-page`, `.winkel-page`,
`.uitdelen-page`, `.speler-page`, `.spelers-hal`, `.you-page`, `.entry-kamer` en
`.kamer-catalogus` — aan **pagina's**, zodat een knop die daar morgen bij komt
vanzelf meedoet, en niet aan een lijstje knoppen.

Voor een scherm waar het bewijs niet voor geleverd is, verandert er niets. Of
dat app-breed moet worden is een keuze van Nick, geen gevolg van deze ronde.

**3. De aanwezigheidsstip is geen knop met woord geworden.**

Het contract vroeg op desktop *Wie is er?* + stip + telling in plaats van een
ongelabelde stip van 12 px. Dat is niet gebouwd: die stip staat in de **schil**
van elke pagina in het archief en niet alleen op de zeven schermen van deze
feature. Het is een ronde over de schil waard, met een eigen doorloop, en niet
een regel aan het eind van deze. Wat hij wél kreeg is zijn 44 px op een
telefoon. *(Ronde 57, §96: op een computer draagt de stip nu het woord *Wie is
er?* en de telling, behalve op een tekenvlak. Op een telefoon blijft het de
stip.)*

**En één keuze die in beslissing 7 verstopt zat.** Het grootboek kreeg drie
zinnen in plaats van drie veldnamen — maar de **vierde** vorm, een versluierde
regel (§76), is met opzet níét meeveranderd. Hij zegt nog steeds exact dezelfde
ene zin als een versluierde plek en een versluierde effectregel. Een eigen vorm
zou hem van de andere drie te onderscheiden maken, en dat verschil is zelf het
lek dat de sluier bestaat om te dichten.

---

## Ronde 47 (§86) — één uitzondering op §79, en de vorm die ze kreeg

§79 zegt dat een kamer aan een **gedragen** onderzoeker hangt: een karakter is
een naam die iemand draagt (§17/§18), en de kamer gaat met hem mee. Deze ronde
maakt daar één uitzondering op, en de vorm ervan is belangrijker dan het
bestaan.

**Wat er níét gekozen is.** Nick kreeg drie manieren voorgelegd om een
onderzoeker die niemand draagt een kamer te geven: elk artikel van de soort
Personen, een vinkje op de soort in Beheer, of alleen als de Keeper er met de
hand één opent. Hij koos de laatste, en dat is de smalste — terecht, want de
eerste twee waren in dit archief bijna niet veilig te bouwen. Sinds §85 roept
élk artikel `roomSummary` aan om te kijken of het een kamer heeft, en
`getOrCreateRoom` **maakt** er een op een lezing. Een soort die "automatisch een
kamer heeft" betekent dus: elk artikel van die soort krijgt er één zodra iemand
het opensloeg, inclusief de dode kapitein uit 1890. De keuze voor een handeling
maakt dat onmogelijk in plaats van onwaarschijnlijk.

**Wat de uitzondering niet is.** Er is geen tweede soort kamer bijgekomen, geen
kolom, geen vlag die zegt "dit is een NPC-kamer". Een kamer is een rij in
`rooms` met een `entry_id`, en dat was hij al. Wat er anders is, is hoe hij
ontstaat en met welke dials: `private`/`private` in plaats van de standaard
(§48 — een nieuw ding wordt geboren op de kant waar het gemaakt is), en
`created_by` de Keeper. Wie hem mag inrichten leest nog steeds `ownerOf`, en
dat geeft niemand, dus alleen de Keeper — precies goed voor een figuur die
niemand speelt.

**Wat dat omkeert.** Niets in `DECISIONS.md`, maar wel één zin in de code:
`handOutTargets`' comment zei *"blank when nobody wears them, and then there is
no kamer to reach"*. Die tweede helft is niet meer waar en is vervangen in
plaats van stil blijven staan — §83's eigen les over een comment die het halve
antwoord goed heeft.

**En één keuze op het scherm die een eerdere omkeert.** §83 vroeg om "als je
het globale nummer weer aanpast dan reset alles naar dat", en §85 bouwde dat zo.
Met een lijst die sinds §86 leeg begint, is *alles* de verkeerde verzameling:
het globale bedrag vult nu alleen de aangevinkte rijen. Nicks zin uit ronde 44
blijft gelden — het is dezelfde bedoeling op een lijst die tien keer zo lang
is — maar het woord "alles" betekende daar "iedereen die meedoet", en dat zijn
nu de vinkjes.

---

## Ronde 48 (§87) — §46 krijgt zijn eerste uitzondering, en waarom het er één is

§46 (ronde 23) legde vast: **een lijst filtert op kant, een opzoeking nooit.**
De reden staat er ook bij, en hij is goed: een Keeper loopt van beide kanten
over een touwtje naar één artikel, en als dat artikel dan niet gevonden wordt
is het archief vanaf één kant kapot. Elf functies leven ernaar en in tien
gevallen klopt hij.

`getHomeOverzicht` is de elfde. Qua vorm is het een opzoeking — één `SELECT`
met `WHERE is_home = 1` — en qua betekenis is het geen record maar **de pagina
van de kant waar je staat**. Dat verschil is in de code niet te zien; het zit
in de vraag die de functie beantwoordt.

**Dit is een uitzondering en geen herziening.** `getOverzicht` en
`getOverzichtBySlug` blijven ongefilterd, want daar geldt §46's redenering wél:
je komt er via een link op een andere pagina, en die link moet werken. Alleen de
voordeur is eruit gehaald, en de opsomming in de docblock van
`lib/overzichten/service.ts` noemt nu allebei de groepen met naam.

**Wat dit niet is**: een vrije vlag. `is_home` mag vanaf `0030` twee keer
voorkomen, maar de bedoelde toestand is *precies één per kant* — drie rijen
zouden betekenen dat de tabelvolgorde bepaalt welke voordeur je krijgt, en de
rugtest in `tests/unit/overzicht-spine.test.ts` telt daarom op twee en niet op
"minstens twee".

**En wat er bewust niet bij hoort**: er is nog steeds geen manier om `is_home`
te zetten of te verplaatsen. De migraties doen het, en verder niets. Zodra dat
er wel is, moet die schrijfactie het "één per kant" bewaken in plaats van een
vinkje te zijn — zie de restlijst in `CLAUDE.md` §8.

---

## Ronde 49 (§88) — de naam in de tab, en een migratie die zuinig hernoemt

Nick vroeg twee dingen in één zin: de tabbalk moet *LoW: Land over Water
Archief* zeggen in plaats van *Zeeland Case Files*, en het icoontje ernaast
moet ergens in Beheer te veranderen zijn.

**De eerste helft is geen wens maar een reparatie**, en dat is het deel dat
hier hoort. De naam van het archief is sinds ronde 1 een instelling. Drie
schermen lazen hem. De `<title>` was een letterlijke string in
`app/layout.tsx`, dus hernoemen in Beheer deed alles behalve wat je in je
tabbalk ziet. Niemand had het gemeld omdat er niets van brak — §17 regel 4 in
zijn stilste vorm.

**Waarom `siteIdentity()` geen sessie leest.** De wortel-layout draait voor
élke pagina, ook de loginpagina, die geen sessie heeft. Eén `SELECT` op rij 1,
geen rechtenvraag. Een archiefnaam is geen geheim: wie op de deur staat mag
weten waar hij aanklopt. De *asset* van het icoontje zit wél achter de inlog
(`/api/assets/[id]` geeft 401), en dat blijft zo — een uitgelogde browser
krijgt het standaardicoon. De tab is geen plek om een rechtenregel voor op te
rekken.

**Het icoontje valt terug op het logo.** Favicon → logo → niets. Wie een logo
heeft wil het vrijwel zeker ook in zijn tab, en twee keer hetzelfde plaatje
moeten uploaden is de soort wrijving waar een Keeper nooit aan toe komt. Dat is
een keuze en dus een test; wie hem ooit omdraait, doet dat expres.

**Plakken blijft van het logo.** §30 vangt een geplakte afbeelding op deze
pagina op. Met twee plakbare vakken zou Ctrl+V een raadsel worden: één
toetsaanslag kan maar één ding betekenen. Het icoontje wordt met de knop
gekozen.

**En de migratie hernoemt zuinig.** `0031_eigen_naam_en_icoon` zet
`favicon_asset_id` erbij en doet daarna één `UPDATE … WHERE name = 'Zeeland
Case Files'`. Zonder die `WHERE` zou de migratie precies één archief goed
hernoemen en elk ander archief zijn zelfgekozen naam afpakken. De `WHERE` is
niet voorzichtigheid maar de betekenis: *hernoem wat nooit hernoemd is*. Een
vers archief krijgt de nieuwe naam rechtstreeks uit `lib/db/seed.mjs` en heeft
niets te hernoemen. Alle drie de plekken die die naam kennen — de seed, de
kolomstandaard in `schema.ts` en `DEFAULT_SITE_NAME` — zeggen hetzelfde, en
`tests/unit/site-identity.test.ts` is waar dat blijkt.

## Ronde 50 (§89) — de sloten, en de wachtwoordkopie die er nooit had mogen zijn

Nick vroeg om zekerheid: wachtwoorden die niet kunnen lekken, Keeper-pagina's
die voor niemand anders bestaan — ook niet via "inspect element" — en een site
waar je uitgelogd alleen de inlogpagina ziet. Een senior-review vooraf vond
eenentwintig dingen; deze ronde sloot er achttien in code en schreef de rest op.

**Dit keert de beslissing van Phase 1 om dat een Keeper een wachtwoord moet
kunnen *teruglezen*.** Dat vroeg om een omkeerbare kopie (AES-256-GCM, sleutel
in `.env`), en die kopie zat in elke nachtelijke backup en elke export — met
de sleutel op dezelfde machine. Elke Keeper kon het wachtwoord van elke andere
Keeper lezen, en mensen hergebruiken wachtwoorden. Wat de eis eigenlijk wilde
("een speler die zijn wachtwoord kwijt is, komt weer binnen") doet *Nieuw
wachtwoord instellen* al. Dus: `password_enc` en `PASSWORD_RECOVERY_KEY` weg,
migratie `0032_sloten`, en de knop *Wachtwoord tonen* weg.

**Keepers zijn gelijken.** Niemand zet het wachtwoord van een andere Keeper of
schakelt hem uit. Wie een Keeper-account moet overnemen, zet hem eerst af
(`toggleKeeperAction`, in het Logboek) — twee stappen, twee regels, geen stille
overname. Afgewogen tegen "een Keeper die zijn telefoon kwijt is": die heeft
een tweede Keeper nodig om af te zetten en te resetten, en dat is precies het
toezicht dat er hoort te zijn.

**Uitgelogd is niemand.** `viewableCondition(_, null)` antwoordde
`view_mode = 'all'`, alsof het archief een publieke kant had. Het had er geen,
maar de SQL deed alsof — en de enige muur ervoor was de layout, die volgens de
Next-documentatie zelf geen muur is (hij wordt bij een navigatie niet opnieuw
gerenderd en beslist niet of de pagina eronder rendert). Nu drie sloten die elk
alleen genoeg zijn: `middleware.ts` (geen sessiecookie → `/login`),
`requireViewer()` bovenaan elke pagina, en `null` is `0 = 1`. Een test leest de
broncode en faalt als een pagina het tweede slot mist.

**Waarom de middleware de database niet opent.** Hij draait op elke request,
prefetches inbegrepen; de Next-documentatie raadt het af en de pagina's vragen
het toch al. Hij kijkt alleen óf er een cookie is, en weigert een schrijf naar
`/api` van een andere herkomst (`Sec-Fetch-Site`, anders `Origin`). Server
actions deden dat al; route handlers leunden alleen op `SameSite=Lax`.

**Waarom de rate limit het IP niet meer vertrouwt.** `X-Forwarded-For` is een
header die de browser ook schrijft, en de eerste waarde — die we lazen — is
precies de zijne. Zonder `TRUST_PROXY` is er dus geen per-adres-emmer (één
gedeelde emmer zou tien foute gokken van wie dan ook iedereen buitensluiten);
wel een per-naam-emmer en een noodrem voor de hele site, die alleen mislukkingen
telt. Achter nginx met `TRUST_PROXY=1` komt het adres er weer bij, en dan het
*laatste*.

**Drie dingen die de review vond en die níet veranderd zijn, en waarom.**
- *Twee antwoorden op één onzichtbaar ding (403 vs 404).* Nagelopen: elke
  schrijvende route kijkt het record eerst op door de zichtbaarheidsregel en
  antwoordt 404 vóór hij 403 zegt. Er was geen gat.
- *`by` op een collectie-signaal.* Een speler hoort "er veranderde iets in
  `entries`, door die tab" ook als het een Keeper-only artikel was. Geen naam,
  geen id; geaccepteerd sinds §21 en opnieuw in ronde 22.
- *De naam op een caret komt van de browser.* Een speler kan zijn caret
  "Keeper" noemen. Imitatie, geen lek (het wordt als tekst getekend); een
  server-gezaghebbende naam is een ronde van de live-laag, niet van deze.

---

## Ronde 51 (§90) — de deuren: kleine reparaties, en welke eerdere keuzes ze invullen

Nick schreef na ronde 50: *"Je moet te veel knopjes klikken"*, en vroeg om een
UI/UX-review van de hele site, voor desktop en telefoon
(`claude/review-ui-ux-de-wrijving.md`, 21 september 2026). Die review stelde
zes bouwrondes voor. **Nick besliste op dezelfde dag:**

- **Rondes 51 en 52 nu.** 51 is *De deuren*: kleine reparaties en echte bugs,
  elk onder het uur, geen herontwerp. 52 is *Jouw plek*.
- **Op de telefoon alleen het Jij-blad.** De acht tabs blijven zoals ze zijn.
  Er komt geen "Kaarten"-tab, dus §32/§66 wordt nu niet omgekeerd.
- **Eén wie-regel: ja** (review S6). "Je speelt als" en "Je schrijft als"
  worden in ronde 52 één regel.
- **De lade met een Keeper-slot en "koop ongedaan maken": ja, maar pas in
  ronde 54.** Tot dan blijft review E1 open: de plek-kiezer biedt onder *Wat je
  al hebt* nog steeds huisraad aan dat niemand kocht.
- **De welkomsttekst op Start blijft**, met in ronde 52 een Jij-rij erboven.
  De review stelde voor om het welkom na het eerste bezoek in te klappen; dat
  gebeurt niet.

Deze ronde keert geen besluit uit dit bestand om. Ze vult er wel een handvol
in, en die staan hieronder met hun reden.

### De schrijfvraag komt nooit in Lezen (O12, en §18b's kruisje)

§18b stelt de vraag "met wie ben je nu aan het schrijven?" bij de eerste poging
om te *typen*. Op de vier tekenvlakken lag de poort om het hele glas, dus één
tik in Lezen (§73) vroeg het ook al: pannen, *Legenda*, *Alles in beeld*. Een
telefoon begint altijd in Lezen, dus daar was de eerste aanraking altijd de
vraag. De canvas-bijlage van de review legde het voor als open vraag O12, en
het antwoord is nee: **de vraag komt nooit in Lezen**. Een tekenvlak vraagt
alleen als het schrijft (Bewerken, of het potlood in de hand). In Lezen vraagt
alleen een vak waarin je echt typt, en de camera, de schakelaar en de legenda
vragen nooit iets. §18b zelf verandert niet: de vraag blijft per venster en
blijft blokkerend.

**Het kruisje op die vraag verdwijnt. Het wordt niet "annuleren".** Het deed
niets (`onClose` was een lege functie), en een knop die niets doet is de
slechtste knop die er is. De review noemde twee uitwegen. "Annuleren" is de
slechtste van de twee: op een bewerkvlak wacht er achter de vraag niets om te
annuleren, en het vlak vraagt bij de volgende aanraking meteen opnieuw. Het
kruisje zou dus heropenen wat het net sloot. Escape en de achtergrond blijven
de vraag weigeren, zoals §18b wil ("geen uitweg behalve een antwoord"), en
`characters.spec.ts` houdt dat op allebei de wegen vast. Wat er wél bij kwam:
de vraag stelt het karakter voor dat het account al draagt, met een knop
*Verder als …*. Die knop krijgt bewust geen `autoFocus`, want de vraag komt
vaak op een toetsaanslag, en de volgende spatie zou hem dan ongezien indrukken.
Als er niets achter de vraag wachtte, gaat na het antwoord de focus terug naar
waar de vraag vandaan kwam.

### Twee restanten van ronde 37 beslist, één niet (O2, O7, O1)

- **O2: *Ongedaan maken* is in Lezen overal zichtbaar en grijs.** Tot nu toe
  was hij grijs op het prikbord en de landkaart, nog indrukbaar op de tijdlijn
  en helemaal weg op de stamboom. Grijs is het antwoord dat het minst
  verspringt als je van stand wisselt.
- **O7: bij één venster in de peek is er één kruisje.** Het venster zelf en de
  knop "alles dichtvouwen" laten hun kruisje weg zolang er één venster open
  is, want dan doen ze hetzelfde als het kruisje van de peek.
- **O1 blijft open:** een nieuw tekenvlak opent op een telefoon nog in Lezen.
  De review adviseert Bewerken, zoals een artikel op `?new=1`, maar dat is
  Nicks keuze en die is nog niet gemaakt. *(Nick koos Bewerken; gebouwd in
  ronde 55, §94.)*

### De FAB wijkt op elk tekenvlak (breidt §74 en K35 uit)

K35 liet de FAB wijken op `/uitdelen` en boven een open blad. §74 liet hem
wijken voor een peek. Nu wijkt hij op elk tekenvlak en voor elk gedokt paneel:
de pagina's op de §34-schil, het prikbord (dat daar nog niet op staat; sinds
ronde 55 wel), een
vlak in een dossier, de inspector van het prikbord en de kiezer van de
stamboom. Een tekenvlak heeft zijn eigen `+` (*Speld zetten*, *Gebeurtenis
toevoegen*, *Nieuwe notitie*, *Los kaartje*). De FAB was daar een tweede
maakknop, die in Lezen midden over het glas lag en over wat er gedokt werd.
De `n` blijft werken. De regel is één blok `body:has(…) .fab` in
`app/globals.css`, op elke breedte.

### E3 vult §86 in, en er is geen soortvraag om te lenen

§86 bedoelde "een onderzoeker die niemand draagt", maar de knop stond op élk
artikel zonder kamer. De review vond een Persoon met een kamer, per ongeluk
gemaakt, en een kamer gaat niet meer dicht. De bouwopdracht was: dezelfde vraag
die *Dit is mijn karakter* stelt. **Die vraag bestaat niet.** `addCharacter`
kijkt niet naar de soort: een speler kan elk artikel dat hij ziet als eerste
karakter aandoen, en de e2e-helpers doen dat met een Persoon. Daarom is
`mayHoldRoom` de eerlijkste vraag die de data wél kan beantwoorden: **de soort
`investigator`, of een soort waarvan aan deze tafel al iemand een artikel
draagt, en nooit een soort die `keeper_made` is.** Het gevolg is
bewust: aan een tafel waar iemand een Persoon speelt, kan de Keeper een andere
Persoon een kamer geven. De echte oplossing is een vlag "draagbare soort" op
`entry_types`, en die raakt ook §18b's `CHARACTER_TYPE_SLUG`. Dat is een
migratie en dus een eigen ronde.

### Harde woorden in de plek-kiezer: de uitzondering van §80 vervalt

§80 hield *Wat je al hebt*, *Niets dat hier past.*, *Even kijken…* en
*Zoeken…* bewust buiten `lib/words.ts`, omdat ze een vraag noemen en geen ding
in het archief. K7 zegt dat elk zichtbaar woord een sleutel is, en E15 van de
review telde ze mee. Ze zijn nu sleutels (`pickHave`, `pickNothing`,
`pickLoading`, `pickSearchHint`), met het voorgelezen label van het zoekvak
erbij (`pickSearch`). De lijst `ALLOWED` in `tests/unit/kamer-contract.test.ts`
is leeg: wie er iets bij zet, schrijft erbij waarom.

### Kleinere keuzes

- **`/winkel` zonder `?kamer=` koopt voor het karakter dat je speelt**
  (`purseOf`), niet voor `rooms[0]`. Pas als er geen actief karakter is, valt
  hij terug op de eerste kamer. Eén winkelknop per kamerpagina (E12), en
  alleen in je eigen kamer.
- **Een tag-chip gaat naar de lijst van zijn eigen soort**, niet naar
  `/wiki/alles`. De vraag die een tag beantwoordt is "wie zit er nog meer in de
  haven?", en die gaat over dezelfde soort. Zonder soort wordt het de hele
  wiki. De gekozen tag staat altijd als chip in de filterbalk, ook als hij niet
  bij de veertien meest gebruikte hoort.
- **Een gedeelde link overleeft het inloggen** (`?next=`). Er is geen nieuwe
  controle bijgekomen: `safeReturnPath` is sinds §89 het enige antwoord op
  "mogen we de browser daarheen sturen?". De middleware draagt het adres alleen
  mee, en de loginpagina en `loginAction` beslissen.
- **De loginkaart zegt de naam van het archief** (`siteIdentity()`, zonder
  sessie, zoals §88 het voor de tab besliste). Het stond er nog
  als *Zeeland · 1934 / Case Files*.
- **S20: na een routewissel gaat de focus niet naar de `h1`.** Next kondigt
  de titel al aan, en een tweede aankondiging is ruis. Er kwam wel een
  skip-link *Naar de inhoud*. `<main>` krijgt geen `tabIndex`: dan zou elke
  klik op kale pagina de focus op `<main>` zetten, en de helft van de app leest
  "focus op `<body>`" als "niemand typt".
- **Beheer: Gebruikers, Beoordelen en Prullenbak staan vooraan**
  (`lib/adminTabOrder.ts`). Op een telefoon begon de prullenbak op x 696 van
  390, achter een veeg die niemand kende. De gekozen tab komt in het adres via
  `history.replaceState` en niet via `router.replace`. Dat laatste zou bij elke
  tik de hele Beheer-pagina, met alle tien panelen, opnieuw op de server
  laten renderen, terwijl ze al op de pagina staan. *(Na de merge van golf 2
  rechtgezet: `AdminTabs.tsx` gaf `history.state` mee aan `replaceState`, en
  dan zet Next's router het oude adres terug. Het is nu `null`, dezelfde
  regel als op de tekenvlakken; zie ronde 55.)*
- ***Tot Keeper maken* vraagt eerst.** Dit keert §69 niet om: dat weghalen
  niet vraagt, geldt voor dingen die een melding met *Ongedaan maken* kunnen
  terugzetten. Wie Keeper wordt, ziet meteen de Keeperkant, en geen melding
  neemt terug wat iemand al gelezen heeft. De rol *afnemen* verbergt weer, en
  blijft dus één druk.
- **`.btn-small` blijft 34 px buiten de feature-pagina's.** Dat blijft Nicks
  keuze (§69 6.1, kamer-contract *Wat open staat*). Deze ronde tilde er één
  knop uit: *Lezen/Bewerken* op een artikel (`.entry-mode-toggle`), de knop die
  in het hele archief het meest gebruikt wordt.
- **Het kruisje op een gevulde tegel is ook op desktop zichtbaar, gedempt**
  (E9, K21). De review had dit bij ronde 54 gezet. Het was één CSS-blok en het
  stond naast de rest van de kamer, dus het is nu gedaan. *Verplaatsen* (E10)
  blijft voor ronde 54.
- **"Wat deze kamer je geeft" is op een telefoon ingeklapt**, met een telling
  erachter die alleen daar zichtbaar is. Elke tegel draagt de eerste
  effectregel van zijn ding. §85 zette het blok bóven het raster; op een breed
  scherm blijft dat zo, maar op 390 px duwde het bij zes dingen het hele raster
  onder de vouw.
- **De uitleg van het web staat in de zijkolom**, en niet meer in een kader
  over het glas dat je één keer moest wegklikken. De sleutel `web:hint-seen`
  in `localStorage` wordt niet meer gelezen.

---

## Ronde 52 (§91) — jouw plek: een vaste plek, één wie-regel, en de pil weg

De tweede bouwronde na de UI/UX-review (`claude/review-ui-ux-de-wrijving.md`).
Nick besliste op 21 september (zie ronde 51 hierboven): op de telefoon **alleen
het Jij-blad**, de acht tabs blijven, **één wie-regel: ja**, en de
welkomsttekst op Start blijft met een **Jij-rij erboven**. Deze ronde bouwt
die vier. Ze maakt §18b strakker, keert de tweede helft van regel 84 om, en
laat de tabbalk (§32/§66) staan.

### §18b strakker: wie je speelt, is wie je schrijft (review S6)

§18b maakte de schrijfkeuze per venster, en de schil liet daarom altijd twee
regels zien: *Je speelt als* (van het account) en *Je schrijft als* (van dit
venster). Die twee liepen uit elkaar zodra iemand wisselde. Wie van Cornelis
naar Jan ging, zag de beurs naar Jans kamer gaan en schreef nog steeds als
Cornelis. De review telde vijf handelingen voor "wissel en schrijf als hem",
waar er twee nodig zijn.

**Het besluit: een wissel van *Je speelt als* zet in dít venster ook de
schrijfkeuze op dat karakter, via elke weg.** Dat zijn de wissel in de
zijbalk, *Speel als ▾* in het Jij-blad, de kleerkast op `/you` en *Speel als …*
op een artikel. Alle vier roepen `followPlay` aan (`AuthorProvider`), en
`afterPlaySwitch` in `lib/authorChoice.ts` zegt wat er met de keuze gebeurt.
Het karakter dat je nu speelt wordt de keuze. **Een wissel naar *als jezelf*
laat de keuze staan**: als jezelf schrijven bestaat niet (§18b), dus er is
niets om naartoe te gaan, en de oude keuze weggooien zou alleen de vraag bij de
volgende toetsaanslag terugbrengen. Alleen een *wissel* (een `PATCH` met
`active`) neemt de keuze mee. Een karakter koppelen (`POST`) doet dat niet.

**Wat er van §18b overblijft, en dat is het meeste:**
- Een venster dat nog niets koos, schrijft als het karakter van het account
  en krijgt de schrijfvraag bij de eerste schrijfhandeling. Sinds §90 komt die
  vraag nooit in Lezen.
- Een bewuste andere keuze, via de schrijfvraag of de schrijf-kiezer, blijft
  per venster. Twee vensters kunnen nog steeds als twee karakters schrijven.
- **Alleen dan** staat *Je schrijft als* als tweede regel in de schil
  (`showsWritingLine`: geen Keeper, een eigen keuze, en die verschilt van wie
  het account speelt). Op `/you` staat de regel altijd, want daar woont de
  schrijf-kiezer en een venster moet ergens kunnen zeggen dat het als de
  ander wil schrijven.
- Een Keeper draagt niemand (§18) en heeft nooit een tweede regel.

Het woord *Je speelt als* staat in de zijbalk alleen nog voor een schermlezer
(`visually-hidden`). Het portret en de naam zíjn de regel, en de ruimte ging
naar de groepen eronder.

### Omgekeerd: de beurs staat niet meer in de hoek (regel 84)

§84 zette de beurs als pil in de hoek van elke pagina, om één reden die nog
steeds klopt: de hele meta-progressie hing aan één menu-item, en je kamer was
drie klikken diep. De pil maakte dat één klik. **Die reden blijft; de pil
niet.** De review mat wat hij kostte: 89 × 22 px, geen woord erbij, en hij
verdween juist op de plekken waar je hem zocht: op een canvas (§34), in de
kamer en de winkel (§84's eigen uitzondering) en op het artikel van je eigen
onderzoeker (§90, S22). Wie hem niet zag, had geen tweede ingang. In de
handelingstelling van de review kostte "inloggen → mijn kamer" vijf
handelingen, omdat je moest raden dat *0 MUNTEN* een deur was.

**Het besluit: de pil verdwijnt op elke breedte, en de deur verhuist naar een
plek die er altijd is.** Op een computer is dat *Kamer* in de zijbalk, met het
saldo rechts ernaast. De zijbalk staat er ook op een canvas, dus "één klik van
je kamer" blijft waar en geldt nu ook daar. Op een telefoon is het de Jij-tab,
die het saldo onder het poppetje draagt, en in het blad *Naar de kamer*. Dat
zijn **twee** tikken, niet één. Dat is de prijs van Nicks besluit om geen
negende tab te maken en de acht te laten staan, en we betalen hem bewust. Op
Start is het ook op de telefoon één tik, via de Jij-rij.

Wat daarmee vervalt:
- de vier CSS-regels die de pil op een canvas, een prikbord, de kamer, de
  winkel en het eigen artikel weghaalden;
- S22 van ronde 51 (de pil wijkt naast `entry-kamer`). De beurs in
  `.entry-kamer` zelf blijft (K43);
- `:not(.shell-beurs)` in §90's `clear: right`-regel, die nu alleen nog voor de
  strip is.

`ShellBeurs` bleef als hook (`useShellBeurs`): één luisteraar naar
`room:{id}`, één keer gemount, voor beide tekeningen. Twee luisteraars zouden
bij één gift twee keer verversen.

Wat er **niet** omdraait: het saldo heeft nog steeds de vorm van §84 (munt,
rechtop, inkt, nooit `.stamp`). Het is absent voor wie niemand draagt en voor
de Keeper, en het toont alleen je eigen saldo (§76). In de zijbalk is het een
`.nav-tail` met die vorm, en geen `Beurs.tsx`. Waarom dat een benoemde
uitzondering op K1 is, staat in het kamer-contract.

### Onveranderd: de tabbalk heeft acht plekken (§32/§66)

De review stelde een *Kaarten*-tab voor in plaats van de vier tekenvlakken als
losse ingangen, en daarvoor moest §32/§66 om. Nick koos voor alleen het
Jij-blad, dus **de tabbalk houdt acht plekken** en blijft verder zoals hij
was. De achtste is nu een knop die een blad opent en geen link naar `/you`.
Zijn naam blijft *Jij* (§64: specs en schermlezers vinden hem daarop). `/you`
bestaat nog steeds. Je komt er via *Instellingen* in het blad, en op een
computer via de onderste regel van de zijbalk. De twee compacte tabs (Zoeken,
Jij) zijn nu precies `--tap` breed, zodat de zes met een woord (ook
LANDKAARTEN) niet meer worden afgekapt.

### Kleinere keuzes

- **Eén lijst, twee tekeningen.** `yoursDoors` bepaalt welke deuren er zijn en
  in welke volgorde. De zijbalk en het blad lezen allebei die lijst. De
  review verwees naar Discord, dat in 2024 een indeling terugdraaide die per
  toestel verschilde.
- **In de zijbalk heet een deur naar zijn bestemming** (*Kamer*, *Winkel*),
  zoals elke andere regel in een menu (*Dossiers*, *Wiki*). K11's werkwoord
  geldt voor een deur *op een pagina*. In het blad en in de Jij-rij, waar de
  deuren knoppen zijn, staat wél *Naar de kamer* en *Naar de winkel*.
- **Zoeken wordt een vak, geen palet.** Enter gaat naar `/search?q=`. Een
  palet dat alles doorzoekt (S3, `⌘K`) staat bij "later" in de review.
  *(Ronde 57, §96: `/search` doorzoekt nu alles, dus het vak ook. Het palet
  kwam er niet.)*
- **De Keeper-groep wordt niet gerenderd voor wie geen Keeper is** (§44),
  en in het blad alleen voor een echte Keeper die niet als speler kijkt.
- **De zijbalk is op een computer niet 44 px per regel.** Met `--tap` viel
  *Nieuw artikel* op 1440 × 900 onder de vouw. Een muis is geen duim. §85's
  tap-vloer blijft voor pagina's en voor de telefoon, en de spec meet dat
  *Nieuw artikel* boven de vouw staat.
- **De Keeperkant-knop blijft een knop in de hoek** (§46). Op een computer
  draagt hij nu een woord en is hij 44 px hoog. Op een telefoon krijgt hij een
  onzichtbare rand in plaats van een grotere cirkel, want de hoek van een
  telefoonscherm is klein. Zo is de rest van S12 gedaan.
- **De Jij-rij leest de feed van Start** (`ownRecentWork`), en doet geen
  eigen query. Zo kan hij regel 1 niet breken, en er zijn geen twee stel
  regels om gelijk te houden. De spelerspagina doet voor *Bijdragen* precies
  hetzelfde.

---

## Golf 2 — rondes 53, 54, 55 en 57 (§92, §93, §94, §96)

Na ronde 52 zei Nick op 21 september: *"continue with the other part"*, dus de
rondes 53 tot en met 56 uit de review, en wat de review "later" noemde. Vier
bouwers werkten tegelijk, elk in een eigen worktree op `ronde-52`, en de vier
takken zijn samengevoegd tot `golf-2`. Nicks besluiten van die dag, die de
blokken hieronder dragen:

- **Ronde 56 komt ná 53.** De editor van één regel, met een id in de korte
  vakken en een migratie, is een eigen ronde. Ronde 53 is zo gebouwd dat 56
  erop verder kan. ~~**§95 is voor ronde 56 gereserveerd**, en die krijgt
  migratie `0034_`, want ronde 54 nam `0033`.~~ *Gebouwd in ronde 56: §95,
  migratie `0034_een_id`.*
- **O1: een net gemaakt tekenvlak opent in Bewerken**, ook op een telefoon.
  Bij opnieuw openen begint een telefoon weer in Lezen (§73).
- **De K1-uitzondering is vastgelegd.** Het saldo als staart in de zijbalk
  (`.nav-tail`) en op de Jij-tab (`tab-jij-saldo`) is een benoemde
  uitzondering op K1, geen restpunt meer.
- Eerder al beslist: acht tabs blijven en er komt geen *Kaarten*-tab; een lade
  per kamer met een Keeper-slot in `placeItem`; en *Ongedaan maken* na een
  koop, als correctie en niet als terugverkoop.

De merge gaf drie conflicten, alle drie in importregels of woordblokken en geen
in gedrag: `lib/words.ts` (de blokken van §92 en §93 kwamen allebei achteraan),
`MapCanvas.tsx` (ronde 53 haalde `MentionRow` weg, ronde 55 importeerde hem nog)
en `lib/kamers/service.ts` (de imports van `desc` en `CHARACTER_TYPE_SLUG`).

---

## Ronde 53 (§92) — de korte vakken: een voorvertoning buiten focus, en de regel eronder weg

De derde bouwronde na de review (variant c+ uit sectie 3). Geen migratie.

### Omgekeerd: geen regel onder het vak (§54)

§54 zette onder elk kort vak een regel *Verwijst naar …* met klikbare chips
(`MentionRow`), omdat een `<textarea>` geen chip kan bevatten. §56 legde er een
spiegel over, maar niet op de live vakken, en daar bleef de regel. Nick las die
regel als *"gekke hyperlinks"*, en de review zag dat hij de hoogte van elk vak
verdubbelde. **Het besluit: de regel verdwijnt overal**, en een kort vak toont
zijn chips zelf zolang het geen focus heeft (`MentionPreview`). In focus staat
de ruwe tekst. Wie in een vak typt, ziet `[[Naam]]`; wie ernaar kijkt, ziet de
naam als chip.

### Uitgebreid: §56's spiegel alleen in focus, en de live vakken krijgen de voorvertoning

§56 hield de spiegel van de live vakken af, omdat hij in een portal hing en
de overdracht van het vak aan de room verstoorde. De voorvertoning heeft dat
bezwaar niet: hij is een gewoon kind naast het vak, in een `.mention-field` die
er vanaf de eerste render staat, en hij raakt het vak niet aan. Daarom mag hij
wél op de live vakken. De spiegel tekent alleen nog in focus, op de gewone
vakken. **De voorvertoning neemt nooit de klik**: `pointer-events: none`
behalve op de chips. Een eerste versie nam de hele klik en zette de caret zelf,
en toen raakte elke spec die in het vak klikte de voorvertoning in plaats van
het vak.

### Omgekeerd op een smal scherm: de infobox is ook in Lezen dicht (§18/§22, §90)

Op een telefoon is de infobox een `<details>` die in Lezen vanzelf openging.
Dan stond er een volle lijst feiten tussen de titel en de eerste zin, en begon
de tekst 1,7 scherm lager. **Nu is hij in Lezen ook dicht**, met een
samenvatting eronder (`FieldsPeek`: de eerste twee gevulde velden, of de tags).
Een tik opent de rest, en wat de hand het laatst deed, overleeft de wissel
tussen Lezen en Bewerken (§90). Op een breed scherm verandert er niets.

### Verfijnd: *Dossier voor de naam* alleen waar er een dossier is (§49)

De keuze van §49 blijft van het artikel. Alleen de regel erover staat er nog
maar als het artikel in een dossier zit. Zonder dossier was het een vinkje
twee regels boven de titel, voor een instelling die nog niets betekende.

### Escape haalt een losse `[[` weg

Escape sloot de lijst en liet `[[Jac` staan, en die belandde met haakjes in het
archief. Erger: de `keyup` na Escape opende de lijst weer. Escape zegt nu *dit
is geen naam*: de `[[` gaat weg en de letters blijven, in een kort vak en in de
rijke editor. Bij het verlaten van een kort vak gebeurt hetzelfde
(`dropDanglingOpeners`). Een `@` blijft staan, want een `@` is ook gewoon een
teken.

### De soort in het maakblad is een strook, geen dropdown (C26)

De review stelde een dropdown voor. Het werd één scrollende strook onder het
naamvak, met *Alle soorten* om hem uit te klappen, omdat ongeveer vijftig
`getByRole('radio')` in zesentwintig specs de soort op die manier kiezen. Een
dropdown zou ze allemaal breken voor een verschil dat een mens nauwelijks
voelt. Het naamvak staat nu bovenaan en heeft de focus.

### Kleinere keuzes

- **Eén knop *Op een landkaart of tijdlijn zetten…*** (`PlaceOnButton`) in
  plaats van vijf pillen. De feitenregels (*Op de landkaart: …*) blijven staan,
  want die zeggen iets over het artikel.
- **Een vak van één regel laat Enter los** (`enterLeaves`): de korte
  beschrijving, de samenvatting en een infoboxveld Tekst. Lange tekst houdt
  zijn Enter.
- **Het maakblad kan een dossier kiezen** (*In {dossier}*, een `<select>` van
  de open dossiers). Het is optioneel, en de server controleert het opnieuw
  zoals bij elke `caseId`.
- **Lijst of Kaarten op de wiki**, met de lijst als standaard onder 768 px.
  De keuze is per browser (`localStorage`), want het is een gemak en geen
  staat.
- **Lege infoboxvelden inklappen (B25) is niet gedaan.** Het brak minstens
  negen specs. De woorden `fieldsFillEmpty` en `fieldsEmptyCount` staan
  ongebruikt klaar.
- ~~**A2 en A3 zijn bewust niet gedaan** (de oudste naam wint; hernoemen breekt
  `[[oude naam]]`). Dat is precies wat ronde 56 oplost met een id in het vak.~~
  *Gesloten in ronde 56 (§95), met een handvat in het vak.*
- **Voor ronde 56** blijven `dropDanglingOpeners`, `placeSuggestList`/
  `currentView`, `enterLeaves` en `.mention-field` staan.
  `MentionPreview`, `previewSegments` en `useBoxFocus` vervallen zodra het vak
  zelf chips tekent. *(Ronde 56: ze vervielen van de vier korte vakken en de
  maakbladen van een artikel en een dossier, maar blijven bestaan voor de
  vakken die nog `[[Naam]]` schrijven. Ook `.mention-field` staat alleen nog
  om die vakken.)*

---

## Ronde 54 (§93) — de kamer, tweede pas: de lade, terugbrengen en verplaatsen

Migratie `0033_de_lade`.

### Een tabel, geen staat op een bestaande rij

Bezit dat nergens staat, kon niet in `room_slots`: een rij daar is een vaste
plek in de ladder (§79), en een plek zonder plek bestaat niet. Het kon ook
niet als vlag op het artikel, want §80 staat twee exemplaren van hetzelfde
huisraad toe (§83: hetzelfde stuk mag vaker in één kamer). Dus is het een
tabel, `room_drawer`, met één rij per exemplaar en niets dat rekent (rule 78).
De migratie vult hem niet: wat vóór vandaag weggehaald werd, was van niemand,
en een migratie die eigendom verzint, geeft iemand iets waar hij nooit voor
betaalde.

### Omgekeerd voor huisraad: weghalen maakt het niet van niemand (§79)

§79 zei dat weghalen niets teruggeeft, en in de praktijk was een gekocht ding
daarna van niemand: iedereen die mocht inrichten, kon het gratis neerzetten.
**Nu gaat huisraad bij het weghalen de lade in** en blijft het van die kamer.
Een gevonden voorwerp gaat nog steeds terug de wereld in. Er komen nog steeds
geen munten terug.

### Versmald: alleen de Keeper doet cadeau met `placeItem` (§80)

§80 liet de Keeper iets cadeau doen met `placeItem`, zonder kosten en zonder
regel. Maar `placeItem` vroeg dat aan niemand, dus kon iedereen het (review
E1). Nu weigert de server een speler huisraad dat niet in de lade van die
kamer ligt. De Keeper mag nog steeds alles, want hij deelt uit, maar neemt
eerst uit de lade als het daar ligt. Neerzetten kan bovendien alleen nog op
een lege plek; wat er lag, werd tot nu toe stil overschreven.

### Omgekeerd: een koop mag binnen tien seconden terug (§79, §84)

§79 en §84 zeiden allebei: een koop gaat niet terug, want een teruggave is een
tweede economie. Nick besliste dat een **correctie** wel mag: *"een correctie,
geen terugverkoop"*. Alleen wie kocht, alleen de laatste koop van dat ding in
die kamer, en binnen tien seconden (met vijf seconden speling op de server).
Het grootboek krijgt een regel erbij (`return`) en verandert er geen, dus het
saldo blijft de som. De feedregel van de koop gaat wel weg: een correctie van
tien seconden is geen bijdrage. Na het venster blijft §79 staan: weghalen, en
het ligt in je lade.

### Omgekeerd: de volgorde van de panelen hangt af van wie kijkt (K42)

K42 zette één volgorde: Kamer, Karakters, Aanwezig, Dossiers, Bijdragen. De
review (onderzoek §5) zag dat je op je eigen pagina met een andere vraag komt
dan op die van een ander. **`panelsFor(isSelf)`**: op je eigen pagina eerst
een rij met wie je speelt, je saldo en de deuren naar kamer en winkel, dan
Kamer, Karakters, Dossiers en Bijdragen, zonder Aanwezig. Op die van een ander
eerst *online* en *Speelt nu* (de naam alleen als je dat artikel mag zien,
§76), dan Karakters, Kamer, Dossiers, Bijdragen, en Aanwezig onderaan.

### Kleinere keuzes

- **Verplaatsen staat onder het kruisje, niet ernaast.** Ernaast dekte het
  het etiket van de plek af: de screenshot liet *BUREAU* als *BURE* zien.
- **Eén lezer voor uniek: `claimedIds()`.** Drie lezers stelden de vraag met
  hun eigen query. Met de lade heeft de vraag twee helften, en een lezer die er
  één vergeet, biedt een lantaarn aan die in iemands lade ligt.
- **K48's uitzondering vervalt.** De kop van het effectenblok noemt in de
  kamer van een ander de naam (*Wat deze kamer Kees geeft*).
- **De kamerschrijvers zijn niet meer stil.** Kopen en een plek openen staan in
  het feed (`room.bought`, `room.opened`), `handOut` schrijft één
  `room.granted` per kamer met de onderzoeker, en de claim-reset in
  `lib/admin/types.ts` noemt `room_id`.
- **Huisraad maken vraagt meteen plek, prijs en effect**, in het Nieuw-blad
  zelf en alleen voor de Keeper. `POST /api/entries` neemt `fields` alleen aan
  voor een `keeper_made` soort, door dezelfde poort als elke opslag. Op een
  stuk huisraad staan geen landkaart- en tijdlijnknoppen meer: het is een ding
  voor in een kamer, geen plaats in de wereld.
- **Een winkelrij zonder vrije plek biedt de goedkoopste gesloten plek aan**
  (E5), met de prijs op de knop (K3).
- **De hal wijst naar elke kamer die iemand draagt**, niet alleen naar het
  karakter dat hij nu speelt, en alleen naar wat de kijker mag zien (§76).

---

## Ronde 55 (§94) — de tekenvlakken: vinden en terug

Geen migratie. De *Kaarten*-tab uit de review is er niet, want Nick hield de
acht tabs.

### §73 krijgt één uitzondering: `?new=1` (O1)

§73 zei: elke keer vers, niets onthouden, een telefoon begint in Lezen. Nick
besliste dat een vlak dat je net maakte in Bewerken opent, zoals een artikel
op `?new=1`. De maker stuurt door met `freshHref`, `useCanvasMode` leest de
parameter één keer en haalt hem een frame later uit het adres. Herladen is
weer Lezen. Dat houdt §73's reden intact: een ongeluk kan niet van gisteren
meekomen, want er wordt niets bewaard.

### De keuze in het adres, de camera per tabblad

Terug naar een vlak zette tot deze ronde alles terug op het begin. Nu staat de
keuze in het adres (`?card=`, `?pin=`, `?event=`, `?node=`) en de camera in
`sessionStorage`, per vlak. Niet in `localStorage`: een nieuwe sessie hoort op
een leesbaar begin te openen, en een camera is nooit gedeeld (regel 20). **De
stamboom verhuist daarom van `localStorage` naar `sessionStorage`**, zodat er
één manier is. Het adres wordt geschreven met `replaceState(null, …)`, niet
met `history.state`: met de data van Next erin neemt zijn router het nieuwe
adres niet over en zet de volgende render het oude terug. Dezelfde fout zat in
Beheer's `?tab=` uit ronde 51, en is na de merge rechtgezet.

### Een gedeelde muur leest `state.viewport` niet meer bij het openen

§61 hield de viewport in het document van het prikbord. Wie een muur opende,
kreeg dus het beeld van wie er het laatst schoof. Nu opent hij op zijn eigen
camera als dit tabblad er een heeft, anders op de gekozen kaart, en anders op
een leesbare fit. `state.viewport` wordt nog wel geschreven, want het is een
veld van het document en §61 houdt dat heel.

### Een leesvloer bij openen, maar *Alles in beeld* blijft alles (C7, deels)

Het prikbord en de stamboom openen nooit kleiner dan een naam van 10 px
(`readableFit`). De knop *Alles in beeld* blijft wel alles tonen: een knop die
"alles" zegt en de helft laat zien, zou liegen, en de specs leunen erop
(CLAUDE.md §6). Voor de tijdlijn is vraag 11 van §69 anders beantwoord dan in
ronde 35: het getal naast de zoomknoppen is daar de tijd op het glas in
woorden (*≈ 6 maanden*), niet een percentage.

### Uitgevoerd: alle vier op `BinSlot` (ronde 36, O3/O4)

Ronde 36 zette `BinSlot` alleen op de stamboom en schreef op dat echte eenheid
een ronde zou zijn. Dat is deze. De prullenbak in de werkbalk van het
prikbord, *Van de muur halen* in de Keepertools van de landkaart en de
verwijderknop in het blad van een tijdlijn zijn weg.

### Het prikbord op §34 (C6, C9)

§34 liet het prikbord er bewust buiten, *"in its own round"*. Het staat nu op
`.page-canvas`, met een kop zoals de andere drie en de dossierkeuze onder de
vouw. Op alle vijf de vlakken is de schakelaar tussen Lezen en Bewerken de
eerste knop onder de kop.

### Gesloten uit de open punten van de canvas-bijlage (O1, O3–O6, O10, O11, O13)

- **O1**: zie boven.
- **O3 en O4**: `BinSlot` op alle vier, zie boven. Een speler met bewerkrecht
  op een landkaart heeft daarmee ook een weg naar de prullenbak.
- **O5**: het prikbord op §34, zie boven.
- **O6**: een notitie-speld toont in Lezen zijn tekst, en gaat geen live kamer
  in.
- **O10**: een draad kan op een telefoon, met *Touwtje* in de inspector en een
  balk *Tik op de tweede kaart…* met *Toch niet*. De grip en het kader blijven
  alleen voor een muis.
- **O11**: de tijdlijn toont de spanne in woorden, zie boven.
- **O13**: de keuze landt in het adres, zoals geadviseerd. De camera níét: die
  staat in `sessionStorage`, want een camera in een gedeelde link zou iemand
  anders jouw beeld geven (regel 20).

**O8 blijft open** (het prikbord heeft geen beschrijvingskolom): dat is een
migratie, en alleen ronde 54 mocht er een maken. **O9 ook** (tijdlijnen en
landkaarten wisselen niet van dossier).

Eén kleine erbij: het naamvak in de kop is niet breder dan de naam (hoogstens
twintig tekens). Een breder vak duwde *Verbindingen* op een telefoon naar een
eigen rij.

### Kleinere keuzes

- **De `+`-handgrepen van een stamboom dragen een woord** (*Ouder*, *Kind*,
  *Partner*, *Broer/zus*) en staan als pillen buiten de rand. De
  `aria-label`s zijn niet veranderd (§64).
- **Vinden is op een telefoon een loep van 44 px** die het vak openklapt, want
  de werkbalk heeft geen ruimte voor een vak.
- ***Ga naar…* op een tijdlijn staat op een telefoon in het tandwielblad, voor
  iedereen.** Een lezer ziet in dat blad alleen dit.
- **Een artikel wijst naar zijn stamboom** naast *Verbindingen*, met dezelfde
  rijen als *Genoemd in* (per lezer, per kant, met `in_web`). Op een telefoon
  staat `/stambomen` niet in de tabbalk, dus dit is de deur.
- **Een web dat op iets opent, opent met het paneel van dat ding.**

---

## Ronde 57 (§96) — zoeken, Beheer en de losse eindjes

Geen migratie. Ronde 56 is nog niet gebouwd, daarom springt het nummer van §94
naar §96. *(Ronde 56 is daarna gebouwd, als §95.)*

### Omgekeerd: een overzicht staat in `/search` (ronde 38)

Ronde 38 liet een overzicht bewust buiten `/search`. Nu vindt zoeken alles wat
een naam heeft: dossiers, overzichten, landkaarten, tijdlijnen, stambomen,
prikborden en spelers. **Elke soort wordt gelezen door zijn eigen `list*`**,
zonder `bothSides`, dus met zijn eigen zichtbaarheid en de kant (§46: een
zoeklijst is een lijst). Er is met opzet geen eigen query: een tweede stel
regels zou regel 1 op een dag breken. Alleen onder *Alles*, want een gekozen
soort is een soort artikel. Zoeken zoekt voor die dingen alleen op de naam.

### `cleanWordOverrides`: van 60 naar 200 tekens

Ronde 51 vond zes standaardzinnen die een Keeper niet helemaal kon
herschrijven, want de grens stamde uit de tijd dat elk woord een woord was.
`WORD_MAX = 200` staat in `lib/words.ts`; de langste standaardzin is 144
tekens. Een test houdt vast dat elke standaardzin erin past, zodat de volgende
lange zin niet stil een staart verliest.

### Woorden: een plakkende voet, geen autosave per vak

De review stelde voor om elk woord bij het verlaten op te slaan. `saveWords`
schrijft de héle lijst in één keer. Een vak dat zichzelf opslaat, moet dus óf
alle vakken meesturen (dezelfde knop met een timer ervoor) óf een tweede
schrijfweg krijgen die één sleutel samenvoegt (§5: geen tweede weg). Een voet
die altijd in beeld is, lost de wrijving op (twaalfduizend pixels scrollen naar
de knop) zonder aan het schrijven te komen. Een ingeklapte of weggefilterde rij
is `hidden` en blijft in het formulier, want een vak dat er niet staat, zou bij
het opslaan zijn woord verliezen.

### Soorten: de nieuwe soort opent zichzelf

`createTypeAction` geeft het id van de nieuwe soort terug, en de editor opent,
schuift *Veld toevoegen* in beeld en zet de caret erin. De doel-soorten van een
koppelveld staan achter één knop met `aria-expanded`, en niet in een tweede
`<details>`: een tweede `<summary>` in de soort zou elke zoektocht naar "de
soort wiens kop X heet" laten matchen op de kiezer van een andere soort.

### `/you`: Lettertype en Kleuren boven de voorstellen en het wachtwoord

Ze stonden op een telefoon op y 943 en 1265 van een pagina van 2086 px, onder
de voorstellen. Wisselen van karakter en van licht zijn de twee dingen waarvoor
je daar komt, dus staan ze nu direct onder de karakters, als twee rijen chips.
De uitleg is één regel met *Waarom?* erachter.

### De Keeperkant zegt wat een speler ziet (C35)

Drie mechanismen (een Keeperversie, "deze pagina is van de Keeper", en per
sectie "alleen de Keeper") zeiden geen van drieën wat een speler daarna ziet.
`PlayerSees` zegt het in speler-termen, met *Bekijk als speler* ernaast. Die
knop is `asPlayerHref`, dezelfde route als *Kijk als speler* in de zijbalk,
geen tweede weg.

### Kleinere keuzes

- ***Wie is er?* alleen op een computer, en niet op een tekenvlak.** De kop
  van een tekenvlak houdt ruimte voor de strip zoals die was, en de hoek van
  een telefoon is te smal. Dit sluit het restpunt van ronde 46.
- **`CHARACTER_TYPE_SLUG` staat op één plek**, `lib/newEntryType.ts`, dat
  puur is. `lib/kamers/service.ts` importeert en her-exporteert hem. Het blijft
  de slug van de seed; een vlag "draagbare soort" op `entry_types` is nog
  steeds een eigen ronde.
- **`seed-wereld` schrijft een volledige eerste revisie**, met omslag,
  uitsnede, zichtbaarheid en Keeper-notities. De geschiedenis vergelijkt met
  de vorige revisie, dus een omslag die daar ontbrak, kwam bij de eerste
  bewerker terecht als *omslag · toegevoegd*.

---

## Ronde 56 (§95) — één regel, één id

Migratie `0034_een_id`. Geen verwijderd bestand. Nick koos op 21 september
voor variant (a) uit de review (`claude/review-ui-ux-bijlage-schrijven.md`,
§3.Z): in een kort vak is een vermelding een echte chip met een verwijzing
erin, en dat ná ronde 53. Dit sluit A2 en A3.

### Omgekeerd: een naam betekent niet meer "de oudste" (ronde 21)

Ronde 21 las een `[[Naam]]` in een plat vak op naam, archiefbreed: de oudste
die hem draagt, en pas daarna gehouden tegen wat de lezer mag zien. Dat was
goed zolang de naam het enige was dat de schrijver kon opgeven. Sinds §48
biedt de lijst onder `@` en `[[` twee gelijke namen allebei aan. Koos je de
jongste, dan schreef het vak toch `[[Naam]]` en wees de chip naar de oudste:
**de chip loog over wat je gekozen had (A2).** En na een hernoeming vond een
`[[oude naam]]` niets meer, dus elke vermelding van vóór de hernoeming werd
een dode chip (A3). Beide volgen uit één feit: de tekst bewaarde een woord en
geen verwijzing. Nu bewaart een kort vak per vermelding een token `⟦h⟧`, en
`mention_handles` zegt welk artikel dat handvat bedoelt. De naam wordt bij het
lezen per kijker opgezocht (`resolveHandles`), dus een hernoeming staat meteen
op elke chip.

Voor de vakken die nog `[[Naam]]` schrijven (een kaartje, een speld, een
gebeurtenis, de maakbladen van een landkaart, een tijdlijn en een stamboom,
de lead van een overzicht) geldt ronde 21 nog precies zoals hij er staat.

### Omgekeerd: er mag wél een contenteditable op het vak (rondes 27 en 28)

Ronde 27 (§54) zei dat een chip niet ín een `<textarea>` kan, en ronde 28
(§56) voegde eraan toe dat er "geen contenteditable voor in de plaats mag
komen", omdat de vier vakken die het meest tellen `LiveField`s op een
`Y.Text` zijn. De eerste helft klopt nog steeds. De tweede helft wordt
omgekeerd, maar alleen voor wat erboven zit: het vak blijft een `Y.Text` en
een string, alleen de editor erbovenop is een contenteditable (`ShortEditor`,
Tiptap 2 met een eigen schema van één regel). Die editor praat zelf met de
`Y.Text`, als een string-binding zoals `BoundField` en niet via
y-prosemirror, met de §25-overdracht regel voor regel. Een wijziging van een
ander komt binnen uitgelijnd op tokengrenzen (`alignedDelta`). Daarmee is de
overdracht waar §56 voor waarschuwde niet anders geworden, en de spiegel en de
voorvertoning zijn op deze vakken overbodig.

### Een handvat, geen id en geen JSON

Een kaal id in de tekst (`[[Naam|id]]`, `⟦id⟧`) viel af op rule 1. De kamer
van een record gaat heel naar iedereen die het record mag zien, en een CRDT is
één document dat niet per kijker geschrapt kan worden. Het id, en zeker de
naam, van een artikel dat een speler niet mag zien, zou dan in zijn live-frame
staan. Met een id zou de RSC per kijker geschrapt en bij het schrijven op zijn
plek teruggezet moeten worden, en dat kan in een tekst niet precies.
ProseMirror-JSON in de kolom (optie i) viel om dezelfde reden af, want een
`entryLink` draagt `label` en `id`. Daar kwamen nog bij: een tweede live-vorm
(`Y.XmlFragment`), een tweede kolom op twee tabellen en ruim zestig lezers die
een object zouden krijgen in plaats van een string. Een willekeurig handvat
**per vermelding** zegt niet wíé er genoemd wordt, en ook niet of twee chips
hetzelfde artikel noemen. De tekst gaat dus ongewijzigd heen en weer, en de
naam komt alleen via een opzoeking per kijker.

### Een onzichtbare chip is niets, geen dode chip

Ronde 21 tekende een naam die de lezer niet mocht openen als dode chip,
`.entry-chip-missing`, met de naam die de schrijver had getypt ("die was
toch al van de schrijver om te tonen"). Voor een handvat geldt dat niet meer:
de naam staat niet in de tekst, en een dode chip zou zeggen *hier staat iets
wat jij niet mag zien*. `resolveHandles` laat een handvat dat de kijker niet
mag volgen weg, net als een vernietigd artikel, een artikel in de prullenbak
en een handvat dat nooit bestond, en op het scherm staat op die plek niets.

### De migratie leest zoals gisteren

`0034_een_id` zet de bestaande teksten om met **precies het algoritme van de
lezer van gisteren** (`legacySpans` in `shortTokens.mjs`, dat `mentionSpans`
nu ook aanroept): de oudste van twee gelijke namen, niet uit de prullenbak.
Wie het archief na de uitrol opent, ziet dus geen enkele chip naar een ander
artikel springen. A2 wordt niet met terugwerkende kracht rechtgezet, want
niemand weet meer wat er ooit gekozen was. Wat niets vindt, blijft letter voor
letter staan. De runner kreeg daarvoor een JavaScript-stap (`run`, in
dezelfde transactie als de SQL): het leesalgoritme is niet in SQL te zeggen,
en een tweede kopie ervan zou op een dag afwijken.

**Zichtbaar anders door de migratie:** een `[[Geheim]]` die een Keeper in een
voor spelers zichtbare korte tekst zette, toonde spelers tot nu toe een grijze
dode chip *Geheim*. Na 0034 is dat een echte chip naar een artikel dat zij niet
mogen zien, en op die plek staat voor hen niets. Dat is rule 1 zoals bedoeld:
de naam lekte, en nu niet meer.

### Kleinere keuzes

- **Een getypte `@Naam` blijft letters.** Alleen een naam die je uit de lijst
  kiest, wordt een chip. In een kort vak is een `@` die je niet koos een `@`
  waar je nee tegen zei. Een volledig getypte `[[Naam]]` wordt bij het
  schrijven wél een chip (`cleanShort`, de oudste van die naam), maar alleen
  als de schrijver dat artikel mag zien. Zo blijft een voorinvulling uit een
  kaartje of een speld, die nog `[[Naam]]` schrijven, een chip.
- **`cleanShort` is §89 voor een string**, op elke schrijfweg. Een nieuw
  handvat naar iets wat de schrijver niet ziet, gaat weg. Een handvat dat hij
  niet kon zien en wegliet, komt achteraan terug (§67). Achteraan is niet
  mooi, maar waar het stond kon hij niet zien, dus er is geen betere plek.
- **Enter verlaat een vak van één regel** (A8), en Lange tekst houdt Enter
  als nieuwe regel. Plakken is platte tekst.
- **De kamerstaat van de velden wordt gewist**, niet omgezet. Een `Y.Text`
  met `[[Naam]]` erin omzetten is een tweede omzetting in een andere vorm, en
  de kamer zaait zich toch opnieuw uit de rij.
- **Kaartje, speld, gebeurtenis en de beschrijvingen van de vlakken blijven
  buiten deze ronde.** Dat zijn eigen kolommen met eigen lezers, en meenemen
  kost per tabel een omzetting, een lezersronde en een schrijfweg.
  `MentionText` leest beide vormen, dus ze kunnen later één voor één
  overstappen.
- **Het maakblad heeft geen poort.** `ShortField ungated` in *Nieuw artikel*
  en *Nieuw dossier*, want een artikel maken is de ene schrijfactie die een
  speler zonder onderzoeker mag doen (§18b), en de platte textarea die er
  stond had ook geen poort.
- **Eén nieuw woord**, `mentionListLabel` (*Artikelen*): de voorgelezen naam
  van de lijst onder `@` of `[[`, in een eigen groep *Eén regel, één id*.

---

## Golf 3 — rondes 58 tot en met 62 (§97–§101), en de naden

Nick zei na golf 2: *"maak het af"*. Alles wat na de UI/UX-review nog openlag,
kwam in deze golf. Vijf bouwers werkten tegelijk, elk in een eigen worktree op
`golf-3-base` (rondes 51–57 gebouwd en uitgeleverd), en de takken zijn
samengevoegd tot `golf-3`. Drie migraties, in deze volgorde:
`0035_de_lopende_tekst` (58), `0036_elk_kort_vak` (59) en
`0037_prikbord_beschrijving` (60). Geen verwijderd bestand.

Wat Nick eerder besliste en niet werd heropend: acht tabs, geen Kaarten-tab;
een net gemaakt vlak opent in Bewerken; de saldo-staart is een uitzondering op
K1; een kort vak bewaart een handvat, en die weg wordt uitgebreid, niet
vervangen.

De merge van 58 en 59 raakte één plek in gedrag: allebei zetten ze een
verborgen verwijzing "op zijn plek" terug, 58 in een document en 59 in een
string. Ze staan nu naast elkaar in `lib/entries/shortRefs.ts` (`putBackInDoc`
en `putBack`). Na de merge kwamen de naden (zie ronde 62).

---

## Ronde 58 (§97) — het lek in de lopende tekst

Migratie `0035_de_lopende_tekst`, geen nieuwe tabel.

### Een handvat in de node, geen id en geen naam

Een `entryLink` in `entries.body`, `sections.body` en `cases.notes` bewaart
alleen `{ handle }`, uit dezelfde `mention_handles` als §95. De naam, de slug en
de kleur staan alleen in de node-view in de browser. De reden is dezelfde als
bij §95, een verdieping lager: node-attributen zijn precies wat y-prosemirror
naar iedereen in de kamer stuurt, en een Yjs-document is niet per kijker te
schrappen. Een id in de node zou volstaan voor de server, maar staat dan in het
live-frame van iedereen, en een naam al helemaal.

### Omgekeerd: de zoekindex leest de namen van nu (§95)

§95 liet `indexShort` de namen achter de chips in de zoekindex zetten, "zoals
`body_text` de labels van de lopende tekst leest". De index is één tabel voor
iedereen, dus een verborgen naam erin maakt hem een vindplaats: een speler die
de naam van een geheim zoekt, vond het artikel dat hem noemde. Nu laat
`indexShort` een chip weg. Wie een naam zoekt, vindt per kijker wie die naam
noemt, via `entry_links`, met aan beide kanten de zichtbaarheid en de kant van
de lezer (`lib/search/service.ts`).

### Omgekeerd: "Entry links contribute their visible label" (`docToText`)

Het commentaar boven `docToText` in `lib/entries/doc.ts` zei dat een link zijn
label aan de platte tekst gaf, zodat zoeken op een gelinkte naam werkte. Een
platte tekst draagt nooit meer een naam: `body_text` en `notes_text` dragen het
token, en een lezer projecteert het per kijker met `plainShort`.

### Omgekeerd: een verwijzing naar een vernietigd artikel is een grijze chip

Een link naar een vernietigd artikel tekende zijn naam als dode chip. Die naam
kwam uit de node, en die heeft er geen meer. Het is nu niets, zoals in §95, en
de migratie laat zo'n link weg.

### Kleinere keuzes

- **Verborgen links komen terug op hun plek**, niet achteraan: na de woorden
  ervoor of vóór de woorden erna, en alleen achteraan als die er niet meer
  zijn. In een document is die plek goed te vinden; in een string kwam 59 op
  hetzelfde uit (`putBack`).
- **`restore.mjs` zet `live_docs` niet meer terug.** De BLOB werd als
  `{ type: 'Buffer', data: [...] }`-JSON weggeschreven en liet zich niet binden,
  dus een backup met één open kamer liet zich helemaal niet terugzetten. Een
  kamer zaait zichzelf uit zijn rij, dus er gaat niets verloren.
- **De migratie raadt niets.** Een oude link wist zijn id; alleen een link naar
  een vernietigd artikel valt weg.
- **Een body met `{ id, label }` via de API werkt nog**: de server maakt er een
  handvat van als de schrijver het artikel mag zien.

---

## Ronde 59 (§98) — een id in elk kort vak

Migratie `0036_elk_kort_vak`, geen nieuwe tabel.

- **Het prikbordkaartje kwam erbij**, hoewel het niet op de lijst stond: het
  viel onder "alle overige korte vakken".
- **Omgekeerd: §68 voor de korte vakken.** In Bewerken zet een klik op een chip
  de caret erachter in plaats van het artikel te openen. De chip wordt niet
  geselecteerd, want de volgende letter zou hem vervangen. Openen doe je in
  Lezen. Dit sluit een restpunt van ronde 56: op een telefoon liep een tik die
  de caret naast een chip moest zetten, weg naar het artikel.
- **Omgekeerd: §67 "achteraan".** Een verborgen handvat dat een speler
  wegveegde, komt terug waar het stond (`putBack`, met `alignedDelta`). Alleen
  als de hele tekst vervangen is, is er geen plek meer, en dan gaat het
  achteraan zoals in §95.
- **Een maakblad-concept bewaart woorden, geen chips** (`chipsAsWords`). Een
  concept komt terug in het volgende maakblad van die pagina (§69), en een chip
  die daar opduikt, is een vermelding die niemand op dat moment koos.
- **Het opruimen leest de hele database**, met een marge van 30 dagen en alleen
  bij de start (`sweepMentionHandles`). Een handvat kan in elke tekst- of
  blobkolom staan, ook in een revisie of een kamer; een lijst van kolommen zou
  op een dag een kolom missen, en een handvat dat onterecht weggaat, maakt een
  chip tot niets.
- **`entry_mentions` wordt geleegd** door 0036 en bij de start opnieuw
  opgebouwd, nu met de chips uit alle korte vakken erbij.
- **Omschrijvingen zijn één regel.** Een speld, een gebeurtenis, een los
  kaartje, een inleiding en een prikbordkaartje mogen er meer hebben.
- **De naam van een knoop in het web laat chips weg.**
- **Bewust niet verwijderd:** `MentionPopover`, `MentionOverlay`,
  `MentionPreview` en `useBoxFocus` hebben geen gebruikers meer.

---

## Ronde 60 (§99) — de vlakken, derde pas

Migratie `0037_prikbord_beschrijving`.

- **O8: een prikbord krijgt een beschrijving.** Dat maakt het restpunt van
  rondes 35 en 55 af. Het vak is meteen een kort vak met handvatten (§98), en
  bewaard wordt het via `setBoardDescription`, door de hand die het bord mag
  hernoemen.
- **C10: *Ongedaan maken* is voor wie mag bewerken.** In Lezen grijs, voor wie
  alleen mag kijken afwezig, nu op alle vier gelijk. Dat maakt het restpunt van
  ronde 37 af.
- **Omgekeerd: de telefoontip van het prikbord.** "Verschuiven werkt het best
  op een tablet of computer" (ronde 12, en onder §73 blijven staan) is weg. Een
  vinger draagt sinds §69 een kaart en legt sinds §94 een touwtje; de tip was
  een regel glas voor een zin die niet meer waar was.
- **Een stamboom opent op hoogstens zoom 1** (`TREE_OPEN_MAX_ZOOM`), net als
  het prikbord. Een nieuwe stamboom met één los kaartje opende twee keer zo
  groot: het kaartje vulde het glas en zijn beletterde handgrepen hingen op een
  telefoon over de randen. Op 1 passen kaartje en woorden op 390 px.
- **C7 bevestigt ronde 55**: *Alles in beeld* krijgt geen leesvloer. Een knop
  die "alles" zegt, toont niet de helft.
- **C8: beletterd, geen menu.** De `+`-handgrepen van een kaartje dragen hun
  woord, en de gedeelde `+` heet *Kind van beide*. Een menu achter de `+` zou
  één klik meer kosten voor iets wat een woord al zegt.
- **De tekenlaag-schakelaar van de Keeper op het prikbord gaat onder de vouw**
  (`#board-ink-underfold`), zoals op de landkaart en de stamboom.

---

## Ronde 61 (§100) — het palet en één opslaan-woord

Geen migratie.

- **Omgekeerd: §91 voor `/`.** Ronde 52 besliste "Zoeken is een vak, en `/`
  zet de cursor erin". Nu opent `/` (en Ctrl/⌘K) overal het palet, een dialoog
  op de pagina, en het vak in de zijbalk is een knop die het opent. Het palet
  doet wat het vak deed (typen zoekt, Enter op de laatste regel gaat naar
  `/search?q=`) en daarnaast *Onlangs* en de handelingen.
- **Verplaatst: B13/§90's opslaan-woord staat in de schil.** Eén woord naast
  de live-stip (`SaveStatus`), in plaats van één per pagina of per blad. De
  zinnen en de klasse `.save-state` blijven, en de volgorde van `combinedSave`
  (een weigering, dan offline, dan bezig) ook: een fout wint van bezig. Elke
  schrijver meldt zich in `saveRegister`.
- **Onlangs zonder servertabel.** Het is een gemak van één browser, zoals een
  onthouden tabblad. Er staan alleen adressen in `localStorage`, per account;
  de namen komen van de server (`resolveRecent`), met de ogen van wie nu kijkt.
- **Een vlak maken vanuit het palet gaat via `?maak=1`** op de lijst van dat
  vlak (`useMakeOnArrival`), die daar zijn eigen maakblad opent. Geen tweede
  maakweg.
- **Het prikbord meldt een dode lijn als `offline`**; de stamboom en de
  tekenlaag melden `error`. Dat is wat hun sync-hooks al wisten, en niet
  rechtgetrokken in deze ronde.

---

## Ronde 62 (§101) — de losse eindjes, en de naden van golf 3

Geen migratie.

- **Omgekeerd: §76's naamloze feedregel "in een kamer".** Ronde 51 liet een
  handeling in een privé-kamer (§86) in het feed staan, zonder de naam van de
  onderzoeker. Het feit dat er iets gebeurde, is ook iets wat je niet mag zien.
  Wie de kamer niet mag zien, krijgt de regel niet (`roomRowCondition`, dezelfde
  vraag als `canSeeRoom`, in SQL).
- **Omgekeerd: de lege staat van *Uitgetekend op*.** "Uitgetekend op:
  Landkaart koppelen / nog niets" stond ook op een Persoon. De regel is een
  feit en staat er alleen als er een landkaart is; *Landkaart koppelen* staat
  bij de handelingen.
- **B25: de vouw beslist bij het openen**, als een `<details>`, vanaf twee lege
  velden. Beslissen per toetsaanslag zou een veld onder de vinger laten
  verdwijnen. Ronde 53 probeerde het en brak negen specs; die volgen nu de vouw
  (`openEmptyFields`).
- **Een lege Tekst krijgt `hidden`**, niet weglaten, zodat de lopende tekst zijn kamer en zijn
  editor houdt tussen Lezen en Bewerken, zoals altijd.
- **De lade-gift van de Keeper is `room.placed` met `drawer: true`**, gratis en
  zonder grootboekregel. Geen nieuw werkwoord: het is neerzetten in de kamer,
  en `roomRowCondition` vindt de kamer via `meta.roomId`.
- ***Ongedaan maken* na een koop was al live voor een meekijker.** Ronde 54
  twijfelde; nagemeten, en er was niets te repareren.
- **`data-autofocus` is de ene weg** waarlangs een blad zijn eerste caret zet.
  Een effect bij het mounten vond geen vak, want `Sheet` tekent niets bij zijn
  eerste commit, en een `setTimeout` is een gok.

### De naden

Na de merge bleken zes dingen tussen de rondes in te vallen:

- **Een dubbel voorstel.** Wie alleen mag voorstellen en een kort vak bewerkte,
  stuurde na goedkeuren hetzelfde voorstel opnieuw in. De kamerwaarnemer
  meldde de goedgekeurde wijziging, die uit de kamer kwam, als eigen opslag
  (`live: canEdit`, voor wie alleen mag voorstellen `false`). Nu is
  wat uit de kamer komt nooit een eigen opslag van deze hand (`ShortEditor`,
  `LiveFieldsRoom`). Er is geen weigering aan de serverkant bijgekomen.
- **De beschrijving van een prikbord telt mee onder *Genoemd in*.** Ronde 60
  bouwde het vak, ronde 59 de lezer; ze kenden elkaar niet.
- **Chips met de pagina.** Het prikbord (beschrijving en kaartjes) en een
  overzicht (inleiding en secties) geven `ShortChips` mee.
- **Opslaan.** Het speldblad, het gebeurtenisblad en de secties melden zich bij
  het ene woord van §100.
- **Eén spatie.** Waar `cleanDocRefs` een link laat wegvallen, stonden er twee;
  `closeGaps` laat er één.
- **E3 blijft zoals ronde 51 besliste**, met één reparatie: een karakter in de
  prullenbak draagt niemand, dus `mayHoldRoom` telt alleen levende karakters.

## Ronde 64 (§101) — vraag eerst, doe daarna

Na golf 3 is de handelingstelling van de review opnieuw gemeten (zie
`claude/meting-na-golf-3.md` in het project: 20 van de 23 taken korter op een
computer, 22 van de 23 op een telefoon, geen enkele langer). Die meting vond vijf
dingen die stuk waren; deze ronde repareert ze, onder de bestaande regel §101.
Geen nieuwe regel, geen migratie, geen verwijderd bestand.

- **De blokkerende schrijfvraag heeft een uitgang.** Ronde 51 (S7) koos: geen
  kruisje, geen Escape, niets dan een antwoord — met als argument dat er op een
  schrijfvlak niets achter de vraag wacht om te annuleren. **Dat argument is
  omgekeerd** doordat deze ronde elke maker over `ensureAuthor` legt: er wacht nu
  precies één handeling achter de vraag, en annuleren maakt niets. Escape
  annuleert en geeft de caret terug; het kruisje en de achtergrond blijven stil,
  want een tik naast het blad is geen antwoord.
- **Een maakknop vraagt zelf, het glas niet meer voor hem.** De vraag hing met
  één `{...gate}` om het hele vlak, dus het blad verscheen in dezelfde commit
  als de `pointerdown` en at de `click` op: je antwoordde en er gebeurde niets.
  `useCanvasMaker` geeft `AUTHOR_GATE_OFF` en de vragende `onClick` samen uit,
  zodat een nieuwe knop de helft niet kan vergeten. Gemeten op alle vier de
  vlakken: 2 handelingen → 1.
- **Een blad over het glas valt niet onder de gate van het glas.** Een portal
  stuurt zijn gebeurtenissen langs de React-boom, dus de legenda van de
  landkaart vroeg naar de schrijver zodra hij de focus pakte. In een blad geldt
  §18b's eigen regel: alleen een vak waar je echt in kunt typen. Dat repareert de
  hele klasse, niet alleen de legenda.
- **De camera van de stamboom blijft staan.** Een stamboom bewaart alleen zijn
  pinnen (§66), dus de opmaak schuift onder een stilstaande camera door.
  `markPlace` + `followPoint`/`panIntoView` houden het kaartje dat je vasthad op
  zijn plek en halen het nieuwe erbij. Er wordt niet gezoomd.
- **De FAB op Beheer is terug, en weg op de winkel.** §85's "de FAB wijkt waar de
  pagina zijn eigen laatste knop heeft" telde op `/admin` achttien voeten die in
  dichtgeklapte `<details>` zaten; die tellen niet meer mee. Beheer krijgt geen
  eigen maakknop, want de soortenrij heeft er al een. De winkel krijgt de andere
  helft: daar wijkt de FAB helemaal, zoals op `/uitdelen`.
- **Tab vanuit een sectietitel gaat naar de sectietekst.** Met een pure functie
  en niet met een positieve `tabIndex`, die een veld uit de documentvolgorde
  haalt en op een pagina met een infobox een ergere raadpartij oplevert.

## Het gevoel — rondes 65, 66 en 67 (§102–§104), en hun herstel

27 september 2026. Na ronde 64 kwam een tweede UI/UX-review, over **hoe het
voelt** in plaats van hoeveel je moet doen (`claude/review-ui-ux-het-gevoel.md`
in het project). Nick vroeg: *"Make the site nice and sexy. Get this sucker
perfect."* Hij bedoelde het gevoel, binnen de archiefstijl die er al was:
papier, stempels, Source Serif en Sans, Archivo Narrow voor etiketten. De lat
was *smaakvol, rustig, precies*, met één uitzondering: de kamer, de winkel en
de uitdeling mogen expressief zijn.

Vijf bouwers werkten tegelijk, elk in een eigen worktree op `gevoel`: 65·a
(beweging en meldingen), 65·b (de navigatie), 65·c (de voorbeeldkaart en de
omslag), 66 (het geld) en 67 (de leeskamer). `gevoel` had vooraf al de tokens,
`E2E_PORT`, vier lege css-lagen en een markering per ronde onderaan
`WORD_GROUPS`, zodat het samenvoegen niet botste. Daarna liep er per ronde
een herstelpas na een design-review met screenshots. Geen migratie, geen
verwijderd bestand; de migratieteller blijft op 0037.

**Wat Nick niet zelf besliste.** De review liet vijf vragen open. Nick heeft
ze niet uitdrukkelijk beantwoord; de coördinator besliste ze zoals de review
adviseerde, en ze staan hier zodat niemand denkt dat ze van Nick kwamen:

- **Vieren: ja.** *Ingericht* komt één keer per kamer, bij de eerste koop
  ooit. Een plek die opengaat, draait zijn slotje open. Geen confetti, niets
  bij opslaan.
- **Geluid: gebouwd, standaard uit.** Een schakelaar op `/you`, per browser.
- **Vaste blokken onder het overzicht van de wiki: ja.** Het overzicht blijft
  van de Keeper (§75/§87); de blokken staan eronder.
- **Het woord bij *Leden* (L9): samenvoegen, niet hernoemen.** Zie ronde 67.
- **Ronde 68 (overgangen): alleen de fade, geen morph.** De fade is als lichte
  variant in 65·b gebouwd. Een morph van kaart naar omslag vraagt
  `<ViewTransition>` op het experimentele React-kanaal, en dat raakt elke
  pagina. Die wacht tot het in stable React zit, of tot Nick het kanaal bewust
  wil.

De rondenotities van agents D en E schreven "Nick besliste" bij vieren,
geluid en de vaste blokken. Dat klopt niet; dit blok is de correctie.

---

## Ronde 65 (§102) — de hand en het antwoord

Het fundament: een bewegingscontract (`docs/beweging.md`), tokens, en binnen
100 ms een teken bij elke hand.

- **Twee registers.** Het archief beweegt productief (`--dur-1..3`), de kamer,
  de winkel en de uitdeling expressief (`--dur-4..5`, `--ease-expressive`,
  `--ease-land`). Dat is de tweedeling van IBM Carbon, en ze past op wat LoW
  al met stempels deed.
- **Een toetsenbordactie beweegt niet.** Escape, Enter op het kruisje, `/`,
  `k` en het palet hebben geen uitgang en geen overgang. Een blad krijgt een
  uitgang alleen via het kruisje of de achtergrond.
- **De bevestigingsvraag antwoordt in `onLeave`**, op het eerste moment van
  het sluiten, nooit na de 150 ms. Een `confirm()`-belofte die op een
  tekening wacht, is een belofte die te laat komt.
- **Een melding met een eigen `ms` pauzeert niet.** Dat is de koopmelding, en
  haar duur is het venster van de server voor *Ongedaan maken* (§93). Wie
  langer blijft staan, biedt een knop aan die de server weigert. Elke andere
  melding met een knop staat 10 s en wacht op de muis of de focus.
- **Bij het overzetten ging elke duur naar het token dat er hooguit 30 ms van
  afligt.** Twee bewuste afwijkingen: `sheet-up` (180 ms) werd `--dur-4`,
  omdat de uitgang korter moet zijn dan de ingang, en elk draaiend pijltje
  werd `--dur-2`.
- **De uitzonderingen staan in de test** (`EXCEPTIONS` in
  `tests/unit/beweging.test.ts`), elk met een reden, en in
  `docs/beweging.md` §6. `.canvas-peek` op `max-height` is bewuste schuld.
- **J8 is gemeten, niet gebouwd.** De eerste 25 Tab-stops op
  `/e/middelburg`, `/winkel` en `/kamer/<slug>`: 0 zonder ring, in alle vier
  de paletten een ring van 2 px. De globale `:focus-visible` bestond al, dus
  er kwam geen regel bij.
- **`--live` is één token, niet per palet** (T1). De stip voor aanwezig is in
  alle vier gelijk, en rood blijft van stempel en Keeper (§84).
- **Afwijking van de prompt: geen `loading.tsx`.** De weg is eerst volledig
  gebouwd (met segment-layouts en `cache()` voor de 404 en de §50-omslag) en
  daarna weer weggehaald, om drie gemeten redenen. Een `loading.tsx` is ook
  bij een harde load een gestreamde Suspense-grens; de providers in de schil
  zetten in hun eerste effecten state, en React rendert de nog niet
  gehydrateerde grens dan opnieuw. Op `/e/middelburg`: pagina op 62 ms, terug
  naar het skelet op 160 ms, pagina opnieuw op 374 ms, en ~200 ms twee
  artikelen in de DOM (`access-rights.spec.ts:94` faalde op strict mode).
  Next scrolt één keer, in de eerste commit, dus een `#anker` na
  `router.push` (*Bekijk* → `/kamer/…#plek-…`) landde niet meer. En het kostte
  vijf segment-layouts plus een header in `middleware.ts` om een 404 een 404
  te houden. Het skelet is daarom `NavProgress` + `Skeleton.tsx`, alleen in de
  browser. Zie CLAUDE.md §8.
- **Ronde 68 als lichte variant.** Een CSS-animatie op het opnieuw gemounte
  wortelelement van de pagina (`html[data-navigated]`, gezet bij de eerste
  padwissel), geen View Transitions API en geen `key={pathname}`. Next mount
  de pagina al opnieuw bij een ander pad, en een andere zoekvraag houdt zo
  haar client-staat.
- **De omslag-cirkel is een cross-document view transition** (J9), geen
  omweg via de client-router (§57: één weg). Afwijkingen van de prompt: het
  script staat inline in de `<head>` van de wortel-layout (`FLIP_SCRIPT`) en
  niet in een component, want `pagereveal` moet er vóór de eerste paint zijn;
  de wipe loopt op `--ease-enter` in plaats van een letterlijke curve; 550 ms
  ligt boven de routinegrens van 500 ms, omdat omslaan geen routine is; en
  ook de knop in het Jij-blad krijgt de cirkel.
- **De voorbeeldkaart laat klikken door zolang de muis nog op de chip staat**
  (`data-reach="nee"`), zodat een kaart die opkomt nooit de chip eronder
  wegneemt.
- **Aangepaste test:** `tests/unit/ronde-62-eindjes.test.ts` eiste dat *De
  losse eindjes* de laatste woordgroep is. Met de markeringen voor 65–67
  maakt elke nieuwe groep dat rood; nu eist hij dat de groep vóór de
  markering van ronde 65 staat.
- **Firefox.** De zin in ronde 23 hierboven ("Firefox has no
  `startViewTransition`") is geschiedenis en blijft staan. Wat nu klopt:
  Firefox 144 heeft same-document view transitions maar geen cross-document,
  dus de omslag is daar een gewone navigatie.

## Ronde 66 (§103) — het geld klinkt

Het expressieve register: de kamer, de winkel en de uitdeling.

- **Eén keer per plaatsing, via een briefje van de hand** (`sessionStorage`,
  `markLanding`), in plaats van een vergelijking met de vorige render. Alleen
  zo landt een koop in de winkel ook in een kamer die pas daarna geopend
  wordt, terwijl een refresh, herladen of een live-update van een ander stil
  blijft. Een plaatsing door een ander landt bewust zonder beweging. Een
  briefje telt een kwartier.
- ***Ingericht* komt uit het grootboek**: het aantal `item`-regels in dezelfde
  transactie, zonder kolom. Een teruggedraaide eerste koop telt mee, want
  vieren is nooit twee keer hetzelfde.
- **Het saldo rolt alleen tussen twee serverwaarden** (§79). De chip met het
  verschil is nooit rood (§84): groen voor erbij, gedempt voor eraf.
  `beurs-tel` (§84) is uitgezet; `SaldoGetal` vervangt het, en een eerste
  render beweegt niet.
- **De ring van 1,4 s rond een tegel die net iets kreeg, is een timer met
  overgangen, geen animatie**, zodat niets in de kamer langer dan 700 ms
  animeert. De landingsring na *Bekijk* (§85) is de ene uitzondering, en die
  is een aanwijzing, geen reis.
- **K6: de naam op de koopknop alleen als de kiezer buiten beeld is.** De
  volledige §90-zin blijft de toegankelijke naam. Wie het ding al heeft,
  krijgt geen zin over een vrije plek meer, en ook geen aanbod om een plek te
  openen.
- **`data-entry-id` alleen op de naam** in de winkel en de catalogus (E18).
  Op de rij of de knop sprong de voorbeeldkaart op boven de koopknop.
- **Keuze van agent D, niet van Nick:** geluid is een voorkeur per browser
  (`localStorage`), geen account-instelling. Een telefoon in de trein en een
  laptop aan tafel willen niet hetzelfde.
- **Keuze van agent D, niet van Nick:** de munt van een binnenkomende gift
  klinkt alleen als de `AudioContext` al loopt. Een browser weigert geluid
  zonder gebaar.
- **Geen bestanden voor geluid.** Vier recepten, gesynthetiseerd met Web
  Audio, en een unit-test die ze uitrekent: korter dan 300 ms, een piek onder
  0,15, stil aan de randen.

## Ronde 67 (§104) — de leeskamer

- **Vaste blokken onder het overzicht, ja.** Het overzicht blijft van de
  Keeper; de blokken lezen het archief per kant. *Onlangs* komt uit de
  versies, niet uit het feed. Zo komt het overeen met *Bijgewerkt door* op
  het artikel, en ziet een speler geen Keeper-tijdperk.
- **L9: samenvoegen in plaats van hernoemen.** Een andere standaardtitel had
  bestaande archieven niet geholpen zonder een migratie die een keuze van de
  Keeper overschrijft. Dat is verboden, en het is de les van §88. Samenvoegen
  maakt waar wat §51 al bedoelde: twee helften van één band. Met één
  hernoeming zet de Keeper het terug.
- **Kop-ankers als laag, niet in de DOM van de editor.** ProseMirror ziet een
  id of knop in zijn DOM als een wijziging, en in een gedeelde kamer (§20) is
  dat geen plek om te knutselen.
- **Het fragment wordt geknipt na de projectie**, zodat de lengte van een
  verborgen naam niets verraadt.
- ***Genoemd in* is een lijst citaten**, geen kaartenraster meer.
- **`randomEntry` is de enige kiezer.** `/wiki/willekeurig`, *Verras me* en
  *Nog één* vragen hem alle drie, zodat er één plek is waar zichtbaarheid en
  kant voor "willekeurig" beslist worden.
- **Aangepaste specs:** `article-faces` verwacht op een telefoon
  `.entry-cover-liggend` (L5); `ronde-58` klikt op de eerste letter van de
  tekst in plaats van het midden, want het midden kon een chip zijn en een
  klik op een chip in Bewerken volgt hem; `ronde-62-eindjes` zie ronde 65.

## Herstel na de design-review — rondes 65, 66 en 67

Na het samenvoegen keek een design-review met screenshots naar de drie
rondes. Elk herstel bleef binnen zijn eigen regel.

**Ronde 65·herstel, de schil.**

- **Een paginanavigatie begint bij opacity 0,6, niet bij 0.** Een leeg frame
  tussen twee pagina's is geen overgang maar een flits; op de zware kamer was
  dat ruim 100 ms papier zonder iets erop.
- **De achtergrond van een blad komt mee met het blad** en gaat weg op
  `--ease-standard`, niet op de uitgangscurve: die eindigt op volle snelheid,
  dus met een tik.
- **De Keeper krijgt een strook boven de pagina** (36 px hoog) in plaats van
  een strip buiten de flow. Een vaste strip ligt tijdens het scrollen over de
  zijkolom; alleen de float houdt de rechtergoot op elke scrollpositie vrij.
- **De Keeperkant-knop blijft op de telefoon zichtbaar.** Specs en de hoek van
  §46 verwachten hem. Ruimte in de kop reserveren kost ~25 px, en alleen voor
  een Keeper.
- **In Lezen vraagt niets.** De schrijfvraag van §18b kwam na één tik op de
  tekst van een artikel in Lezen, op een telefoon zelfs onder de
  voorbeeldkaart. De gate staat nu alleen op een vak dat je echt kunt
  bewerken (§90 gold al voor de tekenvlakken).
- **De FAB wijkt op een leespagina op de telefoon** zolang de duim naar
  beneden scrolt, en klimt boven een melding. Een melding ligt nooit op een
  plakkende voet.
- ***Verbinden…* pas na 1,5 s zonder lijn.** Elke volle lading begint op
  `connecting`; een woord dat bij elke klik flitst, zegt niets.
- Het palet laat lege groepen weg. *Verras me* en *Nog één* dragen het
  nieuwe icoon `dice`.

**Ronde 66·herstel, winkel en kamer.**

- **De prijs staat als stempel, niet op de knop.** Dit keert een deel van §84
  om ("elke knop draagt zijn bedrag"), maar alleen in de winkel. De stempel
  staat direct boven de knop, en de toegankelijke naam draagt het bedrag nog.
  Knoppen in de kamer (*Openen · 3 munten*) houden hun bedrag.
- **Rood alleen voor wat je nu kunt doen.** De prijslijst van de Keeper blijft
  rood: daar is de stempel de prijs zelf.
- **Ook huisraad dat de Keeper in de lade legde, krijgt een kleine
  *Gekocht*.** `ShopItem` kent dat verschil niet.
- **De koopknop houdt de live-verversing vast tot *Gekocht* geland is**, met
  een §59-hold. Anders ververste `LivePage` de rij na 150 ms en zag niemand de
  stempel. Het gevolg: het saldo in de schil beweegt na een eigen koop ±640 ms
  later; de melding met −n komt meteen.
- **Een plek draagt nooit het icoon van een soort.** Een muur is `frame`, een
  kist is `chest`, en een test leest de iconen uit de seed.
- **Aangepaste tests:** `ronde-66-het-geld-klinkt.spec.ts` (*Kopen → plank*
  plus de prijs op de stempel) en `ronde-66-het-geld-klinkt.test.ts`
  (`buyShort` zonder `{n}`).

**Ronde 67·herstel, lezen, de wiki en contrast.**

- **De naad is een weergave, geen data.** Alleen `closeGaps` schrijft, omdat
  de link daar echt weg is. Al het andere zijn decoraties in Lezen.
- **Het mengpercentage werd 45 % in het donker, niet de voorgestelde 55 %**:
  bij 55 % haalde de donkerste soortkleur maar 3,99:1.
- **Ook een lege zelfvullende lijst werd een gedempte regel**, al was dat
  niet gevraagd: om de rust. Een leeg blok staat niet in de inhoudsopgave.
- **`/wiki/<soort>` pagineert per 120** (was 200), en hoe ver je leest staat
  in het adres (§12).
- **Aangepaste spec:** `flow-1-signup-first-entry` kijkt naar `data-leeg`,
  omdat een nieuw artikel geen *Genoemd in* meer in de inhoudsopgave heeft.
- **Nog open, van niemand:** een lege *Dossiernotities* is in Lezen een leeg
  kader van ~180 px (`components/cases`).
  *Gesloten in golf H (§104, D24): één regel `.blok-leeg`.*

---

## Golf H — de laatste pas (§102–§104 aangevuld)

28 september 2026. Na het herstel van rondes 65–67 keken twee reviewers
onafhankelijk opnieuw, met screenshots en metingen: één op een computer
(`REVIEW3-DESKTOP.md`, D1–D31, op 1280 tot 1920 px, vier paletten) en één op
een telefoon (`REVIEW3-PHONE.md`, T1–T25, Pixel 5, iPhone en 360 px). De vraag
bleef die van Nick: *"Make the site nice and sexy. Get this sucker perfect."*
Drie bouwers werkten tegelijk op `gevoel`: h1 de schil, h2 de economie, h3
lezen en de wiki. **Geen nieuw nummer**: elk deel viel onder de regel van zijn
gebied en staat daar als blok *Aangevuld in golf H*. Geen migratie, geen
verwijderd bestand; één nieuwe route (`app/(app)/[...rest]/page.tsx`).

**Wat niet van Nick kwam.** Net als bij rondes 65–67 besliste de coördinator
op het advies van de reviewers. Twee daarvan draaien een eerdere keuze om en
staan hier zodat niemand denkt dat Nick ze nam:

- **De Keeperkant-knop verhuist op een computer naar de mast** (D4). Dat keert
  het stuk van §46 om dat zegt "dezelfde plek op een computer en een
  telefoon".
- **De dossiertabs breken nog steeds** (D6). Golf h3 maakte er één rij van
  die scrolt. In golf h4 draaide de coördinator dat terug, omdat het Nicks eigen
  keuze van ronde 36 omkeerde (*"I think this is ugly"*: hij koos toen voor
  breken, boven een menu en boven scrollen). De soorttabs van de wiki en de
  chips op `/search` blijven wél één rij.

### h1 — de schil (§102)

- **D4 keert een stuk van §46 om.** De spiegel staat op een computer niet meer
  in de hoek maar in de mast, als schakelaar `[Spelers | Keeper]`. Reden: de
  hoek kostte ruimte op elke Keeperpagina (36 px) en op elk canvas (12 rem),
  en een pil die zegt waar je heen gaat maar eruitziet als een stempel van
  waar je bent, gaf met de andere stempels vier signalen voor één feit. De
  telefoon houdt de hoek, want die heeft geen zijbalk.
- **De stempel boven de inhoudsopgave bleef staan**, anders dan D4 voorstelde.
  Hij hoort bij `KeeperStamp` van de pagina en niet bij de schil, en veel
  specs leunen op `keeper-stamp`. Het is een eigen stap.
- **Eén paginaraster, links, niet gecentreerd** (D5), precies zoals de review
  voorstelde. Een smalle pagina is alleen smaller.
- **`data-pending` komt uit `NavProgress`, in de capture-fase** (D3, T7). Eén
  luisteraar voor elke interne link; in de bubble-fase was het Jij-blad al weg
  voor de klik aankwam. Een kaart houdt de ingedrukte staat met een lijn van
  2 px `--accent`, de rest krijgt `--paper-dark`, zonder beweging.
- **De strip *Wie is er?* plakt niet**, behalve waar iets wordt opgeslagen
  (D12, T19). De review gaf twee opties; het werden ze allebei: wie scrolt,
  heeft hem niet nodig, en wie schrijft, wil zijn *Opgeslagen* zien. Het
  voorstel van T19 (ruimte rechts naast de kop reserveren) was daarmee niet
  meer nodig.
- **De tabbalk: labels krijgen hun eigen `min-width: 44px`** in plaats van het
  vak (T3). Zo is elk vak ≥ 44 px en krijgt alleen *Landkaarten* de paar
  pixels meer die het nodig heeft; alle acht passen op 360 px zonder de
  woorden te veranderen. *Kaarten* en *Borden*, die de review als keuze voor
  Nick noemde, waren niet nodig.
- **Het saldo staat op de regel van *Jij*** (*Jij ◎ 18*), niet als tweede regel
  en niet als plaatje aan het poppetje: rechts is de rand van het scherm, en
  links hing het tegen Zoeken aan.
- **Het rood van de tabbalk is de stempelmenging** (`--stempel-aandeel`), niet
  de 60 % van T12: dezelfde techniek als het herstel, één getal minder om bij
  te houden. `.btn-danger` (de tweede helft van T12) is niet gedaan.
- **Een onbekend adres is een catch-all in de groep** (D2, T13), niet een
  `app/not-found.tsx` boven de schil. De review noemde beide; de catch-all
  geeft de zijbalk, de tabbalk en `requireViewer()` erbij, en de 404 van de
  groep bestond al.

### h2 — de economie (§103)

- **De dichte plekken kregen hun eigen raster** in plaats van een halve tegel
  in hetzelfde raster (T11, D7): een korte tegel naast een volle in één rij
  liet gaten.
- **De vouw staat alleen op de telefoon.** Op een breed scherm zijn twee korte
  rijen rustiger dan een zin die iets verstopt waar ruimte voor is.
- **Een dichte tegel: stempel plus *Openen*, zonder bedrag in de knop.** De
  review gaf ook "alleen de knop met het bedrag"; de stempel won, want dat is
  de vorm die de winkel sinds 66·herstel al heeft. De toegankelijke naam
  draagt het bedrag nog. Dit breidt 66·herstels "alleen in de winkel" uit naar
  de kamer en de catalogus.
- **`Ingericht` voor de eerste netto koop** (D31). Dit keert herstel 66 om,
  dat zei "een teruggedraaide eerste koop telt mee, dus er komt nooit een
  tweede". Na *Ongedaan maken* kan *Ingericht* dus nog één keer komen; liever
  dat dan dat wie zich eerst vergiste de mijlpaal nooit ziet.
- **De wissel is op een telefoon een gedeelde segmentrij met afgekapte
  namen**, geen scrollende rij en geen `select` (T16): zo zie je altijd dat er
  een tweede kamer is.
- **De link naar het artikel in de kop van de kamer is een klein icoon achter
  de naam** (T16), geen *Naar het artikel →* in de wenkbrauwregel (D29). De
  naam blijft de deur, in inkt.
- **Het saldo rolt met het antwoord, niet met de verversing** (T8), en nog
  steeds alleen tussen twee serverwaarden: de balans komt uit de transactie
  van de koop. Alleen de rij in de winkel wacht op de stempel. Dit sluit de
  ±640 ms van 66·herstel.
- **Een melding met dezelfde sleutel vervangt de vorige op haar plek**, zonder
  uitgang en ingang (T15, D9). Hooguit twee tegelijk. Een nieuw blad sluit de
  lopende meldingen én wat daarna komt staat bovenaan (T6 gaf die twee als
  alternatieven; het werden ze allebei).
- **De stempel van `toast-munt` is `--live` gemengd met papier**, niet het
  kale `--live` van D10: op de donkere balk van een licht palet moet hij licht
  zijn en op de lichte balk van een donker palet donker.
- ***Ingericht* staat op de rechterrand van het beeld**, niet onderaan over de
  rand van de tegel (T21): daar lag hij over de naam.
- **Het etiket wordt nooit afgekapt doordat de werkbalk krimpt** (D20), niet
  door onder 380 px alleen een icoon te tonen (T20).
- **De letters van *Kopen* onder de muis zijn `--card-face`** (in elk palet
  licht), omdat `kamer.css` geen letterlijke kleur mag dragen.
- **Open voor h1, en door h1 gesloten**: op een telefoon lag de FAB over de
  vouwregel en naast de zwevende verplaatsbalk. h1 zette `.kamer-page` in het
  rijtje zonder FAB (T4). De balk staat nog links voor een FAB die er niet
  meer is.

### h3 — lezen en de wiki (§104)

- **D1 zoals voorgesteld**: tussen 1280 en 1499 px twee kolommen met de
  wegwijzer als rij, vanaf 1500 px drie. `WIDE` bleef; `RAIL` is een tweede
  getal, want de review zei terecht dat `WIDE` over renderen gaat en niet over
  plaatsen.
- **D6: het aantal soorten in de rij is een getal per breedte in CSS**, niet
  gemeten in de browser, zodat de server de goede rij rendert en niets
  verspringt; een lange naam die toch niet past, scrolt. De review stelde zeven
  vaste soorten voor; op 768 px passen er twee.
- **D21: de regel heet *Op de landkaart*, niet *Op de kaart*** zoals de review
  voorstelde. "Kaart" is in dit archief een kaart op een prikbord (de hint bij
  `map` in `lib/words.ts`, en `GLOSSARY-NL.md`). Het woord is `onTheMap`.
- **T9: de handelingen op de telefoon zijn een raster van gelijke vakken**
  (drie per rij), geen knop *Handelingen* met een blad: `becomeInvestigator`
  in `tests/e2e/helpers.ts` en `characters.spec.ts` drukken op de telefoon op
  *Dit is mijn karakter*, en daarmee bijna elke spec die schrijft; en een blad met
  knoppen die zelf een blad openen is een blad op een blad.
- **T1: de miniatuur is 42 × 56 (staand), niet 56 × 56**: dat is de uitsnede
  die elke lijst van het archief al heeft (feed, zoeken), en de getekende
  omslagen dragen hun naam onderaan.
- **D13/T10: de voorstellen van beide reviewers samen**: de lege omslag uit
  D13, het filter en de binnenrand uit T10. Plaatjes in de tekst houden de
  `.85` van het herstel, omdat het foto's zijn en geen omslagen.
- **D17 is bewust niet gedaan.** Welk icoon een soort draagt, is data van de
  seed en een keuze van de Keeper in Beheer; een test die dubbelen weigert,
  hoort bij een seed-wijziging.

### Wat golf H bewust liet liggen

- De stempel KEEPERKANT boven de inhoudsopgave (D4, zie h1).
- De rij Lezen/Bewerken en de zoombalk op één regel op de telefoon (T18): ze
  wonen in de canvasbestanden (§69).
- D17, de soort-iconen.

De open eindjes staan in `CLAUDE.md` §8, onder golf H.

### h4 — wat de volle suite na golf H nog vond

De eerste volledige Playwright-run over rondes 65–67 én golf H samen (880
zaken, desktop en telefoon) gaf 18 rode. De meeste waren specs die een
verandering niet kenden. Vijf waren echte fouten, en die zijn gerepareerd in
de code:

- **De + wijkt alleen voor de hand.** `useFabAway` luisterde naar elke scroll.
  Een scroll die de pagina zelf doet (de caret in een nieuw artikel,
  `scrollIntoView` na *Bekijk*, een tab die in beeld schuift) stuurde de +
  weg, net op het moment dat je hem nodig had. Nu telt een scroll alleen als er
  binnen 700 ms een `touchmove`, `wheel` of `keydown` aan voorafging
  (`FAB_HAND_MS`).
- **Een melding wacht alleen op een muis.** Op een aanraakscherm blijft na een
  tik een "hover" hangen. Een melding die pauzeerde tot de aanwijzer wegging,
  bleef daardoor voorgoed staan, precies over de knop *Speld weghalen* in de
  peek van een landkaart. `onPointerEnter`/`onPointerLeave` doen nu alleen iets
  voor `pointerType === 'mouse'`.
- **Een melding ligt ook niet over een peek.** Bij een open `CanvasPeek` staat
  de melding bovenaan het scherm, net als bij een open blad. Een blad dat al
  aan het sluiten is (`data-closing`) telt daar niet meer mee.
- **Op `/uitdelen` staat een melding bovenaan.** Met een korte lijst plakt de
  voet niet onderaan: hij staat direct onder de laatste rij, en die kan overal
  zijn. Geen marge houdt een melding daar weg. Bovenaan zit ze de knop
  *Uitdelen* nooit in de weg.
- **De punt tussen twee landkaarten hoort niet bij de naam van de link.**
  `content: '·' / ''`: voor het oog een scheiding, voor een schermlezer niets.
  Eerst heette de tweede link "· Plattegrond".
- **De vingerzin onder een tekenvlak staat in de regel van de telling**, en
  niet op een eigen regel. Die regel kostte het glas van een tijdlijn 17 px en
  bracht het onder de ondergrens van 62 % (`canvas-fills-the-screen`). Het
  woord is nu *sleep om te schuiven, knijp om te zoomen*, klein en zonder
  punt, zoals de zin voor de muis.
- **Een liggende omslag op de telefoon is 10,5rem** (was 12). Voor de Keeper,
  met zijn knop in de hoek, lag de eerste zin anders op y = 715.
- **De dossiertabs breken weer** (ronde 36, Nick). Zie het punt onder D6
  hierboven.
- **`.btn-danger` haalt in het donker 4,5:1**, met dezelfde stempelmenging als
  §104. `meer-soorten-komt` heeft een tak voor reduced motion, en de volle naam
  van *Nieuw in dit dossier* komt uit `lib/words.ts` (`navNewInCaseLabel`).

Aangepaste specs, met de reden:
- `ronde-57`: vier plooien op `/you` in plaats van drie, door het geluid van §103.
- `ronde-65-beweging`: een vers artikel als de losse artikelen van de fixture
  al gearchiveerd zijn. In een volle run leeft de database de hele run.
- `timelines`, `maps` en `round-6` openen op de telefoon eerst `entry-waar`,
  met de nieuwe helper `openEntryWaar`.
- `flow-3` is terug naar breken.

- `round-34`, `maps` (§71) en `ronde-65-herstel-schil` #10: de eerste zoekt de
  lopende tekst en niet elk ProseMirror-vak. De tweede kiest het vraagblad dat
  niet aan het sluiten is. De derde stuurt vóór elke scrollstap het signaal
  mee dat een duim ook stuurt.

---

## Golf I — de volgende pas (§105–§107)

28 september 2026. Na golf H vroeg de coördinator Nick of dit alles was; Nick:
*"Ja ga zeker verder :)"*. Drie bouwers werkten tegelijk op `gevoel` (basis
`a629bab`): i1 de tekenvlakken op de telefoon, i2 de eerste keer, i3 Beheer
voor de Keeper. Na de eerste samenvoeging (`e257c53`) keek een onafhankelijke
reviewer (`REVIEW4.md`: H1–H5, M1–M12, L1–L11), en elke worktree kreeg een
tweede pas. Samengevoegd als `d1dc532`. Anders dan golf H kreeg elk deel **een
eigen nieuw nummer**: §105, §106 en §107. Geen migratie, geen verwijderd
bestand, geen nieuwe route.

**Wat niet van Nick kwam.** Net als bij golf H besliste de coördinator op het
advies van de reviewer. Vijf besluiten draaien een eerdere keuze om en staan
hier zodat niemand denkt dat Nick ze nam:

- **Eén karakter vraagt niets** (H5). Dit keert de regel van round 11 om voor
  wie precies één onderzoeker heeft: *Every window asks a player once*.
- **De grijze ongedaan-knop in Lezen is weg op een telefoon.** Dit keert
  ronde 51 (O2) en ronde 60 (C10) om, alleen op een telefoon.
- **Kaal `/admin` is op een telefoon de index, niet Gebruikers.** Dit keert
  ronde 51's "Gebruikers, Beoordelen en Prullenbak vooraan" om als eerste
  scherm, alleen op een telefoon.
- **Geen `+` op `/admin`** (M10). Dit keert ronde 64's "De FAB op Beheer is
  terug" om.
- **Het percentage naast de zoomknoppen staat op een telefoon niet.** Ronde
  35 beantwoordde vraag 11 van §69 met "overal erbij".

### i1 — de tekenvlakken op de telefoon (§105)

- **De maakknop verlaat de balk op een telefoon.** Het is hetzelfde element
  met dezelfde naam en dezelfde handeling (`useCanvasMaker`), alleen met de
  klasse `.canvas-make` rechtsonder, waar overal elders de `+` van de schil
  staat. Zo werd de werkbalk één regel. Een tweede knop voor de telefoon had
  §64 gebroken (twee knoppen, één naam). `ronde-60-vlakken.spec.ts` eiste
  *Nieuwe notitie* naast het zoekvak; nu eist hij de `+` rechtsonder, 44 px of
  meer.
- **De grijze ongedaan-knop in Lezen, alleen op een telefoon.** Ronde 51 (O2)
  en ronde 60 (C10) zetten hem in Lezen grijs op alle vier. Op een telefoon
  kost hij in de enige werkbalkregel 44 px die er niet zijn (de regel past op
  344 px precies zonder hem), en de opdracht was "in Lezen geen ruis". Hij
  staat nog in de DOM, uitgeschakeld. Op een computer blijft hij grijs.
- **Het percentage naast de zoomknoppen staat op een telefoon niet.** Een
  percentage zegt een lezer niets. De tijdlijn zegt haar tijd op het glas daar
  onder de as. Dit keert ronde 35's antwoord op vraag 11 van §69 ("overal
  erbij") om voor de telefoon; ronde 55 had het voor de tijdlijn al anders
  beantwoord.
- **De peek beweegt alleen op `transform` en ligt onder de tabbalk.** Dat
  sluit de schuld van ronde 65 (`.canvas-peek 0.18s` op `max-height`, in
  `EXCEPTIONS`). Onder de tabbalk (z 39, met een rok) kan elke maatwissel een
  FLIP zijn zonder dat er glas door een kier flitst.
- **"Groot" alleen bij overloop** (H2). De eerste pas liet elke peek groeien.
  Een korte peek kreeg dan de klasse `is-full`, bleef even hoog, en nam de `+`
  weg. Nu meet de peek of zijn inhoud overloopt (`data-groeit`); zonder
  overloop geeft de greep een rubberen rand en verder niets. De `+` wijkt
  alleen bij `data-peek-hoog` (hoger dan de halve viewport), niet meer bij
  elke `is-full`. De reviewer opperde ook om "groot" meer te laten tonen (de
  eerste alinea, *Verbindingen*); dat is niet gedaan.
- **Het prikbord krijgt dezelfde peek** (H1, M5). De oude
  `board-inspector-phone` lag onder de `+` en voelde als een tweede app. De
  lade *Uit het dossier* staat op een telefoon dicht, als een map-knop, en is
  open een peek.
- **Een leeg vlak: één zin en één knop** (`CanvasEmpty`). Dat vervangt de
  zinnen van ronde 51 (`boardEmptyRead/Find/Make/String` en de losse zinnen van
  landkaart, tijdlijn en stamboom). De knop heet nooit zoals de maakknop in de
  balk (§64). In Lezen is hij *Beginnen*, want Bewerken aanzetten is de juiste
  handeling; in Bewerken is hij een gewone knop, want de `+` is dan de enige
  rode (L11).
- **De strook als glas** (H3). Op de landkaart en de tijdlijn lag de fiche
  midden op de scan van de Keeper of op de as. Daar is de lege staat nu een
  strook: op een computer onderaan links, als een onderschrift, en op een
  telefoon bovenaan, omdat onderaan de pen en de `+` staan (de reviewer
  stelde overal "onderaan het glas" voor). De strook is glas: alleen haar
  knop vangt een druk, en wie erdoorheen sleept, pakt het vlak. Dat ze op een
  computer links staat en niet in het midden, komt door `ink.spec`: die sleepte
  precies over de plek waar de knop stond. Op het prikbord en de stamboom
  blijft de fiche in het midden, want daar is nog niets te zien.
- **Eén grammatica voor de werkbalk** (H4): een groep heeft een rand, een
  losse knop niet; gekozen is `--paper-dark` met inkt, behalve Bewerken, dat
  stempelrood blijft omdat het iets betekent. *Tekenen* kreeg een eigen glyph
  (`krabbel`), zodat er niet twee potloden met twee betekenissen zijn.
- **De eerste stand van een landkaart gaat naar de spelden** (M3), alleen als
  het plaatje na de fit hooguit 70 % van het glas vult en er minstens twee
  spelden zijn. Het is de eerste stand en geen camera die uit zichzelf springt,
  dus §102 regel 9 blijft staan.
- **Een lege tijdlijn opent bij het laatste moment op een tijdlijn die deze
  lezer mag zien** (`latestSeenMoment`, L10), zodat een nieuwe tijdlijn landt
  in het jaar waarin de tafel speelt en niet in 1930. De reviewer noemde "de
  laatste sessie of `site.year`". De lezing gaat door de eigen lijsten van de
  lezer (zichtbaarheid en kant), dus hij wijst nooit naar een moment dat die
  lezer niet had kunnen vinden.
- **Bewust niet**: labels van twee regels en ruitclusters op de tijdlijn (M2),
  een plaatser voor botsende kaartlabels (M3), en M3 op een kaart waarvan de
  spelden de hele breedte beslaan (Walcheren).

### i2 — de eerste keer (§106)

- **De eerste stap is een vraag op Start, geen banner op elke pagina.** De
  banner van drie regels werd één regel met een deur; de uitleg staat bij de
  vraag. Maken en koppelen gaan in één knop langs de twee bestaande
  schrijfwegen, dus §18c is niet verruimd: het is nog steeds alleen je *eerste*
  eigen karakter.
- **Het venster neemt de keuze mee na *Dit ben ik*.** Dat is §91's wie-regel
  (een wissel van *speelt als* neemt de schrijfkeuze mee), niet een
  uitzondering op §18b.
- **H5 keert een besluit om: één karakter vraagt niets.** Sinds round 11
  (§18b) vroeg elk venster een speler één keer wie er schrijft, ook als hij
  maar één onderzoeker had; de unit-test heette letterlijk *asks a speler who
  holds exactly one, rather than choosing for them* ("de vraag gaat over het
  venster, niet over hoeveel keuze er is"). Review 4 liet zien dat dat op het
  moment van het eerste maken een vraag zonder antwoord is: één rij, *Verder
  als …*, een tik en een keer lezen. Nu: één onderzoeker is stil kiezen plus
  één melding, *Je schrijft als …* (`key` `schrijver`); twee of meer is de
  vraag, zoals altijd; een Keeper wordt nooit gevraagd. De header en de
  server veranderen niet. Specs die de vraag willen zien, geven het account
  eerst een tweede (`keeperHandsOutSecond`).
- **M9: het eerste bezoek alleen voor een account jonger dan 14 dagen.** De
  regel van het eerste bezoek verscheen ook voor spelers die al maanden
  speelden, op elk nieuw toestel. De reviewer stelde twee wegen voor: de
  leeftijd van het account, of "de server kent geen eerder bezoek aan die
  plek", met het koekje per account. Gekozen is de **leeftijd**, niet de
  activiteit: het is één `SELECT` op `users.created_at`, het geldt voor de wiki
  net zo goed als voor de kamer, en een veteraan is per definitie ouder dan
  een paar avonden aan tafel. Binnen die twee weken blijft het per browser
  (`localStorage` plus een koekje als spiegel).
- **Eerste bezoek: `localStorage` plus een koekje als spiegel.** Alleen
  `localStorage` gaf een verschuiving na de hydratatie, en die liet een
  bestaande spec op de verkeerde tegel tikken. Het koekje zegt alleen welke
  plekken gezien zijn.
- **De uitnodigingscode wordt genormaliseerd, niet geraden.** Spaties,
  streepjes en hoofdletters tellen niet; O/0 en I/1 worden niet omgezet.
- **De uitnodiging staat op Start (de route) en in de lege hal, alleen voor de
  Keeper**, als link met de code erin. De code stond al in Beheer; het is geen
  nieuw geheim, alleen een kortere weg.
- **Het welkom ís jouw plek** (M6). Zolang het welkom staat, staat *Jouw plek*
  er niet; zo springt de pagina niet en staat *Naar de kamer* er niet twee
  keer. En `:hover` op knoppen en chips staat in `@media (hover: hover)`, want
  op touch bleef een knop die onder de vinger verscheen "ingedrukt".
- **De stempel *Toegang* ligt stil** (M12). De eerste pas liet hem bij elke
  lading van `/login` neerkomen; §102 zegt dat vieren zeldzaam is en dat een
  documentlading niet beweegt. Hij landt alleen terwijl een inschrijving naar
  het archief gaat. De reviewer stelde "na een geslaagde inschrijving, op de
  drempel naar Start" voor; de drempel is hier het moment van versturen.
- **Het feed zegt *schoof aan*** (M7), zonder het object erachter, en *gaf een
  speler …* als de Keeper het deed.

### i3 — Beheer voor de Keeper (§107)

- **Geen autosave voor een soort.** De keuze tussen autosave per veld en een
  plakkende voet met telling viel op de voet: een soort is één schrijf die elk
  artikel van die soort bij elke speler verandert, met een vraag bij een nieuw
  adres en een weigering bij dubbele sleutels. Het opslaan-*woord* ging wel
  naar de schil (§100).
- **Een index op de telefoon in plaats van een strook.** Kaal `/admin` op een
  telefoon is de index. Dat keert ronde 51's "Gebruikers, Beoordelen en
  Prullenbak vooraan" om als eerste scherm op een telefoon; op een computer is
  kaal `/admin` nog Gebruikers. `flow-5-keeper` en `sloten` gaan daarom naar
  `?tab=users`.
- **Na een keuze alleen *‹ Beheer*** (M10, het patroon van iOS
  Instellingen). De eerste pas zette na een keuze nog de strook en *Alle
  onderdelen* bovenaan: twee navigaties van samen 150 px voor iets wat de
  index al deed. Nu is de kop van het onderdeel de titel.
- **Vanaf 1180 px is de index een linkerkolom** (M11, het patroon van de
  instellingen van Linear), en tussen 768 en 1179 px één rij die scrolt. De
  strook brak op 1280 en 1440 px met een wees op een tweede regel.
- **Geen `+` op `/admin`** (M10). Ronde 64 zette hem terug, omdat §85's regel
  achttien voeten in dichtgeklapte `<details>` telde. Op de index van een
  telefoon lag hij over de chevron van *Logboek* en op Gebruikers over het
  zoekvak, en de voet van een soort heeft nu zelf *Nieuw artikel*.
- **Eén voet voor Soorten en Woorden** (M11): telling links (rood als er iets
  openstaat), *Opslaan* rechts, bij een soort *Nieuw artikel* ernaast.
  Woorden zegt *Opgeslagen* niet meer in zijn voet, maar in de schil.
- **Korte namen voor de soort van een veld** (`FIELD_KIND_SHORT`, M11), in een
  kolom van 12 rem. De reviewer gaf "12 rem breed" of "korte namen"; het werden
  ze allebei, en alleen in deze keuzelijst: de lange namen blijven overal
  elders.
- **D17 is een rapport, geen weigering.** Dubbele pictogrammen worden gemeld
  (unit-test, zachte zin in de editor); de seed bleef zoals hij was. Golf H
  liet D17 bewust liggen; nu is het half gedaan.
- **§-nummers in Woorden worden bij het tonen weggeknipt** (`zonderParagraaf`,
  L2), niet in de bron herschreven: de notities in `lib/words.ts` zijn ook
  voor wie de code leest.
- **Kopieer in Gebruikers kopieert de link** (L3), dezelfde als de route op
  Start, met de code groot ernaast. Een Keeper die uitnodigt, wil de link.
- ***Uitschakelen* krijgt de gevaarkleur** (`.btn-gevaar`, L4), geen menu
  *Meer*: de drie knoppen blijven zichtbaar.

### Wat golf I bewust liet liggen

- Op de vlakken: labels van twee regels en ruitclusters op de tijdlijn, een
  plaatser voor kaartlabels, en M3 op Walcheren.
- De welkomsttekst met *maak met de +*: dat is tekst van de Keeper.
- Een tabwissel in Beheer gooit niet-bewaarde soort-bewerkingen weg.
- De chips van `PageBlocksEditor`.

De open eindjes staan in `CLAUDE.md` §8, onder golf I.

---

## Golf J — na de meting (§90–§107 aangevuld)

29 september 2026. Na golf I is de handelingstelling opnieuw gedaan
(`meting-na-golf-i.md`, 28 september): vooral goed nieuws (rij 22 van 21,5
naar 12, Beheer en de eerste keer werken), maar met terugvallen, en de loep
van golf I werkte op de telefoon niet. Nick: *"Ja ga zeker verder :)"*. Vijf
worktrees op `gevoel`: j1 de vlakken, j2 schrijven en zoeken, j3 de Keeper en
de eerste keer, daarna j4 de eerste verf (het tweede deel van stuk 12, dat j3
vond en liet liggen) en j5 de suite weer groen, met één kleine reparatie van
de coördinator; samengevoegd tot `4afc3a5`. **Geen nieuw nummer**: elk deel
vult de regel van zijn gebied aan met een blok *Aangevuld in golf J*. Geen
migratie, geen verwijderd bestand, geen nieuwe route.

**Wat niet van Nick kwam.** De coördinator en de bouwers besloten op de
meting. Deze besluiten draaien een eerdere keuze (deels) om:

- **In Bewerken vraagt een druk die leest niets** (j1). §90 zei: "while
  writing, every press, key and focus asks". Nu beslist `gatePress`: kiezen is
  lezen, een sleep schrijft, kaal papier en een link vragen nooit.
- **De `+` wijkt op een telefoon voor een caret in een schrijfvak** (j2). Golf
  h4 besliste dat de `+` alleen wijkt voor een scroll van de hand, en dat een
  caret in een nieuw artikel hem niet weg mocht sturen. Voor een caret in een
  schrijfvak is dat nu omgekeerd: dan staat op een echte telefoon het
  toetsenbord op, en lag de `+` over de fotoknop van de werkbalk. Voor een
  scroll die de pagina zelf doet, blijft h4 staan.
- **De soorten in het maakblad vouwen na hele regels** (j2). Ronde 53 (C26)
  koos één scrollende strook, en golf H zette hem op één regel; alles na de
  zesde soort was daardoor onvindbaar zonder *Alle soorten*. De radio's
  bleven, dus de specs van C26 kiezen nog op dezelfde manier.
- **De nieuwe ouder wint als hij niet samen met de oude op het glas past** (j1).
  Ronde 64 (§101) hield het oude kaartje op zijn plek en haalde het nieuwe
  erbij; dat blijft, zolang ze samen passen.
- **Een tabwissel in Beheer houdt het paneel gemount** (j3). Golf I (§107)
  mountte alleen het actieve paneel.
- **De server gokt de breedte niet meer** (j4). `useIsWide` en `useHasRail`
  gaven op de server `true` (§25, golf H); nu `null` tot de hydratatie.
- ***Wie ben jij aan tafel?* zet de caret alleen met een muis** (coördinator,
  `4afc3a5`). Dit draait j3's eigen besluit in dezelfde golf half terug; zie
  j3 hieronder.

### j1 — de vlakken (§105)

- **Een computer opent een vlak in Bewerken, en dat blijft.** Ronde 64 liet
  dit open ("om te beslissen"), golf I ook. Met `gatePress` kost lezen in
  Bewerken niets meer (rij 15 D en 16 D verloren hun vraag); Lezen als start
  zou elke maakrij op een computer één tik duurder maken. De stand wordt niet
  onthouden. Op een telefoon blijft §73: Lezen.
- **De vraag hoort bij een handeling die schrijft.** Dat is §18b zelf, en de
  regel van ronde 64: een handeling die de vraag oproept, gaat na het antwoord
  door. Een ding kiezen is lezen; wie het versleept, schrijft, en de vraag
  komt na `PRESS_SLOP` (4 px). Kaal papier is pannen; de dubbelklik die daar
  iets maakt, vraagt zelf (`useMakeOnEmpty`) en maakt het daarna. Een link
  leest in elke stand, ook in `gateAsks`.
- **De legenda krijgt geen autofocus.** De meting vroeg om focus in het
  zoekvak (stuk 9). De legenda is eerst een filter; een toetsenbord zou op
  een telefoon de vinkjes bedekken, en vinden op naam is de loep. Het vak
  staat wel bovenaan het blad, met de treffers direct eronder.
- **De nieuwe ouder wint, zonder zoom.** Na *+ Ouder* op een telefoon is de
  nieuwe kaart gekozen en is hij waar de `+`'en nu aan hangen; "waar is hij?"
  was de vraag. Passen oude en nieuwe samen niet op het glas, dan pant de
  camera naar de nieuwe (`panToBring`). Zoomen blijft verboden (§102 regel 9):
  de lijn naar de oude laat zien waar hij heen ging.
- **Vind is op elk vlak hetzelfde**: het vak onder de werkbalk, de lijst nooit
  hoger dan wat er boven het toetsenbord en de tabbalk over is
  (`findListRoom`, met `visualViewport`). Dat is een rekensom en geen echt
  toetsenbord, want Playwright heeft er geen; de unit-test houdt hem vast.
- **Het web vanaf *Verbindingen* opent groot**: de lijst is waarvoor je kwam.
  Na een rij is de peek klein met *Openen* in beeld.
- **Het prikbord op een telefoon**: de ronde maakknop toont het teken van een
  notitie, en het prikvak een loep, zodat je ziet welke knop prikt (raden 6).
  De lade *Uit het dossier* opent op een computer alleen als er niet meer op
  de muur hangt dan erin ligt.

### j2 — schrijven en zoeken (§90, §92, §100, §101, §104)

- ***Sectie toevoegen* draagt `useCanvasAuthorGate(true)`**, niet de kale
  `useAuthorGate`. Alleen de eerste leest `AUTHOR_GATE_OFF`, en zonder dat at
  de vraag de klik op. De gedeelde schrijfvraag-code bleef zoals hij was.
- **Een goede naamtreffer van een ander soort ding staat bovenaan.** De vakken
  blijven, alleen hun volgorde komt uit de beste naam (`nameScore`); een
  treffer in de tekst weegt niets, een tag hooguit `TAG_CEILING`. Dossier,
  landkaart, tijdlijn en stamboom stonden in het palet altijd op plek 9, en
  "Walcheren" zette op `/search` de landkaart op plek 21.
- **Het palet houdt anders vijf artikelen**, zodat het eerste andere ding in
  beeld staat, en de rand vervaagt zolang er iets onder staat: niets hangt
  half onder een rand.
- **De soorten vouwen na twee (computer) of drie (telefoon) hele regels**,
  met *Alle soorten* en een telling alleen als er iets gevouwen is. Van de
  opties in de opdracht (twee regels, de laatst gebruikte eerst, een rand die
  zegt dat er meer is) werd het de eerste. Rij 20 op de telefoon ging van 9,5
  naar 8,5.
- **Op de voorpagina van de wiki komen op een telefoon eerst de soorten**
  (rij 14 T): de soorttegels stonden onder *Nog één* en *Onlangs*, onder de
  vouw. Op een computer blijft het krantenritme.
- **De tags staan altijd onder de dichte infobox**, ook als er een veld gevuld
  is, zodat *Meer info* ze niet verstopt. Het raakvlak wordt 44 px zonder
  dat de chip groeit.
- **De naad in Bewerken sluit alleen het wit.** "Was er bij , en" las als een
  tikfout rond een naam die deze schrijver niet ziet en niet kan weghalen
  (§67). Het wit blijft in de gedeelde tekst en krijgt alleen geen breedte;
  een leesteken dat in Lezen wijkt, blijft in Bewerken staan, want wat je niet
  ziet, kun je niet met opzet weghalen.

### j3 — de Keeper en de eerste keer (§106, §107)

- **Bij een tabwissel in Beheer bewaren, niet vragen.** Het paneel blijft
  gemount tot het bewaard is, met een rood puntje bij de naam. Een vraag bij
  een wissel zou vragen naar iets wat niet verloren gaat. De opdracht noemde
  ook "vraag, in de stijl van het archief"; die weg is niet genomen.
  `beforeunload` blijft voor het verlaten van de pagina.
- **De uitnodiging staat bovenaan de index op een telefoon, niet in het
  Jij-blad.** Het Jij-blad is van elke dag; uitnodigen is zeldzaam en hoort
  bij Beheer. Prijs: Export en Logboek staan nu onder de vouw.
- **De welkomsttekst blijft.** De zin *maak met de + een nieuw artikel* klopt
  op beide maten: op een computer draagt *Nieuw artikel* in de zijbalk het
  teken +. Ronde 51 (S10) koos voor de +, en `ronde-51-schrijven.test.ts`
  houdt dat vast.
- **Eén kiezer voor soorten** (`SoortKiezer`): de doel-soorten van een
  koppelveld en de twee lijsten van de pagina zijn hetzelfde onderdeel, geen
  rij van negentien chips meer.
- **Stuk 12 was een druk vóór de hydratatie**, geen fout in de vraag. Een
  inline script onthoudt de druk op *Bewerken* en de pagina voert hem daarna
  uit (`lib/vroegeKlik.ts`). Het springen van het artikel op een telefoon liet
  j3 liggen; dat werd j4.
- **Geen select-all bij focus in een veldnaam** (rij 27): een tikfout
  verbeteren is even gewoon als een naam vervangen.
- **De caret in *Wie ben jij aan tafel?*** (rij 24): het is de enige vraag op
  de pagina, net als het naamvak van de voordeur. **Na j5 (coördinator):
  alleen met een muis** (`(pointer: fine)`). Op een aanraakscherm opent een
  focus zonder gebaar geen toetsenbord, en een caret in een schrijfvak laat de
  `+` wijken (j2); samen gaf dat een vak zonder toetsenbord en geen `+`. Rij 24
  op de telefoon blijft daarmee 11, op een computer 10.

### j4 — de eerste verf (§104)

- **Geen koekje en geen user-agent voor de eerste verf.** De server tekent één
  vorm en de stylesheet kiest. Een gok is op een tablet of een gedraaide
  telefoon fout, en dan springt de pagina weer.
- **Na de hydratatie de DOM van vroeger.** Wat verborgen stond, gaat weg, zodat
  de specs en een schermlezer na de hydratatie precies de oude pagina zien.
  Alleen de plek van de kop veranderde (`.entry-kop`), omdat de volgorde van
  de telefoon ook die van een wiki is (de infobox vóór de tekst).

### j5 — de suite weer groen

- **De specs tikken eerst uit de tekst; de app laat de `+` weg zolang er een
  caret staat** (besluit van de coördinator). Eén helper (`releaseCaret`,
  `pressNewEntry`) in plaats van een uitzondering in de app.
- **De geweken `+` krijgt `visibility: hidden`**, getrapt ná de fade: wat niet
  te zien en niet te raken is, hoort niet in de Tab-volgorde. De beweging
  blijft transform en opacity.

### Wat golf J bewust liet liggen

- Rij 20 op de telefoon (8,5): een plakkende *Aanmaken* raakt elk blad boven
  een toetsenbord.
- Het wisselen van webfonts bij het eerste bezoek (een preload of
  `size-adjust`, voor alle pagina's tegelijk).
- Een chip in de lopende tekst die afbreekt: Tiptap doet het, en
  `VoorafTekst` doet hetzelfde.

De open eindjes staan in `CLAUDE.md` §8, onder golf J.

## Golf K — drie dingen van Nick en de eindjes van golf J (§90, §93, §102, §104, §105 aangevuld)

Nick, 29 september, bij de open punten van golf J: *"On phone the images are
not cards anymore, I want to make sure that in articles on phone the images
are fully visible just like on PC. Not cropped up."* — *"On PC the website now
aligns to the left instead of using the whole screenspace. This doesn't look
great."* — en over de voorpagina van de wiki: *"De soorten is hoverable maar
niet clickable. Ik ben niet zo'n fan van hoe deze UX werkt."* Geen nieuw
nummer, geen migratie, geen verwijderd bestand, geen nieuwe route.

- **De omslag staat op een telefoon heel, in een kaart. Dit draait §104 L5
  (ronde 67) om.** L5 legde de omslag onder 1280 px neer als de liggende
  uitsnede, hooguit 40 % hoog, zodat de eerste zin op het eerste scherm
  stond; de hele foto was één tik weg. Nick wil de foto zien zoals op een
  computer. Nu: de hele foto in een kaart (rand, papier, schaduw van de
  infobox), hooguit de helft van het scherm hoog; een staande foto wordt
  smaller, niet afgesneden. Prijs: bij een staande omslag staat de eerste zin
  op een telefoon onder de vouw (`ronde-67-herstel-lezen` #13 meet nu "vlak
  onder de plaat" in plaats van "boven 700 px"). Het `<img>` draagt de
  opgeslagen breedte en hoogte (`assetSize`), zodat de pagina niet springt als
  de foto binnenkomt — dat was de andere reden voor L5's vaste strook. De
  dubbele tekening van golf J (`landscape === null`, twee `<picture>`s en een
  lege `<source>`) is weg: er is nog maar één vorm.
- **De pagina staat in het midden. Dit draait golf H D5 om.** D5 zette elke
  pagina tegen de zijbalk, zodat de kop niet opzij sprong bij een klik; op een
  breed scherm liet dat rechts een lege strook liggen. Nu `margin: 0 auto`, en
  een brede pagina mag 1440 px worden (was 1200). Om D5's reden niet helemaal
  kwijt te raken zijn de lijsten van het archief (prikborden, tijdlijnen,
  stambomen) brede pagina's geworden, zoals landkaarten en dossiers al waren:
  alles onder *Het archief* deelt één linkerrand. Een smalle pagina (Jij,
  Spelers, Zoeken, de kamer) staat in het midden en springt dus ten opzichte
  van een brede; dat is de prijs, en die is bewust. Onder ±1700 px verandert
  er niets, omdat een brede pagina daar de kolom al vult. Vanaf 1880 px hangt
  *Wie is er?* in de hoek van de kolom in plaats van te zweven: als float
  duwde hij Start (een raster, dus een eigen opmaakcontext) 65 px uit het
  midden. Overwogen en niet gedaan: één kader voor alle pagina's met de smalle
  links daarin (geen sprong, maar precies het "links uitgelijnd" waar Nick
  over klaagde) en alle pagina's even breed (een formulier van 1440 px leest
  niet).
- **De voorpagina van de wiki heeft de tabrij van elke wikipagina. Dit draait
  ronde 67·herstel #16 om.** De rij was daar *Start · Alles · De soorten*, en
  *De soorten* was een ankerlink naar de tegels eronder. Op een computer staan
  die tegels al in beeld, dus de tab lichtte op en deed niets. Een tab die
  geen pagina is, is een raadsel; nu is de rij overal dezelfde (Start, Alles,
  de grootste soorten, *Meer soorten ▾*) en is elke tab een pagina. #16's
  zorg — twintig tabs op drie rijen — bestaat sinds golf H D6 niet meer: de
  rij is één regel met een menu. De tegels blijven de index eronder.
  Overwogen: de rij kort laten en *De soorten* een menu maken; dat zou op de
  voorpagina een vierde vorm van dezelfde rij zijn.
- **Huisraad maken op een telefoon kost 8.** *Aanmaken* plakt onderaan het
  blad (`.sheet-actions-stick`) — alleen in het blad met de winkelvelden. Golf
  J liet het liggen omdat het "elk blad boven een toetsenbord raakt"; door het
  aan de winkelvelden te hangen raakt het geen ander blad.
- **Webfonts: `next/font/local` op de bestanden van `@fontsource`.** Eerst
  alleen een systeemletter op maat in CSS geprobeerd; gemeten deed dat niets,
  en met alle webfonts tegengehouden sprong een artikel nog steeds (0,084). Het
  verspringen kwam van de strip *Wie is er?*, die bij de hydratatie een paar
  pixels smaller werd en als float de hele kolom meenam. Nu: de strip heeft op
  een computer een ondergrens (5,75 rem), en de drie letters komen via
  `next/font/local` uit dezelfde `node_modules/@fontsource/*/files` — dus één
  waarheid, maar met een preload en Nexts eigen systeemletter op maat.
  `@fontsource` blijft in de stapel voor tekens buiten het latijnse deel; dat
  bestand wordt alleen gehaald als zo'n teken er staat. Niet gedaan:
  `font-display: optional` (dan blijft een eerste bezoek op een trage lijn tot
  een herlaadbeurt in Arial staan, want de navigaties daarna zijn in de app).
  Gemeten (koud, 0 en 150 ms): artikel 1440 0,15–0,20 → ≤ 0,021; Start op
  een telefoon 0,24–0,29 → 0.
- **Twee regels op de tijdlijn** (M2, golf I): een naam die niet op één regel
  van 170 px past, krijgt een tagje van twee regels dat twee banen neemt; zijn
  die er niet, dan één regel met het beletselteken, zoals altijd. Ruitclusters
  bleven liggen.
- **Kaartnamen botsen niet** (M3, golf I): `placeLabels` kiest per naam onder,
  rechts, links of boven de kop, of `weg`. De speld beweegt nooit; de naam is
  een `translate`. Een onzichtbare naam vangt geen tik (anders nam hij de tik
  van de speld ernaast), en de knop van een speld zelf ook niet meer: alleen
  de kop en een zichtbare naam.

## Golf L — de tekens (§8, §45, §58, §84, §88, §107 aangevuld)

Nick, 29 september: *"Kun jij alle symbols en shapes en borders indexen en
kijken wat we missen, kijken of we nog wat cools ervan kunnen maken. Also
darkmode prikbord achtergrond is momenteel kaal."* Eerst de index (de 72
iconen op een contactvel op 48, 20 en 16 px, elk glyph in de bron, de tien
randen, de vormen van de vier vlakken), daarna wat eruit volgde. Geen nieuw
nummer, geen migratie (twee seed-tabellen onder één marker), geen verwijderd
bestand, geen nieuwe route.

- **Een icoon wordt opnieuw getekend als het op 16 px iets anders leest.**
  *Prikborden* las als een beeldscherm, *Wiki* als een tekstballon,
  *Tijdlijnen* als een kriebel, *Plank* als een staafgrafiek. De vorm van het
  prikbord is nu wat de site al laat zien: twee punaises en een draad. Niet
  opnieuw getekend wat werkte, ook als het beter kon (`mask`, `web`).
- **D17 dicht door tekens bij te maken, niet door te weigeren.** Golf I liet
  de dubbelen een rapport; de echte oorzaak was dat er voor een kosmische god,
  een taal of een reliek geen teken bestond. Zestien erbij, en de seed
  verhuist zeven soorten — alleen waar het teken nog het meegeleverde is, één
  keer, zoals `seed:round-7-soorten` het deed. `home` (kamer en Huisraad) blijft
  de enige dubbele betekenis, en die is van de kamer, niet van een soort.
- **Draait §58 om: het pantheon deelt geen rand meer.** Ronde 28 gaf de vier
  machten met opzet de rand van de Abnormaliteiten: *één familie*. Op de muur
  betekende dat vijf keer *Gearceerd*, en een god was niet van een
  verschijnsel te onderscheiden zonder te lezen — precies wat een rand moet
  voorkomen (`lib/borders.mjs`: "sorts itself by shape before anyone reads a
  word"). De familie blijft de kern (`PANTHEON_KERN`) en de plek in de
  volgorde; de rand is per macht. Een Keeper die de oude eenheid wil, zet in
  Beheer vier keer *Gearceerd* terug; de marker komt niet terug.
- **Het zegel rechtsboven**, omdat rechtsonder op een prikbordkaart de greep
  zit om te vergroten, en op een dossierkaart wijkt het naast het menu.
- **Het kurk is een laag onder de muur, geen achtergrond van het glas.** Met
  twaalf verlopen op de achtergrond van `.board-viewport` zou elke veeg ze
  opnieuw tekenen als de wereld geen eigen laag heeft; als `::before` met
  `will-change` is het één keer. `isolation: isolate` zodat z −1 onder alles
  in het glas ligt en boven zijn achtergrond. De korrel beweegt niet mee met
  een veeg, zoals de oude tegel ook niet deed.
- **De lamp is een lichtval, geen kleur.** `--cork-lamp` en zijn drie
  broertjes zijn geen tokens in Kleuren (§45): de Keeper kiest het kurk en de
  spikkels, het licht volgt daaruit met `color-mix`. Alleen in de twee
  donkere kiezers aan.
- **Het merk is een watermerk.** Naast de naam zette het *LoW: Land over
  Water Archief* op drie regels en de tagline op twee; ronde 52 meet dat
  *Nieuw artikel* op 1440 × 900 boven de vouw staat. Achter de naam, op 20 %,
  neemt het geen plaats in. In de tab is het het icoontje zolang Beheer → Site
  er geen heeft; het staat buiten de inlog, want de loginpagina heeft ook een
  tab.
- **Niet gedaan**: een eigen `favicon.ico` (sharp schrijft geen ICO; elke
  browser van deze eeuw neemt de SVG), de symbolen in lopende tekst (→, ·,
  ⟦⟧ — dat zijn leestekens, geen iconen), de kaartspelden (een speld van een
  Locatie draagt nog een speld in een speld), en het web, dat zijn vormen per
  soort al heeft (`knotPath`).

## Golf M — Nicks lijst van 29 september (§40, §62, §66, §67, §76, §94, §102, §107 aangevuld; §108 nieuw)

Nick, 29 september, 's avonds: een tabwissel knippert; *Wie is er?* staat op
een breed scherm linksboven en loopt rechts van de rand, en hij wil álle
aanwezigheid rechtsboven en aanklikbaar, ook onder de secties van een
artikel; het prikbord was zijn rij online kwijt, dus daar kon je niemand
roepen; naar een ander toe gaan; op de landkaart konden spelers een speld
niet verschuiven die de Keeper wél kon, kon een speler zonder recht een speld
zetten op een kaart die op *Privé* stond, en zag een ander bij een gekozen
speld er twee; een dubbelklik op de kaart moet het speldblad openen; een
gebeurtenis die je langs een andere sleept, springt terug; wat er aan de
randen van de tijdlijn gebeurt als de tags buiten beeld zijn; zoeken in
Beheer → Gebruikers; samenwerken voelt schokkerig (het prikbord) en mist
vangrails; en op de stamboom: een weggehaalde lijn kan niet terug, *+ kind*
vanaf de lijn tussen twee ouders, en een QOL-pas. Gebouwd in vijf
werkstromen (A de schil en de aanwezigheid, B de landkaart, C de tijdlijn en
Beheer, D de stamboom, E samen). Eén nieuw nummer (§108), geen migratie;
drie bestanden weg (`components/editor/LivePeople.tsx`,
`components/shell/Skeleton.tsx`, `components/shell/skeletonShape.ts`).

**Wat Nick besliste.**

- **Een tabwissel is één wissel: de oude pagina blijft staan tot de nieuwe er
  is, alleen de dunne streep, geen skelet en geen fade.** Dit draait drie
  eerdere keuzes om. Ronde 65 (§102): *"Het skelet is daarom `NavProgress` +
  `Skeleton.tsx`, alleen in de browser."* Ronde 65 (§102): *"**Ronde 68 als
  lichte variant.** Een CSS-animatie op het opnieuw gemounte wortelelement van
  de pagina (`html[data-navigated]`, gezet bij de eerste padwissel)"*.
  Ronde 65·herstel: *"**Een paginanavigatie begint bij opacity 0,6, niet bij
  0.**"* En golf H (h1) gaf de tabpagina's een skelet (T7). Nick zag het
  skelet en de fade samen als een knippering. De reden van 65·b om geen
  `loading.tsx` te hebben blijft staan; het vakje dat meteen antwoordt
  (`NavPending`, `data-pending`) ook.
- ***Wie is er?* staat overal rechtsboven, ook op een tekenvlak en het
  prikbord.** Dit draait ronde 57 om: *"***Wie is er?* alleen op een
  computer, en niet op een tekenvlak.** De kop van een tekenvlak houdt ruimte
  voor de strip zoals die was"*, en de afspraak uit de docblock van
  `LiveStrip` dat *"a page with a strip of its own (a prikbord) turns this one
  off through `LivePage presence={false}`"*. Het prikbord heeft geen eigen rij
  schijfjes meer; de strip van de schil staat er. Een sectie verloor haar
  `LivePeople`-regel om dezelfde reden: één plek voor wie er is.
- **Naar iemand toe gaan is de bestaande deur in de roster, maar dan naar de
  plek zelf.** Regel 76 bouwde op *"if you click on it you get transported to
  the same page"*: een rij ging naar de pagina. Nu landt hij op de camera of
  de sectie, met dezelfde zichtbaarheid: de server hangt een plek alleen aan
  een deur als de kijker hem mag zien (`spotForViewer`), anders is er geen
  plek, geen lege. Een camera wordt aangeboden, niet gedeeld: wie op de deur
  drukt, neemt hem mee in zijn eigen tabblad (regel 20 blijft).
- **Roepen is een uitnodiging met *Ga*, die landt waar wie roept staat**,
  vanaf elke pagina, ook het prikbord. *Kom kijken* en *Ga naar* staan altijd
  in de rij, niet pas bij een hover: een knop die je moet zoeken, bestaat niet.
- **Op de landkaart beslist de Bewerken-knop over elke speld. Dit draait
  fase 4 en ronde 9 om.** Fase 4: *"**Whoever set a pin owns it; everyone may
  set one.** A map with a hundred spelden is a shared thing, and "anyone may
  move anything" would have made it a shared mess."* Ronde 9: *"A landkaart
  is a picture the Keeper hung and a speld belongs to whoever set it"*. En de
  docblock van `viewerCanEditPin`: *"The *edit* dial of the map is
  deliberately not consulted — a speld is not the map."* Nu: wie de kaart mag
  bewerken (`viewerCanEditMap`: Iedereen, Gekozen personen, Privé; een Keeper
  altijd), mag elke speld zetten, verschuiven, herschrijven, van laag
  wisselen, weghalen en terugzetten; wie alleen mag kijken, kijkt. Een speld
  is van wie aan de kaart mag werken, zoals een gebeurtenis op een tijdlijn
  en een kaartje op een muur. De prijs: `edit_mode` begint sinds §40 op
  `'private'`, dus op een kaart waarvan niemand de knop omzette, zetten
  spelers geen spelden meer tot de Keeper hem op *Iedereen* zet. Dat is wat
  de knop zegt, en precies wat Nick zag misgaan.
- **Samen: een zacht slot zolang iemand iets vasthoudt, plus hardening.**
  Dit amendeert drie keuzes, zie *Samen* hieronder.
- **De stamboom: ongedaan maken en opnieuw doen voor lijnen. Dit draait ronde
  31 (§66) en §29 om, alleen voor de stamboom.** Ronde 31: *"13. **Ongedaan
  maken gaat over wat dit scherm bezit.** Plekken, kaartjes, lijnen en wie
  erin staat — nooit een veld op een artikel. Dezelfde redenering als §29's
  op het prikbord: één iemands Ctrl+Z mag niet weghalen wat een ander net
  ergens anders opschreef."* Nick: een weggehaalde lijn kon niet terug. De
  vangrails die §29's zorg overeind houden: een stap stuurt één ref gericht
  terug, nooit een heel veld; langs dezelfde weg (`writeRelation` →
  `updateEntry`), dus poort, spiegel, revisie en voorstel gelden terug; een
  ref die al staat waar hij heen moet is `unchanged` en schrijft niets; een
  eenvaks-koppeling die intussen iemand anders draagt, wordt niet
  overschreven (`replace: false`). Plus een melding *Lijn weggehaald.* met
  *Ongedaan maken*, *+ kind* op de lijn tussen twee ouders, Delete/Esc en de
  rechtermuisknop, slepen om te verbinden, en de bloedlijn die oplicht.

**Wat Claude koos, waar Nick niets zei.**

- **Een venster op de tijdlijn waarvan de tag van het glas is, wordt niet
  getekend** (met een halve tag speling), maar blijft open (`open`,
  `?event=`) en komt terug met zijn tag; zolang neemt hij geen baan. Escape
  en een klik op de kale as sluiten het voorste venster dat je kúnt zien.
- **Beheer → Gebruikers: een zoekvak met de filterknoppen *Alle · Keepers ·
  Uitgeschakeld***, elk met hun telling over de hele lijst, op de
  accountnaam en de karakters. Een rij die niet past, is `hidden`, niet weg
  (§96).

**Samen (§108).**

- **Amendement op fase 3:** *"**Last write still wins on a single card, and
  that is the right answer.** … the fix is not consensus but *sight*"*. Op de
  server nog steeds: er is geen serverslot en de merge beslist. Maar sinds
  golf M is wat een ander sleept ook een beleefd slot in de browser
  (`lib/live/hands.ts`): een druk zegt *{naam} heeft dit vast* en doet niets,
  en bij een gelijkspel wint het kleinste client-id (`winsTie`), op elk
  scherm hetzelfde. Zicht bleek niet genoeg: twee handen pakten het tóch.
- **Amendement op fase 5:** *"**A carried card stays where the hand left it
  until the save has been pulled.**"* Nu: tot het eigen document van de
  ontvanger zegt waar het is, hooguit `SETTLE_MS` (4 s). Loslaten wordt
  meteen gezegd (het laatste dragende frame gaat vóór het lege), en een hand
  die 3 s niets zegt (`HAND_STALE_MS`), heeft losgelaten; een dragende hand
  herhaalt zich daarom elke seconde.
- **Amendement op fase 5:** *"sixteen a second at most"* (sinds §60 al 12,5:
  80 ms). Tijdens een sleep nu 20 per seconde (`POINTER_CARRY_THROTTLE_MS`,
  50 ms), alleen als er iemand kijkt; een kale cursor blijft op 80 ms.
  Gemeten in `golf-m-samen.spec.ts` bij het bouwen: 18,6 frames per seconde,
  mediaan 15 ms per POST.
- **Glijden in plaats van een overgang.** De CSS-overgangen van 70 ms op wat
  een ander draagt (`docs/beweging.md` §6) waren korter dan de afstand tussen
  twee frames: het ding bewoog, stond stil, bewoog. Nu een kritisch gedempte
  veer per ding die de frame-afstand meet (`lib/canvas/follow.ts`); onder
  reduced motion niets.
- **Wat een ander weghaalt, blijft weg.** Een oude Ctrl+Z brengt het niet
  terug (`goneByOthers`, en op de stamboom `revive`: alleen wat deze hand
  met opzet terugzet, tilt een grafsteen op). Wat hier gekozen of open was,
  laat los met een zin.

**Bewust niet gedaan.** De baanwissel van een tag op de tijdlijn glijdt niet
(alleen de gedragen tag); geen e2e voor het slot op de landkaart; verbinden
door te slepen alleen met een muis of pen, niet met een vinger; *Opnieuw
doen* staat niet in de werkbalk van een telefoon; en ongedaan maken van een
*+ kind* haalt het artikel dat die `+` maakte niet weg. Zie CLAUDE.md §8.

## Golf N — de ruimte, en de Keeper is te volgen (§76, §104 en golf L omgekeerd)

Nick, 30 september 's ochtends, na golf M: vier dingen. Hij beantwoordde drie
vragen vooraf (het prikbord, de maat van de tekst, de tabrij); de vierde was
duidelijk. Geen nieuw nummer, geen migratie, geen nieuwe route; nieuw is
`app/ruimte.css`, en **twee bestanden zijn weg** (`components/MeerSoorten.tsx`,
`lib/wiki/tabrij.ts`).

- **Draait ronde 39's `quiet` om: de Keeper is voor een speler een plek.**
  Ronde 39 (§76): *"a speler sees of the Keeper that he is here, and that is
  all — his whereabouts are the shape of tonight's session."* Nick: een
  speler moet de Keeper kunnen volgen, *"unless the keeper is on a page the
  player cannot reach"*. Die uitzondering is precies wat `canWatch` al per
  kijker beslist, dus de Keeper gaat nu door dezelfde regel als iedereen: een
  plek die de speler mag zien, heeft een naam en een deur (met de plek van
  golf M); een Keeperartikel, Beheer, Uitdelen of iets privés is *ergens
  anders*, zonder link. Wat blijft: het aantal andere plekken van de Keeper is
  voor een speler 0 — hoeveel dingen hij tegelijk open heeft, is wél de vorm
  van de avond.
- **Draait golf L's kurk om: een vlak zonder patroon.** *"I can see the
  repeating pattern … looks amateurish."* Golf L had elf tegels met maten die
  niets gemeen hadden, en het oog vond de herhaling toch. Gekozen (Nick):
  *rustig, geen patroon* — boven *kurk maar naadloos* en *papier met
  stippen*. Eén kleur uit het kurk en het papier, een schaduw naar de randen,
  ruis in plaats van tegels. Het kurk van de Keeper (§45) kleurt het vlak nog.
- **Draait §104 L8 (68ch) en de rem-maten om: de tekst vult de kolom.**
  L8 zei, met Butterick en Baymard, 50–75 tekens per regel. Nick koos *de
  volle kolom, overal* boven *vol behalve de lopende tekst* en *een ruimere
  maat*. Op een artikel is de kolom nog steeds de ruimte tussen de wegwijzer
  en de infobox, dus de regel is daar niet eindeloos; op een overzicht en op
  Start loopt hij tot 1440 px. De smalle pagina (`.page`, 900 px) en de
  64 rem-pagina's (spelerspagina, kamer, winkel) zijn mee naar 1440 px: een
  smalle pagina in een brede kolom was dezelfde lege strook.
- **Draait golf H's D6 om: elke soort is een tab.** *"Either show all of them
  at the same time or make it scrollable. Not this half solution."* Gekozen:
  allemaal, brekend over meer rijen (boven één rij die scrolt). D6 had de drie
  rijen juist weggenomen ("130 px, met een onderlijn die per rij afbrak"); die
  onderlijn tekent nu elke tab zelf, met een vulstuk achter de laatste, zodat
  de gekozen tab op elke rij zijn inkeping houdt.
- **Niet gedaan**: een eigen maat voor lopende tekst op een heel breed scherm
  zonder infobox (een overzicht op 1920 px leest nu ±200 tekens per regel;
  dat is gekozen), en een tweede, kleinere tabvorm op de telefoon (daar
  breekt de rij naar vijf of zes rijen; de tabs zijn er iets smaller).


## Golf O — rust: Start, de voordeur van de wiki en de kop van een artikel (§91, §104 omgekeerd; §24, §43 aangevuld)

Nick, 1 oktober, met drie schermafdrukken: *"The home page is too cluttered"*,
*"In the main page in wikis everything below 'De wiki, start, welcome text'
needs to go"*, en een lijst voor de kop van een artikel. Eén werkboom, geen
nieuw nummer, geen migratie, geen verwijderd bestand; nieuw is `app/rust.css`
(na `ruimte.css`).

- **Draait §91's Jij-rij op Start om, en de Start van 5 september.** Start
  is het welkom van de Keeper en drie deuren: *Wiki*, *Dossiers*, *Verras me*
  (`/wiki/willekeurig`). Weg: de Jij-rij (*"there is already a button for it
  in the sidebar"* — *Jouw plek* en de Jij-tab zijn dezelfde deuren), *Sinds
  je laatste bezoek*, *Open dossiers*, *Recente artikelen* (*"'recent' things
  and 'open dossiers' are just not it"*) en de regel met getallen (elk getal
  staat al naast zijn tab). De eerste keer blijft: *Wie ben jij aan tafel?* en
  de route van een Keeper (§106); onder de route staan geen deuren (M8).
  Waarom deze drie: Nick wilde *"some buttons, but way way less"* en wist
  nog niet wat er meer moest staan. De wiki is de deur voor wie leest, de
  dossiers voor wie speelt, en *Verras me* is de enige van de oude Start die
  iets doet wat de zijbalk niet doet. Wat er verder komt, is zijn keuze.
- **Draait §104's leeskamer om.** *Uit het archief*, *Onlangs bijgewerkt* en
  *De soorten* staan niet meer onder het overzicht op `/wiki`; de tabrij (golf
  N: elke soort een tab) en het overzicht zijn de voordeur. *Verras me* staat
  nu op Start en in het palet. De lege staat van een wiki zonder één artikel
  (§106) blijft. `lib/wiki/leeskamer.ts` blijft (`randomEntry` is de kiezer
  van `/wiki/willekeurig`); `UitHetArchief.tsx` heeft geen lezer meer.
- **De kop van een artikel: titel, lead, en dan de tekst.** De soort en de
  dossiers zijn de eerste rijen van *Meer info* (`infoFacts`): *In de wiki*
  (een chip naar de lijst van die soort; niet *Soort*, want Locaties hebben
  een veld dat zo heet, en sinds de vierde pas ook niet *Categorie*, want
  Abnormaliteiten hebben er een) en *Dossier(s)*, met het herkomstdossier eerst. Dat
  waren drie plekken voor twee feiten: de soortchip, de wenkbrauw *Uit:* boven
  de titel (§24) en de rij *In:* onder de knoppen. In Bewerken staat de regel
  van §24/§49 (het vinkje *Dossier voor de naam* en *Kiezen*) bovenaan de
  infobox in plaats van boven de titel. Op een telefoon telt de regel onder de
  kop (`entry-waar`) alleen nog landkaarten en tijdlijnen.
- **Draait §104 L4 om: *Bijgewerkt door* staat in de kop van Geschiedenis**
  (*"move that to the history openable menu"*), als *· laatst door X, 10 uur
  geleden* naast het aantal versies. Dezelfde lezing (de nieuwste versie die
  deze lezer krijgt, het karakter en niet het account), nu op de server in
  `app/(app)/e/[slug]/page.tsx`; `LastEditLine` is weg.
- ***Aan dossier toevoegen* en *Op prikbord prikken* staan alleen in
  Bewerken.** *"you probably add things WHILE in a case or prikbord"*. Niet
  weggehaald, omdat ze de enige weg vanaf het artikel zijn; in Lezen waren het
  de twee grootste knoppen boven de eerste zin. Een lege rij handelingen neemt
  geen ruimte (`.entry-acties:empty`).
- ***Verbindingen* (§43) is in Lezen een icoon naast de naam**
  (`ConnectionsLink as="icon"`, 44 px raakvlak, de naam als `aria-label`). In
  Bewerken is het de knop in de rij, zoals op een tekenvlak (§105).
- **Niet gedaan**: de dode CSS van de Jij-rij, de feed en de leeskamer in
  `globals.css` en `leeskamer.css` is blijven staan (een test leest een regel
  van de Jij-rij), net als de woorden die niemand meer leest (`homeJij*`,
  `wikiRecent*`, `wikiFromArchive`, `wikiKinds`). `UitHetArchief.tsx`
  weghalen is een `git rm` en dus Nicks keuze.

### Golf O, tweede pas (1 oktober, later die ochtend)

- ***Verbindingen* is een rond knopje**: een cirkel van 36 px met een rand
  (`::before`) in een raakvlak van 44 px. *"Kan wel wat meer een knop
  voorstellen."*
- **De zijbalk klapt in en uit** (`lib/zijbalk.ts`). Een knopje rechtsboven in
  de zijbalk klapt hem in; dicht staat er een rail van 3,25 rem met hetzelfde
  teken (`sidebar`, nieuw in `components/Icon.tsx`). De keuze is een koekje
  (`lw-zijbalk`), geen `localStorage`: de layout leest het op de server, dus
  een verversing tekent meteen de goede schil en de pagina schuift niet opzij
  (§106's regel voor wat per browser onthouden wordt). Alleen op een computer;
  een telefoon heeft de tabbalk. Geen sneltoets: niemand vroeg erom, en elke
  letter is al van iets.
- ***Wiki geschiedenis*, `/wiki/geschiedenis`**, de derde tab van de wiki (na
  Start en Alles): *Sinds je laatste bezoek* van de oude Start, als pagina.
  Dezelfde lezing (`recentActivity`, met §46, §101 en §18b), per dag
  (*Vandaag*, *Gisteren*, *Maandag 28 september*) in de tijd van het archief
  (`Europe/Amsterdam`, `lib/wiki/geschiedenis.ts`; een VPS draait op UTC), met
  het uur en een stempeltje *Nieuw* voor wat na je vorige bezoek kwam; 60 per
  stap met *Meer* (`?pagina=`). `geschiedenis` staat in `RESERVED_WIKI_SLUGS`,
  zodat geen soort dat adres kan pakken, en in `PAGE_PLACES` voor *Wie is er?*.
  Daarmee is het eerste punt van *Niet gedaan* hierboven (er is nergens een
  feed) gesloten.

### Golf O, derde pas: de tabrij van de wiki op een telefoon

- **Draait golf N's tabrij op een telefoon om.** *"On phone, the start wiki
  page is very cluttered because that top bar is weirdly stacked and occupies
  80% of my screen."* Golf N liet de rij op elke breedte breken (*"either show
  all of them at the same time or make it scrollable"*); op een telefoon waren
  dat zes tot acht rijen boven de eerste zin. Daar is hij nu één rij die opzij
  scrolt: de andere helft van Nicks eigen keuze toen. `TypeTabs` zet de tabs
  in een `Schuifrij`, zodat de tab waar je op staat in beeld schuift, met de
  vervaagde rand die zegt dat er meer is (`app/rust.css`, 7). Op een computer
  breekt de rij nog, zonder masker. Ook overwogen: de rij onder het overzicht
  zetten (dan is hij weg waar je hem zoekt) en *Soorten ▾* als uitklapper (de
  halve oplossing die Nick in golf N afwees).

### Golf O, vierde pas: twee kanten, en Achternaam weg

- **Een koppelveld zonder rol kan een veld op de andere soort noemen, en dan
  vullen ze elkaar.** *"Lets say Sjaantje worships "God" then "God" should
  also get 'is worshipped by' sjaantje … if it is removed then it is removed
  on both sides."* `FieldDef.inverse` (`lib/db/schema.ts`) is de sleutel van
  het veld aan de andere kant; twee velden die elkaars sleutel noemen, zijn
  een paar. Het is §66's spiegel (`mirrorPlan` → `applyMirror` in
  `updateEntry`), niet een tweede weg: `pairFields` in
  `lib/families/mirror.ts` zoekt het andere veld op sleutel in plaats van op
  rol, en verder gelden dezelfde regels (na de §38-poort, een directe
  `db.update`, geen versie en geen feedregel aan de andere kant, toevoegen in
  het eerste veld, weghalen uit elk). Een rol wint: een veld met een rol
  heeft geen `inverse`. Een veld met één vakje dat al iets anders hield,
  wordt overschreven, en dan verdwijnt de oude waarde ook aan zijn eigen
  andere kant (`dropFromOtherSide`): wie van factie wisselt, staat niet meer
  bij de oude leden. In Beheer is het *Andere kant* onder *Instellen* van een
  koppelveld zonder rol.
- **De paren die er al waren, zijn gekoppeld** (`TWO_SIDED` in
  `lib/entries/tweeKanten.mjs`, marker `seed:golf-o-twee-kanten`): Vereert ↔
  Vereerd door, Dienaar van ↔ Dienaren, Factie ↔ Leden, Familie ↔ Leden,
  Leider ↔ Leidt, Hoofd ↔ Hoofd van, In bezit van ↔ In bezit, Gevonden door ↔
  Gevonden, Maker ↔ Maakte, Gevonden op ↔ Hier gevonden, Laatst gezien bij ↔
  Laatst hier gezien, Huidige locatie ↔ Hier bewaard, Basis ↔ Basis van,
  Thuisbasis ↔ Thuisbasis van, Standplaats ↔ Standplaats van, Leefgebied ↔
  Leefgebied van, Eerste waarneming ↔ Hier voor het eerst gezien, de plek van een
  gebeurtenis ↔ Gebeurtenissen hier, Bevindt zich ↔ Werken hier, Gebied ↔
  Gesproken talen, Talen ↔ Sprekers, Verwant aan ↔ zichzelf, Gevonden op (clue) ↔
  Clues, en de aanwezige onderzoekers van een sessie ↔ Sessies. Waar de
  andere kant nog geen veld had, komt er een bij (nooit voorbij de twintig van
  `cleanFields`), en een veld dat de Keeper al een eigen `inverse` of rol gaf,
  blijft van hem.
- **Wat er al ingevuld stond, krijgt één keer zijn andere kant**
  (`fillOtherSides`): alleen toevoegen, nooit weghalen, en een vakje van één
  dat al iets anders houdt blijft staan. Daarna is `entry_mentions` leeg en
  bouwt de start hem opnieuw (zoals 0036). `seed-wereld` doet hetzelfde aan
  het eind.
- **Een afgeleid blok dat nu een veld herhaalt, staat uit** (*Vereerders*,
  *Dienaren*, de leden van een factie en een familie, *Hier gevonden*, *Laatst
  hier gezien*, *Gevonden aanwijzingen*, *Sprekers*): anders staat dezelfde
  lijst twee keer op de pagina, één keer in *Meer info* en één keer eronder.
  Uit, niet weg: in Beheer zet de Keeper hem met één klik terug.
- **Achternaam is weg uit Personen en Onderzoekers**
  (`seed:golf-o-achternaam-weg`, `dropAchternaam`). *"The achternaam field is
  useless, remove it."* Ronde 33 haalde hem alleen weg als hij leeg was; dit
  archief had er nog waarden in. Het veld gaat, de waarden blijven in de data
  staan (een veld dat je terugzet, brengt zijn waarde mee, zoals Beheer
  belooft). De familie staat in *Familie*.
- **Niet gedaan**: *Ouders/Kinderen/Partner/Broers en zussen* hadden hun
  spiegel al (§66–§67, met een rol) en zijn niet aangeraakt. Een veld dat
  naar een *dossier*, een stamboom of een speler wijst, heeft geen andere kant
  op een artikel.

### Golf O, vijfde pas: verwijderen, Bewerken en de schakelaar na volgen

- **Verwijderen staat alleen in Bewerken.** *"Als lezer moet de knop om een
  artikel te verwijderen niet zichtbaar zijn."* Het blok *Dit artikel
  verwijderen* staat niet meer onder *Beheer van dit artikel* in Lezen; in
  Bewerken wel.
- **Naar de prullenbak vraagt *akkoord*.** *"Moet je ook 'akkoord' typen (niet
  de titel van het artikel)."* Eén woord (`deleteConfirmWord`, door de Keeper
  te hernoemen), hoofdletters en spaties tellen niet (`confirmsBin` in
  `lib/entries/binConfirm.ts`, één vergelijking voor de knop en voor
  `deleteEntryAction`, dat het opnieuw vraagt). *Voorgoed wissen* in Beheer
  vraagt nog steeds de naam: daar komt niets terug. De dossiers, prikborden en
  andere dingen zijn niet veranderd.
- **Draait §22's "het bewerkgezicht is geen recht" om.** *"Je moet niet op
  bewerken kunnen klikken als je in een artikel zit die je niet kan editen."*
  Gevraagd en bevestigd (*Knop weg, geen voorstellen*): wie een artikel niet
  mag bewerken, krijgt geen *Bewerken*, en dus op de pagina van een artikel
  ook geen voorstel meer (`canToggle` vraagt `access.canEdit`). De weg van een
  voorstel op de server is niet aangeraakt; een stamboom en de andere vlakken
  sturen er nog voorstellen langs. De regel *Je kunt dit artikel lezen. Wat je
  verandert gaat als voorstel…* is weg (hij kon niet meer verschijnen).
- **Volgen naar de andere kant zet de schakelaar mee** (bug). *Ga naar* in
  *Wie is er?* is een `<Link>`; liep de speler aan de andere kant, dan zette
  `sideDetour` het koekje om maar bleef de schil van daarvoor staan, met de
  schakelaar op Keeper, en terug kostte twee klikken. Twee fouten:
  `SideSwitched` las `window.location.search` tijdens de render, toen de router
  het nieuwe adres nog niet had geschreven (dus zag hij de landing nooit), en
  een landing via de client houdt de oude layout. Nu leest hij de zoekstring
  van de router, en laadt de kopie in de schil het adres opnieuw als document
  zodra een nieuwe landing `gewisseld=1` draagt (§57: elke oversteek is een
  documentlading). Dat geldt voor elke `<Link>` die onverwacht oversteekt, niet
  alleen voor *Ga naar*.

### De spelerskant leegmaken (1 januari 2027)

- **Eén knop in Beheer → Prullenbak, achter een zin die je overtypt.** Nick
  vroeg een knop die de hele spelerskant leegmaakt, met een dubbele controle.
  De zin is `clearPlayersWord` (*spelerskant leegmaken*, te hernoemen in
  Woorden); `confirmsBin` vergelijkt hem in de browser en opnieuw in
  `clearPlayerSideAction`.
- **Naar de prullenbak, niet voorgoed weg.** §11 blijft staan: vernietigen is
  een tweede besluit, per stuk. `clearPlayerSide` (`lib/admin/clearPlayers.ts`)
  zet alleen `deleted_at`, op alle zeven soorten van §44 tegelijk.
- **Wat blijft**: de Keeperkant, de voorpagina van de wiki, accounts, soorten,
  woorden, kleuren en afbeeldingen. Huisraad en onderzoekers zijn artikelen en
  gaan dus mee, en daarmee de kamers.
- **Wat van de Keeper in een dossier van de spelers hing, wordt los**: een ding
  waarvan het dossier in de prullenbak ligt, kan niemand openen. Het dossier
  terugzetten hangt het niet vanzelf terug.

### Lege velden open, en een andere soort (1 januari 2027)

- **Draait §101's B25 om.** *"'Veld invullen' per artikel mag wel altijd
  zichtbaar, dus niet collapseable."* In Bewerken staat elk veld van de soort
  er, leeg of niet, in de volgorde van de Keeper. De vouw, zijn CSS en zijn
  twee woorden zijn weg. In Lezen blijven lege velden weg, zoals altijd.
- **Een bestaand artikel kan van soort wisselen**: *Soort wijzigen* naast de
  soort in *Meer info*, in Bewerken, voor wie het artikel mag bewerken. Het is
  een gewone save (`typeSlug` in `updateEntry`), dus op een vergrendeld artikel
  wordt het een voorstel en de geschiedenis noemt de wissel.
- **Er gaat niets weg.** Een waarde waar de nieuwe soort geen veld voor heeft,
  blijft in de rij en komt terug met de soort (§38). Het blad noemt die velden
  voordat je drukt, en de pagina stuurt ze niet mee naar de browser.
- **De andere kant van een koppeling blijft staan.** "Bewoners: Jan" op een
  ander artikel is niet onwaar omdat Jan van soort wisselt. Wat na de wissel
  weer een veld heeft, wordt aan de andere kant bijgeschreven, nooit over een
  vakje dat al iets anders houdt (`applyMirror`, `onlyEmpty`).
- **Drie weigeringen** (`assertMayRetype`): van of naar een soort van de Keeper
  doet alleen de Keeper (§80); wat een speler draagt of een kamer heeft, kan
  alleen Onderzoeker worden (anders maakt `mayHoldRoom` een hele soort
  draagbaar); en wat in een kamer of lade ligt, moet daar eerst uit.

### Het lek in de live-gegevens (1 januari 2027)

- **De pagina sneed verborgen namen weg, de API niet.** `GET /api/entries/[id]`
  gaf de bewaarde `{ id, name, slug }` van een koppelveld ongefilterd, dus een
  speler kon de naam van een artikel van de Keeper opvragen via een artikel dat
  hij wel mocht zien. §67 had de tweede lezer van dezelfde waarde overgeslagen.
- **Eén weg naar buiten: `fieldsForReader`** (`lib/entries/derived.ts`), voor de
  pagina en de API. `getEntryFieldsForViewer` geeft geen ruwe `fields` meer.
- **Een *Koppeling naar een stamboom* bewaart ook een naam**, en die ging op de
  pagina én in de API mee. Hij wordt nu per lezer opgezocht
  (`visibleTreeRefs`, `lib/families/visibility.ts`, met de regel van het dossier
  erbij); wie de stamboom niet mag openen, krijgt niets. Een leeg ogend vak
  leegmaken haalt hem niet weg (`keepUnseenRefs`).

### Een naam die dubbel stond na een herstart (1 januari 2027)

- **Nick zag "Eerste Wereldoorlog" na het herladen twee keer als titel.** Een
  kamer (§20, §21) werd uit het archief gevuld, maar die vulling ging pas naar
  `live_docs` als er iemand typte. Na een herstart, of nadat de veger een
  stille kamer had losgelaten, kreeg hij een tweede vulling met andere
  Yjs-id's. Een tab die nog open stond, voegde de zijne daarbij. Het trof elke
  kamer: ook de korte beschrijving, infoboxvelden en lopende tekst.
- **Eén ding, één afstamming.** `loadOrSeed` in `lib/live/docs.ts` bewaart een
  vulling meteen, en `resetRoom`/`resetFieldsInRoom` vergeten de bewaarde
  staat niet meer als er niemand in de kamer is. Het archief blijft de
  waarheid: wat verschilt, wordt bij het openen *in* het document veranderd.
  Alleen iets wat voorgoed weg is, verliest zijn rij (`forgetStoredState`).
- **Bewust niet: dubbele namen in het archief zelf rechtzetten.** Een
  verdubbelde tekst is niet te onderscheiden van een die iemand zo schreef.
- **Na `restore.mjs` is `live_docs` leeg**, dus een tab die over een restore
  heen open blijft, kan nog verdubbelen. Herlaad open tabs na een restore.
