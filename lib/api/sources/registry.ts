import type { CharacterSource } from './types'

const providers = new Map<string, CharacterSource.Provider>()

/** Explicit registration only -- nothing is wired up implicitly by file layout. */
export const CharacterSourceRegistry = {
    register: (provider: CharacterSource.Provider) => {
        providers.set(provider.id, provider)
    },
    get: (id: string): CharacterSource.Provider | undefined => providers.get(id),
    list: (): CharacterSource.Provider[] => Array.from(providers.values()),
}
