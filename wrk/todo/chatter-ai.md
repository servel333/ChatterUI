# Chatter-AI Todo

Todo list for `apps/chatter-ai` (the ChatterUI fork). See
[[project-direction]] / `wrk/history/2026/08/2026-08-12T00-00_js-node-stack-research.md`
for the broader project decisions.

## Character import architecture

- [x] Check for existing packages before hand-rolling more of this.
      Findings (full detail:
      `wrk/history/2026/08/2026-08-15T07-09_chub-api-and-provider-architecture.md`):
      no ready-made multi-source character-import library exists for
      RN/Expo, but `tmp/sillyanonymous-character-library` (SillyTavern
      browser extension, AGPL-3.0, 108 stars, active) already solves this
      exact problem -- multi-provider (Chub, JanitorAI, CharacterTavern,
      Pygmalion, Wyvern, DataCat, Botbooru) character browsing/import
      behind one minimal provider interface + registry. Not directly
      reusable (browser extension, DOM-coupled), but validates the
      provider-contract design below and its Chub field-mapping is
      reliable enough to build our own client from.
- [ ] Design import as modular "character source" plugins (`lib/api/sources/`,
      a small `CharacterSourceProvider` contract -- `search`, `fetchCard`,
      avatar-URL getter -- plus a registry). Chub first, more
      APIs/scrapers later. See the history entry above for the reference
      shape.

## Chub.ai import

- [x] `lib/api/Chub.ts` -- search client against `api.chub.ai`.
- [x] `Characters.createCharacterFromChubNode` (`lib/state/Characters.ts`) --
      downloads a search result's card PNG and imports it through the
      existing local-image-import path (`createCharacterFromImage`).
- [x] `app/screens/ChubBrowseScreen` -- search box + result list + per-card
      Import button, reachable from CharacterListScreen's "new character"
      menu ("Browse Chub.ai").
- [ ] **Rework the three items above**: `GET /api/characters/{fullPath}?full=true`
      actually returns the full card definition as JSON (confirmed via the
      reference repo, cross-referenced against SillyTavern's own official
      field mapping -- see the history entry). Import should fetch that
      JSON directly and map fields, not download+parse a PNG. Also fold
      into the `lib/api/sources/` provider reshape above rather than
      staying Chub-specific.
- [ ] `full=true` also returns `embedded_lorebook`, and separately-linked
      lorebooks resolve via Chub's V4 git API (commit ref -> raw
      `card.json` -> `.data.character_book`). Chub can be lorebook source
      #1 once lorebook import (below) has somewhere to land the data.
- [ ] Verify `File.downloadFileAsync` (expo-file-system ~55, new `File` API)
      against the installed package once `npm install` has actually been
      run in `apps/chatter-ai` -- unverified, no `node_modules` present yet.
      Lower priority now that import is moving to the JSON path (still
      needed for avatar image display/caching).
- [ ] No debounce on the search box yet -- search only fires on submit
      (return key). Fine for a first pass; revisit if it feels sluggish.
- [ ] No pagination/infinite scroll in `ChubBrowseScreen` yet -- only the
      first page of results is shown.
- [ ] No NSFW/auth-token handling in the UI -- `Chub.search` accepts an
      `authToken` param but nothing in the screen surfaces a way to set one
      yet.

<a id="lorebook-ui-missing"></a>

## Lorebooks

- [ ] No lorebook UI exists. The DB schema already has full support
      (`lorebooks`, `lorebook_entries`, `character_lorebooks` tables in
      `db/schema.ts`), and upstream ChatterUI had a lorebook screen at some
      point -- it was explicitly removed (see the commented-out
      `LorebookNames` menu entry in `lib/constants/GlobalValues.ts` and the
      "Removed: ... 'lorebooks'" comment in `lib/utils/Startup.ts`). Needs a
      management screen (create/edit lorebook + entries) and a way to
      attach a lorebook to a character, or this stays dead schema.
- [ ] Support *importing* lorebooks (SillyTavern World Info JSON format, and
      whatever a lorebook source card bundles), not just hand-authoring
      them in-app. Depends on the management screen above existing first.

## Backup

- [ ] Back up app data (characters, chats, lorebooks) to Google Drive.
      Nothing scoped yet -- needs a look at what auth/API approach fits an
      Expo/RN app (Google Drive REST API + OAuth, vs. an existing RN
      package) before implementation starts.
