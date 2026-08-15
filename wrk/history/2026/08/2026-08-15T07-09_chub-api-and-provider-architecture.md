# Chub API depth + modular character-source architecture

## 2026-08-15: `full=true` confirmed, lorebook resolution, provider pattern

Researched while starting the "browse/find/filter/download characters"
work, after Nate asked for it to be built as a modular
multi-source/multi-API/multi-scraper system rather than Chub-specific.

### Reference repo

Cloned `tmp/sillyanonymous-character-library`
(https://github.com/Sillyanonymous/SillyTavern-CharacterLibrary, AGPL-3.0,
108 stars, actively maintained) -- a SillyTavern browser extension that
already does exactly this: browse/import characters from multiple
providers (Chub, JanitorAI, CharacterTavern, Pygmalion, Wyvern, DataCat,
Botbooru) through one modular UI.

### `api.chub.ai` `full=true` is real and does more than expected

`GET https://api.chub.ai/api/characters/{fullPath}?full=true` returns the
full card definition as JSON (`data.node.definition`), not just metadata.
Earlier notes ([[chub-api-notes]]) had this as unconfirmed, discovered only
by reading download-tool source that never exercised it. The
character-library repo's field mapping
(`modules/providers/chub/chub-api.js`, `buildCharacterCardFromChub`)
cross-references SillyTavern's own official `downloadChubCharacter()`
mapping, so it's trustworthy:

```text
definition.personality           -> data.description
definition.tavern_personality    -> data.personality
definition.first_message         -> data.first_mes
definition.example_dialogs       -> data.mes_example
definition.description           -> data.creator_notes
definition.embedded_lorebook     -> data.character_book
metadata.topics                  -> data.tags
```

Practical effect: importing a Chub character does NOT need to download a
PNG and parse an embedded tEXt chunk. Fetch the JSON directly and map
fields -- simpler, no image round-trip in the hot path, and not dependent
on Chub's PNG generation being correct. What got built earlier in this
session (`lib/api/Chub.ts`, `Characters.createCharacterFromChubNode`,
`ChubBrowseScreen`) used the PNG-download path and needs reworking to use
`full=true` JSON instead.

### Lorebook resolution comes along for free

Chub cards carry `embedded_lorebook` directly in the `full=true` response.
Separately-linked lorebooks (not embedded) are resolvable via Chub's V4 git
API:

1. `GET /api/v4/projects/{id}/repository/commits` -> latest commit ref
2. `GET /api/v4/projects/{id}/repository/files/raw%2Fcard.json/raw?ref={ref}`
   -> full card.json, read `.data.character_book`

This means Chub can be source #1 for the lorebook-import todo too, not
just characters -- no separate lorebook-source work needed to get started
there.

### Provider architecture is validated, not just plausible

The reference repo's `modules/providers/` shape:

- `provider-interface.js` -- a `ProviderBase` class every source extends.
  Far larger than we need (version diffing, gallery sync, bulk-link UI,
  URL-paste import -- all browser-extension-specific), but the core shape
  (search, fetch/import a card, get an avatar URL) is exactly what a
  minimal contract should cover.
- `provider-registry.js` -- a `Map<providerId, ProviderBase>` with
  `registerProvider()`. One file per provider, e.g. `providers/chub/`.

Confirms the plan: a small `CharacterSourceProvider` contract (`search`,
`fetchCard` returning a V2 card + optional lorebook, an avatar-URL getter)
plus a registry, ported down to just what an RN screen needs -- no DOM
rendering, no version tracking, no gallery sync in v1.

### Outcome

Rework in progress: reshape `lib/api/Chub.ts` into
`lib/api/sources/chub.ts` matching the provider contract (JSON-first, not
PNG-first), add `lib/api/sources/registry.ts`, make `ChubBrowseScreen`
source-agnostic. Tracked in `wrk/todo/chatter-ai.md`.
