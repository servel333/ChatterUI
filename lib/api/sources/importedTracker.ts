import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { Storage } from '@lib/enums/Storage'
import { createMMKVStorage } from '@lib/storage/MMKV'

/**
 * Tracks which CharacterSource search results have already been imported,
 * so any source's browse UI can show an "already imported" indicator
 * without every provider needing to implement that itself. Keyed by
 * `${sourceId}:${itemId}` -- item ids are only unique within a source.
 */
type ImportedTrackerState = {
    importedKeys: Record<string, true>
    markImported: (sourceId: string, itemId: string) => void
}

const keyFor = (sourceId: string, itemId: string) => `${sourceId}:${itemId}`

export const useImportedTrackerStore = create<ImportedTrackerState>()(
    persist(
        (set, get) => ({
            importedKeys: {},
            markImported: (sourceId, itemId) => {
                set({ importedKeys: { ...get().importedKeys, [keyFor(sourceId, itemId)]: true } })
            },
        }),
        {
            name: Storage.SourceImports,
            storage: createMMKVStorage(),
            version: 1,
        }
    )
)

export const markSourceItemImported = (sourceId: string, itemId: string) =>
    useImportedTrackerStore.getState().markImported(sourceId, itemId)

/** Reactive hook for use in a result row -- re-renders that row when its key changes. */
export const useIsSourceItemImported = (sourceId: string, itemId: string): boolean =>
    useImportedTrackerStore((s) => !!s.importedKeys[keyFor(sourceId, itemId)])
