/**
 * Contract every character source (Chub, future APIs, future HTML scrapers)
 * implements. Deliberately shaped around "give me search results, give me a
 * fetched card" rather than around any one source's transport -- an HTML
 * scraper should be able to implement this exactly as naturally as a JSON
 * API client. See wrk/todo/chatter-ai.md "Character import architecture".
 */
export namespace CharacterSource {
    export type SearchItem = {
        /** Provider-scoped identifier, opaque to callers -- passed back into fetchCard(). */
        id: string
        name: string
        tagline?: string
        avatarUrl?: string
    }

    /** Subset of chara_card_v2 `data` fields a source can supply. */
    export type CardData = {
        name: string
        description?: string
        personality?: string
        scenario?: string
        first_mes?: string
        mes_example?: string
        creator_notes?: string
        system_prompt?: string
        post_history_instructions?: string
        creator?: string
        character_version?: string
        alternate_greetings?: string[]
        tags?: string[]
    }

    export type FetchedCard = {
        data: CardData
        avatarUrl?: string
    }

    export type SearchParams = {
        query: string
        page?: number
        /** Bearer token, only needed for sources that gate NSFW/private content. */
        authToken?: string
    }

    export type SearchResult = {
        items: SearchItem[]
        hasMore?: boolean
    }

    export interface Provider {
        readonly id: string
        readonly displayName: string
        search(params: SearchParams): Promise<SearchResult>
        fetchCard(item: SearchItem, authToken?: string): Promise<FetchedCard | null>
    }
}
