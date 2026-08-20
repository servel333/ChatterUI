import { StyleSheet, Text, View } from 'react-native'

import Avatar from '@components/views/Avatar'
import ThemedButton from '@components/buttons/ThemedButton'
import type { CharacterSource } from '@lib/api/sources'
import { Theme } from '@lib/theme/ThemeManager'

type ChubResultItemProps = {
    item: CharacterSource.SearchItem
    importing: boolean
    onImport: (item: CharacterSource.SearchItem) => void
}

const ChubResultItem: React.FC<ChubResultItemProps> = ({ item, importing, onImport }) => {
    const styles = useStyles()

    return (
        <View style={styles.container}>
            <Avatar targetImage={item.avatarUrl ?? ''} style={styles.avatar} />
            <View style={{ flex: 1, paddingLeft: 12 }}>
                <Text style={styles.nametag} numberOfLines={1}>
                    {item.name}
                </Text>
                {!!item.tagline && (
                    <Text style={styles.tagline} numberOfLines={2}>
                        {item.tagline}
                    </Text>
                )}
            </View>
            <ThemedButton
                label="Import"
                variant="secondary"
                disabled={importing}
                onPress={() => onImport(item)}
            />
        </View>
    )
}

export default ChubResultItem

const useStyles = () => {
    const { color, spacing, borderRadius, fontSize } = Theme.useTheme()

    return StyleSheet.create({
        container: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: color.neutral._100,
            borderRadius: borderRadius.m,
            paddingVertical: spacing.l,
            paddingHorizontal: spacing.xl,
            marginBottom: spacing.m,
        },

        avatar: {
            width: 48,
            height: 48,
            borderRadius: borderRadius.l,
            backgroundColor: color.neutral._200,
            borderColor: color.neutral._200,
            borderWidth: 1,
        },

        nametag: {
            fontSize: fontSize.l,
            fontWeight: '500',
            color: color.text._100,
        },

        tagline: {
            marginTop: spacing.s,
            fontSize: fontSize.s,
            color: color.text._500,
        },
    })
}
