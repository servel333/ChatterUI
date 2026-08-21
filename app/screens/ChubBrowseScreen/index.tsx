import { useState } from 'react'
import { FlatList, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import ThemedTextInput from '@components/input/ThemedTextInput'
import HeaderTitle from '@components/views/HeaderTitle'
import {
    CharacterSourceRegistry,
    markSourceItemImported,
    type CharacterSource,
} from '@lib/api/sources'
import { Characters } from '@lib/state/Characters'
import { Logger } from '@lib/state/Logger'
import { Theme } from '@lib/theme/ThemeManager'

import ChubResultItem from './ChubResultItem'

// Only Chub.ai is registered today -- more sources register into
// CharacterSourceRegistry over time, at which point this screen should grow
// a source picker instead of hardcoding one. See wrk/todo/chatter-ai.md.
const SOURCE_ID = 'chub'

const ChubBrowseScreen = () => {
    const { spacing } = Theme.useTheme()
    const source = CharacterSourceRegistry.get(SOURCE_ID)

    const [query, setQuery] = useState('')
    const [results, setResults] = useState<CharacterSource.SearchItem[]>([])
    const [searching, setSearching] = useState(false)
    const [importingId, setImportingId] = useState<string | undefined>(undefined)

    const runSearch = async () => {
        if (!source) return
        setSearching(true)
        const { items } = await source.search({ query })
        setResults(items)
        setSearching(false)
    }

    const handleImport = async (item: CharacterSource.SearchItem) => {
        if (!source || importingId !== undefined) return
        setImportingId(item.id)
        try {
            const fetched = await source.fetchCard(item)
            if (!fetched) {
                Logger.errorToast(`Failed to fetch card for '${item.name}'`)
                return
            }
            await Characters.createCharacterFromSourceCard(fetched)
            markSourceItemImported(SOURCE_ID, item.id)
            Logger.infoToast(`Imported '${item.name}'`)
        } finally {
            setImportingId(undefined)
        }
    }

    return (
        <SafeAreaView
            edges={['bottom']}
            style={{
                paddingTop: spacing.xl,
                paddingHorizontal: spacing.xl,
                paddingBottom: spacing.xl2,
                flex: 1,
            }}>
            <HeaderTitle title={`Browse ${source?.displayName ?? 'Chub.ai'}`} />

            <ThemedTextInput
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={runSearch}
                placeholder="Search characters..."
                returnKeyType="search"
                containerStyle={{ flex: 0, marginBottom: spacing.l }}
            />

            <FlatList
                data={results}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ChubResultItem
                        item={item}
                        sourceId={SOURCE_ID}
                        importing={importingId !== undefined}
                        onImport={handleImport}
                    />
                )}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={() => (
                    <View style={{ paddingTop: spacing.xl2 }}>
                        <Text style={{ textAlign: 'center', color: 'gray' }}>
                            {searching
                                ? 'Searching...'
                                : query
                                  ? 'No results'
                                  : 'Search Chub.ai for characters to import'}
                        </Text>
                    </View>
                )}
            />
        </SafeAreaView>
    )
}

export default ChubBrowseScreen
