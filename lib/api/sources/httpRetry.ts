import { Logger } from '@lib/state/Logger'

/**
 * Shared HTTP 429 detection + backoff for character-source providers.
 * Every provider hits this same problem (confirmed empirically against
 * Chub -- no official rate-limit docs exist -- and matched by every
 * reference downloader in tmp/: exponential backoff, respect Retry-After,
 * stay serial). Lives here once rather than per-provider so a new source
 * gets it for free. See wrk/todo/chatter-ai.md.
 */

const MAX_RETRIES = 5
const BASE_DELAY_MS = 1000
const MAX_DELAY_MS = 30_000

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Retry-After is legally either delta-seconds or an HTTP-date (RFC 9110 10.2.3). */
const parseRetryAfterMs = (header: string | null): number | null => {
    if (!header) return null
    const seconds = Number(header)
    if (!Number.isNaN(seconds)) return seconds * 1000
    const dateMs = Date.parse(header)
    return Number.isNaN(dateMs) ? null : Math.max(0, dateMs - Date.now())
}

/**
 * fetch() that retries on HTTP 429 with capped exponential backoff,
 * preferring the server's Retry-After when present. Any other status
 * (including other errors) is returned as-is for the caller to handle.
 */
export const fetchWithRateLimitRetry = async (
    url: string,
    init?: RequestInit,
    label = url
): Promise<Response> => {
    for (let attempt = 0; ; attempt++) {
        Logger.debug(`[${label}] ${init?.method ?? 'GET'} ${url}`)
        const startMs = Date.now()
        const response = await fetch(url, init)
        Logger.debug(`[${label}] -> ${response.status} in ${Date.now() - startMs}ms`)
        if (response.status !== 429 || attempt >= MAX_RETRIES) return response

        const retryAfterMs = parseRetryAfterMs(response.headers.get('retry-after'))
        const backoffMs = Math.min(BASE_DELAY_MS * 2 ** attempt, MAX_DELAY_MS)
        const delayMs = Math.min(retryAfterMs ?? backoffMs, MAX_DELAY_MS)

        Logger.warn(
            `Rate limited (429) on ${label}, retrying in ${Math.round(delayMs / 1000)}s ` +
                `(attempt ${attempt + 1}/${MAX_RETRIES})`
        )
        await sleep(delayMs)
    }
}
