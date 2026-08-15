# Character/setting/item content source survey

## 2026-08-15: What's out there beyond Chub, and old APIs that could repurpose

Nate asked for two things: a survey of APIs that provide character cards
or similar, and a brainstorm on older/unrelated structured-data APIs that
could plausibly feed character/setting/item-style AI content, for the
modular `lib/api/sources/` provider system
([[chub-api-and-provider-architecture]]).

### Direct character-card platforms

- **Chub.ai** -- already covered in depth ([[chub-api-notes]],
  [[chub-api-and-provider-architecture]]). `full=true` JSON, no scraping
  needed.
- **JanitorAI** -- uses the same `chara_card_v2` format as Chub/SillyTavern,
  bring-your-own-API-key model. No official public browse/search API found;
  the only working access pattern seen is a community userscript scraper
  (`greasyfork.org` "JanitorAI Character Card Scraper"). This is the
  "scraping method" case Nate explicitly wants supported, not a clean API --
  treat it as a distinct, higher-maintenance provider kind from day one
  rather than assuming an API will surface later.
- **Character.AI** -- no public developer API, and none planned as far as
  public info shows. Reverse-engineered unofficial clients exist but
  operate against Character.AI's ToS. Not viable as a legitimate source for
  an open-source project meant to be published and offered back as PRs.
- **CharacterTavern, WyvernChat, DataCat, Botbooru** -- smaller card
  communities, all integrated by the `tmp/sillyanonymous-character-library`
  reference repo. Real but noted there (and independently, in general
  commentary on this class of site) as unstable/undocumented -- endpoints
  get renamed or removed without warning. Worth wiring up eventually for
  coverage, but budget for them as high-maintenance, low-priority relative
  to Chub.
- **Pygmalion (pygmalion.chat)** -- character-card platform tied to the
  PygmalionAI project, supports import/export. Not investigated deeply this
  pass; a candidate for a follow-up look before building it.

### Old/unrelated structured-data APIs that could repurpose as content sources

The interesting brainstorm: APIs never built for AI roleplay, but shaped
close enough to character/setting/item data that they could seed content,
either directly or via synthesis.

- **PokeAPI** (`pokeapi.co`) -- free, no auth, ~60 endpoints, running since
  2014, serving 50B+ calls/month. Pokemon (character-analog), items,
  locations (setting-analog), abilities/moves. Structurally close to a
  ready-made "companion character" pack: species flavor text and sprite
  could seed a card's description/avatar with light synthesis.
- **Open5e** (`open5e.com`) and **dnd5eapi.co** -- D&D 5e SRD content:
  monsters, spells, equipment/items, races, classes, rules. Both free, V2
  of Open5e actively maintained, dnd5eapi.co needs no API key at all.
  Natural fit for tabletop-adjacent roleplay: monster stat blocks as
  ready-made NPC seeds, equipment as items, rules text as setting/lore
  flavor.
- **SWAPI** (Star Wars data) -- people, planets, species, starships,
  vehicles: canonical character/setting/item split already. The original
  `swapi.co` died; it now survives only as community mirrors
  (`swapi.dev`, `swapi.tech`, `swapi.info`). Worth using, but also worth
  treating as a cautionary case study for this whole category: single-
  maintainer teaching APIs can vanish, so any provider built against one
  needs to fail gracefully and not be load-bearing for the app to function.
- **Giant Bomb API** (`giantbomb.com/api`) and **Comic Vine API**
  (`comicvine.gamespot.com/api`, same lineage/schema) -- the closest direct
  match to what Nate described. Both expose Characters, Locations, and
  Objects/Concepts as first-class resource types already -- i.e. the
  character/setting/item split isn't something we'd have to impose on the
  data, it's already how these APIs are organized. Free API key, large
  wiki-quality datasets (100k+ games on Giant Bomb).
- **Fandom/Wikia MediaWiki API** -- every Fandom wiki exposes a standard
  `api.php` (plain MediaWiki API), so in principle ANY franchise's fan wiki
  is a character/location/item source. Broadest possible long-tail
  coverage, but the roughest: needs infobox/wikitext parsing per wiki (no
  consistent schema across wikis), and each wiki's content is CC-BY-SA --
  attribution obligations apply if content gets imported and republished
  inside the app.
- **Wikidata** (SPARQL, `query.wikidata.org`) -- the most general and most
  durable option: a Wikimedia-backed knowledge graph (running since 2012,
  CC0-licensed data) with fictional characters, fictional locations, and
  fictional items queryable directly via SPARQL across every catalogued
  franchise at once. Downside: entries are terse (labels/descriptions, not
  roleplay-ready prose) -- unusable as a card source without a synthesis
  step.

### A design implication worth carrying into the provider contract

Every "old API" candidate above shares a shape problem Chub/JanitorAI
don't have: they return raw structured facts (a Pokemon's species text, a
D&D monster stat block, a Wikidata description), not an authored
`chara_card_v2` (personality, scenario, first_mes, example dialogue).
Turning one into a usable character means synthesizing the roleplay-shaped
fields from sparse source data -- almost certainly with LLM assistance,
not a field-mapping table like Chub's.

That suggests the provider contract needs two distinct result kinds, not
one:

- **Authored-card providers** (Chub, JanitorAI, Pygmalion, ...): already
  return a usable card, straight field mapping.
- **Raw-content providers** (PokeAPI, SWAPI, Open5e, Giant Bomb, Fandom,
  Wikidata, ...): return structured facts that need a synthesis pass
  (likely local-model or remote-API assisted) before they're an importable
  card. Also the natural home for "setting" and "item" content generally,
  which authored-card sources mostly don't cover at all.

Not designed yet -- flagging so the `CharacterSourceProvider` contract
isn't locked into "one shape fits all sources" when the modular rework
happens.
