import { Logger } from '@lib/state/Logger'

import { fetchWithRateLimitRetry } from './httpRetry'
import type { CharacterSource } from './types'

/**
 * Chub.ai character source. No official API docs -- reverse-engineered
 * against `tmp/sillyanonymous-character-library` (AGPL-3.0 SillyTavern
 * extension), cross-referenced against SillyTavern's own official
 * `downloadChubCharacter()` field mapping. See
 * wrk/history/2026/08/2026-08-15T07-09_chub-api-and-provider-architecture.md
 * for the research trail.
 *
 * `GET /api/characters/{fullPath}?full=true` returns the full card
 * definition as JSON (`data.node.definition`) -- no PNG download/parse
 * needed. Public search and card fetches work unauthenticated; `authToken`
 * is only required for NSFW-gated or the caller's own private content.
 */

const API_BASE = 'https://api.chub.ai'

type ChubSearchNode = {
    id: number
    name: string
    fullPath: string
    tagline?: string
    avatar_url?: string
    topics?: string[]
}

type ChubDefinition = {
    name?: string
    personality?: string
    tavern_personality?: string
    first_message?: string
    example_dialogs?: string
    description?: string
    scenario?: string
    system_prompt?: string
    post_history_instructions?: string
    alternate_greetings?: string[]
    character_version?: string
    /** Not yet consumed -- no lorebook storage exists in the app yet. */
    embedded_lorebook?: unknown
}

type ChubFullNode = {
    id: number
    name: string
    fullPath: string
    avatar_url?: string
    topics?: string[]
    definition?: ChubDefinition
}

const authHeaders = (authToken?: string): HeadersInit => ({
    Accept: 'application/json',
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
})

const search = async ({
    query,
    page = 1,
    authToken,
}: CharacterSource.SearchParams): Promise<CharacterSource.SearchResult> => {
    const params = new URLSearchParams({
        search: query,
        page: String(page),
        first: '20',
        nsfw: 'true',
        nsfl: 'true',
        count: 'true',
    })
    const url = `${API_BASE}/search?${params.toString()}`
    try {
        const response = await fetchWithRateLimitRetry(
            url,
            { headers: authHeaders(authToken) },
            'Chub search'
        )
        if (!response.ok) {
            Logger.error(`Chub search failed (${response.status}): ${url}`)
            return { items: [] }
        }
        const payload = await response.json()
        const nodes: ChubSearchNode[] = payload?.data?.nodes ?? []
        const count: number | undefined = payload?.data?.count
        Logger.debug(`Chub search: ${nodes.length} nodes, count=${count}`)
        return {
            items: nodes.map((node) => ({
                id: node.fullPath,
                name: node.name,
                tagline: node.tagline,
                avatarUrl: node.avatar_url,
            })),
            hasMore: count !== undefined ? page * 20 < count : nodes.length === 20,
        }
    } catch (e) {
        Logger.error(`Chub search request failed: ${e}`)
        return { items: [] }
    }
}

const fetchCard = async (
    item: CharacterSource.SearchItem,
    authToken?: string
): Promise<CharacterSource.FetchedCard | null> => {
    const url = `${API_BASE}/api/characters/${item.id}?full=true`
    try {
        const response = await fetchWithRateLimitRetry(
            url,
            { headers: authHeaders(authToken) },
            `Chub card fetch (${item.id})`
        )
        if (!response.ok) {
            Logger.error(`Chub card fetch failed (${response.status}): ${url}`)
            return null
        }
        const payload = await response.json()
        const node: ChubFullNode | undefined = payload?.node
        if (!node) return null

        const def = node.definition ?? {}
        return {
            data: {
                name: def.name || node.name || 'Unknown',
                description: def.personality || '',
                personality: def.tavern_personality || '',
                scenario: def.scenario || '',
                first_mes: def.first_message || '',
                mes_example: def.example_dialogs || '',
                creator_notes: def.description || '',
                system_prompt: def.system_prompt || '',
                post_history_instructions: def.post_history_instructions || '',
                alternate_greetings: def.alternate_greetings || [],
                tags: node.topics || [],
                creator: node.fullPath?.split('/')[0] || '',
                character_version: def.character_version || '',
            },
            avatarUrl: node.avatar_url,
        }
    } catch (e) {
        Logger.error(`Chub card fetch request failed: ${e}`)
        return null
    }
}

export const ChubProvider: CharacterSource.Provider = {
    id: 'chub',
    displayName: 'Chub.ai',
    search,
    fetchCard,
}
