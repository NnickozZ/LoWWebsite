# Dutch glossary for the interface

The whole interface is in Dutch. This is the single list of terms so that every
screen says the same thing.

**Since §11's word list, about sixty of these are the Keeper's to change.**
`lib/words.ts` holds them with the words below as their defaults, and Beheer →
Woorden overrides any of them for one archive. What is written here is therefore
what a screen says *unless a Keeper has said otherwise* — which is why a term
that appears in that file must never also be typed into a component. If a screen
needs a word this glossary covers, it reads it from `useUi().words` (client) or
`getWords()` (server). The rest of this document still governs everything the
word list does not cover, and remains the source for the defaults themselves. Informal `je`, sentence case on buttons and labels,
real ellipsis (…), curly quotes (‘ ’) where the English had them. Comments in
code stay English; database keys, slugs, CSS classes and identifiers never
change.

## Names of things

| English | Dutch | Notes |
|---|---|---|
| LoW: Land over Water Archief | LoW: Land over Water Archief | the archive's name (§88, round 49 — it was *Zeeland Case Files*); a Keeper renames it in Beheer → Site and the browser tab follows |
| Keeper / Keepers | Keeper / Keepers | the role, capitalised, never translated |
| player(s) | speler(s) | |
| investigator(s) (the people) | onderzoeker(s) | |
| entry / entries | artikel / artikelen | *het* artikel — until 5 September 2026 this was *fiche*; the keys in `lib/words.ts` still say `entry` |
| entry type(s) | soort artikel / soorten artikelen | |
| case / case file / cases | dossier / dossiers | *het* dossier |
| case note | dossiernotitie | |
| board / clue board / boards | prikbord / prikborden | *het* prikbord |
| map / maps | landkaart / landkaarten | *de* landkaart; never "kaart", which is a board's card |
| map pin / pins | speld / spelden | on a landkaart; a *punaise* is on a prikbord |
| timeline / timelines | tijdlijn / tijdlijnen | *de* tijdlijn (§32) |
| event / events (on a timeline) | gebeurtenis / gebeurtenissen | a mark on a tijdlijn: an artikel, or a *losse gebeurtenis* that exists only there |
| family tree / family trees | stamboom / stambomen | *de* stamboom (§66); a window onto the kinship that lives on the artikelen |
| loose card / loose cards (in a family tree) | los kaartje / losse kaartjes | *het* kaartje — somebody in a stamboom who has no artikel (yet): "Onbekende vader" (§66) |
| line (in a family tree) | lijn / lijnen | *de* lijn — ouder, kind, partner or verwant (§66); never "draad", which is on a prikbord |
| role (of a link field in a family tree) | rol | Ouder · Kind · Partner · Verwant, set in Beheer → Soorten (§66) |
| overview / portal page (in the wiki) | overzicht / overzichten | *het* overzicht (§75) — een pagina van de wiki die over de wiki gaat: tekst en verwijzingen die de weg wijzen. Wat MediaWiki een *Portal* noemt. Nooit “portaal” of “hoofdpagina” |
| the wiki's front door | de voordeur / het thuisoverzicht | `/wiki` — het ene overzicht met `is_home`; in de tabrij heet het **Start** (§75) |
| the browse list | Alles in de wiki | `/wiki/alles` — de gesorteerde lijst met alle artikelen, tot ronde 38 op `/wiki` (§75) |
| ghost (a relative not in this tree) | schim / schimmen | drawn faint beside the tree with a `+` (§66) |
| character / characters | karakter / karakters | the artikel a player wears (§18) |
| (board) card | kaart | |
| note (on a board) | notitie | |
| photo | foto | |
| pin (bare pin on a board) | punaise | |
| pin head | kop van de punaise | |
| string (red string) | draad | *het* draadje; "de draad" is fine |
| string label | bijschrift | |
| cover / cover picture | afbeelding | "omslag" is too bookish |
| crop | bijsnijden (verb), uitsnede (noun) | |
| tag(s) | tag(s) | stays |
| wiki | wiki | stays |
| revision / history | versie / geschiedenis | |
| backlinks / "Mentioned in" | Genoemd in | |
| Keeper notes | Notities van de Keeper | |
| invite code | uitnodigingscode | |
| audit log | logboek | |
| activity | activiteit | |
| overview | overzicht | |
| border (card border) | rand | |
| section (on an entry) | sectie | §9's revealable blocks |
| the Keeper's side of the archive | Keeperkant | *de* Keeperkant (§44); `keeperSide` in `lib/words.ts`. Sinds §46 geen lijstpagina meer maar een **kant** van het hele archief: elke lijst laat één kant zien |
| turning the archive over | omklappen (de spiegel) | de knop rechtsboven en de sneltoets `k` (§46); `toKeeperSide` / `toPlayerSide` in `lib/words.ts` |
| twin (a page's Keeper face) | Keeperversie / Spelersversie | the two faces of one thing, one button apart (§44); `keeperVersion` / `playerVersion` |
| tie (between a Keeper page and a player-facing one) | touwtje | *het* touwtje; any number, both directions. Not renameable |
| view as a player | kijk als speler | the Keeper's preview through a player's eyes (§44); `asPlayer` |
| colour scheme / palette | kleurschema / palet | four of them (§45); the pane in Beheer is **Kleuren** |
| reveal / revealed to | onthullen / onthuld aan | |
| visibility | zichtbaarheid | |
| locked / to lock | vergrendeld / vergrendelen | |
| review queue | beoordelingswachtrij | |
| pending edit / proposal | voorstel | |
| approve / reject | goedkeuren / afwijzen | |
| trash | prullenbak | |
| restore | terugzetten | put it back where it was |
| export / download everything | export / alles downloaden | |
| site settings | site-instellingen | |
| accent colour | accentkleur | |
| field (on an entry type) | veld / velden | |
| tray (the board's case drawer) | lade | "Uit het dossier" |
| presence (who else is here) | wie er nog meer is | §8's live boards |
| holding a card | een kaart vasthebben | the coloured border round it |
| block (on an entry page) | blok | §11's page builder |
| page builder / the page | De pagina | the block list in the type editor |
| self-filling list | lijst die zichzelf vult | a reverse query, e.g. "Leden" |
| hand-filled list | lijst die je zelf vult | a chosen list, e.g. "Bondgenoten" |
| word list | Woorden | the Beheer pane that renames all of the above |
| infobox (fields and tags beside the text) | Meer info | was *Meer toevoegen*; a card beside the text on a wide screen, folded under the header on anything narrower than 1280 px |
| outline of the page | Op deze pagina | the list that scrolls along beside an artikel |
| the managing foot of an artikel | Beheer van dit artikel | rights, proposals, visibility, Keeper notes, the bin |
| the chosen few on a dossier | toegewezen | "Toegewezen: 3"; an artikel or prikbord says *gekozen personen* |
| welcome text (start page) | welkomsttekst | Beheer → Site |

## Navigation

Home → Start · Cases → Dossiers · Wiki → Wiki · Boards → Prikborden ·
Maps → Landkaarten · Timelines → Tijdlijnen · Family trees → Stambomen ·
Search → Zoeken · You → Jij · Admin → Beheer

**Stambomen** and **Het web** are in the desktop menu only: the phone's tab bar
is full at eight (§66).

Since round 52 (§91) the desktop menu is grouped: **Jouw plek**, **Het archief**
and, for the Keeper only, **Keeper**. *Zoeken* is a box at the top of it rather
than a line, and *Jij* is its last line, with *Instellingen* beside it. On a
phone *Zoeken* is still a tab, and the eighth tab, *Jij*, opens the **Jij-blad**
instead of going to `/you`. See *Ronde 52* at the end of this file.

Admin panes: Gebruikers · Beoordelen · Soorten artikelen · Woorden · Prullenbak ·
Geschiedenis · Site · Export · Logboek

## Buttons and labels

| English | Dutch |
|---|---|
| New entry | Nieuw artikel |
| New (per-type button) | Nieuw |
| Create | Aanmaken |
| Create ‘X’ | ‘X’ aanmaken |
| Create entry (on a board note) | Fiche aanmaken |
| Open entry | Fiche openen |
| Open a case (button and dialog) | Dossier openen |
| Open case (confirm in the dialog) | Openen |
| New board | Nieuw prikbord |
| Pin to board | Op prikbord prikken |
| Add to case | Aan dossier toevoegen |
| Remove from case | Uit dossier halen |
| Add case note / Edit case note | Dossiernotitie toevoegen / bewerken |
| Why this matters here | Waarom dit hier van belang is |
| Options for X | Opties voor X |
| Add cover | Afbeelding toevoegen |
| Cover menu (the button on an artikel that already has a cover; round 51, §90 — it said *Afbeelding*, which is also the camera in the text's own toolbar) | Omslag |
| Replace | Vervangen |
| Crop / Close crop (menu item on the artikel; round 19 — one set of crops per picture, no crop on a dossier's filing or a board card any more) | Bijsnijden / Bijsnijden sluiten |
| Landscape 3:2 / Portrait 3:4 / Square 1:1 (the three crop frames) | Liggend 3:2 / Staand 3:4 / Vierkant 1:1 |
| Crop (noun, the frame's label) | Uitsnede liggend / staand / vierkant |
| Three crops — landscape, portrait and square. Every list, card and knot picks one. Drag to move; scroll to zoom. | Drie uitsneden — liggend, staand en vierkant. Elke lijst, kaart en knoop kiest er een. Sleep om te verschuiven; scrol om te zoomen. |
| … on a touch screen (round 51, §90: the device decides which of the two is shown) | … Sleep om te verschuiven; knijp om te zoomen. |
| Remove | Verwijderen |
| Done | Klaar |
| Cancel | Annuleren |
| Close | Sluiten |
| Save | Opslaan |
| Undo | Ongedaan maken |
| Restore | Terugzetten |
| Fit all | Alles in beeld |
| Zoom in / Zoom out | Inzoomen / Uitzoomen |
| New note | Nieuwe notitie |
| Photo | Foto |
| Pin | Punaise |
| Add photo / Replace photo / Remove photo | Foto toevoegen / Foto vervangen / Foto verwijderen |
| Hide picture / Show picture | Foto verbergen / Foto tonen |
| Remove card / Remove N | Kaart verwijderen / N verwijderen |
| Card border | Rand van de kaart |
| Border: from type (X) | Rand: van soort (X) |
| Border: X | Rand: X |
| String label | Bijschrift |
| String colour | Kleur van de draad |
| Pin label | Label van de punaise |
| Label this pin (optional) | Geef de punaise een label (niet verplicht) |
| Add a card (board search label) | Kaart toevoegen |
| Add an entry, or type a name for a note… | Zoek een artikel, of typ een naam voor een notitie… |
| Add ‘X’ as a note | ‘X’ als notitie toevoegen |
| Sign in | Inloggen |
| Create account | Account aanmaken |
| Log out | Uitloggen |
| Log out everywhere | Overal uitloggen |
| Change password | Wachtwoord wijzigen |
| Name | Naam |
| Password | Wachtwoord |
| Password again | Wachtwoord nogmaals |
| Invite code | Uitnodigingscode |
| Add more → More info (the infobox) | Meer info |
| Remove this entry | Dit artikel verwijderen |
| Sort: recent / Sort: name | Sorteren: recent / Sorteren: op naam |
| Search names, tags and text… | Zoek op naam, tag of tekst… |
| Add anything to this case… | Voeg iets toe aan dit dossier… |
| Search or create X… | Zoek of maak X… |
| Case name | Naam van het dossier |
| Summary | Samenvatting |
| One line: what is being investigated? | Eén regel: wat wordt er onderzocht? |
| Case notes | Dossiernotities |
| What is the working theory? Type @ or [[ to link an entry. | Wat is de werktheorie? Typ @ of [[ om een artikel te koppelen. |
| Assigned investigators / N assigned | Toegewezen onderzoekers / N toegewezen |
| Open to all / Confidential | Voor iedereen / Vertrouwelijk |
| open / cold / closed | open / koud / gesloten |
| Overview / Board / Activity / People | Overzicht / Prikbord / Activiteit / Personen |
| Press n anywhere | Druk overal op n |
| @ or [[ to link | @ of [[ om te koppelen |
| Did you mean… | Bedoel je… |
| Missing (stamp) | Ontbreekt |
| Locked | Vergrendeld |
| Keeper only / Revealed | Alleen voor de Keeper / Onthuld |
| Since you were last here | Sinds je laatste bezoek |
| Earlier | Eerder |
| Recently updated | Onlangs bijgewerkt |
| Nothing pinned yet. | Nog niets geprikt. |
| Double-click to write / Double-tap to write | Dubbelklik om te schrijven / Dubbeltik om te schrijven |
| ~~Rearranging works best on a tablet or desktop.~~ | ~~Verschuiven werkt het best op een tablet of computer.~~ *Weg sinds §99: een vinger draagt een kaart en legt een touwtje.* |
| Saved / Saving… | Opgeslagen / Opslaan… |
| Not saved — check your connection | Niet opgeslagen — controleer je verbinding |
| Sent to the Keeper for review | Naar de Keeper gestuurd ter beoordeling |
| Bold / Italic / Heading / Bullet list / Numbered list / Quote / Link / Image | Vet / Cursief / Kop / Opsomming / Genummerde lijst / Citaat / Koppeling / Afbeelding |

## Live boards (§8)

Almost nothing here is written on screen — presence is drawn, not spelled out —
so this is mostly what a screen reader is told.

| English | Dutch |
|---|---|
| Also on this board: X, Y | Ook op dit prikbord: X, Y |

The word for *prikbord* in that sentence comes from Beheer → Woorden like every
other, so renaming boards to "muren" renames this too.

## The page builder (§11)

| English | Dutch |
|---|---|
| The page | De pagina |
| Fields and tags / Text / Sections / Backlinks / History | Velden en tags / Tekst / Secties / Verwijzingen / Geschiedenis |
| Own list / Self-filling list | Eigen lijst / Lijst die zichzelf vult |
| Add a self-filling list | Lijst die zichzelf vult |
| Add a list you fill yourself | Lijst die je zelf vult |
| Visible / Hidden | Zichtbaar / Verborgen |
| Look in these types (empty = all) | Kijk in deze soorten (leeg = alle) |
| …and collect everything whose field points here | …en verzamel alles waarvan dit veld hiernaar wijst |
| — pick a field — | — kies een veld — |
| Order: by name / recently updated | Volgorde: Op naam / Onlangs bijgewerkt |
| Only these types may go in (empty = anything) | Alleen deze soorten mogen erin (leeg = alles) |
| A line of explanation under the heading (optional) | Regel uitleg onder de kop (niet verplicht) |
| Opens as soon as the entry opens | Staat open zodra het artikel opengaat |
| The words of this type | De woorden van deze soort |
| The question under the title | De vraag onder de titel |
| The line in the big text box | De regel in het grote tekstvak |
| What the ‘new’ button says | Wat de knop ‘nieuw’ zegt |
| What it says when nothing points here | Wat er staat als niets hiernaar verwijst |
| Nothing yet. This list fills itself as soon as an entry points here. | Nog niets. Deze lijst vult zichzelf zodra een artikel hiernaar wijst. |

## The word list (§11)

| English | Dutch |
|---|---|
| Words | Woorden |
| Things in the archive | Dingen in het archief |
| The menu | Het menu |
| Buttons and headings on an entry | Knoppen en koppen op een artikel |
| The tabs in Admin | De tabbladen in Beheer |
| Back on ‘X’ | Terug op ‘X’ |
| Everything is on the default words. | Alles staat op de standaardwoorden. |
| N words differ from the default. | N woorden wijken af van de standaard. |

## The short-description placeholder (§6, now in Dutch)

> Waar kwam je ze tegen, wat was de sfeer, wat was de context van de eerste
> ontmoeting, en hoe zagen ze eruit?

## Card borders (lib/borders.mjs labels)

Plain → Kaal · Photograph → Foto · Heavy rule → Dikke lijn · Warrant card →
Pasje · Map edge → Kaartrand · Evidence tag → Bewijslabel · Hatched →
Gearceerd · Taped → Geplakt · Photo corners → Fotohoekjes · Foxed → Vergeeld

## String colours

red → rood · ink → inkt · blue → blauw · green → groen · gold → goud · violet → paars

## Visibility and sections (§9)

| English | Dutch |
|---|---|
| Visibility and reveals | Zichtbaarheid en onthullingen |
| Who may see this entry | Wie mag dit artikel zien |
| Everyone / Chosen players / Only the Keeper | Iedereen / Gekozen spelers / Alleen de Keeper |
| Revealed to | Onthuld aan |
| Or all at once: | Of in één keer: |
| Sections | Secties |
| Add section | Sectie toevoegen |
| Title of the section | Titel van de sectie |
| Visible to | Zichtbaar voor |
| Locking / Locked / Open to everyone | Vergrendeling / Vergrendeld / Open voor iedereen |

## Rights (§17)

| English | Dutch |
|---|---|
| Rights | Rechten |
| Who may look / Who may edit | Wie mag kijken / Wie mag bewerken |
| Everyone / Chosen people / Private | Iedereen / Gekozen personen / Privé |
| Private / Chosen / Confidential (stamps on lists) | Privé / Gekozen / Vertrouwelijk |
| Public board / Private board | Openbaar prikbord / Privé prikbord |
| Read only | Alleen kijken |
| Lock the rights / Locked — the owner can no longer change this | Rechten vastzetten / Vastgezet — de eigenaar kan dit niet meer veranderen |
| The Keeper has locked the rights of this {thing}. | De Keeper heeft de rechten van {this} vastgezet. |
| You can read this {entry}. What you change goes to the owner as a proposal. | Je kunt dit {artikel} lezen. Wat je verandert gaat als voorstel naar de eigenaar. |
| Sent to the owner as a proposal. | Als voorstel naar de eigenaar gestuurd. |
| Proposals (n) / Accept / Reject | Voorstellen (n) / Overnemen / Afwijzen |
| You may not edit this {case}. | Je mag dit dossier niet bewerken. |

## Characters (§18)

| English | Dutch |
|---|---|
| You play as | Je speelt als |
| As yourself | Als jezelf |
| Your characters | Jouw karakters |
| This is my character | Dit is mijn karakter |
| Play as {name} / Active / This is you now | Speel als {naam} / Actief / Dit ben je nu |
| Your character / One of your characters | Jouw karakter / Een van je karakters |
| Played by {accounts} | Gespeeld door {accounts} |
| Tie a character on | Karakter koppelen |
| Manage characters | Karakters beheren |
| You now play as {name}. | Je speelt nu als {naam}. |
| A Keeper is always the Keeper. | Een Keeper is altijd de Keeper. |
| As Keeper you are the Keeper everywhere. | Als Keeper ben je overal de Keeper. |

## Maps (§19)

| English | Dutch |
|---|---|
| Maps (menu) | Landkaarten |
| Hang a map / Hang | Landkaart ophangen / Ophangen |
| Set a pin | Speld zetten |
| Tap the map where the pin should go. | Tik op de landkaart waar de speld moet komen. |
| Tap the map where {name} belongs. | Tik op de landkaart waar {naam} hoort. |
| What goes here? / Note ‘X’ / ‘X’ as a new entry | Wat komt hier? / Notitie ‘X’ zetten / ‘X’ als nieuw artikel aanmaken |
| Legend / All on / Only my pins / Find a pin… | Legenda / Alles aan / Alleen mijn spelden / Zoek een speld… |
| Zoom out / Zoom in / Fit | Uitzoomen / Inzoomen / Passend maken |
| Drag the pin to move it. | Sleep de speld om hem te verplaatsen. |
| Remove pin / Remove {name} from the map? | Speld weghalen / {naam} van de landkaart halen? |
| ~~This pin is someone else's…~~ | ~~Deze speld is van iemand anders: alleen wie hem zette, of een Keeper, kan hem verplaatsen of weghalen.~~ Weg sinds golf M: de Bewerken-knop van de landkaart beslist over elke speld. |
| You may only look at this map… (golf M, `PIN_NOT_ALLOWED`) | Je mag op deze landkaart alleen kijken; spelden zetten en verschuiven mag wie hem mag bewerken. |
| Set by {name} | Gezet door {naam} |
| On the map: / Put on {map} | Op de landkaart: / Zet op {landkaart} |
| {name} is on {map}. | {naam} staat op {landkaart}. |
| New drawing / Take off the wall | Nieuwe tekening / Van de muur halen |
| Only a Keeper hangs maps. | Alleen een Keeper hangt landkaarten op. |

## Sorting and filtering (§14)

| English | Dutch |
|---|---|
| Sort | Sorteren |
| Last edited / By name / Newest first / Open first / Most entries / Most cards | Laatst bewerkt / Op naam / Nieuwste eerst / Open eerst / Meeste artikelen / Meeste kaarten |
| Keeper's order / Last changed | Volgorde van de Keeper / Laatst veranderd |
| Only: mine / not for everyone / on a map | Alleen: van mij / niet voor iedereen / op een landkaart |
| Status: open / cold / closed | Status: open / koud / gesloten |
| Where I belong / Confidential | Waar ik bij zit / Vertrouwelijk |
| Where: loose / with a case | Waar: los / bij een dossier |
| Private or chosen | Privé of gekozen |
| With my pins | Met mijn spelden |
| Secrecy: for everyone / revealed to chosen / Keeper only | Geheimhouding: voor iedereen / onthuld aan gekozen / alleen de Keeper |
| Clear filters / Clear all / Done | Wis filters / Wis alles / Klaar |
| Filters (the button, with a count badge) | Filters |
| Everything (the first tab of soorten) | Alles |
| Active filter chip | Tag: water × |
| Nothing matches this. Switch a filter off to see more. | Geen dossier voldoet hieraan. Zet een filter uit om meer te zien. |
| Nothing matches these filters. | Niets voldoet aan deze filters. |
| Search in {soort}… / Nothing under {soort} matches that. | Zoek in {soort}… / Niets onder {soort} komt daarmee overeen. |

## The start page and the artikel page (5 September 2026)

| English | Dutch |
|---|---|
| Welcome text on the start page | Welkomsttekst op de startpagina |
| Since your last visit / n more, earlier | Sinds je laatste bezoek / Nog n eerder |
| Edit the welcome text | Welkomsttekst aanpassen |
| Open cases / All cases / Recent entries / See everything | Open dossiers / Alle dossiers / Recente artikelen / Alles bekijken |
| More info (the infobox) | Meer info |
| On this page (the outline) | Op deze pagina |
| Managing this entry | Beheer van dit artikel |
| Legend: fold / unfold / n off / only mine | Legenda inklappen / Legenda uitklappen / n uit / alleen de mijne |
| What goes here? | Wat komt hier? |
| Note ‘X’ — a loose note on the map; type its text on the pin | Notitie ‘X’ zetten — een losse aantekening op de landkaart; de tekst typ je zo op de speld |
| ‘X’ as a new entry — in the wiki and on this spot | ‘X’ als nieuw artikel aanmaken — komt in de wiki én op deze plek |
| Up to 20 MB (a map) / That picture is over the limit of 2 MB. | tot 20 MB / Die afbeelding is groter dan de limiet van 2 MB. — the number is the reader's own ceiling (`ui.uploadLimit`), 2 MB for a speler and 20 MB for a Keeper since Round 11 |
| The file is over what the web server allows… | Het bestand is groter dan de webserver toelaat. Dit is niet de limiet van het archief zelf maar van de webserver ervoor (bij nginx: client_max_body_size). |
| Test the upload limit / n MB on its way / n MB was refused / lets at least n MB through | Uploadlimiet testen / n MB onderweg / n MB werd geweigerd / laat minstens n MB door |
| The archive is not answering right now. Try again shortly. | Het archief antwoordt even niet. Probeer het zo opnieuw. |

## Live (§8, §20)

| English | Dutch |
|---|---|
| live / connecting… / no connection | live / verbinden… / geen verbinding |
| Live: what you type, everyone sees at once | Live: wat je typt ziet iedereen meteen |
| No connection — what you type is kept and sent on later | Geen verbinding — wat je typt wordt bewaard en straks doorgestuurd |
| Also here: … | Ook hier: … |
| Propose a change / Send proposal | Wijziging voorstellen / Voorstel sturen |
| Your own version of the text… | Je eigen versie van de tekst. Wat je stuurt komt als voorstel bij de eigenaar en de Keeper; de tekst hierboven verandert pas als zij het overnemen. |
| You may only read this text. | Je mag deze tekst alleen lezen. |

## Toasts and errors

| English | Dutch |
|---|---|
| Card removed. / N cards removed. | Kaart verwijderd. / N kaarten verwijderd. |
| String removed. | Draad verwijderd. |
| X is not in {case} (a sheet, since §17's polish) | X zit nog niet in {case} |
| File it in the case / Just pin it | Toevoegen aan dossier / Alleen prikken |
| X filed in {case}. | X toegevoegd aan {case}. |
| That did not save. Try again. | Opslaan is niet gelukt. Probeer het opnieuw. |
| That image did not upload. | De afbeelding is niet geüpload. |
| Sign in first. | Log eerst in. |
| Not found | Niet gevonden |
| Give the case a name first. | Geef het dossier eerst een naam. |
| No entry given. | Geen artikel opgegeven. |
| Wrong name or password. | Naam of wachtwoord klopt niet. |
| That invite code is not right. | Die uitnodigingscode klopt niet. |
| That name is taken. | Die naam is al in gebruik. |
| Too many attempts. Try again in fifteen minutes. | Te veel pogingen. Probeer het over een kwartier opnieuw. |

## Relative time (lib/diff.ts)

just now → zojuist · N minutes ago → N minuten geleden (1 → een minuut geleden) ·
N hours ago → N uur geleden · yesterday → gisteren · N days ago → N dagen geleden ·
otherwise a date formatted with `nl-NL`.

## Entry types (seed) — labels and fields

Personen (was *Personages* until 5 September 2026; one word, *personen*,
everywhere) · Onderzoekers · Locaties · Voorwerpen en relieken · Aanwijzingen ·
Abnormaliteiten · Facties · Gebeurtenissen · Overlevering en folklore ·
Sessieverslagen. Field labels and select options are in lib/db/seed.mjs.

## Round 8 — nieuwe woorden op het scherm

| Nederlands | Waar | Wat het is |
|---|---|---|
| **Tabbladen** | knop in de kop van een dossier | Welke soorten dit dossier altijd een tabblad geven, ook als er nog niets in staat. |
| **Automatisch** | in dat blad | De tabbladen volgen wat er in het dossier ligt — de stand waarin elk dossier begint. |
| **Wat een onderzoek oplevert** | in dat blad | De soorten die alleen in een dossier gemaakt worden (voorwerp, aanwijzing), vooraan aangeboden. |
| **Uit dit dossier** | mapje naast een suggestie | Dit artikel ligt al in het dossier waarin je schrijft; daarom staat het bovenaan. |
| **Zonder dossier** | grijs chipje naast een naam | Een artikel dat het dossier voor zijn naam zou dragen en in geen enkel dossier meer ligt. Sinds §49 hangt dat aan het vinkje van het artikel zelf, niet meer aan zijn soort. Beheer → Soorten artikelen houdt de lijst bij. |
| **Uit: …** | boven de titel van een artikel | Het dossier waar dit artikel vandaan komt. Volgt vanzelf mee; een Keeper kan hem vastzetten. |
| **Volgt vanzelf** | in dat menu | De herkomst volgt de dossiers waar het artikel in ligt, in plaats van vast te staan. |
| **Adres (slug)** | Beheer → Soorten artikelen | Het stukje van de URL van een soort (`/wiki/relieken`). Hernoemen verplaatst alles in het archief mee; oude links van buiten breken. |
| **Maak er een artikel van** | speld op een landkaart | Zet een notitie-speld om in een echt artikel, op dezelfde plek. |
| **of plak een afbeelding** | overal waar een foto gevraagd wordt | Ctrl+V (op een Mac Cmd+V) werkt net zo goed als het bestandsvenster. |
| **Lettertype** | Jouw account | Waarin jij het archief leest. Alleen voor jou. |
| **Archief** | Lettertype | De letter van het archief zelf. |
| **Beter leesbaar** | Lettertype | Atkinson Hyperlegible: letters die op elkaar lijken zijn uit elkaar getrokken. |
| **Dyslexie** | Lettertype | OpenDyslexic: elke letter is onderaan verzwaard. |

## Round 9 — tijdlijnen (§32)

| Nederlands | Waar | Wat het is |
|---|---|---|
| **Tijdlijnen** | het menu, negende plek | De plank met tijdlijnen. |
| **Nieuwe tijdlijn** / **Openbare tijdlijn** / **Privé tijdlijn** | de plank | Zoals bij prikborden: iedereen, of alleen jij en de Keepers. |
| **Maak nieuwe tijdlijn voor dit dossier** | tabblad Tijdlijn in een dossier | Een tijdlijn die bij dit dossier hoort. |
| **Gemeten in** — Jaren · Maanden · Dagen · Uren · Minuten · Seconden | nieuwe tijdlijn, en Instellingen | De maat van de as: welke vakjes de datum vraagt, en hoe fijn de as gedeeld is. |
| **Gebeurtenis toevoegen** | de balk boven de tijdlijn | Een artikel uit het archief, een nieuw artikel, of een losse gebeurtenis. |
| **Losse gebeurtenis** | in dat blad | Bestaat alleen op deze tijdlijn; nergens anders naar te verwijzen. |
| **Wanneer** — Jaar, Maand, Dag, Uur, Minuut, Seconde | datumvakjes | Het jaar is genoeg; wat je verder weet vul je in. "Dit wordt: 12 maart 1931". |
| **Wat de tijdlijn erover zegt** | een gebeurtenis | De tekst hoort bij de tijdlijn, niet bij het artikel erachter. |
| **Op de tijdlijn zetten** | de knop onderaan het blad | |
| **Alles tonen** / **Alles inklappen** | de balk | Alle uitklapvensters open, of dicht. Ze beginnen dicht. |
| **Lees verder** | uitklapvenster van een artikel-gebeurtenis | Naar het artikel. |
| **Bewerken** | uitklapvenster | Het blad van de gebeurtenis: naam, tekst, moment, afbeelding. |
| **Sjabloonafbeelding tonen** / **Afbeelding tonen** / **Afbeelding verbergen** | blad van een gebeurtenis, en het camera-knopje | Het kader met het icoon van de soort, of de foto. Zonder foto begint het dicht — ook op een prikbord nu. |
| **Afbeelding kiezen** / **Andere afbeelding** / **Afbeelding weghalen** | losse gebeurtenis | Alleen een losse gebeurtenis heeft een eigen foto; een artikel gebruikt zijn omslag. |
| **Maak er een artikel van** | losse gebeurtenis | Wordt een artikel, op hetzelfde moment. |
| **Van de tijdlijn halen** | blad van een gebeurtenis | Bij een artikel blijft het artikel; een losse gebeurtenis is dan weg. |
| **Instellingen** | de balk | Naam, korte beschrijving, de maat, rechten, en de prullenbak. |
| **Tijdlijn verwijderen** / **In de prullenbak** | Instellingen | Naar de prullenbak, met alles erop; een Keeper zet hem terug. |
| **Op de tijdlijn:** / **Zet op {tijdlijn}** / **Zet op een andere tijdlijn…** | de artikelpagina | Waar dit artikel op een tijdlijn staat, en waar het nog heen kan. |
| **Op tijdlijnen** | Genoemd in | Het kopje boven de tijdlijnen die dit artikel noemen. |
| **Tijdlijn** | prullenbak, en het kaartje op een prikbord | De soort van het ding. |
| **gezet door {naam}** | uitklapvenster | Wie de gebeurtenis zette (§18: het karakter). |


## Ronde 10 — de tekenlaag (§33)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Tekenen** (het potlood) | rechtsonder op een prikbord (op een telefoon linksboven), linksboven op een tijdlijn, linksonder op een landkaart | Zet de tekenmodus aan: slepen tekent nu in plaats van kaarten te verplaatsen of te schuiven. Nogmaals klikken of Esc zet hem uit. |
| **Tekenen uit** | hetzelfde knopje, als hij aan staat | |
| zwart · wit · rood · oranje · geel · groen · blauw · paars | de kleurstippen | De acht kleuren. De laatste keuze wordt onthouden. |
| **Dun** · **Normaal** · **Dik** | de drie stippen | De dikte van de lijn, gemeten op het scherm bij de zoom waarop je tekent; hij groeit en krimpt daarna mee. |
| **Gum** | de werkbalk | Gumt precies wat eronder ligt, ook van anderen. Een gumbeurt is zelf een streek: wat er daarna getekend wordt ligt er weer bovenop. |
| **Laatste streek ongedaan maken** (Ctrl+Z) | de werkbalk | Alleen je eigen streken, alleen die van deze zitting. Buiten de tekenmodus is Ctrl+Z voor de kaarten. |
| **Opslaan…** | de werkbalk | De streek is onderweg naar het archief. |
| **Tekenen toegestaan** | Rechten (prikbord), onder de landkaart, Instellingen (tijdlijn) — alleen Keepers | Uit: niemand kan meer tekenen of gummen; wat er staat blijft staan, voor iedereen. |
| **Tekenlaag wissen** | zelfde plek | Alle streken weg, definitief, na een bevestiging. Staat in het logboek. |
| **Tekenen staat uit op dit onderdeel.** | melding | Iemand probeerde te tekenen terwijl de Keeper het uitgezet had. |
| **De tekenlaag is vol. Vraag een Keeper hem te wissen.** | melding | Tweeduizend streken is de grens; uitgegumde inkt telt mee tot de laag gewist is. |
| **tekenlaag**, **streek**, **potlood**, **gum** | in de tekst van de site | De laag, één lijn erop, en de twee gereedschappen. |

## Ronde 11 — gummen, draden, verkleinen, het volle scherm, de as, en wie er schrijft

### De tekenlaag: drie gummen (§33)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Kleine gum** · **Normale gum** · **Grote gum** | dezelfde drie stippen, als de gum in de hand is | De dikte van de gum (12, 24 en 48 px op het scherm). De stippen zijn dan ringetjes: een stip is inkt die je neerlegt, een ring is inkt die je weghaalt. |
| **Gumdikte** | de naam van dat groepje (voor een schermlezer) | Met het potlood heet hetzelfde groepje **Dikte** en zijn het **Dun · Normaal · Dik**. |

De acht kleuren staan gedempt zolang de gum in de hand is, zodat nooit de vraag
is welk gereedschap je vasthebt. **tekenlaag**, **streek**, **potlood** en
**gum** staan al in ronde 10.

### De draad op een prikbord

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Dikte van de draad** | de balk onderaan het prikbord, bij een gekozen draad | Vier diktes, in bordeenheden — de draad groeit dus mee met de zoom, anders dan een streek. |
| **Dun** · **Normaal** · **Dik** · **Extra dik** | die vier knopjes | 1,5 · 2 · 4 · 6,5. **Normaal** is wat elk prikbord altijd al had. |
| **Soort draad** | ernaast | Hoe de draad getekend wordt. |
| **Vol** · **Streepjes** · **Stippels** · **Dubbel** · **Streep-stip** | dat keuzelijstje | **Dubbel** is twee draden naast elkaar, geen streep uit één draad gesneden. |

De hint *Sleep een uiteinde om het te verplaatsen.* is uit de balk verdwenen:
er stond meer in dan er paste. Slepen kan nog gewoon.

### Uploaden en verkleinen (§30)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **De afbeelding was te groot en is verkleind.** | melding, overal waar een foto gekozen of geplakt wordt | De browser heeft de foto zelf kleiner gemaakt zodat hij past. Eén regel, één keer. |
| **Die afbeelding is groter dan de limiet van {n} MB en werd ook verkleind niet klein genoeg.** | melding | Zelfs de kleinste stap paste niet. |
| **Die afbeelding is groter dan de limiet van {n} MB.** | melding | Ongewijzigd — en wat een GIF of een SVG krijgt, want die worden nooit verkleind. |
| **tot {n} MB** | onder het bestandsveld | 2 MB voor een speler, 20 MB voor een Keeper. |
| **Het archief laat spelers 2 MB en Keepers 20 MB uploaden…** | Beheer → Site → Uploadlimiet testen | De test stuurt 1,5 · 3 · 21 MB en noemt `client_max_body_size 25m;` (bij Apache `LimitRequestBody 26214400`). |

### Het volle scherm: waar dingen dan staan (§34)

Er is niets nieuws te lezen op een landkaart of een tijdlijn — er is minder te
lezen, en dat is de bedoeling. Twee dingen zijn wel verhuisd.

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Tekenen toegestaan** · **Tekenlaag wissen** | op een landkaart: ónder de kaart, bij de andere gereedschappen van de Keeper — je scrollt ernaartoe | Ze zijn gereedschap, geen deel van de kaart. Op een tijdlijn stonden ze altijd al in **Instellingen**, op een prikbord bij **Rechten**. |
| **live** · **verbinden…** · **geen verbinding** | het stipje rechtsboven in de kolom | Op een pagina die één grote kaart of tijdlijn is hangt het in de hoek bóven de kaart in plaats van in de tekst mee te lopen. Alleen het stipje is te zien tot er iets mis is. |

### De tijdlijn: verzetten en een vast moment (§35)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **sleep een {gebeurtenis} om hem te verzetten** | de regel onder de as | Een gebeurtenis schuift over de as en landt op een hele eenheid van zijn eigen precisie. |
| **Wijzig** | het blad van een nieuwe gebeurtenis | Het moment dat je aanwees staat er als één regel; hiermee vraag je de datumvakjes alsnog. |
| **Deze {tijdlijn} speelt op…** | Instellingen, alleen bij een maat fijner dan dagen | Het vaste moment van de tijdlijn. |
| **Geen vast moment** / **Een jaar** / **Een maand** / **Eén dag** | daaronder | Hoeveel van de datum vastligt. Altijd grover dan de maat van de tijdlijn. |
| **Geef een dag op en elke nieuwe {gebeurtenis} vraagt alleen nog het tijdstip.** | uitleg zonder vast moment | |
| **Elke nieuwe {gebeurtenis} begint op dit moment, en de as komt er niet meer vanaf.** | uitleg mét vast moment | Het vaste moment is ook een hek: verder pannen of uitzoomen dan die ene dag kan niet. |
| **De dag staat vast; vul in wat je van het tijdstip weet.** | boven de datumvakjes van een vastgezette tijdlijn | Tegenover *Het jaar is genoeg; wat je verder weet vul je in.* |
| **speelt op {datum}** | de regel onder de as | Waar deze tijdlijn zich afspeelt. |
| **Wanneer speelt deze tijdlijn?** · **Een vast moment heeft een tijdstip én een maat nodig.** · **Onbekende maat voor het vaste moment.** · **Het vaste moment moet grover zijn dan de maat van de tijdlijn.** · **Onbekend vast moment.** | meldingen | De vijf manieren waarop een vast moment geweigerd wordt. |

### Met wie je schrijft (§18b)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Met wie ben je nu aan het schrijven?** | een blad, één keer per browservenster | Alleen onderzoekers staan erin: als jezelf schrijven bestaat niet meer. |
| **Alles wat je in dit venster typt komt op naam van deze onderzoeker. Een ander venster kan een andere kiezen.** | in dat blad | Waarom het per venster gaat. |
| **Je schrijft als** | onder de karakterwissel in het menu, en boven de kleerkast op Jij | Wat er nu op je volgende regel komt te staan. Klik erop om te wisselen. **Sinds ronde 52 (§91)** staat deze regel in het menu en in het Jij-blad alleen nog als dit venster bewust iemand anders koos dan je speelt. Een wissel van *Speel als* neemt de schrijfkeuze mee, dus meestal is het één regel. Op Jij staat hij altijd. |
| **nog niemand** | in die regel | Er is nog niets gekozen én het account draagt niets. |
| **Je hebt nog geen onderzoeker, dus je kunt alleen lezen.** | een blijvende melding bovenaan elke pagina | Voor een speler zonder onderzoeker. De melding wijst de weg naar buiten: maak een artikel en koppel het aan je account. |
| **Je hebt nog geen onderzoeker, dus je kunt hier alleen lezen.** | melding, bij een knop die dicht blijft | Hetzelfde, waar het gebeurt. |
| **Kies eerst met wie je schrijft.** | antwoord van het archief | Het archief weigert een schrijfactie zonder onderzoeker; de browser stelt daarop de vraag hierboven. |
| **{Karakters} beheren** | onderaan dat blad | Naar de kleerkast op Jij. Het woord komt uit Beheer → Woorden. |

De vraag is zelf een blad, en daarom komt hij nooit óver een ander blad heen.
Op **Nieuw artikel** en **Nieuw dossier** wordt eerst gevraagd met wie je
schrijft — alleen die vraag staat dan op het scherm — en pas je antwoord opent
het blad waar je op klikte. Overal waar je gewoon begint te typen komt de vraag
wél over de pagina heen: die pagina staat er daarna nog precies zo bij.
Escape sluit altijd het bovenste blad, en verder niets.

## Ronde 12 — geen nieuwe woorden

Ronde 12 was twee reparaties (de kolommen van een artikel, §25, en inkt die met
de as meegroeit, §33) en heeft **geen enkel woord op het scherm** toegevoegd of
veranderd. Dit staat er zodat de volgende lezer niet hoeft te zoeken.

Twee regels hierboven blijven waar en zijn alleen preciezer geworden: **Meer
info** klapt onder de kop zodra het scherm smaller is dan 1280 px (dat was
1024 px), en **Op deze pagina** staat op een breed scherm nog steeds naast de
tekst — nergens anders meer, want de tweede brede indeling waarin het onder de
afbeelding terugsprong bestaat niet meer.

## Ronde 13 — groter en kleiner, een knop in een dossier, getypte velden, kaarten op kaarten, en wie een onderzoeker uitdeelt

Woorden tussen accolades komen uit **Beheer → Woorden** (`lib/words.ts`) en
staan hier met hun standaardwoord: `{artikel}`, `{dossier}`, `{kaart}`,
`{punaise}`, `{landkaart}`, `{speld}`, `{notitie}`, `{karakter}`, `{Keeper}`.
Wat hieronder tussen sterretjes staat, staat letterlijk zo in de code.

### Een kaartje groter of kleiner maken (§41)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Klein** · **Normaal** · **Groot** · **Extra groot** | de balk onderaan een prikbord, bij één gekozen kaartje | 50% · 100% · 150% · 250%. **Normaal** is wat elk kaartje altijd al had. Het percentage staat in de tooltip: *Groot (150%)*. |
| **Grootte van de {kaart}** / **Grootte van de {punaise}** | de naam van dat groepje (voor een schermlezer) | Het woord komt uit Beheer → Woorden, want dit knopje kiest allebei. |
| **Maak deze {kaart} groter of kleiner** | het hoekje rechtsonder aan het gekozen kaartje (voor een schermlezer) | Het greepje. Op een telefoon is het rijtje hierboven de enige weg: daar staat slepen uit. |
| **Sleep om de grootte te veranderen. Houd Shift ingedrukt voor tussenmaten.** | de tooltip van dat hoekje | De maat springt per vijf procent; met Shift kan alles ertussen. |

Een kaartje groeit vanuit zijn **midden**, dus het blijft staan waar het staat.
Alles op het papier groeit mee — de foto, de kop, de tekst, en ook het randje en
de schaduw. Dat is met opzet (Nicks beslissing): de zoom van het prikbord doet
al hetzelfde met het randje, dus een kaartje op 200% ziet eruit als hetzelfde
kaartje van dichtbij. Een label op een {punaise} wordt niet meer afgekapt: het
loopt door op een tweede regel en de speld wordt naar beneden langer.

### Een nieuw {artikel} in een {dossier}

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Voeg iets toe aan dit dossier…** | het zoekvak bovenaan een dossier, nu op halve breedte | Ongewijzigd, letter voor letter. Dit vak **hangt er iets aan wat al bestaat**. |
| **Nieuw {artikel} in dit {dossier}** | de knop ernaast (op een smal scherm eronder) | Dit **maakt iets wat er nog niet is**, meteen in dit dossier. Je komt uit op het nieuwe artikel zelf. |
| **Voeg een nieuw {artikel} toe aan dit {dossier}** | dezelfde knop, voor een schermlezer | |
| **‘X’ aanmaken** | de laatste regel onder het zoekvak, zodra je typt | Ongewijzigd, en met opzet anders: je typte in het vak op *deze* pagina, dus het nieuwe ding wordt aangehaakt en je blijft hier. |

### Velden met een soort (§38)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Getal** | Beheer → Soorten, het soort van een veld | Een echt getal. Wat geen getal is wordt niet opgeslagen. |
| **Ja/nee** | idem | Een vinkje. Bij het lezen staat er **Ja** als het aan staat, en **niets** als het uit staat — een infobox noemt wat zo is. |
| **Meerkeuze** | idem | Een keuzelijst waar meer dan één antwoord in mag. Haalt de {Keeper} later een keuze weg, dan valt alleen die keuze eruit; de rest blijft staan. |
| **Datum** | idem | Blijft gewoon tekst: *oktober 1934* en *ergens in de zomer* mogen. |
| **Dit lezen we niet als datum. Het blijft staan zoals je het typt, maar op een tijdlijn kunnen we het zo niet zetten.** | een stille regel onder een datumveld | Alleen als het archief er geen moment in herkent. Een hint, nooit een weigering — er gaat niets verloren. |
| **Oude waarden** | Beheer → Soorten, onderaan een soort | Wat er nog in het archief staat onder een veld dat deze soort niet meer heeft. |
| **Deze waarden staan nog in het archief onder een veld dat deze soort niet meer heeft. Ze worden nergens getoond, en zet je het veld terug, dan komen ze weer mee.** | daaronder | Waarom er niets kapotgaat als je een veld weghaalt. |
| **Definitief wissen** | het knopje ernaast, en de bevestiging | De enige weg waarlangs een waarde echt weggaat. |
| **‘X’ definitief wissen?** · **Deze waarde staat nog bij n {artikelen}. Zet je het veld terug, dan komt de waarde nu nog mee. Na dit wissen niet meer — dit kan niet ongedaan worden gemaakt.** | die bevestiging | |
| **Wissen…** | hetzelfde knopje, terwijl het loopt | |

### Landkaarten: rechten, en een {speld} naar een andere {landkaart} (§40, §39)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Rechten** | onder de landkaart, bij de gereedschappen van de {Keeper} | Dezelfde twee knoppen (*Wie mag kijken*, *Wie mag bewerken*) als bij een artikel, een dossier, een prikbord en een tijdlijn. Nieuw: een landkaart had ze nog niet. |
| **Een plattegrond hoeft niet meteen voor iedereen te zijn. Zet *Wie mag kijken* op Privé tot de spelers het huis vinden, en zet hem daarna open.** | daaronder | Elke landkaart die er al hing blijft staan zoals hij stond: *Wie mag kijken* begint op **Iedereen**. |
| **Op de grotere {landkaart}:** | boven de kaart | De landkaart(en) met een {speld} die hierheen wijst — de weg terug omhoog. Wordt afgeleid, dus je stelt hem nergens in. |
| **Een bestaand {artikel} uit de lijst, een andere {landkaart}, een nieuw {artikel} met deze naam, of een losse {notitie}.** | onder *Wat komt hier?* | Vier soorten spelden nu in plaats van drie. |
| **{Landkaart} — de {speld} opent hem** | in dat lijstje | Kies een landkaart en de speld wordt de weg erheen. |
| **{Landkaart} openen** | het blad van zo'n speld | Tikken op de speld opent eerst het blad — *gezet door*, verzetten, weghalen staan daar — en dit knopje is de weg naar beneden. |
| **{Landkaarten}** | de legenda | Alle spelden die naar een landkaart wijzen, in één regel, uit te zetten als elke andere. |
| **De {landkaart} zelf blijft hangen; alleen de {speld} gaat weg.** | bij het weghalen van zo'n speld | Zoals bij een artikelspeld. |
| **Een speld kan niet naar de landkaart wijzen waar hij op staat.** | melding | De enige geweigerde speld. Van A naar B en van B terug naar A mag juist wél: dat is de weg omhoog. |

De naam van zo'n speld is de naam van de landkaart waar hij heen wijst, en wordt
elke keer opnieuw gelezen: hernoemt de {Keeper} de landkaart, dan hernoemt de
speld mee. Spelden naar een {dossier} of een tijdlijn bestaan niet.

### {Karakters} uitdelen (§18c)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Toegewezen {karakters}** | Beheer → Accounts, onder een speler | Wie deze speler mag spelen. Alleen de {Keeper} ziet dit. |
| **— n toegewezen** | achter dat kopje | Hoeveel het er zijn. Staat er niet als het er nog geen zijn. |
| **Speelt hier nu als** | onder de naam in dat lijstje | Welke van hen die speler op dit moment draagt. |
| **Ontkoppelen** | het ✕'je ernaast (*{naam} ontkoppelen van {gebruiker}*) | Alleen hier: op **Jij** staat geen ✕ meer. |
| **Zoek de {artikel} van een {karakter}…** | het zoekvak eronder | Zo deelt de {Keeper} er een uit. |
| **{naam} is toegewezen aan {gebruiker}.** · **{naam} is losgekoppeld van {gebruiker}.** | meldingen | |
| **Je hebt nog geen {karakter} gekoppeld. Je eerste maak je zelf: met de knop ‘{Dit is mijn karakter}’ op een {artikel}, of op je eigen pagina. Daarna koppelt de {Keeper} ze aan je account.** | Jij → de kleerkast, en het blad *Met wie schrijf je?*, alleen zolang je er nog geen hebt | De ene deur die openblijft: je eerste onderzoeker maak je zelf, daarna deelt de {Keeper} uit. Zodra je er één hebt is deze zin weg. |
| **Alleen de Keeper koppelt een karakter aan een account.** · **Alleen voor jezelf, of voor een Keeper.** · **Alleen de Keeper ontkoppelt een karakter van een account.** | meldingen van het archief | De drie weigeringen. |

**Speel als** en **Als jezelf** zijn niet veranderd: welke van je onderzoekers je
draagt blijft van jou, per venster (§18b).

### Weg van het scherm

| Wat | Waar stond het | Waarom |
|---|---|---|
| **Lezen of bewerken** — *Hoe een {artikel} of een {dossier} opengaat als je erop klikt*, met de drie keuzes **Wat bij mij hoort** · **Altijd lezen** · **Altijd bewerken** | Jij (Jouw account) | Iedereen komt nu op **Lezen** binnen, ook een {Keeper}. De knop **Bewerken** / **Lezen** bovenaan een {artikel} of {dossier} doet nog precies wat hij deed; alleen het onthouden is weg. Iets wat je zojuist zelf gemaakt hebt opent nog wel meteen in **Bewerken**. |

### Het web (§43)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Het web** | hoofdmenu (alleen op een groot scherm), en de titel van de pagina | Het archief getekend als wat naar wat verwijst. Zonder middelpunt: alles wat je mag zien. Woord van de {Keeper} (`navWeb`). |
| **Alles wat aan elkaar hangt** | het kopje boven de titel | |
| **Verbindingen** | de knop op een {artikel}, een {dossier}, een {landkaart}, een {prikbord} en een tijdlijn | Opent het web met dát ding in het midden. Woord van de {Keeper} (`connections`). |
| **Zoek een {artikel}, {dossier}, {landkaart}…** · **Ander middelpunt…** | het zoekvak, zonder en met middelpunt | Kies iets en het wordt het middelpunt. |
| **Hele web** | de knop naast het zoekvak | Terug naar alles. |
| **− n +** (*Minder diep* · *Dieper*) | de dieptestapper, alleen met een middelpunt | Hoeveel stappen vanaf het midden, 1 tot 4. |
| **Kolommen** · **Web** | de vorm, alleen met een middelpunt | Links wat hierheen wijst, rechts waar dit heen wijst; of als een los web. Het web is de standaard. |
| **Legenda** | de knop rechts | Twee delen sinds ronde 19: *Wat* (de knopen) en *Hoe* (de lijnen), elk met een vinkje en een telling. |
| **Wat** | het kopje boven het eerste deel van de legenda | Welke soorten knopen meedoen. Een uitgezette knoop is weg, met alles wat er alleen via hem aan hing; het middelpunt zelf blijft altijd staan. |
| **Verzamelingen** | de eerste groep onder *Wat* | {Dossiers}, {prikborden}, {landkaarten} en tijdlijnen, elk met hoeveel er in het web zitten. Klik op de kop en de hele groep gaat aan of uit. |
| **{Artikelen}** | de tweede groep onder *Wat* | Elke soort artikel in het web, met icoon, kleur en telling; een {karakter} telt onder zijn soort. |
| **Hoe** | het kopje boven het tweede deel van de legenda | Elke soort lijn in zijn kleur en streep. |
| **Tussen {artikelen}** · **Met {dossiers}** · **Op {prikborden}** · **Op {landkaarten}** · **Op tijdlijnen** · **Met {karakters}** | de groepen onder *Hoe* | Klik op de kop en de hele groep gaat aan of uit. |
| **genoemd in de tekst** · **relatie met een naam** · **in de infobox** · **in een {sectie}** | de vier lijnen tussen artikelen | Doorgetrokken inkt is de lopende tekst; een streepje is een feit óver het artikel. |
| **in het {dossier}** · **in de aantekeningen** · **{dossier} in de infobox** · **hangt in het {dossier}** | de vier met dossiers (goud) | De laatste is een {prikbord} of tijdlijn dat in een dossier hangt. |
| **{kaart} op het {prikbord}** · **in een {notitie} op het {prikbord}** · **{draad} op het {prikbord}** | de drie op prikborden (rood) | Een draad tussen twee kaarten is een lijn tussen de twee dingen die ze voorstellen, met het prikbord erbij genoemd. |
| **{speld} op de {landkaart}** · **{landkaart} van deze plek** | de twee op landkaarten (blauw) | |
| **{gebeurtenis} op de tijdlijn** | de ene op tijdlijnen (groen), met het moment als detail | |
| **{karakter} op het {dossier}** · **{speler} in de infobox** | de twee met karakters (paars) | De eerste is de toewijzing (§17); de tweede een infoboxveld *Koppeling naar een speler*, getekend als diens karakter. |
| **Losse {notitie}s op {prikborden}** | vinkje onderaan de legenda | Standaard uit: het zijn er veel en ze zeggen weinig. |
| **Altijd zeggen hoe** | vinkje onderaan de legenda | Het woord op élke lijn, in plaats van alleen bij de knoop waar je op staat. |
| **Afbeeldingen tonen** | vinkje onderaan de legenda | De omslag in de knoop (web, de vierkante uitsnede) of naast de naam (kolommen, de staande). Standaard uit. Zoomen kan tot 12× sinds ronde 19; van dichtbij wordt de grotere afbeelding geladen. |
| *(de korte beschrijving)* | het paneel rechts, onder de naam | Wat het ding in één regel is: de korte beschrijving van een {artikel}, de samenvatting van een {dossier}, de omschrijving van een {landkaart} of tijdlijn. Een {prikbord} heeft er geen. Alleen als die er is. |
| **Tussen {artikelen} (n)** · **Met {dossiers} (n)** · **Op {prikborden} (n)** · … | het paneel rechts, bij één gekozen knoop | Elke lijn, gegroepeerd op soort verband (dezelfde groepen als de legenda), met hoe, in de kleur van de lijn. Klik: kiezen; dubbelklik: middelpunt. |
| **→ verwijst naar · ← wijst hierheen · ↔ {draad}** | het pijltje voor elke rij, en de uitleg onderaan het paneel | De richting, gelezen vanaf de gekozen knoop. |
| **Zoek in n verbindingen…** | het paneel, boven de 12 rijen | Filtert op naam en op hoe. |
| **Terug** · **Eerder:** | naast *Hele web*, en de rij chips eronder | Het spoor van middelpunten in dit tabblad, de laatste vijf. Niets wordt bewaard. |
| **Niet in dit web (n)** | onderaan de legenda | De soorten lijnen die hier niet voorkomen, ingeklapt; open het om er toch een uit te zetten. |
| **Zo lees je het web.** | één keer, over de tekening | Klik = kiezen · dubbelklik = middelpunt · scrollen = zoomen · slepen = schuiven · shift-slepen = meer kiezen. Weg na een klik, en onthouden. |
| **n stap** · **n stappen** | de dieptestapper | |
| **Openen** · **Middelpunt** · *In beeld brengen* | de knoppen in het paneel | |
| **n gekozen** · **Op prikbord prikken (n)** · **Leegmaken** | het paneel bij meer dan één | Shift-klik of shift-slepen kiest er meer. |
| **n {kaart}en geprikt op {prikbord}.** · **n {artikelen} zitten nog niet in {dossier}** | melding en vraag na het prikken | Dezelfde vraag als op de muur, één keer voor de hele selectie. |
| **… nog n — dubbelklik** | een gestippelde rij onderaan een kolom | Een kolom houdt op bij veertig; dit is de rest. |
| **Niet alles past op n diep — de rest is weggelaten.** | linksonder in de tekening | Het plafond van 600 knopen. |
| **Dit middelpunt is er niet, of je mag het niet zien.** | boven de tekening | Een adres naar iets dat weg is of verborgen: geen lek, geen lege pagina. |
| **Het hele web is iets voor een groot scherm. Zoek hier iets en je krijgt zijn verbindingen.** | op een telefoon, zonder middelpunt | |
| **Het web wordt gesponnen…** | terwijl het laadt | |

## Ronde 22 — de Keeperkant en de kleuren van het archief (§44, §45)

Woorden tussen accolades komen uit **Beheer → Woorden** (`lib/words.ts`) en
staan hier met hun standaardwoord: `{artikel}`, `{dossier}`, `{prikbord}`,
`{landkaart}`, `{tijdlijn}`, `{Keeper}`, `{speler}`. Vier woorden zijn er deze
ronde bij gekomen — `keeperSide`, `keeperVersion`, `playerVersion` en
`asPlayer` — dus **Keeperkant**, **Keeperversie**, **Spelersversie** en **Kijk
als speler** mogen door de Keeper hernoemd worden en horen nergens hard in een
component te staan. *Touwtje* is geen woord van de Keeper: dat staat vast.

### De Keeperkant (§44)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **{Keeperkant}** | de kop van het blok onderaan elk {artikel}, {dossier}, {prikbord}, {landkaart} en {tijdlijn}, en het stempeltje onder de naam van het archief | De kant van het archief die alleen de Keeper ziet. Eén woord voor alle plekken, want het is één ding. *Ronde 23 (§46) haalde de lijstpagina en het menu-item weg: de Keeperkant is nu het hele archief, van de andere kant gelezen.* |
| ~~**Alles wat alleen jij ziet.**~~ · ~~**Nog niets aan deze kant. Open een {artikel}, {dossier}, {prikbord}, {landkaart} of {tijdlijn} en druk op ‘{Keeperversie} maken’.**~~ | stonden op de lijstpagina `/keeper` | Weg sinds §46: dat adres zet nu alleen de kant en zet je op Start neer. |
| **Deze pagina is van de {Keeper}** | het vinkje in het Keeperkant-blok | Zet dit aan en de pagina bestaat niet meer voor de rest van het archief. |
| **Alleen de {Keeper} ziet deze pagina — in lijsten, in het web, en op het adres zelf.** · **Zet dit aan en de pagina verdwijnt voor iedereen behalve de {Keeper}.** | eronder, aan en uit | *En op het adres zelf* is letterlijk: wie het adres intikt krijgt een 404. |
| **De andere kant blijft staan waar hij stond.** | achter die regel, als deze pagina een {Keeperversie} heeft | |
| **{Keeperversie}** · **{Keeperversie} maken** | de knop bovenaan het blok, op een spelerspagina | De eerste springt naar de Keeperkant van dít ding; de tweede maakt hem. Naam en soort gaan mee, de tekst niet. |
| **{Spelersversie}** | dezelfde knop, op een Keeperpagina | De weg terug naar de kant die de {spelers} zien. |
| ~~**Geen {spelersversie}**~~ | *weg sinds §53* | Stond op een Keeperpagina zonder tegenhanger en deed niets. Er is nog steeds geen knop om er een te *maken*, maar er staat nu wel **Link met bestaande {spelersversie}** — zie ronde 27. |
| **Touwtjes** · **Touwtjes (n)** | de kop in het blok, en het knopje bovenaan | Alles waar deze Keeperpagina over gáát: artikelen, dossiers, prikborden, landkaarten, tijdlijnen. Zoveel als je wilt, beide kanten op. |
| **Waar deze pagina over gaat. Een touwtje is geen recht: wie de andere kant niet mag zien, krijgt hem ook hier niet te zien.** | onder die kop | De hele regel van §44 in één zin. |
| **Nog geen touwtjes.** | als er geen zijn | |
| **Zoek iets om een touwtje aan vast te maken** | het zoekvak eronder (voor een schermlezer) | Dit vak **maakt niets aan** — er is geen ‘… aanmaken’-regel: een touwtje gaat tussen twee dingen die al bestaan. |
| **Touwtje naar *X* losmaken** | het kruisje achter een touwtje (voor een schermlezer) | Losmaken haalt alleen het touwtje weg, nooit de pagina. |
| **{Notities van de Keeper}** | de laatste kop in het blok | Nu op alle vijf de soorten, en samen met de {Keeperversie} **één tekst**. |
| **Eén tekst, gedeeld met *X*.** | eronder, als dit ding een andere kant heeft | Wat je hier typt staat ook op de andere pagina, terwijl je het typt. |
| **Wordt nooit aan {spelers} getoond.** | in het lege notitieveld | |

### Kijken door de ogen van een speler (§44)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **{Kijk als speler}** | in de zijbalk, onder wie je bent en waarmee je schrijft (alleen op een groot scherm, en alleen voor een echte {Keeper}) | Zolang dit aanstaat is de Keeper voor het hele archief een speler: geen Keeperkant, geen Beheer, en schrijven gaat niet. |
| **Je kijkt als {speler}.** *Je ziet nu precies wat de {spelers} zien — niets van de {Keeperkant}, en schrijven gaat niet.* **Stop met kijken als {speler}.** | de balk bovenaan élke pagina zolang het aanstaat | De balk staat in de schil en niet op een pagina, want Beheer gaat zelf niet open zolang je kijkt, en de knop naar de Keeperkant is er dan niet (§46: `/keeper` zet niets en zet je op Start neer). Dit is dus de enige weg terug. |

### Een pagina die er niet is (§44, §40)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **404** · **Deze pagina is er niet.** | de 404-pagina van het archief | Het getal staat er met opzet: het is wat je kunt doorgeven aan iemand anders. |
| **Hij bestaat niet, of hij is niet van jou om te lezen. De rest van het archief staat er nog.** | eronder | Met opzet twee antwoorden in één zin: zou het archief zeggen *je mag dit niet zien*, dan had het al verklapt dat het bestaat. |
| **Naar het begin** · **Zoeken** | de twee knoppen eronder | |

### Kleuren (§45)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Kleuren** | Beheer, het tabblad; en Jij, het kopje onder *Lettertype* | Geen woord van de Keeper: een kleur is een kleur. |
| **Spelers — licht** · **Spelers — donker** · **Keeper — licht** · **Keeper — donker** | de vier tabjes in Beheer → Kleuren | Vier paletten van negentien kleuren. De pagina kiest de kant, de lezer kiest het licht. |
| **Terug naar de kleuren van het archief** | per palet | Zet dit ene palet terug op de kleuren waar het archief mee komt. |
| **Het archief, in deze kleuren** · **Een bijschrift, en een verwijzing ernaast.** · **Stempel** · **Kaart op kurk** | het proefje boven de kleurkiezers | Staat er in de kleuren die je nú kiest, niet in die van de pagina eromheen. |
| **Inkt op papier: n:1. Ruim leesbaar.** | onder het proefje | |
| **Let op: inkt op papier haalt maar n:1. Onder 4.5:1 is gewone tekst voor veel mensen niet meer te lezen — vooral niet op een telefoon buiten. Je kunt het toch opslaan.** | idem, bij te weinig verschil | Een waarschuwing, nooit een weigering. |
| **Papier en inkt** — *De negen kleuren waar elk scherm op staat.* | de eerste groep kleuren | |
| **Het prikbord** — *Alleen het kurk en de kaarten die erop hangen.* | de tweede groep | |
| **Het web** — *De zes kleuren waarin het web zijn lijnen tekent.* | de derde groep | Zes, niet zestien: elke soort lijn in het web hangt aan een van deze zes. |
| **Het papier** · **Papier in de schaduw** · **Papier dat omhoog ligt** · **De inkt** · **Zachte inkt** · **De liniaal** · **De stempel** · **Het draadje** · **Een verwijzing** | de namen van de negen kleuren van *Papier en inkt* | Zoals ze in het archief heten, niet zoals ze in de CSS heten. |
| **Het kurk van een prikbord** · **De spikkels in het kurk** · **Het vlak van een kaart op een prikbord** · **De rand van zo’n kaart** | de vier van *Het prikbord* | |
| **Web: wat de tekst noemt** · **wat op een prikbord hangt** · **wat op een landkaart staat** · **wat in een dossier zit** · **wat op een tijdlijn staat** · **wie het leest en schrijft** | de zes van *Het web* | Dezelfde zes kleuren als de legenda van het web. |
| **In welk licht je het archief leest. Alleen voor jou, op elk apparaat waar je inlogt.** | Jij → Kleuren | |
| **Systeem** — *Wat je apparaat zegt: licht overdag, donker als je telefoon dat ’s avonds omzet.* | het eerste chipje | De standaard, en wat elk scherm vóór deze ronde deed. |
| **Licht** — *Altijd licht papier, wat het apparaat er ook van vindt.* | het tweede | Wie dit kiest houdt het licht, ook al zet de telefoon zichzelf ’s avonds om. |
| **Donker** — *Altijd donker papier — prettig aan tafel bij weinig licht.* | het derde | |
| **De kleuren van de {Keeper} verschijnen vanzelf op de pagina’s die alleen van de {Keeper} zijn — daar hoef je niets voor te kiezen, licht of donker blijft jouw keuze.** | onder de chipjes, voor een {Keeper} | Er is met opzet geen vierde chipje: niemand *kiest* de Keeperkleuren, de pagina brengt ze mee. |
| **De {Keeper} kiest de kleuren van het archief zelf; jij kiest alleen of je ze licht of donker leest.** | dezelfde plek, voor een {speler} | |

## Ronde 23 — de spiegel (§46)

Twee woorden erbij, allebei van de Keeper hernoembaar (`toKeeperSide` en
`toPlayerSide` in `lib/words.ts`). Ze staan op **één** knop, en wat erop staat
is waar hij *heen* gaat — niet waar je nu bent.

### Omklappen: de knop en de sneltoets (§46)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **{Naar de Keeperkant}** | de ronde knop rechtsboven in beeld, met een schildje — op elk scherm dezelfde hoek, buiten het menu om. Alleen een echte {Keeper} ziet hem. Sinds ronde 52 (§91) staat er op een groot scherm een woord naast: **{Keeperkant}** of **{Spelerskant}**, de kant waar hij je heen brengt. Op een telefoon staat hij ook in het Jij-blad | Klapt het hele archief om: elke lijst — Start, Wiki, {Dossiers}, {Prikborden}, {Landkaarten}, {Tijdlijnen}, het web, Zoeken — laat daarna alleen nog de dingen van de {Keeper} zien. |
| **{Naar de spelerskant}** | dezelfde knop, nu met een poppetje | De weg terug: elke lijst laat weer precies zien wat de {spelers} zien. |
| **{Keeperkant}** | het stempeltje onder de naam van het archief, zolang je aan die kant staat | Alleen op een groot scherm: het naambordje staat in de zijbalk, en die heeft een telefoon niet. Op een telefoon zijn de knop en de kleuren het teken. |
| *(geen tekst)* | de toets **k** | Dezelfde knop, vanaf het toetsenbord — naast `n` (nieuw {artikel}) en `/` (zoeken). Doet niets terwijl je in een veld typt of er een blad openstaat. |

Twee dingen die geen woord op het scherm hebben en toch afgesproken zijn:

- **De pagina waar je op staat bepaalt de kant.** Open je vanaf de Keeperkant
  een pagina die de {spelers} ook zien, dan staat die pagina er in de
  spelerskleuren en klapt de rest van het archief mee terug. Andersom net zo.
  Een touwtje mag dus dwars door de spiegel heen.
- **De kant wordt per browser onthouden**, net als *{Kijk als speler}* — de
  laptop op de tafel kan aan de Keeperkant staan terwijl de telefoon in de tent
  aan de spelerskant staat.

## Ronde 24 — vier kleine reparaties (§47)

Geen nieuwe woorden voor de {Keeper} om te hernoemen; wel drie nieuwe zinnetjes
op het scherm, en één ding dat er eindelijk *wel* staat.

### Een kaartje dat zijn {artikel} kwijt is (§47)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Ontbreekt** | het stempeltje op een kaartje op een {prikbord} | Het ding waar dit kaartje voor staat is er niet (meer) — weggegooid, of niet voor jouw ogen. Wat van de twee, zegt het met opzet niet. |
| **{Artikel} opnieuw aanmaken** | onderaan zo'n kaartje, alleen op een muur die je mag bewerken | Schrijft het {artikel} opnieuw, met de naam die het kaartje al onthouden had, en hangt het kaartje meteen aan het nieuwe. Dezelfde weg die een {notitie} altijd al had. |

### Een {prikbord} in een {dossier} hangen, of eruit halen (§47)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Geen {dossier}** | het keuzelijstje in de balk van het {prikbord} | Deze muur hangt los, in geen enkel {dossier}. |
| *(naam van een {dossier})* | hetzelfde lijstje | Hang deze muur in dat {dossier}. Let op: hij staat daarna ook achter de rechten van dat {dossier} — wie het {dossier} niet mag openen, ziet de muur ook niet meer. |
| **Bestaand {prikbord} hierheen halen…** | op het tabblad {Prikbord} van een {dossier}, in de bewerkstand | Hetzelfde, maar vanaf de andere kant: kies een muur die nog nergens in hangt. |
| **Losmaken** | naast elk {prikbord} in dat lijstje | Haalt die muur uit dit {dossier}. De muur zelf blijft staan, met alles erop. |

### En twee dingen zonder tekst

- **De draadjes en de ringen in het web blijven nu onder je hand staan.** Sleep
  je het web opzij, dan schuift de tekening mee in plaats van af te breken bij
  de rand waar je begon.
- **Een {punaise} telt mee in het web.** Een draadje dat via een losse
  {punaise} loopt, was daar eerder helemaal niet te zien; nu is de {punaise}
  een knoop zoals een {notitie} dat is — onder hetzelfde knopje *Notities* in
  de legenda. Zonder label heet hij gewoon *Punaise*.

## Ronde 25 — geboren op een kant, en `@` overal (§48)

Geen nieuwe woorden voor de {Keeper} om te hernoemen — alles hieronder leunt op
woorden die er al zijn ({Keeperkant}, {dossier}, {artikel}). Wel een handvol
nieuwe zinnetjes, en één regel die voortaan in élke maak-sheet staat.

### De kant waarop iets geboren wordt (§48)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Alleen op de {Keeperkant}** | één regel met een vinkje, onderin elke sheet die iets maakt — een {artikel}, een {dossier}, een {prikbord}, een {tijdlijn}, een {landkaart} | Dit nieuwe ding komt op jouw eigen kant van het archief te staan. Alleen zichtbaar voor een {Keeper}; een speler ziet deze regel niet, ook niet uitgegrijsd. Hij staat al aan als je zelf op de {Keeperkant} staat. |
| **De tafel ziet dit niet.** | het zinnetje eronder, als het vinkje aan staat | Wat het aanvinken betekent, in gewone woorden. |
| **Iedereen die het archief mag lezen ziet dit.** | hetzelfde zinnetje, als het vinkje uit staat | Idem, andersom. |
| **{Dossiernaam} is van de {Keeper}.** | hetzelfde zinnetje, als het vinkje aan staat én vastzit | Je maakt dit ín een {dossier} dat van de {Keeper} is. Dan is er niets te kiezen: de naam van dat {dossier} reist met dit ding mee naar elke lijst waarin het staat, dus het blijft aan deze kant. |

En wat er daarnaast gebeurt zonder dat er iets op het scherm staat: haal je een
{dossier} naar de {Keeperkant}, dan gaan de {prikborden} en {tijdlijnen} die
erin hangen mee. Geef je het {dossier} terug aan de tafel, dan blijven ze staan
waar ze staan — teruggeven doe je zelf, met de knop, per ding.

### `@` in elk plat vak (§48)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| *(lijstje met namen)* | zodra je `@` of `[[` typt in de korte beschrijving van een {artikel}, de samenvatting van een {dossier}, een Tekst- of Lange-tekst-veld van de infobox, de vakjes in de maak-sheets en de omschrijving van een {landkaart} | Dezelfde namenlijst die de grote tekst al had. Kiezen zet `[[Naam]]` in het vak; lezend is dat een klikbaar plaatje van de naam. |
| **‘…’ aanmaken** | de laatste rij van dat lijstje | De naam die je typte bestaat nog niet: maak hem hier, zonder het vak te verlaten. In een {dossier} maakt hij hem meteen ín dat {dossier} — en dat is de enige manier waarop een {voorwerp} of een clue gemaakt kan worden. |

### In een {dossier} staan (§48)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **{Nieuw artikel} in dit {dossier}** | de grote knop in het menu, zolang je in een {dossier} bent (op een telefoon: de `+` rechtsonder) | De sheet gaat open *in* dit {dossier}, dus wat je maakt ligt er meteen in (sinds §49 zonder uitzondering, en voor elke soort). Dezelfde `n`-toets doet hetzelfde. |
| ~~**Opbergen in {dossiernaam}**~~ | *weg sinds §49* | Stond in de sheet die een {artikel} maakt. Er valt niets meer te kiezen: wat je in een {dossier} maakt, ligt in dat {dossier}. Het vinkje dat op die plek staat gaat nu over de naam — zie ronde 26. |
| ~~**{Soort} bestaat alleen binnen een {dossier}.**~~ | *weg sinds §49* | Geen enkele soort bestaat nog alleen binnen een {dossier}. |
| **{Naam} zit nog niet in {dossiernaam}** | een sheet, nadat je een naam in de tekst van een {dossier} hebt gezet | De vraag of dit {artikel} ook op een plank van dit {dossier} hoort. Komt niet als het er al in staat, en komt één keer per {artikel} per bezoek. |
| **Alleen noemen** | de nee-knop van die sheet | Laat het bij de vermelding in de tekst. |

## Ronde 26 — het {dossier} voor de naam, de twee kanten, en Families (§49, §50, §51)

Eén nieuw hernoembaar woord ({spelerskant}), één nieuwe soort met zijn velden,
en verder zinnetjes op bestaande woorden.

### Het {dossier} voor de naam (§49)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Zet "{dossiernaam}:" voor de naam** | een vinkje in de sheet die een {artikel} maakt, als die vanuit een {dossier} geopend is — op de plek waar tot ronde 25 *Opbergen in…* stond | Alleen hoe dit ding in lijsten heet. Het staat al aan of uit naar de gewoonte van de soort. |
| **Alleen hoe het in lijsten heet. Het komt hoe dan ook in {dossiernaam} te liggen.** | het zinnetje onder dat vinkje | Zegt dat het vinkje niets met opbergen te maken heeft: wat je hier maakt, ligt hier. |
| **{Dossier} voor de naam** | een vinkje op de pagina van het {artikel} zelf, in de regel die zegt waar het vandaan komt | Zet de naam van dat {dossier} voor de naam van dit {artikel}, overal waar het archief het opsomt — de wiki, Zoeken, de namenlijst. De naam zelf verandert niet. |
| **Uit dit {dossier} halen** | naast elk {dossier} in het keuzelijstje van diezelfde regel, alleen als je dat {dossier} mag bewerken | Haalt dit {artikel} echt van de plank. Het uitzetten van het vinkje hierboven doet dat níét. |
| **Uit {dossiernaam} gehaald.** | melding daarna | Het is eruit; waar het vandaan komt wordt opnieuw bepaald. |
| **Uit dit {dossier} halen lukte niet.** | melding daarna | Meestal: deze hand mag in dat {dossier} niets veranderen. |
| **Standaard het {dossier} voor de naam** / **Standaard geen {dossier} voor de naam** | Beheer → Soorten, een chipje bij de soort | Alleen waar een nieuw {artikel} van deze soort mee begínt. Elk {artikel} zet het daarna op zijn eigen pagina aan of uit. |

En wat er zonder tekst veranderde: **elke soort is weer overal te maken.** De
groene knop op een soortpagina in de wiki is terug voor allemaal, en de sheet
laat niets meer weg.

### Van kant wisselen (§50)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **{spelerskant}** | nieuw woord van de {Keeper} (`playerSide`, standaard *spelerskant*), naast {Keeperkant} | De kant van het archief die de {spelers} zien. Niet te verwarren met *{Naar de spelerskant}* op de knop — dat is waar de knop héén gaat. |
| **Je staat nu aan de {Keeperkant}.** / **Je staat nu aan de {spelerskant}.** | een melding, meteen nadat je een pagina van de andere kant opent | De wissel: het archief is met je meegedraaid. Je hoeft niets te doen; het zegt alleen wat er gebeurd is. |
| **Dat staat aan de andere kant van het archief.** | een melding als een koppeling geweigerd wordt | Je probeert twee dingen aan elkaar te hangen die niet aan dezelfde kant staan — een {artikel} in een {dossier}, een kaartje op een {prikbord}, een {speld} op een {landkaart}, een gebeurtenis op een {tijdlijn}. Zet er eerst één over met de knop. |

Twee dingen zonder tekst op het scherm:

- **De namenlijst onder een tekstvak toont alleen jouw kant.** Sinds deze ronde
  ook de suggesties: typ je `@` aan de {spelerskant}, dan staan de dingen van de
  {Keeper} er niet meer tussen. Hetzelfde geldt voor elk keuzelijstje op een
  pagina, voor "Genoemd in" en voor "Verwijst hierheen".
- **Een {touwtje} en een {tweeling} zijn de uitzondering**, met opzet: die brug
  bestaat juist om de twee kanten te verbinden, en het zoekvak ervan
  (*Zoek iets om een touwtje aan vast te maken*) laat allebei de kanten zien.
  Wat er vóór deze ronde al
  dwars stond blijft staan; alleen nieuwe koppelingen worden geweigerd.

### Families (§51)

Een nieuwe soort, met zijn velden. Alles hernoembaar door de {Keeper} in
Beheer → Soorten, zoals bij elke soort.

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Families** | de wiki, het menu van de soorten, en een eigen tabblad in een {dossier} | Een bloedlijn als ding op zichzelf — geen factie met een achternaam. |
| **Leden** | veld op een familie, en de zelfvullende lijst eronder | Wie er bij de familie hoort. Neemt personen, onderzoekers én abnormaliteiten. De lijst eronder vult zichzelf met iedereen wiens veld *Familie* hierheen wijst, dus je hoeft de band maar aan één kant in te vullen. |
| **Familie** | veld op een persoon, een onderzoeker en een abnormaliteit | De andere kant van diezelfde band. |
| **Hoofd van de familie** | veld op een familie | Eén naam: wie het zegt. |
| **Thuisbasis** | veld op een familie | De plek waar de familie vandaan komt. |
| **Status** | veld op een familie | Keuze uit: *bloeiend* · *tanend* · *vervallen* · *uitgestorven*. |
| **Gesticht in** | veld op een familie | Een datum. |
| **Wapenspreuk** | veld op een familie | Eén regel tekst. |

En de knop die daarvoor nodig was, en die voor élk koppelingsveld geldt:

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Alleen deze soorten mogen erin (leeg = alles)** | Beheer → Soorten, een rij chipjes onder een veld van het type *Koppeling* of *Koppelingen* | Waar dit vak op mag mikken. Meer dan één mag: *Leden* staat op drie soorten tegelijk. Laat je alles uit staan, dan mag alles erin. De eerste die je aanzet telt extra: de regel **‘…’ aanmaken** in het keuzelijstje maakt een {artikel} van díé soort. |

## Ronde 27 — een {prikbord} op een {prikbord}, een {tweeling} die je linkt, chipjes onder het vak, en Talen (§52, §53, §54, §55)

Geen nieuw hernoembaar woord. Eén nieuwe soort met zijn velden, en verder
knoppen en zinnetjes op wat er al stond.

### Een {prikbord} op een {prikbord}, en het touwtje in het niets (§52)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Zoek een {artikel}, landkaart, {dossier}, {prikbord} of {tijdlijn}…** | het zoekvak in de balk van een {prikbord} | Er staat sinds deze ronde ook {prikbord} in: een muur kan op een muur hangen. Dit {prikbord} zelf staat niet in zijn eigen lijst. |
| **{Prikbord}** | het grijze labeltje op zo'n kaartje | Zegt waar het kaartje voor staat, zoals bij een {dossier} of een {tijdlijn}. Klikken opent die muur. |
| *(hetzelfde zoekvak, zwevend)* | naast de plek waar je een {touwtje} in de lege kurk loslaat | Vraagt waar dit spoor naartoe wijst. De speld en het {touwtje} staan er al; wat je kiest wordt díé speld. Escape of ernaast klikken laat de speld gewoon staan — er gaat niets verloren. |
| **‘…’ aanmaken** | alleen in dat zwevende vak, boven *‘…’ als {notitie} toevoegen* | Schrijft het {artikel} en hangt het meteen op. In de balk bovenaan staat deze regel niet: daar zou hij verschijnen vóór de zoekresultaten en zou je hem per ongeluk raken. |

Twee dingen zonder eigen tekst:

- **Een kaartje toont de naam van nu.** Hernoem je een {artikel}, dan verandert
  het kaartje mee — ook in de inspector, in de titel van de vergroting en in de
  alt-tekst van de foto. Alleen een kaartje dat zijn {artikel} kwijt is
  (*Ontbreekt*) toont nog de naam van toen, want daar wordt *opnieuw aanmaken*
  mee gevuld.
- **Het wiel hoort bij de muur.** Scrollen boven de kurk zoomt en neemt de
  pagina niet meer mee; zijwaarts vegen schuift de muur. Hetzelfde in het
  bijsnijdvenster, waar de uitsnede nu pas na een korte stilte wordt opgeslagen
  in plaats van bij elk klikje van het wiel. De laatjes, de inspector en de
  keuzelijstjes scrollen wél gewoon.

### Een {tweeling} maken van twee pagina's die er al zijn (§53)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Link met bestaande {keeperversie}** / **Link met bestaande {spelersversie}** | naast de schakelaar bovenaan, op een pagina die nog geen {tweeling} heeft — aan allebei de kanten | Twee pagina's die allebei al bestaan aan elkaar knopen. Er wordt niets gemaakt en niets gekopieerd. (Op de plek waar aan de {Keeperkant} vroeger het dode zinnetje *Geen spelersversie* stond.) |
| **Zoek de {keeperversie} die al bestaat…** | het zoekvak dat daaronder opengaat | Toont alleen wat geknoopt mág worden: dezelfde soort, de andere kant, en nog vrij. |
| **{Naam} de andere kant van deze pagina maken?** | de vraag daarna, met de knop **Koppelen** | Zegt wat er gebeurt: allebei de pagina's blijven staan, de knop bovenaan springt van nu af tussen de twee heen en weer, en de {Notities van de Keeper} van de twee worden één tekst aan de {Keeperkant}. |
| **— van de andere kant —** | een regel middenin die samengevoegde tekst | Waar de tweede tekst begon. Er wordt niets weggegooid: de tekst van de {Keeper} staat boven, die van de andere kant eronder. |
| **Ontkoppelen** | naast de schakelaar, zodra er een {tweeling} is | Knipt de band door. Allebei de pagina's blijven staan. |
| **{Naam} loskoppelen van deze pagina?** | de vraag daarna | Zegt er meteen bij dat de samengevoegde {Notities van de Keeper} blijven staan waar ze nu staan — ze gaan niet terug. |
| **Een tweeling is twee keer hetzelfde soort ding.** | melding | Je probeert bijvoorbeeld een {dossier} aan een {landkaart} te knopen. Dat is een {touwtje}, geen {tweeling}. |
| **Een tweeling is één pagina van de {Keeper} en één van de {spelers}.** | melding | Allebei de pagina's staan aan dezelfde kant van het archief. Zet er eerst één over. |
| **Een van de twee heeft al een andere kant.** | melding | Elke pagina heeft er hoogstens één. |

En twee dingen die alleen anders staan dan eerst:

- **Alles onder een {landkaart} staat in één blok**, met daarboven één kop:
  **Beheer van deze {landkaart}** — zoals de artikelpagina dat al deed.
- **Het `⋮`-menu op een kaartje in een {dossier} wordt niet meer afgeknipt** en
  is breed genoeg voor *Dossiernotitie bewerken*. Klik ernaast of druk op
  Escape om het te sluiten.

### Chipjes onder het vak dat je typt (§54)

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Verwijst naar** *(gevolgd door chipjes)* | onder elk plat tekstvak waar je een naam in zet: de korte beschrijving van een {artikel}, de samenvatting van een {dossier}, de velden *Tekst* en *Lange tekst* in een infobox, de vakken in de sheets die een {artikel}, een {dossier} of een {landkaart} maken, en de tekst van een kaartje op een {prikbord} | Wat je aan het schrijven bent verwijst naar deze {artikelen}. Klikbaar terwijl je typt. Er staat niets als geen enkele naam een {artikel} blijkt te zijn, en elk {artikel} staat er hoogstens één keer. |

Dit stond al onder de speld- en de gebeurtenissheet; nu onder alle acht.

### Talen (§55)

Een nieuwe soort met zijn velden. Alles hernoembaar door de {Keeper} in
Beheer → Soorten, zoals bij elke soort.

| Op het scherm | Waar | Betekenis |
|---|---|---|
| **Talen** | de wiki en het menu van de soorten | Een taal of een schrift als ding op zichzelf. Géén eigen tabblad in een {dossier}: een taal zoek je op. |
| **Moeilijkheidsgraad** | veld op een taal | Keuze uit: *eenvoudig* · *te doen* · *lastig* · *zeer lastig* · *vrijwel onleesbaar*. Eén schaal voor spreken en lezen samen — op dit eiland lees je een taal net zo vaak van een steen. |
| **Schrift** | veld op een taal | Waarin zij geschreven wordt. Eén regel tekst. |
| **Staat** | veld op een taal | Keuze uit: *levend* · *stervend* · *uitgestorven* · *alleen op schrift*. |
| **Waar gesproken** | veld op een taal | Wijst naar Locaties. Dit is ook het antwoord op "welke talen spreekt men hier?" — een locatie heeft zelf geen Talen-veld. |
| **Verwant aan** | veld op een taal | Wijst naar andere Talen. |
| **Talen** | veld op een persoon, een onderzoeker, een reliek, een abnormaliteit, een factie en een overlevering | Welke talen dit ding spreekt, draagt of waarin het geschreven staat. |
| **Sprekers en geschriften** | een zelfvullende lijst op de pagina van een taal | Alles waarvan het veld *Talen* deze taal noemt — wie haar spreekt, en waar zij geschreven staat. Je vult de band dus maar aan één kant in. |

## Ronde 28 — een chipje ín het vak, de zij-knop, en het pantheon (§56, §57, §58)

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **chipje in het vak** | in de maak-sheets, op een kaartje op de muur, bij een speld en bij een gebeurtenis | Een naam die je noemt wordt meteen een klikbaar chipje, terwijl je typt — niet pas als je op *lezen* klikt (§56). |
| **Verwijst naar** | onder elk plat vak waar je `@` of `[[` kunt typen | De rij klikbare chips onder het vak (§54). In de vakken die live gedeeld worden — de korte beschrijving, de samenvatting, Tekst en Lange tekst — is dit de plek waar de chips staan; daar kan er geen spiegel over het vak, zie §56. *(Weg sinds §92; en sinds §95 tekenen die vier vakken hun chips zelf, zie Ronde 56.)* |
| **Er is geen {spelersversie} van deze pagina — je staat nu aan de {spelerskant}.** | de melding na een omslag | Wat de zij-knop zegt als de pagina waar je stond geen tweeling heeft: je bent wél omgeslagen, maar je landt op de lijst en niet op een andere gedaante van diezelfde pagina (§57). Zonder tweeling-geval is de melding gewoon *Je staat nu aan de {Keeperkant}.* |
| **Geschriften & Kunstwerken** | soort (`werken`, voorheen `lore`) | Schilderijen, tekeningen, beelden, boeken, handschriften, grimoires, toneelstukken, liederen en overleveringen. Het oude adres `/wiki/lore` werkt niet meer. |
| **Soort werk** | veld op een geschrift of kunstwerk | Keuze uit: *schilderij* · *tekening of prent* · *beeld* · *boek* · *handschrift* · *grimoire* · *toneelstuk* · *lied of gedicht* · *overlevering* · *anders*. |
| **Toont of beweert** | veld op een geschrift of kunstwerk | Waar het werk over gaat. Mag naar álles wijzen: een schilderij toont een plek, een grimoire beweert iets over een god. |
| **Kosmische Goden** | soort | De groten die niet van hier zijn. Eigen velden: **Toestand** (*sluimerend* · *half wakker* · *ontwaakt* · *vertrokken* · *onbekend*) en **Verblijfplaats**. |
| **Aardse Goden** | soort | Wat aan een plek vastzit — dat is het verschil met de rest. Eigen velden: **Standplaats** (→ Locaties) en **Wat men offert**. |
| **Eldritch Entiteiten** | soort | Eigen velden: **Verschijningsvorm** en **Gevaar** (*te mijden* · *dodelijk* · *verstandverbijsterend* · *onbekend*). |
| **Bovennatuurlijke wezens** | soort | Eigen velden: **Aard** (*spook* · *gedaanteverwisselaar* · *huisgeest* · *zeewezen* · *duivels* · *onbekend*) en **Leefgebied** (→ Locaties). |
| **Titels en bijnamen · Domein · Vereerd door · Tekens en voortekenen · Talen · Dienaar van** | velden op alle vier de pantheon-soorten | De gedeelde kern. **Vereerd door** wijst naar Facties, Personen en Onderzoekers — facties vooraan, want een cult is een factie. |
| **Dienaar van** | veld op de vier pantheon-soorten én op een abnormaliteit | Wie deze dient. Je vult de band aan één kant in: aan de kant van de meester verschijnt vanzelf de lijst **Dienaren**. |
| **Dienaren** | een zelfvullende lijst op de pagina van een god of entiteit | Alles waarvan het veld *Dienaar van* deze noemt. |
| **Vereert** | veld op een persoon, een onderzoeker en een factie | De andere kant van *Vereerd door*. |

## Ronde 29 — de co-op pass (§59–§62)

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Iemand anders heeft dit ondertussen veranderd.** | het blad van een {gebeurtenis} en het blad Instellingen van een tijdlijn, boven de knop | Eén grijze regel, geen dialoog. Alleen bij een vakje dat jij zelf hebt aangepast; wat je niet aanraakte volgt vanzelf het archief (§62). |
| **Deze {gebeurtenis} is weggehaald.** | het blad van een gebeurtenis die iemand anders van de as haalde | Het blad houdt de naam die het had en zegt wat er gebeurd is, in plaats van te verdwijnen. Eén knop: *Sluiten* (§62). |
| **Deze gebeurtenis bestaat niet meer.** | melding van de server, bij opslaan of weghalen | Het antwoord op iets wat er niet meer is — en niet meer het misleidende "mag niet" (§62). |
| **De maat van deze tijdlijn is veranderd.** | melding | Iemand anders zette de maat of het vaste moment om; je eigen beeld blijft staan waar het stond (§62). |
| **Houd de as ingedrukt om hier een {gebeurtenis} te zetten** | de regel onder de as én de lege as, alleen op een telefoon | De telefoon heeft geen dubbelklik, dus een lange druk (een halve seconde) doet hetzelfde. Op een computer staat er nog steeds *Dubbelklik op de as* (§62). |
| **+n** | een chipje op de as | Zoveel {gebeurtenissen} passen hier niet naast elkaar. Klikken zoomt in op precies dat stukje as (§62). |
| *(toetsen op de as)* | de as zelf is aan te tikken met Tab | Pijltjes schuiven (met Shift sneller), **+** en **−** zoomen, **0** toont alles, **Esc** sluit het laatst geopende venster (§62). |
| **Even stil — deze tab is op de achtergrond; de lijn komt terug zodra je kijkt** | de tooltip van het bolletje op de live-strip | Een tab waar niemand naar kijkt geeft na vijfenveertig seconden zijn lijn terug; hij komt vanzelf terug met alles wat je gemist hebt. Er staat géén woord naast het bolletje: *geen verbinding* is voor een lijn die stuk is, en deze is dat niet (§60). |
| **Niet opgeslagen — controleer je verbinding** | de opslagstrip van een prikbord | Het enige geval waarin de verbinding de schuld krijgt: er antwoordde helemaal niets. Het prikbord probeert het vanzelf opnieuw (§61). |
| **Niet opgeslagen — het archief antwoordde niet.** | de opslagstrip van een prikbord | Het archief antwoordde wél, maar slecht. Wordt vanzelf opnieuw geprobeerd (§61). |
| **Niet opgeslagen — die kaart mocht hier niet hangen.** | de opslagstrip van een prikbord | Eén of meer kaarten zijn geweigerd (meestal §50: *Dat staat aan de andere kant van het archief.*). Die gaan van de muur, de rest wordt gewoon bewaard (§61). |
| **Niet opgeslagen — het archief nam dit niet aan.** · **Niet opgeslagen — log eerst in.** | de opslagstrip van een prikbord | Een reden die niet met wachten overgaat. Het staat er met de zin van het archief zelf erachter als het er een gaf (§61). |

## Ronde 30 — de voordeur, de wachtende punaise, en de geschiedenis (§63–§65)

De zinnen op het inlog- en inschrijfformulier waren de laatste Engelse hoek van
het archief. Ze staan nu in `lib/auth/rules.mjs` en `lib/auth/username.mjs`,
twee bestanden die niets importeren, zodat de browser ze kan stellen zonder de
server te vragen — en een te kort wachtwoord dus niets anders meer weggooit.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Nog geen account?** | de kop van het paneel onder het inlogformulier | De tweede deur. Stond er als *Nieuw hier?* in grijze kleine letters onderaan; het is nu een kop boven een knop (§63). |
| **Registreer je nu** | de knop in dat paneel, over de volle breedte | Bewust géén `btn-primary`: het rode stempel op die pagina is *Inloggen*. Dit valt op door zijn vorm (§63). |
| **Je hebt de uitnodigingscode van je Keeper nodig — die staat in je uitnodiging.** | onder die knop | De enige voorwaarde, vóór de klik in plaats van erna (§63). |
| **Minstens 8 tekens.** | onder het wachtwoordvakje bij inschrijven | De regel hardop, vóór hij gebroken kan worden. Hij was alleen te vinden door hem te breken (§63). |
| **Een wachtwoord is minstens 8 tekens lang.** | onder het wachtwoordvakje | Was *"Use at least 8 characters."* (§63). |
| **Een naam is minstens 2 tekens lang.** · **Een naam is hoogstens 32 tekens lang.** · **Alleen letters, cijfers, spaties, streepjes en apostrofs.** | onder het naamvakje | Waren Engels (§63). |
| **Vul de uitnodigingscode van je Keeper in.** · **Vul je naam in.** · **Vul je wachtwoord in.** | onder het betreffende vakje | `noValidate` staat aan, dus een leeg vakje krijgt deze zin op dezelfde plek als elke andere in plaats van een bel in de taal van de browser (§63). |
| **Geen verbinding met het archief. Probeer het opnieuw.** | onder de knop | Het enige geval waarin er niets geantwoord werd. Stond er eerder helemaal niet: een verzending zonder verbinding gaf een foutpagina (§63). |
| *(waar de zin staat)* | onder het vakje waar hij over gaat | Een reden die van één vakje is staat eronder en de cursor springt erheen. Een reden die van geen enkel vakje is — een snelheidslimiet, een archief dat nog niet ingericht is — staat onder de knop en verplaatst de cursor niet (§63). |
| **Zoek wat er aan de {draad} komt…** | de plaatshouder van het zoekvakje boven een prikbord, zolang er een kale punaise aan een draad wacht | Zegt dat je keuze niet in het midden van het beeld landt maar aan die draad. In de plaatshouder en niet als regel eronder, want niets in die balk dat aan en uit kan mag ruimte innemen — dat schoof de hele muur omlaag (§64). |
| **Aangelegd** | de eerste regel in de geschiedenis van een artikel | De enige versie waar niets vóór staat (§65). |
| **Naam · Soort · Eerste regel · Tekst · Tags · Omslag · Uitsnede · Zichtbaar voor · Keeper-aantekeningen** | de regels onder een versie in de geschiedenis | De zelfstandige naamwoorden van wat een versie veranderde; de velden van de infobox staan ertussen onder hun eigen naam, in de volgorde van de soort (§65). |
| **ingevuld: “…”** · **leeggemaakt** · **bijgewerkt** · **gewijzigd** · **“oud” → “nieuw”** | achter zo'n naamwoord | Wat ermee gebeurde. Een *Lange tekst* wordt nooit geciteerd (*bijgewerkt*), en een koppeling nooit genoemd maar geteld (**2 erbij, 1 eraf**) — die houdt ids, en een id naar een naam oplossen zou een artikel verklappen dat het archief misschien dichthoudt (§65, regel 7). |
| **3 regels erbij, 1 regel eraf** · **12 woorden erbij** · **regels verplaatst** | achter *Tekst* | Hoeveel er aan de lopende tekst bewoog. De echte diff staat één klik verderop, achter *Bekijken* (§65). |
| **en nog 3 dingen** | onder een versie die er meer dan acht veranderde | Eén opslag kan een hele infobox invullen; twintig regels onder één versie begraven de tien versies eronder (§65). |
| **Deze versie is geschreven toen dit {artikel} op de {Keeperkant} stond. Wat er toen in stond, staat er niet meer en is niet van jou om terug te lezen.** | in plaats van de vergelijking, achter *Bekijken* | Een artikel mag een verleden hebben dat niet van iedereen is (regel 7, §9). Een Keeper ziet het wel (§65). |
| **teruggezet** | de notitie op een versie in de geschiedenis | Nieuw naast *voor het terugzetten*: de momentopname van wat het terugzetten opleverde, zodat de keten sluit en de bovenste regel zegt wat het terugzetten deed (§65). |
| **Verslagdatum** | het datumveld op een Sessierapport | Was *Gespeeld op*, het enige veld op dat soort dat over de tafel ging in plaats van over de wereld. Alleen hernoemd waar het label nog het geleverde was; een Keeper die het zelf al anders noemde houdt zijn woord (§11). |

## Ronde 31 — de stamboom (§66)

*stamboom*, *stambomen* en *los kaartje* zijn hernoembare woorden
(`familyTree`, `familyTreePlural`, `looseCard`, `treeLine` in `lib/words.ts`),
dus overal waar hieronder **{stamboom}** of **{los kaartje}** staat, staat op het
scherm het woord dat de Keeper gekozen heeft. Ook *artikel* en *dossier* in deze
zinnen komen uit die lijst.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Stambomen** | het menu (alleen op een computer), de kop van de plank, en in de legenda van het web onder *Wat* én als groep onder *Hoe* | De tabbalk van een telefoon zit vol bij acht, dus daar kom je in een boom via een dossier, via *Genoemd in* of via de teller op Start (§66). |
| **Wie van wie afstamt** | het regeltje (`.eyebrow`) boven de kop van de plank | Wat een stamboom is, in vier woorden (§66). |
| **In stambomen** | het kopje in *Genoemd in* op een artikel | Alleen de **leden** worden geteld: de lijnen ertussen zijn velden op die artikelen en staan al onder *In artikelen* (§66). |
| **Stamboom** | het tabblad in een dossier, de soortnaam in de prullenbak, en de rij die een kaart op een prikbord aanwijst | Overal hetzelfde woord (`words.familyTree`), want het is overal hetzelfde ding (§66). |
| **Nieuwe {stamboom}** · **Maak nieuwe {stamboom} voor dit {dossier}** | de knop op de plank en die in een dossier | Dezelfde knop; de tweede weet in welke lade hij hangt (§66). |
| **Naam** · **Waar gaat het over?** · **Eén regel, om hem terug te vinden** · **bijv. Het huis Den Hollander** | het blad *Nieuwe stamboom* | Het blad van een prikbord, met één zin erbij (§66). |
| **Wie familie van wie is staat op de {artikelen} zelf, in velden als Ouders en Partner. Een {stamboom} tekent wat daar staat.** | onderaan datzelfde blad | De hele regel §66 in twee zinnen, op het moment dat iemand voor het eerst een boom maakt. |
| **Openbare {stamboom}** · **Privé {stamboom}** · **{Stamboom} aanmaken** | de knoppen onder dat blad | Zoals bij een prikbord en een tijdlijn; in een dossier is er maar één knop (§66). |
| **Los** · **Bij een {dossier}** · **Van mij** · **Privé of gekozen personen** | de filters op de plank | Die van de tijdlijnenplank, letterlijk (§66). |
| **Laatst veranderd** · **Op naam** · **Nieuwste eerst** | de sorteringen op de plank | Er is met opzet géén *meeste personen*: dat aantal is per lezer (§66). |
| **{n} personen** · **1 persoon** | onder de naam van een boom op de plank | Alleen de leden die *jij* mag zien. Een plank die "12" zegt over een boom met elf geheimen telt de geheimen hardop (§66). |
| **Nog geen {stambomen}. Maak er een, of open een {dossier} en begin daar.** · **Geen {stamboom} die hieraan voldoet.** | de lege plank, met en zonder filter | (§66) |
| **Nog geen stamboom.** · **Bestaande {stamboom} hierheen halen…** · **Losmaken** | het tabblad *Stamboom* in een dossier | Dezelfde drie als bij het prikbord (§47, §66). |
| **maakte stamboom …** · **werkte aan stamboom** · **verwijderde stamboom** · **hing stamboom … in dit {dossier}** · **haalde stamboom … uit dit {dossier}** · **maakte een artikel van een los kaartje:** | de activiteit onder een dossier en op Start | *werkte aan stamboom* wordt afgeknepen tot één regel per boom per persoon per minuut (§66). |
| **Naam van de {stamboom}** | de onzichtbare naam van het invulvak dat de kop van de pagina *is* | De naam staat niet in de werkbalk maar in de §34-kop zelf (`TreeTitle`): wie mag bewerken typt erin, blur of Enter slaat op, Escape zet hem terug. Wie niet mag bewerken ziet gewone letters (§66). |
| **Alleen kijken** | een chipje in de werkbalk | De balk staat er ook voor wie niet mag bewerken; alleen de bewerkgroep valt weg, en dit chipje komt ervoor in de plaats (§66). |
| **Zoomen** · **Uitzoomen** · **Inzoomen** · **Alles in beeld** | rechts in de werkbalk; *Zoomen* is de naam van het groepje met het percentage ertussen | 25 % tot 250 %; *Alles in beeld* legt alles op tafel en draagt een kruisdraad-pictogram (§66). |
| **Zoek een {artikel} om erbij te zetten…** · **{Artikel} toevoegen aan deze {stamboom}** | het zoekvakje in de werkbalk, en zijn onzichtbare naam | (§66) |
| **{Los kaartje}** · **Verwanten erbij ({n})** · **Opnieuw schikken** · **Ongedaan maken** | de vier bewerkknoppen in de werkbalk (de derde heeft *Ongedaan maken (Ctrl+Z)* als tooltip) | Het aantal staat *in* de naam en de knop staat er altijd: niets in die balk dat aan en uit kan mag ruimte innemen (§64). Onder 600 px vallen de **letters** weg en blijven het pictogram, het aantal en de voorgelezen naam staan — §64 verbiedt het veranderen van die naam, niet het verbergen van de letters (§66). |
| **{Stamboom} {naam} — sleep om te schuiven, scroll om te zoomen** | de onzichtbare naam van het doek zelf | (§66) |
| **Ouder toevoegen** · **Kind toevoegen** · **Partner toevoegen** · **{veldlabel} toevoegen bij {naam}** | de drie ronde `+`-handvatten aan een gekozen kaartje | Boven, onder, opzij. Draagt de soort een veld met die rol, dan staat het label van dát veld erop (§66). Dit zijn de voorgelezen namen, en die bleven. Sinds ronde 55 (§94) staat er ook een woord op de knop zelf; zie *Tekenvlakken: vinden en terug* onderaan. |
| **Deze soort heeft geen veld met de rol Ouder — voeg het toe in Beheer → Soorten.** | onder een handvat dat uit staat | Het handvat blijft staan en zegt waarom het niets doet, in plaats van te verdwijnen (§66). |
| **Meer bij {naam}** | het `…`-handvat | (§66) |
| **Openen** · **Uit de stamboom** · **Erbij** · **Bewerken** · **{Artikel} aanmaken** · **Weghalen** | het menu achter dat handvat | *Erbij* staat op een schim, *Bewerken* / *Artikel aanmaken* / *Weghalen* op een los kaartje (§66). |
| **{veldlabel} bij {naam}** | de kop van het zwevende doosje dat een handvat opent | Het woord van het veld, niet dat van de rol (§66). |
| **Staat er al bij, maar niet in deze {stamboom}** | onder een naam bovenin dat doosje | Een schim: het archief weet het al, deze tekening nog niet (§66). |
| **Zoek een {artikel}…** · **Of een {los kaartje}** · **Onbekende vader** · **Erbij** | de rest van dat doosje | Beperkt tot de soorten die dat veld toelaat, met de "'X' aanmaken"-rij. *Onbekende vader* is de plaatshouder (§66). |
| **Als voorstel ingediend.** | melding, na een keuze in dat doosje | Er wordt een veld op een *artikel* geschreven, dus wie dat artikel niet mag bewerken dient een voorstel in (§38, §66). |
| **Lijn verwijderen** | het menuutje bij een aangeklikte lijn | Haalt het veld weg, of — bij een los kaartje — de lijn uit de boom (§66). |
| **{naam} uit deze {stamboom} halen?** / **Het {artikel} zelf blijft bestaan, en de velden erop ook — alleen deze {stamboom} vergeet {naam}.** | de vraag bij *Uit de stamboom* | (§66) |
| **Uit de {stamboom} gehaald; de velden op het {artikel} blijven staan.** | de melding erna | Twee keer hetzelfde gezegd, want dit is precies wat mensen verkeerd verwachten (§66). |
| **{naam} weghalen?** / **Een {los kaartje} bestaat nergens anders; dit is definitief.** | de vraag bij een los kaartje | (§66) |
| **{n} lijn is niet overgezet.** · **{n} lijnen zijn niet overgezet.** | melding, na *Artikel aanmaken* op een los kaartje | Er was geen veld om die lijn op te schrijven, en de boom mag geen lijn tussen twee artikelen bewaren. Hardop, niet stil (§66). |
| **Een kaartje zonder {artikel}. Zodra er een {artikel} van gemaakt wordt, worden de lijnen eromheen velden op dat {artikel}.** | de kop van het blad achter een los kaartje | (§66) |
| **Naam** · **Tekst** · **Vorm** · **Klaar** | de rest van dat blad | (§66) |
| **Sterveling** · **Godheid** · **Huis** · **Wezen** · **Onbekend** | de vijf vormen | De rand die een kaartje draagt. Een soort kiest hem vanzelf; een los kaartje begint op *Onbekend* (§66). |
| **Naamloos {los kaartje}** | op een kaartje zonder naam | (§66) |
| **Nog niemand in deze {stamboom}. Zoek een {artikel} hierboven, of maak een {los kaartje}.** · **Deze {stamboom} is nog leeg.** | het lege doek, met en zonder recht om te bewerken | (§66) |
| **{n} kaartjes** · **{n} verwanten erbuiten** · **sleep om te schuiven, scroll of knijp om te zoomen** · **sleep een kaartje om het vast te zetten** | de regel onder het doek | *erbuiten* zijn de schimmen; de laatste zin staat er niet op een telefoon, en op een telefoon gaat de hele regel weg — hij zegt daar niets dat de vorm niet al zegt (§66). |
| **Opslaan…** · **Opgeslagen** · **Niet opgeslagen — controleer je verbinding** | ~~de opslagstrip, in de werkbalk~~ *sinds §100 in de schil* | Die van het prikbord (§61). ~~Op een telefoon staat hij er niet: de strip in de schil zegt het ook (§66).~~ Sinds §100 staat hij niet meer in de werkbalk: het ene woord in de schil zegt het, op elke breedte. |
| **Rol in een stamboom: —** · **… Ouder** · **… Kind** · **… Partner** · **… Verwant** | het keuzevakje onder een koppelingsveld in Beheer → Soorten | Leeg is het gewone geval. Eronder: *"Met een rol tekent elke stamboom deze lijn, en vult het archief de andere kant zelf in (Ouder ↔ Kind, Partner ↔ Partner). Verwant wordt wel getekend en niet gespiegeld."* (§66) |
| **Ouders** · **Kinderen** · **Partner** | geleverde velden op Personen en Onderzoekers | De *band* is het bestaande veld **Familie** (§51), dat de rand kleurt (§66). Er stond in ronde 31 ook een **Achternaam** naast — een gewoon tekstveld voor de geprinte naam van wie ingetrouwd of gevonden is — en dat is in ronde 33 teruggedraaid: zie §67. Sinds §67 staat er wél **Broers en zussen** bij. |
| **Geschapen door** · **Schepselen** · **Aspect van** | geleverde velden op Abnormaliteiten en de vier pantheon-soorten, naast Ouders/Kinderen/Partner | Scheppen is ouderschap met een ander woord erop, dus dezelfde rol met een eigen label. *Aspect van* is *Verwant*: het wordt getekend en met opzet niet gespiegeld (§66). |
| **in de {stamboom}** · **staat in de {stamboom}** · **verwantschap** | de legenda en het paneel van het web | Twee soorten lijn, allebei violet. Bij een verwantschapslijn staat het label van het veld als woord erbij (§66). |
| **Zoek een {artikel}, landkaart, {dossier}, {prikbord}, {tijdlijn} of {stamboom}…** | de plaatshouder van de zoekbalk boven een prikbord | Eén woord langer sinds §66. |
| **Wie van wie afstamt** · **Het pantheon** · **De vader van Pier** · **Iets uit de diepte** | de twee stambomen en hun losse kaartjes in `seed-wereld` | De testwereld, niet de e2e-fixture. Elk kaartje hangt ergens aan: *De vader van Pier* is de **ouder** van het eerste lid, *Iets uit de diepte* een zijlijn met het woord **Aspect van** naar de eerste god — een kaartje dat nergens aan hangt zweeft in z'n eentje naast de boom (§66). |

## Ronde 32 — de familie van een stamboom, en de kleuren van een kaartje (§66, §45)

Twee kleine dingen naast elkaar: een Familie mag nu zeggen welke {stamboom} van
haar is, en de kleuren van een kaartje staan in **Beheer → Kleuren** zoals al
het andere. De zinnen in de Kleuren-pane komen uit `lib/theme/schemes.ts` en
gaan *niet* door `lib/words.ts` heen — daar staat dus letterlijk *stamboom*, ook
als de Keeper zijn bomen anders noemt.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Koppeling naar een stamboom** | de keuzelijst met veldsoorten in Beheer → Soorten | De nieuwe veldsoort (`family_tree_link`). Precies één boom of niets, nooit een lijst: "welke" is de hele vraag die het veld stelt. Hij draagt geen *ofType* en geen *Rol in een stamboom* — een stamboom is geen artikel (§66). |
| **Stamboom** | een geleverd veld op **Families**, in de infobox | Achter het merkteken `seed:round-32-stamboom-link`, in dezelfde vorm als §51's aanplakken. Niet elke boom hoort bij een familie — het pantheon hoort bij niemand — maar een familie moet er een kunnen aanwijzen. Leeg laten mag altijd, en een Keeper mag het veld op elke soort zetten (§66). |
| **Zoek een stamboom…** | de plaatshouder van dat veld, zolang er nog niets gekozen is | De lijst wordt één keer opgehaald bij het eerste aanklikken en hier gefilterd; er is met opzet **geen "'X' aanmaken"-rij**, want een boom die uit een infoboxvakje ontstaat is een lege tekening die niemand ooit opent (§66). |
| **Geen stamboom met die naam.** · **Er is nog geen stamboom om naar te wijzen.** | onder dat vakje, met en zonder iets ingetypt | Wat de lijst aanbiedt is wat deze lezer mag openen, en (§50) alleen van de kant waarop hij staat — op de Keeperkant staan er dus alleen Keeper-bomen in (§66). |
| **{naam} verwijderen** | de voorgelezen naam van het kruisje naast het gekozen chipje | Haalt de koppeling weg, niet de boom. Zonder naam staat er *Stamboom verwijderen* (§66). |
| **Stamboom** *(als chipje)* | in de infobox, waar het veld is ingevuld | Het chipje draagt het boompictogram en is een deur naar `/stambomen/{slug}`. Het woord *Stamboom* staat er alleen als er geen naam bewaard is: het veld bewaart naam én slug naast het id, dus normaal staat de naam van de boom er (§66). |
| **· {pictogram} De familie Boone** | het regeltje (`.eyebrow`) boven de kop van een stamboom, achter het dossier | De andere kant van het veld: van wie deze boom is. Het staat in dat regeltje en niet in een eigen regel *"Stamboom van …"*, want de §34-kop is één rij en die zin kapte de naam van de boom af. Per lezer: een familie die je niet mag zien staat er niet (regel 1, §66). |
| **in de stamboom** | de legenda en het paneel van het web | Ongewijzigd woord, één bron erbij: naast de leden van een boom trekt ook een familie die in haar infobox naar die boom wijst zo'n lijn, met het label van het veld erop. Wie allebei is — lid én verwijzer — krijgt één lijn, niet twee (§66). |
| **De stamboom** | de kop van de nieuwe groep in Beheer → Kleuren | Eronder: *"Een kaartje in een stamboom is een vlak van zichzelf, met zijn eigen inkt."* Dat is de hele reden dat deze vier kleuren bestaan: het kaartje las eerst de inkt van de *pagina*, en die is in een donker schema bijna wit — wit op beige (§45, §66). |
| **Het kaartje in een stamboom** | het eerste kleurvakje in die groep (`--tree-face`) | In een donker schema is het kaartje donker en de inkt erop licht. Het blijft wél *lichter* dan het doek eronder: donkerder dan de ondergrond leest als een gat in plaats van als papier (§45). |
| **De inkt op zo'n kaartje — de naam** | het tweede (`--tree-ink`) | Het enige waarvoor een stamboom gelezen wordt. `tests/unit/tree-contrast.test.ts` houdt hem in alle vier de schema's op 7:1 tegen het kaartje (§45). |
| **De lijnen tussen de kaartjes** | het derde (`--tree-line`) | Gemeten tegen het doek (`--paper-dark`), niet tegen het papier van de pagina (§45). |
| **De ring om een godheid en het accent van een huis zonder eigen kleur** | het vierde (`--tree-accent`) | Het goud. Een Familie-artikel met een eigen kleur houdt die (`--house` gaat eroverheen); een huis zonder kleur draagt dit, met witte letters erop — daarom is het in het donker met opzet niet lichter gemaakt (§45, §66). |
| **De inkt op een kaart op een prikbord** | een vijfde nieuw kleurvakje, in de groep **Het prikbord** (`--card-ink`) | Stond er als een hard ingetypte kleur die niemand kon verzetten. Dezelfde regel als hierboven, op de plek waar het antwoord toevallig al goed was (§45). |

## Ronde 33 — broers en zussen, een tweede ouder, en samen kiezen (§67)

Ook hier zijn *stamboom*, *los kaartje*, *artikel* en *lijn* hernoembare woorden
(`lib/words.ts`), dus waar hieronder **{stamboom}** staat, staat op het scherm
het woord van de Keeper. De drie oordelen achter een afgeleide naam — *vol*,
*half*, *onbekend* — staan met een kleine letter en in het enkelvoud: ze staan
náást een naam, niet boven een kolom.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Broers en zussen** | een geleverd veld op alle zeven stamboomsoorten, in de infobox | Achter het merkteken `seed:round-33-broers-zussen`, in dezelfde vorm als §51's aanplakken. Met opzet het *uitzonderingsgeval*: het archief leidt broers en zussen zelf af uit gedeelde ouders, en dit vakje is voor als de ouders nergens staan (§67). |
| **Rol in een stamboom: Broer of zus** | de vijfde keuze in dat keuzevakje in Beheer → Soorten (de lijst komt sinds §67 uit `FIELD_ROLES`, dus een rol erbij verschijnt er vanzelf) | De zin eronder is één woordpaar langer: *"Met een rol tekent elke stamboom deze lijn, en vult het archief de andere kant zelf in (Ouder ↔ Kind, Partner ↔ Partner, Broer of zus ↔ Broer of zus). Verwant wordt wel getekend en niet gespiegeld."* De rol staat op dezelfde rij en maakt geen verbintenis (§67). |
| *(nog nergens afgedrukt)* **Wie hier staat, staat op dezelfde rij, zonder verbintenis — voor als de ouders niet bekend zijn.** | `ROLE_HINTS` in `lib/families/roles.ts` — één zin per rol, klaar om onder het keuzevakje te komen | Geschreven en getest, maar nog door geen scherm gelezen; de zin die er nu staat is de gedeelde zin hierboven (§67). |
| **vol** · **half** · **onbekend** · **genoteerd** | het kleine woordje achter een afgeleide naam, en in de tekening | Wat het archief eerlijk kan zeggen: *vol* = allebei dezelfde twee ouders, *half* = elke kant heeft een ouder die de ander mist, *onbekend* = ze delen er één en de ene lijst is korter. *genoteerd* is wat iemand zelf opschreef (§67). |
| **Volgens de ouders** | het kopje boven de afgeleide chipjes onder het veld *Broers en zussen*, op beide gezichten van het artikel | Per lezer op de server uitgerekend; niet te bewerken — de weg om het te veranderen loopt via de ouders (§67). |
| **Volgt uit de ouders** | in het menuutje bij een aangeklikte lijn, waar *Lijn verwijderen* zou staan | Een afgeleide lijn is nergens opgeschreven, dus er is niets te ontschrijven. Een knop die stilletjes niets doet is erger dan geen knop (§67). |
| **De ouders zeggen iets anders** | de voorgelezen titel van het ringetje op een getypte broer-en-zuslijn | Allebei hebben ouders en ze delen er geen. De lijn blijft staan: het archief overstemt geen mens (§67). |
| **Tweede ouder (optioneel) bij {naam}** | de kop van het doosje, meteen nadat er een kind gekozen is | Het `+ kind`-handvat sluit niet, het stelt één vraag erbij. Er staat niets voorgeselecteerd (§67). |
| **Partner van {naam}** | onder een naam in de snelle rijen van dat doosje | Alleen een suggestie: een partner is géén ouder, en twee mensen naast elkaar in een boom zijn daarmee niet de ouders van iemand (§67). |
| **Tweede ouder zoeken** | de onzichtbare naam van het zoekvakje in datzelfde doosje | (§67) |
| **Overslaan** | de knop eronder | Krijgt de focus zodra de tweede stap opengaat, dus Enter is een overslaan — en Escape ook (§67). |
| **Kind van beide toevoegen: {naam} en {naam}** | de voorgelezen naam van het `+` dat tússen twee gekozen kaartjes staat | Het enige handvat op een stamboom dat van twee kaartjes tegelijk is; het schrijft op allebei de pagina's. Staat er uit als een van de twee soorten geen veld met de rol Kind heeft, met *"De soort van {naam} heeft geen veld met de rol Kind — voeg het toe in Beheer → Soorten."* (§67) |
| **Meer bij {n} kaartjes** | het `…` bij een selectie van meer dan één | Naast *Meer bij {naam}*, dat bij één kaartje hoort (§66, §67). |
| **{n} uit de {stamboom}** | het enige item in dat menu | Wat een selectie verder kan is slepen, en dat is een gebaar (§67). |
| **{n} kaartjes uit deze {stamboom} halen?** | de vraag bij het weghalen van een hele selectie | **Eén** vraag voor allebei de soorten kaartje: zes bladen achter elkaar zijn geen zes vragen maar iemand die "ja" klikt zonder te lezen (§67). |
| **{n} kaartjes horen bij een {artikel}: die blijven bestaan, met alle velden erop — alleen deze {stamboom} vergeet ze.** · **{n} kaartjes hebben geen {artikel} (een {los kaartje}): die bestaan nergens anders, dus die zijn definitief weg.** | de twee helften van die vraag | Elk deel wordt apart geteld en apart verwoord, want het zijn twee verschillende dingen. Een hernoembaar woord staat er alleen in het enkelvoud: het meervoud ervan is niet te raden (§67). |
| **Weghalen** | de knop onder die vraag | (§67) |
| **{n} kaartjes uit de {stamboom} gehaald.** + **Ongedaan maken** | de melding erna | Eén commit, dus één stap terug (§67). |
| **· sleep een kaartje om het vast te zetten · shift-klik of shift-sleep om er meer te kiezen** | de staart van de regel onder het doek | Alleen voor wie mag bewerken, en niet op een telefoon: een vinger heeft geen shift-toets (§8, §67). |

## Ronde 34 — de verwijzing, het wiel en het logboek (§68)

Een ronde met bijna geen tekst erin: vier van de vijf punten veranderen hoe iets
zich gedraagt of hoe het eruitziet, niet wat het zegt. Twee zinnen zijn nieuw,
allebei in de geschiedenis onder een {artikel}.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Wat er veranderde** | het dichtgevouwen blokje onder elke regel in de geschiedenis van een {artikel} | Klapt de hele bewerking open: de lijst onafgekapt, en onder *Tekst* de regels die er bij kwamen en af gingen. §65 zei wáár aan gewerkt is; dit zegt wat er kwam te staan. Dicht, want honderd open blokken zijn geen lijst meer (§68). |
| **… de rest staat onder Bekijken** | onderaan dat blokje, als er meer dan tien regels bij kwamen of af gingen | Het blokje reist in de HTML van elke bezoeker mee, open of niet, dus een opslag die een heel hoofdstuk plakte stuurt dat hoofdstuk niet honderd keer mee. Wie alles wil, heeft *Bekijken* (§68). |

En één ding dat verdwijnt in plaats van dat er iets bij komt: een verwijzing die
je **leest** draagt geen kadertje en geen kleurstip meer. Hij is blauw, zoals op
wikipedia — in elk van de vier kleurschema's het blauw dat daar op zijn eigen
papier leest. Het chipje zelf is er nog op de drie plekken waar het werk doet:
in tekst waar je in kunt typen, naast een verwijderkruisje, en op een
prikbordkaartje (§68).

## Ronde 36 — een sectie voor iedereen, en een laag op een speld (§70, §71)

**Geen nieuw hernoembaar woord.** *Sectie* / *secties* (`section`,
`sectionPlural`) en *speld* / *spelden* (`mapPin`, `mapPinPlural`) stonden al in
`lib/words.ts`, dus waar hieronder **{sectie}** of **{speld}** staat, staat op
het scherm het woord van de Keeper. Wat er wél bij komt is vast: vier bevelen
voor de laag van een speld, en een handvol zinnen om een sectie heen die nu ook
door iemand anders dan de Keeper gelezen wordt.

Het woord **sectie** zelf staat op twee manieren op het scherm, en dat is niet
netjes maar het is wel hoe het er staat: het kopje boven de lijst is
`{secties}`, de Keeper z'n woord, en de knop eronder zegt letterlijk
*Sectie toevoegen*.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **{secties}** | het kopje boven de lijst, op het schrijfgezicht van een {artikel} **en nu ook van een {dossier}** | Onder de **Dossiernotities**, want die zijn de werktheorie — het equivalent van de tekst van een artikel — en een sectie is wat één onderzoek opleverde (§70). |
| **Sectie toevoegen** | de knop naast dat kopje | Staat er nu voor iedereen die het ding mag bewerken, niet alleen voor de Keeper (§70). |
| **Een sectie is een stuk tekst met een eigen kop — zet erin wat dit onderzoek opleverde, zonder het vorige te overschrijven.** | de grijze regel als er nog geen enkele sectie is, voor wie geen Keeper is | De Keeper ziet daar zijn eigen, oudere regel: *Een sectie is een stuk tekst met een eigen zichtbaarheid — wat er écht in de kelder ligt, klaargezet en later aangezet.* Twee zinnen, want het zijn twee dingen: klaarzetten en opschrijven (§70). |
| **Wat leverde dit op?** | de lege-vak-tekst in het tekstvak van een sectie, voor wie geen Keeper is | De Keeper houdt *Wat weet de Keeper hier nog meer over?* (§70). |
| **Titel van de sectie** | de lege-vak-tekst én de voorgelezen naam van het titelvakje | Ongewijzigd, nu ook op een {dossier}. |
| **Zonder titel** | het kopje van een sectie waar niemand een titel in zette, op het leesgezicht | Ongewijzigd (§9). Let op: onder "Genoemd in" is een titelloze sectie van een dossier niet van de Dossiernotities te onderscheiden — de rij draagt alleen de titel (§70). |
| **Zichtbaar voor** · **Alleen de Keeper** · **Gekozen spelers** · **Iedereen** | de chipjes boven een sectie | **Alleen voor de Keeper te zien.** Wie geen Keeper is ziet deze rij helemaal niet: schrijven is van wie het ding mag bewerken, bepalen wie er bij mag is voorbereiding (§70). |
| **Alleen de Keeper bepaalt wie een sectie mag lezen.** | melding, als de knop toch geprobeerd wordt | De route weigert het ook en niet alleen het scherm (§70). |
| **Je mag hier geen secties bewerken.** | melding | Het ding zelf mag je niet bewerken, dus zijn secties ook niet (§17, §70). Op een gebout {artikel} is dat ook het antwoord: §10's slot geldt voor de kopjes net zo goed als voor de tekst. |
| **Sectie niet gevonden.** | melding | Wat er niet is, en wat niet voor jou is, zeggen hetzelfde (§46, §70). |
| **Je mag dit dossier niet bewerken.** · **Dossier niet gevonden.** · **Je mag dit artikel niet bewerken.** · **Artikel niet gevonden.** | meldingen bij *Sectie toevoegen* | Dezelfde twee vragen in dezelfde orde als op de houder zelf (§70). |
| **Sectie toevoegen is niet gelukt.** · **Opslaan is niet gelukt.** | meldingen | Ongewijzigd. |
| **Laag** | het kopje boven de vier knoppen in het blad van een {speld} | Alleen voor wie de speld mag bewerken. Eén getal per speld: hoger ligt voor (§71). |
| **Naar achter** · **Naar voren** · **Achtergrond** · **Voorgrond** | de vier knoppen eronder, in die volgorde | Eén stap is één; *Voorgrond* en *Achtergrond* gaan één voorbij wat er nu het hoogste respectievelijk het laagste ligt, en halen nooit de verkeerde kant op — wie al bovenaan ligt, blijft liggen (§71). Het getal zelf staat er rechts naast. |
| **Hoe hoger de laag, hoe meer naar voren. Staan er meer {spelden} op één plek, dan is de hoogste degene die je ziet — met een cijfertje erbij voor de rest.** | de grijze regel onder die vier knoppen | Het zegt allebei de klussen van hetzelfde getal in één zin, want het is één getal (§71). |
| **+3** | het cijfertje naast een {speld} waar er meer op één plek staan | Voorgelezen als **Nog 3 {spelden} hier — inzoomen**; bij één staat er *Nog 1 {speld} hier*. Als tooltip hetzelfde zonder het staartje. Eén druk zoomt precies zo ver in dat die groep het glas vult. Niets verdwijnt ooit — spelden gaan alleen samen (§71). |
| **{Stamboom} verwijderen** | de dichtgevouwen lade onderaan een {stamboom}, onder de vouw | Er was geen deur: *"Je kunt geen stambomen verwijderen"* klopte. De kop is het woord van de Keeper met een hoofdletter, dus wie *stamboom* omdoopte ziet zijn eigen woord (§11, §70-ronde). |
| **Niets wordt echt gewist — een {Keeper} kan dit terughalen uit de prullenbak. De {artikelen} erin blijven staan.** | de grijze regel in die lade | Twee zinnen: de eerste staat in elke lade, de tweede komt van de pagina die de lade neerzet — een stamboom is een venster, dus de leden blijven bestaan (§66). |
| **Naar de prullenbak** | de rode knop in die lade | Dezelfde knop als in een {dossier}, nu uit één bestand (§11). |
| **Geen verbinding.** · **Deze {stamboom} is niet verwijderd.** | meldingen uit die lade | De tweede is de terugval als de server geen eigen zin meegaf. |

## Ronde 37 — lezen, bewerken, en een kaartje van onderen (§72, §73, §74)

**Geen nieuw hernoembaar woord.** Twee vaste woorden voor de stand van een glas,
en een handvol zinnen die in Lezen zeggen hoe je bij Bewerken komt in plaats van
een gebaar aan te prijzen dat daar niets doet. Waar **{speld}**, **{gebeurtenissen}**
of **{stamboom}** staat, staat op het scherm het woord van de Keeper.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Lezen** · **Bewerken** | twee radio's vooraan in de werkbalk van elk glas (prikbord, landkaart, tijdlijn, stamboom, web); groep voorgelezen als *Lezen of bewerken* | Een bureau begint in Bewerken, een telefoon in Lezen, en niets wordt onthouden (§73). Sinds ronde 55 (§94) opent een vlak dat je net maakte in Bewerken, ook op een telefoon; herladen is weer Lezen. Sinds dezelfde ronde zijn de radio's op alle vijf de eerste knop onder de kop. Radio's, geen knoppen, zodat ze nooit botsen met een `Bewerken`-knop in een paneel. Wie het glas niet mag bewerken ziet ze niet. |
| **Lezen — niets verschuift per ongeluk** · **Bewerken — slepen, maken en tekenen** | de tooltips van die twee | Zegt in één regel wat de stand doet (§73). |
| **Nog geen {spelden} op deze {landkaart}. Kies Bewerken om er een te zetten.** | de lege landkaart, in Lezen | In Bewerken blijft de oude zin met *Speld zetten* (§73). |
| **Nog geen {gebeurtenissen}. Kies Bewerken om er een te zetten.** | de lege tijdlijn, in Lezen | Idem (§73). |
| **· kies Bewerken om {gebeurtenissen} te verzetten of te zetten** | het staartje van de telregel onder een tijdlijn op een telefoon, in Lezen | In Bewerken blijft *Houd de as ingedrukt…* (§73). |
| **Deze {stamboom} is nog leeg. Kies Bewerken om iemand erbij te zetten.** | de lege stamboom, in Lezen | Idem (§73). |
| **Groter of kleiner** | de greep bovenaan een kaartje dat op een telefoon van onderen opkomt | Eén naam in beide standen (§64); `aria-expanded` zegt welke. De tooltip zegt *Groter* of *Kleiner* (§74). |
| **Sluiten** | het kruisje rechts in die greep | Dezelfde naam als het kruisje in een `Sheet` (§74). |
| **Groot bekijken** | de knop onder de foto van een prikbordkaartje, in het kaartje van onderen op een telefoon | Opent de volledige lightbox; een bureau opent die meteen (§74). |

## Ronde 51 — de deuren (§90)

Veel kleine reparaties, en daarom veel kleine woorden. **Alles hieronder staat
in `lib/words.ts`**, in de drie blokken met `// §90`, en is dus te herschrijven
in Beheer → Woorden. Een zin die je daar herschrijft, werd na 60 tekens
afgekapt; sinds ronde 57 (§96) is de grens 200 tekens (`WORD_MAX`). Waar **{kamer}**, **{winkel}**, **{keeper}** of
**{karakter}** staat, staat op het scherm het woord van de Keeper. Hieronder
staan alleen de begrippen: namen van knoppen, deuren en tabs. De zinnen
eromheen (meldingen, lege staten, uitleg) staan in `lib/words.ts` bij hun
sleutel, met een regel *what* die zegt waar ze staan.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Omslag** (`coverMenu`) | de knop met het menu van de omslag, op een {artikel} dat er een heeft | Heette *Afbeelding*, net als het camera-knopje in de werkbalk van de tekst, dat een plaatje *in* de tekst zet. Twee dingen met één naam betekende elke keer raden. Zonder omslag blijft de knop *Afbeelding toevoegen*. |
| **Naar de inhoud** (`skipToContent`) | de eerste stop voor wie met Tab loopt; alleen zichtbaar als hij de focus heeft | Slaat het menu over en springt naar `<main>`. |
| **Tabbalk** (`tabBar`) | de voorgelezen naam van de balk onderaan op een telefoon | De zijbalk en de tabbalk heetten allebei *Hoofdmenu*: één naam voor twee plekken. |
| **Verder als {naam}** (`writingAsGoOn`) | de grote knop in *Met wie ben je nu aan het schrijven?* | Kiest het {karakter} dat je account al draagt, met één tik. Hij krijgt bewust geen focus, zodat een spatie die je nog aan het typen was, hem niet indrukt. De vraag zelf heeft geen kruisje meer. |
| **Kamer maken** (`roomOpen`) | de knop van de Keeper op het artikel van een onderzoeker die niemand draagt | Heette *Een kamer geven*, maar *Geven* is wat de Keeper met munten doet (K10). Staat alleen op een artikel dat een onderzoeker kán zijn. |
| **Naar de {winkel}** (`toShop`) | de deur naar de winkel, in je eigen kamer en op Jij | Een deur draagt een werkwoord (K11). De deur geeft de kamer mee waarvoor je koopt. |
| **Naar de uitdeler** (`toHandout`) | de deur naar `/uitdelen`, boven het grootboek en in de hal (alleen de Keeper) | *Uitdelen* is de knop op de pagina erachter; de deur ernaartoe heet naar waar hij heen gaat. |
| **Kopen voor {naam}** (`shopForName`) | de koopknop in de winkel, als je meer dan één onderzoeker draagt | Zegt wiens munten je uitgeeft. De prijs en de plek komen erachter: *Kopen voor Bertus · 1 munt → muur* (`buyLandsOn`). |
| **Kamer van** (`roomSwitch`) | boven de chips waarmee je naar je andere kamer gaat, in een kamer | Alleen voor wie zelf meer dan één kamer heeft. |
| **Hoeveel?** (`grantAmount`) | de voorgelezen naam van het bedragvak in het formulier *Geven*, dat nu bovenaan de kamer staat | Stond als losse tekst in de code. |
| **Bedrag voor wie je aanvinkt** (`handoutAll`) | het globale vak bovenaan de uitdeler | Heette *Voor wie je aanvinkt*, en dat las als *wie*, boven een vak waar een bedrag in moet. |
| **Wat je al hebt** (`pickHave`) · **Zoeken** (`pickSearch`) · **Zoeken…** (`pickSearchHint`) | het eerste tabblad van de plek-kiezer, en het zoekvak erboven (voorgelezen, en de grijze tekst) | Stonden sinds §80 bewust als vaste tekst in de code. Sinds §90 zijn het sleutels, zoals K7 wil. |
| **Speelt nu** (`wearsNow`) | onder het {karakter} dat iemand nu speelt, op de spelerspagina | Heette *Draagt deze nu*, en brak onder een smal portret over drie regels. |
| **Speel als {naam}** (`playAs`) | de knop op het artikel van een {karakter} dat je draagt maar nu niet speelt | Was vaste tekst; nu een sleutel. |
| **zette** · **haalde** (`feedRoomPlaced`, `feedRoomCleared`) | het werkwoord van een kamerhandeling in het feed op Start en op een spelerspagina | *Bertus zette Staande klok in de kamer van Dr. Kramer.* Tot deze ronde stond er *wijzigde*, onder de naam van het karakter dat de speler op dat moment droeg. Het staartje heeft vier vormen: *in de kamer van {naam}*, *in de eigen kamer*, en *in een kamer* als je de onderzoeker niet mag zien (§76). Voor weghalen zijn het de *uit*-vormen. |
| **Typ de naam** (`trashTypeName`) | de grijze tekst in het vak waarin je in de prullenbak een naam overtypt om iets te vernietigen | Stond er als de naam zelf, en dan leek het vak al ingevuld. |

## Ronde 52 — jouw plek (§91)

De speler heeft een vaste plek. Op een computer is dat een groep in de
zijbalk, op een telefoon een blad achter de Jij-tab, en op Start een rij boven
de welkomsttekst. **De nieuwe woorden staan in `lib/words.ts`**, in de groep
*Jouw plek* (het blok met `// §91`), en zijn dus te herschrijven in Beheer →
Woorden. Waar **{kamer}**, **{winkel}**, **{karakter}** of **{spelerspagina}**
staat, staat op het scherm het woord van de Keeper.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Jouw plek** (`navGroupYours`) | de kop van de groep in de zijbalk, en de kop van de rij bovenaan Start | Alles van jou bij elkaar: {kamer} met je saldo, {winkel}, je eigen {spelerspagina} en Spelers. Heette in de review ook "Jij", maar *Jij* is al de tab en de pagina met je instellingen. |
| **Het archief** (`navGroupArchive`) | de kop boven Start, {Dossiers}, Wiki en de tekenvlakken in de zijbalk | De lijst die er altijd stond, nu met een kop, zodat hij te onderscheiden is van *Jouw plek*. |
| **{Keeper}** | de kop boven Beheer en Uitdelen in de zijbalk, en in het Jij-blad | Het woord van de Keeper voor de Keeper. De groep bestaat alleen voor de {Keeper}: een speler krijgt hem niet te zien, en hij staat ook niet verborgen in de pagina (§44). |
| **Mijn {spelerspagina}** (`navMyPage`) | een deur in *Jouw plek* | Je eigen pagina in de hal (§77). |
| **{n} online** (`onlineCount`) | rechts naast Spelers | Hoeveel anderen er nu zijn, uit dezelfde lijst als de stip bovenaan (K40). Er staat niets als er niemand is. |
| **Kies je {karakter}** (`pickCharacter`) | in *Jouw plek* en op Start, voor wie nog geen {karakter} heeft | Gaat naar de kleerkast op Jij. Zonder {karakter} is er geen {kamer} en geen {winkel}, dus dit is de enige deur die ertoe doet. |
| **Zoek in het archief** (`searchBox`) · **Zoek…** (`searchBoxHint`) | het zoekvak bovenaan de zijbalk: de voorgelezen naam en de grijze tekst | Enter gaat naar Zoeken met wat je typte. Op een computer zet de toets **/** de cursor in dit vak. |
| **{n} nieuw · {zoek} zoeken** (`shortcutsLine`) · **{k} kant** (`shortcutsKeeper`) | de regel onder *Nieuw artikel* in de zijbalk | De sneltoetsen. *k kant* staat er alleen voor de {Keeper}. Heette *Druk overal op n*. |
| **Instellingen** (`navSettings`) | naast *Jij* onderaan de zijbalk, en als knop in het Jij-blad | De pagina Jij: lettertype, kleuren, wachtwoord, en je {karakters}. |
| **Jij-blad** | het blad dat de achtste tab op een telefoon opent | Geen woord op het scherm maar een begrip: de telefoonversie van *Jouw plek*. Bovenaan staat wie je speelt, met *Speel als*. Daaronder de deuren, *Instellingen*, en voor de {Keeper} Beheer, Uitdelen en de knop naar de andere kant. De tab zelf heet nog steeds **Jij** en draagt je saldo onder het poppetje. |
| **Speel als** (`switchPlay`) | de knop in het Jij-blad naast je naam | Klapt de lijst van je {karakters} open in het blad zelf, niet in een tweede blad. Een wissel neemt ook mee met wie je schrijft. |
| **Je schrijft als** (`writesAs`) | onder wie je speelt, alleen als dit venster bewust een ander koos; en altijd op Jij | Was vaste tekst in de code en is nu een sleutel. Zie *Met wie je schrijft (§18b)* hierboven. |
| **Laatst door jou** (`homeJijRecent`) · **Nog niets bewerkt.** (`homeJijNone`) | in de Jij-rij op Start | Je laatste drie {artikelen}, met hoe lang geleden. Alleen wat je schreef of bewerkte, niet wat je in een {kamer} zette. |
| **Naar de {kamer}** · **Naar de {winkel}** (`toRoom`, `toShop`) | als knoppen in het Jij-blad en in de Jij-rij op Start | Dezelfde deuren als in ronde 51 (K11). In de zijbalk heten ze gewoon *{Kamer}* en *{Winkel}*, zoals elke regel in een menu. |

## Golf 2 — rondes 53, 54, 55 en 57 (§92, §93, §94, §96)

Vier rondes tegelijk gebouwd. Elke ronde heeft een eigen groep in
`lib/words.ts` (de blokken met `// §92`, `// §93`, `// §94` en `// §96`), en
alles is dus te herschrijven in Beheer → Woorden, tot 200 tekens
(`WORD_MAX`). Waar **{artikel}**, **{dossier}**, **{kamer}**, **{winkel}**,
**{prikbord}**, **{stamboom}** of **{karakter}** staat, staat op het scherm het
woord van de Keeper. Hieronder staan de begrippen; de volledige zinnen staan in
`lib/words.ts` bij hun sleutel.

### Ronde 53 — de korte vakken (§92): groep *Schrijven*, 16 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Voorvertoning** | geen woord op het scherm maar een begrip: wat een kort vak toont zolang het geen focus heeft | De tekst zoals de leeskant hem toont, met chips en zonder haakjes. In focus staat de ruwe tekst met `[[…]]`. De regel *Verwijst naar …* onder een vak (§54) bestaat niet meer. *Sinds §95 (ronde 56) alleen nog op een kaartje, een speld, een gebeurtenis en de maakbladen van een landkaart, tijdlijn en stamboom: de vier korte vakken hebben geen voorvertoning en geen ruwe tekst meer.* |
| **Typ @ of [[ om een {artikel} te noemen.** (`mentionHint`) · **@ of [[ noemt iets** (`mentionHintShort`) | de grijze tekst in een kort vak; de korte vorm in een smal vak van de infobox | Zegt hoe je iets noemt, op de plek waar je het doet. |
| **Op een {landkaart} of {tijdlijn} zetten…** (`placeOnButton`) · **Waar zet je dit {artikel} op?** (`placeOnTitle`) · **Alle {meervoud}…** (`placeOnOther`) | de ene knop op een artikel in Bewerken, de kop van het blad dat hij opent, en de regel onderaan dat blad | Eén knop in plaats van vijf pillen. De feitenregels (*Op de landkaart: …*) blijven staan. |
| **Alle soorten** (`newEntryTypeMore`) | aan het eind van de soortstrook in het maakblad | Klapt de strook uit tot alle soorten. De strook zelf staat onder het naamvak. |
| **In {dossier}** (`newEntryInCase`) · **Geen** (`newEntryNoCase`) | de regel met een keuzelijst onder de soort in het maakblad | Maakt het artikel meteen in een open dossier. Optioneel; de server kijkt opnieuw of dat mag. |
| **Bestaat al:** (`newEntryDidYouMean`) | onder de naam in het maakblad | Hoogstens drie namen die al bestaan, één regel per naam. |
| **Lijst** · **Kaarten** (`wikiViewList`, `wikiViewCards`), samen voorgelezen als **Weergave** (`wikiViewLabel`) | boven de lijst van één soort in de wiki | Lijst is de standaard op een telefoon. De keuze onthoudt deze browser. |
| **Tags** (`wikiTagRow`) | de voorgelezen naam van de tagrij onder de soorten | Op de telefoon staat de rij onder de tabs. |
| `infoboxMore` | nergens, nog | Staan klaar voor wie lege infoboxvelden inklapt (B25, niet gedaan). Tot dan leest geen scherm ze. |

### Ronde 54 — de kamer, tweede pas (§93): groep *De kamer: lade, verplaatsen en terugbrengen*, 25 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Lade** · **In de lade** (`drawer`) | de kop boven wat een kamer bezit en nergens heeft staan | Wat je kocht of kreeg en weghaalde. Alleen daaruit zet een speler huisraad opnieuw neer. Er zit geen getal in dat rekent. |
| **In je lade** · **In je lade · {n}** (`drawerTag`, `drawerTagCount`) · **Ligt in je lade** (`shopInDrawer`) | achter een ding in de plek-kiezer; in de winkel | Zegt dat je het al hebt. |
| **{ding} ligt nu in je lade.** · **… in de lade van {naam}.** (`clearedToDrawer`, `clearedToDrawerOf`) | de melding na weghalen | Huisraad gaat de lade in. Een gevonden voorwerp gaat terug de wereld in en krijgt de oude zin. |
| **Ongedaan maken** (`buyUndo`) | de tweede knop in de melding na een koop, tien seconden lang | Draait de koop terug, alleen voor wie kocht. |
| **Terugbrengen** · **{ding} teruggebracht** (`ledgerReturnLine`) · **{ding} teruggebracht: {bedrag} terug.** (`buyReturned`) | een regel in het grootboek; de melding erna | Een koop die ongedaan is gemaakt. Het is een regel erbij, geen regel die verandert. Geen terugverkoop: na tien seconden bestaat het niet meer. |
| **Verplaats {ding}** (`slotMoveOne`) | de voorgelezen naam van het kleine knopje onder het kruisje op een gevulde tegel | Tik, dan tik de plek. De sleutel `slotMove` (*Verplaatsen*) staat klaar maar wordt nu niet getekend: de knop is een icoon. |
| **Kies een plek voor {ding}.** (`moveHint`) · **Annuleren** (`moveCancel`) · **Geen vrije plek waar dit past.** (`moveNowhere`) | de statusbalk terwijl je verplaatst | Escape of een tik ernaast breekt ook af. |
| **Hierheen** (`moveHere`), voorgelezen als **{ding} hierheen** (`moveHereOne`) | op elke vrije plek waar het ding past, terwijl je verplaatst | |
| **{plek} openen** (`shopOpenKind`) | in de winkel, als er geen vrije plek is maar wel een op slot die past | Opent de goedkoopste; de prijs komt er vanzelf achter (K3). |
| **Wat deze kamer {naam} geeft** (`roomEffectsOf`) | de kop boven de effecten in de kamer van een ander | In je eigen kamer blijft het *Wat deze kamer je geeft*. |
| **kocht** · **opende een plek in de kamer van** (`feedRoomBought`, `feedRoomOpened`) | het werkwoord in het feed | Kopen en openen stonden tot nu toe in niemands feed. |
| **Naar de kamer van {naam}** (`hallRoomOf`) | de voorgelezen naam van elke kamerdeur in de hal | Eén deur per gedragen karakter dat je mag zien. |
| **In de winkel** (`newFurnishing`) · **{naam} staat in de {winkel}.** (`newFurnishingDone`) · **Bekijk in de {winkel}** (`toastShop`) · **{naam} is nog niet te koop: geef het een plek en prijs.** (`furnishingNotForSale`) | het blok voor plek, prijs en effect in het Nieuw-blad voor huisraad; de melding erna | Alleen voor de Keeper. |

### Ronde 55 — de tekenvlakken (§94): groep *Tekenvlakken: vinden en terug*, 19 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Zoek op dit vlak** (`findOnCanvas`) · **Vind een naam…** (`findOnCanvasHint`) · **Niets op dit vlak heet zo.** (`findNothing`) | het vindvak op een prikbord (in Lezen) of een stamboom; op een telefoon achter een loep | Vindt een kaart of kaartje op naam, zet het in het midden en kiest het. |
| **Op dit {prikbord}** · **Op deze {stamboom}** (`findOnBoard`, `findOnTree`) | de bovenste groep in de zoeklijst | Op een prikbord in Bewerken staat die groep bovenaan de kiezer van de balk. |
| **Ga naar…** (`goToDate`) · **1934, of maart 1934** (`goToDateHint`) · **Die datum kan ik niet lezen.** (`goToDateUnknown`) | op een tijdlijn; op een telefoon in het tandwielblad | Zet de as om die datum. |
| **≈ 6 maanden** | naast de zoomknoppen van een tijdlijn | Hoeveel tijd er op het glas staat. De eenheden (dag, maand, jaar …) staan in `lib/timelines/span.ts` en niet in `lib/words.ts`, zoals de maandnamen. |
| **In {stamboom}: {naam}** (`entryInTree`) | naast *Verbindingen* op een artikel dat in een stamboom staat | Opent de stamboom met deze persoon gekozen. |
| **Ouder** · **Kind** · **Partner** · **Broer/zus** (`treeHandleParent`, `treeHandleChild`, `treeHandlePartner`, `treeHandleSibling`) | het woord op de `+`-knoppen boven, onder, rechts en links van een gekozen kaartje | De voorgelezen namen (*Ouder toevoegen* …) bleven. |
| **Touwtje** (`boardStringStart`) · **Tik op de tweede {kaart} voor de {draad}.** (`boardStringPick`) · **Toch niet** (`boardStringCancel`) | de knop in de inspector van een kaart, en de balk erna | Een draad trekken zonder slepen, ook op een telefoon. |
| **Hangt in** (`boardInCase`) | onder de vouw van een prikbord | In welk {dossier} het hangt, met de keuzelijst ernaast. |
| **Van** · **Op** (`mapLinksOf`, `mapLinksOn`) | op de telefoon onder de kop van een landkaart | Voor het artikel waar de landkaart van is, en voor de grotere landkaart waar hij op staat. Op een computer zijn het twee zinnen. |

### Ronde 57 — zoeken, Beheer en de losse eindjes (§96): groep *Zoeken, Beheer en de losse eindjes*, 20 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Andere dingen** (`searchOthers`) | op Zoeken, onder *Alles*, boven dossiers, overzichten, vlakken en spelers | Gevonden op naam, alleen wat jij mag zien. |
| **Niets in het archief heet zo, en geen artikel noemt het.** (`searchNone`) · **Niets onder {soort}. Kies Alles om verder te zoeken.** (`searchNoneInType`) | op Zoeken, als niets overeenkomt | Eerlijk: onder *Alles* is nu elke soort ding gevraagd. |
| **Zoek een woord…** (`wordsFilter`) · **{n} aangepast** (`wordsChanged`) · **Geen woord past bij je zoekopdracht.** (`wordsNoMatch`) · **{n} niet opgeslagen** (`wordsDirty`) | Beheer → Woorden: het zoekvak, naast een ingeklapte groep, en in de plakkende voet | |
| **Kies soorten** · **Elke soort** (`typeTargetsPick`, `typeTargetsAll`) | Beheer → Soorten: de knop die de doel-soorten van een koppelveld openklapt | |
| **Waarom?** (`youWhy`) | op `/you`, achter de ene regel boven je karakters (`youCharsWhy`) | Klapt de uitleg open. |
| **Spelers zien: …** (`keeperSeesTwin`, `keeperSeesTwinOwn`, `keeperSeesPage`, `keeperSeesPageOff`, `keeperSeesSection`, `keeperSeesSome`, `keeperSeesAll`) | onder de Keeperversie-schakelaar, het Keeperpaneel en de zichtbaarheid van elke sectie; alleen voor de Keeper | Wat de tafel ziet, in speler-termen. |
| **Bekijk als speler** (`viewAsPlayer`) | naast die zin | Dezelfde weg als *Kijk als speler* in de zijbalk. |
| **Maak het {artikel} van je {karakter} en koppel het hier.** (`characterFindHint`) | op `/you`, voor wie nog geen karakter heeft | Zei tot nu toe een hard *onderzoeker*. |
| **Wie is er?** (`presenceHeading`, al bestaand) | op een computer naast de online-stip, niet op een tekenvlak | Dezelfde kop als boven het lijstje dat de stip opent. |

## Ronde 56 — één regel, één id (§95): groep *Eén regel, één id*, 1 sleutel

Eén nieuwe sleutel in `lib/words.ts` (het blok met `// §95`); de rest zijn
begrippen, geen woorden op het scherm.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **kort vak** | geen woord op het scherm maar een begrip: de korte beschrijving van een {artikel}, de samenvatting van een {dossier}, een infoboxveld *Tekst* of *Lange tekst*, en dezelfde vakken in de maakbladen *Nieuw {artikel}* en *Nieuw {dossier}* | Een vak van één regel (Lange tekst: van meer regels) waarin je met `@` of `[[` een {artikel} noemt. De naam wordt een echte chip ín het vak, zoals in de lopende tekst. Enter verlaat het vak; in een Lange tekst is Enter een nieuwe regel. |
| **handvat** | geen woord op het scherm: wat een chip in een kort vak opslaat | Een willekeurige code van twaalf tekens die zegt *hier staat een vermelding*, en niet van wie. Welk {artikel} ermee bedoeld is, staat in het archief (`mention_handles`) en wordt bij het lezen per lezer opgezocht. Een hernoemd {artikel} heet daardoor meteen overal zo, en van twee {artikelen} met dezelfde naam blijft de chip die je koos. Een chip naar iets wat jij niet mag zien, is voor jou niets: geen grijze chip en geen naam. Sinds §97 en §98: een willekeurige sleutel per vermelding, in elk kort vak (`⟦h⟧`) en in de lopende tekst (`entryLink {handle}`). |
| **Artikelen** (`mentionListLabel`) | de voorgelezen naam van de lijst die onder `@` of `[[` openklapt, in een kort vak en in de lopende tekst | De lijst zelf is dezelfde als in de lopende tekst, met *‘…’ aanmaken* onderaan. |

## Golf 3 — rondes 58 tot en met 62 (§97–§101)

Rondes 58 en 59 hebben geen eigen woordblok: een handvat is geen woord op het
scherm, en de vakken die ze omzetten hielden hun namen. De andere drie hebben
elk een blok achteraan in `lib/words.ts`.

### Rondes 58 en 59 — een handvat overal (§97, §98): begrippen, geen sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **handvat** | geen woord op het scherm: wat een chip opslaat | Zie ronde 56. Sinds §97 ook in de lopende tekst (een `entryLink` bewaart alleen zijn handvat), en sinds §98 in elk kort vak: de tekst van een speld, een gebeurtenis, een los kaartje en een kaartje op een {prikbord}, de omschrijving van een {landkaart}, {tijdlijn}, {stamboom} en {prikbord}, en de inleiding van een overzicht. |
| **kort vak** | begrip | Sinds §98 is dat elk vak waarin je met `@` of `[[` een {artikel} noemt, behalve de lopende tekst. In Bewerken zet een tik op een chip de caret erachter; openen doe je in Lezen. |

### Ronde 60 — de vlakken, derde pas (§99): groep *Tekenvlakken: derde pas*, 4 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Beschrijving** (`boardDescriptionLabel`) · **Waar gaat dit {prikbord} over? Typ @ om een {artikel} te noemen.** (`boardDescriptionPlaceholder`) | onder de vouw van een {prikbord} | De beschrijving van een {prikbord}, zoals de andere drie vlakken er een hebben. Een kort vak: een {artikel} noemen wordt een chip. De tekst staat daarna in de kop, op de lijst en in het web. |
| **De beschrijving van dit {prikbord} is niet opgeslagen.** (`boardDescriptionRefused`) | als melding, als het archief de beschrijving weigert | |
| **Kind van beide** (`treeHandleBoth`) | op de gedeelde `+` tussen twee gekozen kaartjes in een {stamboom} | Het woord bij de knop die een kind van allebei maakt, zoals *Ouder*, *Kind*, *Partner* en *Broer/zus* op de andere vier. |

### Ronde 61 — het palet en één opslaan (§100): groep *Het palet*, 16 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Palet** | begrip; voorgelezen als **Zoek of ga naar** (`paletteTitle`) | Het venster dat `/` en Ctrl/⌘K overal openen: zoeken, *Onlangs* en de handelingen, zonder van de pagina weg te gaan. |
| **Zoek of ga naar…** (`paletteDoor`) | de knop in de zijbalk en in het Jij-blad | De deur naar het palet. Tot §100 was het in de zijbalk een zoekvak. |
| **Onlangs** (`paletteRecent`) · **Wat je opent, staat hier de volgende keer.** (`paletteRecentNone`) | in een leeg palet | Wat je laatst opende, in deze browser, met de namen zoals jij ze nu mag zien. |
| **Handelingen** (`paletteActions`) | na `>` in het palet | Wat je kunt *doen*: **Nieuw {dossier}** (`actNewCase`), **Nieuw {prikbord}** (`actNewBoard`), **Nieuwe {tijdlijn}** (`actNewTimeline`), **Nieuwe {landkaart}** (`actNewMap`), **Nieuwe {stamboom}** (`actNewTree`), **Speel als {naam}** (`actPlayAs`). Wat van de {keeper} is, staat er voor een speler niet. |
| **Zoeken…** (`paletteSearching`) · **Niets in het archief heet zo.** (`paletteNone`) · **Zoek ‘{q}’ in het hele archief** (`paletteSearchAll`) | in het palet, terwijl het zoekt, als niets past, en als laatste regel | De laatste regel gaat naar Zoeken. |
| **↑↓ kiezen · Enter openen · Esc terug · > handelingen** (`paletteKeys`) · **{slash} of {mod}** (`shortcutsPalette`) | onderaan het palet, en in de uitleg van de sneltoetsen | |
| **Opslaan…** · **Opgeslagen** · **Nog niet opgeslagen — …** (`saveOffline`) | sinds §100 één keer, in de schil naast de online-stip | Dezelfde zinnen als in §90 (`saveLabel`), alleen niet meer op de pagina of in een blad. |

### Ronde 62 — de losse eindjes (§101): groep *De losse eindjes*, 19 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **In de lade leggen** (`drawerGiveLabel`) · **Zoek huisraad…** (`drawerGivePlaceholder`) · **In de lade** (`drawerGiveButton`) · **{ding} ligt nu in de lade van {naam}.** (`drawerGiveDone`) | in een kamer, alleen voor de {keeper} | De {keeper} legt huisraad rechtstreeks in de lade van een kamer, gratis. |
| **Alleen de {keeper} legt iets rechtstreeks in een lade.** (`drawerGiveOnlyKeeper`) · **Die kamer bestaat niet.** (`drawerGiveNoRoom`) · **Alleen huisraad gaat in een lade. Een voorwerp zet je op een plek.** (`drawerGiveNotFurnishing`) | als het archief die gift weigert | |
| **Er is iets misgegaan.** (`somethingWrong`) | als melding in de kamer, als het archief geen eigen zin gaf | Stond hard in de code. |
| `fontNote`, `colourNoteKeeper`, `colourNotePlayer` | op `/you`, achter *Waarom?* bij Lettertype en Kleuren | Stonden in een `title`, en dat bestaat op een telefoon niet. |
| **Zoeken in het archief** (`searchLabel`) · **Zoek op naam, tag, wat dan ook…** (`searchPlaceholder`) · **Zoek in {soort}…** (`searchPlaceholderIn`) · **Zoek in** (`searchIn`) · **Alles** (`searchAll`) · **Typ om te zoeken. Druk overal op {toets} om hier te komen.** (`searchHint`) · **Genoemd in de tekst** (`searchInText`) · **‘{naam}’ aanmaken** (`searchCreate`) | op Zoeken | Stonden hard in `SearchScreen`. |

## Het gevoel — rondes 65, 66 en 67 (§102–§104)

Ronde 65·a heeft geen eigen woordblok: een blad, een melding en een indruk
dragen geen nieuwe woorden. De andere groepen staan onderaan `lib/words.ts`,
elk onder de markering van zijn ronde.

### Ronde 65·b — de navigatie (§102): groep *Navigatie*, 1 sleutel

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Pagina wordt geladen** (`navLoading`) | alleen voor een schermlezer: de naam van de streep en van het skelet | Op het scherm is het een streep of een skelet, zonder woorden. |
| **skelet** | begrip | De vorm van de pagina die komt (artikel, dossier, lijst, kamer, winkel, spelerspagina), plat en zonder glans, als een klik na 150 ms nog niet binnen is. |

### Ronde 65·c — de voorbeeldkaart (§102): groep *De voorbeeldkaart*, 2 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Openen →** (`previewOpen`) | rechtsonder op de voorbeeldkaart | De link naar het artikel. De kaart komt als je een naam aanwijst, of er op een telefoon lang op drukt. |
| **Voorbeeld van {naam}** (`previewLabel`) | alleen voor een schermlezer | De naam van de kaart. |

### Ronde 66 — het geld klinkt (§103): groepen *Het geld klinkt* (11 sleutels) en *De winkel en de kamer* (2 sleutels)

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **{knop} → {plek}** (`buyShort`) | de koopknop in de winkel | Wat de knop doet: *Kopen → bureau*. Sinds het herstel staat de prijs als stempel erboven; de toegankelijke naam zegt de hele zin met het bedrag. |
| **Gekocht** (`buyBought`) | op de koopknop, meteen na de klik, en daarna klein op de rij | De stempel die neerkomt. |
| **Ingericht** (`furnishedStamp`) | schuin op een tegel, bij de eerste koop ooit in een kamer | Eén keer per kamer. |
| **+{bedrag} van de {keeper} — {reden}** (`grantArrived`) · **+{bedrag} van de {keeper}** (`grantArrivedPlain`) | als melding bij de speler, als de Keeper munten geeft | Eén melding per gift, niet opnieuw na herladen. |
| **Staat in je kamer** (`shopOwnedShort`) · **Bekijk** (`shopOwnedShow`) | op een winkelrij na een koop | *Bekijk* springt naar de tegel. |
| **Eerst een {plek} openen ({n}), dan {prijs}** (`shopOpenFirst`) | de koopknop, als er eerst een plek open moet | Eén knop voor twee stappen. |
| **Geluid in de kamer** (`soundLabel`) · **Uit** (`soundOff`) · **Aan** (`soundOn`) | op `/you` | De schakelaar voor het geluid, standaard uit, per browser. |
| **Een tik, een munt, een stempel — alleen in de kamer en de winkel.** (`soundHint`) · `soundNote` | op `/you`, onder de schakelaar en achter *Waarom?* | Wat er klinkt en wanneer. |

### Ronde 67 — de leeskamer (§104): groep *De leeskamer*, 28 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Leeskamer** | begrip | De voorpagina van de wiki en het artikel in Lezen, als plek om te lezen. |
| **Uit het archief** (`wikiFromArchive`) · **Nog één** (`wikiOneMore`) · **Lezen** (`wikiReadOn`) · **Aan deze kant staat nog niets.** (`wikiArchiveNone`) | op de voorpagina van de wiki | Eén willekeurig artikel; *Nog één* kiest een ander en je blijft op de pagina. |
| **Onlangs bijgewerkt** (`wikiRecent`) · **Alles op volgorde** (`wikiRecentAll`) · **{naam} · {wanneer}** (`wikiRecentWho`) · **Hier is nog niets bijgewerkt.** (`wikiRecentNone`) | op de voorpagina van de wiki | Zes fiches met wie het deed (het karakter) en wanneer. |
| **De soorten** (`wikiKinds`) | op de voorpagina van de wiki | De tegels met telling; sinds het herstel de index. |
| **Verras me** (`surpriseMe`) | een handeling in het palet (`>`) | Opent een willekeurig artikel (`/wiki/willekeurig`). |
| **Bijgewerkt door {naam}** (`lastEditBy`) · **{n} versies** / **{n} versie** (`lastEditVersions`, `lastEditOneVersion`) | onder de korte beschrijving van een artikel | Wie het laatst schreef, wanneer, en hoeveel versies. Linkt naar de geschiedenis. |
| **Link gekopieerd** (`headingLinkCopied`) · **Kopiëren lukte niet. Het adres is {adres}** (`headingLinkNotCopied`) · `headingLinkLabel`, `headingLinkTitle` | naast een kop in Lezen, de `#` | Kopieert `…/e/slug#kop`. |
| **{naam} groot bekijken** (`coverOpen`) · **Sluiten** (`coverClose`) | op de omslag in Lezen | Een tik opent de omslag groot. |
| **Met wie in het veld {veld} staat.** (`derivedTwinNote`) | onder een zelfvullende lijst met dezelfde kop als een koppelingsveld | Die lijst neemt de namen uit dat veld erbij (L9). |
| **op {n} {ding}** (`entryWhereOn`) · **in {n} {ding}** (`entryWhereIn`) | op een telefoon, de regel onder de knoppen van een artikel | *Op 2 landkaarten · in 2 dossiers ›*. |
| **Nog geen versie om terug te lezen.** (`historyNone`) · **Nog nergens genoemd.** (`mentionedNone`) · **Nog niets.** (`listNone`) | onder een leeg blok | Eén gedempte regel in plaats van een lege vouw. |
| **{n} van {totaal} {artikelen}** (`listShownOf`) · **Meer** (`listMore`) · **nog {n}** (`listMoreLeft`) | boven en onder een lange lijst in de wiki | Hoe ver je leest; het staat ook in het adres. |

## Golf H — de laatste pas (§102–§104): drie groepen, 25 sleutels

Drie nieuwe groepen onderaan `lib/words.ts`, één per worktree. Geen woord van
een eerdere ronde is veranderd.

### h1 — de schil (§102): groep *De schil*, 10 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Spelers** (`sideSwitchPlayers`) · **Keeper** (`sideSwitchKeeper`) | op een computer, de schakelaar in de mast van de zijbalk | De twee helften van de wissel tussen de kanten. De toegankelijke naam blijft *Naar de Keeperkant* / *Naar de spelerskant*. |
| **Niets gevonden voor ‘{zoek}’ — Enter zoekt in alles** (`paletteNothingFor`) · **Geen handeling heet ‘{zoek}’.** (`paletteNoActionFor`) | in het palet, zonder uitkomst | Eén zin, zonder lege kop erboven. |
| **Typ om te zoeken.** (`searchHintTouch`) | onder een leeg zoekvak op een aanraakscherm | Een telefoon heeft geen `/`. |
| **Niet in het archief** (`notFoundStamp`) · **Deze pagina is er niet.** (`notFoundTitle`) · `notFoundBody` · **Naar het begin** (`notFoundHome`) | de 404, ook voor elk onbekend adres | Noemt niets: wie iets niet mag zien, hoort ook niet dat het bestaat. |
| **sleep om te schuiven, knijp om te zoomen** (`canvasHintTouch`) | onder een tekenvlak op een aanraakscherm, in dezelfde regel als de telling | In plaats van de zin over Ctrl, scroll en Esc. |
| **schakelaar** | begrip | De Keeperkant op een computer: `[Spelers \| Keeper]` in de mast. Op een telefoon blijft het de ronde knop in de hoek. |

### h2 — de economie (§103): groep *De economie, laatste pas*, 11 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **{kamer} van** (`roomHeading`) | de kop van een kamer, vóór de naam | *Kamer van Dr. Elsje Kramer*, in inkt. |
| **Naar het {artikel} van {naam}** (`roomToEntry`) | het kleine icoon achter de naam in die kop | De deur naar het artikel van de onderzoeker. |
| **Nog {plekken} op slot · {prijzen}** (`lockedRest`) · **{van} tot {tot}** (`priceRange`) | op een telefoon, onder de eerstvolgende dichte plekken | *Nog 6 plekken op slot · 8 tot 30 munten*, met een vouw. |
| **Eerst {plek} openen · {n}** (`shopOpenFirstShort`) | de koopknop in de winkel, als er eerst een plek open moet | Op één regel; de prijs van het ding staat als stempel erboven. |
| **{ding} verplaatst naar de {plek}.** (`movedTo`) · **… van {naam}.** (`movedToOf`) | melding na verplaatsen | Vervangt een melding over hetzelfde ding. |
| **{munten} van de {keeper}** (`grantMuntLine`) | in `toast-munt`, naast de stempel met het bedrag | *munten van de Keeper*; de reden staat eronder, cursief. |
| **{munten} naar {naam}** (`handoutDoneOne`) · **{munten} naar {kamers}** (`handoutDoneMany`) | melding voor de Keeper na uitdelen | *20 munten naar Dr. Elsje Kramer*, *40 munten naar 2 kamers*. |
| **opende een plek in de eigen kamer** (`feedRoomOpenedOwn`) | in het feed | Zonder de naam van de eigenaar nog eens. |
| **dichte plekken** · **de vouw** | begrip | De plekken op slot, apart onder *Op slot*; op een telefoon staat van elke soort alleen de eerstvolgende, de rest achter de vouw. |

### h3 — lezen en de wiki (§104): groep *Lezen en de wiki (golf H)*, 4 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| ~~**Meer soorten** (`wikiMoreKinds`)~~ | ~~aan het eind van de tabrij in de wiki~~ | Weg sinds golf N: elke soort is een tab. |
| **Nieuw in dit {dossier}** (`navNewInCase`) | de grote knop in het menu, op een dossier | Op één regel; de toegankelijke naam is *Nieuw artikel in dit dossier*. |
| **{nieuw} in dit {dossier}** (`navNewInCaseLabel`) | de toegankelijke naam van die knop en van de + op een dossier | Voor een schermlezer; *Nieuw artikel in dit dossier*. |
| **Dossiernotities** (`caseNotes`) · **Nog niets opgeschreven.** (`caseNotesNone`) | de kop boven de notities van een dossier, en de regel als ze leeg zijn | Leeg is in Lezen één gedempte regel. |
| **rijvorm** | begrip | Een lijst op de telefoon als rijen: miniatuur, naam, één regel, de soort. |
| **Op de landkaart** (`onTheMap`, bestond al) | de kop van een artikel | Nu één regel voor elke landkaart, ook waar het ding alleen *uitgetekend* is. Nooit *Op de kaart*. |

## Golf I — de volgende pas (§105–§107): drie groepen, 151 sleutels

Drie nieuwe groepen onderaan `lib/words.ts`, één per worktree: *De tekenvlakken
(golf i1)* (12 sleutels), *De eerste keer (golf I)* (91) en *Beheer (golf i3)*
(48). Eén woord van een eerdere ronde is veranderd: **Spelerspagina's**
(`spelerPagePlural`), dat *Spelerspaginas* was. Hieronder de woorden die een
lezer het vaakst ziet en de begrippen; de rest staat met zijn uitleg in Beheer →
Woorden.

### i1 — de tekenvlakken op de telefoon (§105): groep *De tekenvlakken (golf i1)*, 12 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Nog niets geprikt op dit {prikbord}.** (`vlakLeegPrikbord`) · **Nog geen {spelden} op deze {landkaart}.** · **Nog geen {gebeurtenissen} op deze {tijdlijn}.** · **Nog niemand in deze {stamboom}.** | een leeg vlak | Eén zin; vervangt de zinnen van §90 (`boardEmpty*`). |
| **Prik een {notitie}** · **Zet een {speld}** · **Zet een {gebeurtenis}** · **Zoek iemand** (`vlakLeeg*Doe`) | de knop op een leeg vlak, in Bewerken | Gebiedende wijs, zodat de knop nooit heet als de maakknop in de balk (§64). |
| **Beginnen** (`vlakLeegBegin`) | de knop op een leeg vlak, in Lezen | Zet het vlak in Bewerken. Niet *Bewerken*: zo heet de schakelaar al. |
| **Op deze {landkaart}** (`findOnMap`) · **Op deze {tijdlijn}** (`findOnTimeline`) | de bovenste groep onder de loep | Zoals *Op dit prikbord*. |
| **Zoek iets om te prikken…** (`vlakPrikZoek`) | het zoekvak van een prikbord in Bewerken, op een telefoon | De korte placeholder; de lange werd afgekapt. |
| **de `+` van het vlak** | begrip | Op een telefoon de maakknop van een vlak (*Nieuwe notitie*, *Speld zetten*, …), rond, rechtsonder, alleen in Bewerken; *Ongedaan maken* staat er rond naast. Dezelfde knop als in de balk op een computer. |
| **de peek** · **de greep** | begrip | Wat een tik op een vlak op een telefoon opent: een paneel van onderen, met bovenaan een greep die de duim volgt. Omhoog is groot, omlaag is klein of weg. |
| **de rubberen rand** | begrip | Een peek die al alles toont, groeit niet: de greep geeft 10 px mee en veert terug. |
| **peek-hoog** | begrip | De peek is hoger dan de helft van het scherm (`data-peek-hoog` op `:root`); alleen dan wijkt de `+`. |
| **de strook** | begrip | De lege staat van een landkaart en een tijdlijn: tekening, zin en knop op één regel langs de rand van het glas, zodat de kaart of de as zichtbaar blijft. Alleen de knop is aan te raken. |
| **Selectie loslaten** | het kruisje van de peek van het prikbord | Hetzelfde als Escape: niets meer gekozen. |
| **Uit het dossier** | de lade van het prikbord | Op een telefoon een ronde map-knop op het glas; open is ze een peek. |

### i2 — de eerste keer (§106): groep *De eerste keer (golf I)*, 91 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Wie ben jij aan tafel?** (`whoAtTable`) · **Dit ben ik** (`whoAtTableGo`) · **Sta je er al in?** (`whoAtTableExisting`) | Start, voor een speler die nog geen karakter heeft | De eerste stap: een naam, en je staat in het archief. |
| **Welkom, {naam}.** (`welcomeName`) · **Ingeschreven** (`welcomeStamp`) · **Schrijf je eerste {artikel}** · **Vul je {karakter} aan** · **Klaar** | het welkom na die stap | Eén keer vieren, met een stempel. |
| **Je leest mee tot je zegt wie je aan tafel bent.** (`readOnlyLine`) · **Wie ben jij?** (`readOnlyDoor`) | één regel boven elke pagina behalve Start, voor een speler zonder karakter | Was drie regels op elke pagina. |
| **Je schrijft als {naam}.** (`writesAsSole`) | melding, één keer per venster | Wie precies één karakter heeft, wordt niets gevraagd; dit zegt als wie hij schrijft. |
| **schoof aan** (`feedSatDown`) · **gaf een speler** (`feedCast`) | het feed, bij een eerste koppeling | *Adriaan Moens schoof aan*; *Keeper gaf een speler Adriaan Moens*. |
| **Het archief inrichten** (`routeTitle`) · **Stap {n} van 3** · **Gedaan** | Start, voor een Keeper in een leeg archief | De route: het eerste artikel, een dossier, de spelers uitnodigen. |
| **Kopieer de link** (`inviteCopyLink`) · **Gekopieerd. Plak het in je bericht aan de tafel.** · **Code** | de uitnodiging, op Start, in de lege hal en in Beheer → Gebruikers | De link `/signup?code=…`; de code staat ernaast. |
| **Toegang** (`doorStamp`) · **Nog geen account?** · **Registreer je nu** · **Word lid van het archief** · **Ingevuld uit je uitnodiging.** | de voordeur (`/login`, `/signup`) | Een toegangskaart. Let op: *de voordeur* is ook `/wiki` (§75); hier is het de deur van het archief zelf. |
| **Filters wissen** (`emptyFilterClear`) · **Niets voldoet aan deze filters.** | een lijst die leeg is door de filters | |
| **Hang het eerste {prikbord} op** · **Open het eerste {dossier}** · **Trek de eerste {tijdlijn}** · **Teken de eerste {stamboom}** · **Schrijf de eerste** … (`empty*Go`) | de knop in een lege lijst | Nooit het label van de knop bovenaan de lijst. |
| **Dit is je {kamer}. …** · **Hier koop je huisraad …** · **Dit is de wiki: …** (`firstVisit*`) · **Begrepen** | één regel bij het eerste bezoek | Alleen voor een account jonger dan 14 dagen, en per browser één keer. |
| **lege staat** (`LegeStaat`) | begrip | Een lijst of plek zonder inhoud: een stempel, één zin, hooguit één regel uitleg en één deur. Nooit een los `.empty`-kader. |
| **de route** | begrip | De drie stappen van een verse Keeper op Start; verdwijnt als ze gedaan zijn. |
| **eerste bezoek** | begrip | De ene regel die zegt wat een plek is, bij de eerste keer dat een nieuw account er komt. |

### i3 — Beheer (§107): groep *Beheer (golf i3)*, 48 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **‹ Beheer** · **Terug naar alle onderdelen** (`beheerTerug`) | bovenaan een onderdeel van Beheer op een telefoon | De enige navigatie na een keuze; de lange naam is voor een schermlezer. |
| `beheerWat*` (*Uitnodiging, wachtwoorden en wie wie speelt*, …) | onder elke rij van de index | Eén zin per onderdeel. |
| **Pictogram en kleur** (`soortUiterlijk`) · **Zo ziet het eruit** · **Eigen kleur** | de soort-editor | De knop is zelf het voorbeeld. |
| **{soorten} draagt dit teken ook.** · **{soorten} dragen dit teken ook.** (`soortTekenOok`, `soortTekenOokMeer`) | onder een gekozen pictogram | Een zachte zin, geen weigering. |
| **{n} niet opgeslagen** (`soortDirty`) · **Alles bewaard** (`soortSchoon`) · **{veld} heeft nog geen keuzes** · **Ctrl S slaat op** | de voet van een soort (en de telling in die van Woorden) | Links de telling, rechts *Opslaan*. *Opgeslagen* staat in de schil. |
| **Of meteen:** (`soortSnel`) · **Instellen** (`soortVeldMeer`) · **Koppeling naar** (`soortKoppelingNaar`) | bij de velden van een soort | De snelknoppen, de knop die een veld openklapt, en de groep koppelingen in de keuzelijst. |
| **Zo leest het:** · **Ook in:** · **en nog {n}** (`woord*`) | Woorden, onder een veranderd woord | Waar het woord staat. |
| **Kopieer** (`kopieer`) · **Delen** (`delen`) | Gebruikers, het wachtwoordblad | *Delen* alleen op een toestel dat kan delen. |
| **Verzin er een** (`wachtwoordMaak`) · **Wachtwoord gekopieerd.** | het blad *Nieuw wachtwoord voor …* | Drie blokjes van vier, zonder 0, 1, i, l en o. |
| **Zoek het {artikel} van een {karakter}…** (`userCharacterZoek`) | Gebruikers, het zoekvak om een karakter toe te wijzen | Was *Zoek de artikel …*. |
| **De prullenbak is leeg.** (`trashLeeg`) · **{naam} staat weer waar het stond.** (`trashTeruggezet`) | de prullenbak | Leeg is een lege staat; de tweede is de melding na *Terugzetten*. |
| **De spelerskant leegmaken** (`clearPlayersTitle`) · **spelerskant leegmaken** (`clearPlayersWord`) · **Alles naar de prullenbak** (`clearPlayersGo`) | de prullenbak | Eén knop voor alles aan de spelerskant; het tweede is wat je overtypt. |
| **Spelerspagina's** (`spelerPagePlural`, bestond al) | de kop van `/spelers` | Met een apostrof. |
| **de index** | begrip | Beheer op een telefoon: elk onderdeel een rij met een zin; vanaf 1180 px een linkerkolom. |
| **de voet** | begrip | De plakkende regel onderaan Soorten en Woorden: telling links, *Opslaan* rechts. |

## Golf J — na de meting (§90–§107 aangevuld): twee groepen, 8 sleutels

Twee nieuwe groepen onderaan `lib/words.ts`: *Schrijven en zoeken (golf j2)*
(1 sleutel) en *Beheer, tweede pas (golf j3)* (7). j1, j4 en j5 brachten geen
nieuw woord. Twee woorden die golf I nog letterlijk in `TypeEditor` had
staan, zijn nu sleutels.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **+{n}** (`newEntryTypeRest`) | het maakblad, naast *Alle soorten* | Hoeveel soorten er nog onder de vouw staan. Alleen als er iets gevouwen is. |
| **Koppelingen** (`soortSnelKoppelingen`) · **Nog geen keuzes** (`soortNogGeenKeuzes`) | de soort-editor: de snelknop, en onder een ingeklapte keuzelijst zonder keuzes | Stonden tot golf J letterlijk in de code. |
| **Alleen deze soorten mogen erin:** (`soortDoelAlleen`, `blokMagErin`) · **Kijk in deze soorten:** (`blokKijkIn`) | vóór een `SoortKiezer`: de doel-soorten van een koppelveld, en de twee soortenlijsten van de pagina | Eén kiezer: chips met een kruisje, *Kies soorten*, een zoekvak. |
| **Hier staat nog iets dat niet is opgeslagen** (`beheerNietBewaard`) | Beheer, bij een onderdeel op de index of de strook | De tip van het rode puntje, en voor een schermlezer de beschrijving. |
| **Een speler uitnodigen** (`beheerIndexUitnodiging`) | Beheer op een telefoon, bovenaan de index | Het etiket boven de uitnodiging met *Kopieer de link*. |
| **de vouw** (van het maakblad) | begrip | Na twee (computer) of drie (telefoon) hele regels soorten klapt de rij dicht; *Alle soorten* klapt hem open. |
| **de eerste verf** | begrip | Wat de server tekent vóór de hydratatie. Sinds golf J is dat al de vorm van het scherm: de stylesheet kiest, en er springt niets. |

## Golf M — Nicks lijst van 29 september (§40, §66, §67, §76, §107, §108): twee groepen, 30 sleutels

Twee nieuwe groepen in `lib/words.ts`: *De stamboom (golf M)* (12 sleutels)
en *Samen op een vlak (golf M)* (3). De andere vijftien kwamen in bestaande
groepen: zes bij de aanwezigheid, `mapLezenDubbelklik` bij de landkaart en
acht `spelers*` bij Beheer.

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Ga naar** (`presenceGoTo`) · **Ga naar {naam}** (`presenceGoToWho`) | *Wie is er?*, op elke rij | Naar de plek van die ander: zijn camera op een tekenvlak, zijn sectie op een artikel. Altijd in beeld, niet pas bij een hover. |
| **Kom kijken** (`nudge`, bestond al) → **Ga** (`nudgeGo`) · **gevraagd** (`nudgeAsked`) · **Wegklikken** (`nudgeNoFollow`) | *Wie is er?* en de uitnodiging die dan komt | *Kom kijken* roept iemand; in de uitnodiging brengt *Ga* je naar waar wie riep staat. |
| **en nog {n}** (`presenceMore`) | de strip, voor een schermlezer | Bij meer dan vier mensen: drie schijfjes en `+n`. |
| **Zet de kaart op Bewerken om hier een {speld} te zetten.** (`mapLezenDubbelklik`) | een melding na een dubbelklik op een landkaart in Lezen | Alleen voor wie de kaart mag bewerken. |
| **{Lijn} weggehaald.** (`treeLineRemoved`) · **Ongedaan maken** (`treeUndoAction`) | de melding na *Lijn verwijderen* op een stamboom | Sinds golf M kan een lijn terug. |
| **Opnieuw doen** (`treeRedo`) | naast *Ongedaan maken* op een stamboom (niet op een telefoon) | Ctrl+Shift+Z of Ctrl+Y. |
| **Die {lijn} is intussen al veranderd; …** · **Als voorstel ingediend: de {keeper} beslist.** · **Die {lijn} kon niet worden teruggezet.** · **Er is sindsdien meer veranderd; gebruik Ctrl+Z.** (`treeUndo*`) | meldingen na ongedaan maken of opnieuw doen op een stamboom | Wat er met de ene ref gebeurde: al veranderd (*unchanged*), een voorstel, geweigerd, of een knop die te laat is. |
| **Kind van {a} en {b} toevoegen** (`treeLineChildOf`) · **Kind van {a} toevoegen** · **Kind toevoegen** (`treeMenuAddChild`) · **Menu bij {naam}** (`treeMenuOf`) | de `+` op de lijn tussen twee ouders, en het menu onder de rechtermuisknop | De `+` opent de kiezer met beide ouders al vast. |
| **Laat los op een kaartje om ze te verbinden; …** (`treeConnectHint`) | voor een schermlezer, terwijl je een lijn uit een `+` sleept | Slepen om te verbinden, alleen met een muis of pen. |
| **{naam} heeft dit vast** (`liveHeldBy`) | een melding als je pakt wat een ander sleept | Het zachte slot (§108): niet te pakken, wel te openen en te lezen. |
| **{naam} pakte dit net eerder.** (`liveTakenFirst`) | een melding na een gelijkspel | Twee handen in dezelfde tel; het kleinste client-id wint. |
| **{naam} is net door iemand anders weggehaald.** (`liveGoneByOther`) | een melding op alle vier de vlakken | Wat je gekozen of open had, is weg; het laat los. |
| **Zoek op naam of {karakter}…** (`spelersZoek`) · **Alle** · **Keepers** · **Uitgeschakeld** (`spelersAlle`, `spelersKeepers`, `spelersUit`) · **{n} van {totaal}** (`spelersTelling`) · **Niemand gevonden voor ‘{zoek}’.** · **Hier staat niemand onder.** | Beheer → Gebruikers | Het zoekvak en de filterknoppen, elk met zijn telling; `spelersFilter` (*Welke accounts*) is de naam van de knoppen voor een schermlezer. |
| **het zachte slot** | begrip | Wat een ander sleept, is van hem zolang hij het draagt; de server weet van niets (§108). |
| **de plek** (op de plek) | begrip | Waar iemand precies staat: de camera op een tekenvlak of de sectie die hij leest (`?waar=`). |

### De soort van een artikel wijzigen (1 januari 2027): in de groep *Rust (golf O)*, 7 sleutels

| Woord | Waar het staat | Wat het is |
|---|---|---|
| **Soort wijzigen** (`retype`) | in Bewerken, naast de soort in *Meer info*; kop en knop van het blad | Geeft een bestaand artikel een andere soort. |
| `retypeLost` · `retypeKept` | in dat blad, na een keuze | Welke ingevulde velden de nieuwe soort niet heeft, of dat alles blijft staan. |
| **De soort is nu {soort}.** (`retypeDone`) | de melding erna | |
| `retypeKeeperOnly` · `retypeWorn` · `retypePlaced` | als het archief weigert | Een soort van de {keeper}; een gedragen karakter of een artikel met een kamer; iets dat in een kamer of lade ligt. |
