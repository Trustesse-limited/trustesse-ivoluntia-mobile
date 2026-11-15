import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Button, Icon, Text, OfflineNotice } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { notificationService, queryKeys } from '@/services';
import { useTheme, makeStyles, fonts, gutter, radii, sizes, spacing } from '@/theme';

/**
 * Figma: Home header (2128:5338). White, with avatar + "Hello, {name}!", Donate, bell
 * (red dot when there are unread notifications), and the search row.
 */
export function HomeHeader({ search, onSearch }: { search: string; onSearch: (q: string) => void }) {
  const styles = useStyles();
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [text, setText] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  const unread = useQuery({ queryKey: queryKeys.unreadCount, queryFn: notificationService.getUnreadCount });

  // Keep the box in sync when the search is cleared from outside (e.g. "Clear all").
  if (search !== lastSearch) {
    setLastSearch(search);
    setText(search);
  }

  const submit = () => onSearch(text.trim());

  return (
    <>
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.topRow}>
        <Pressable style={styles.greeting} onPress={() => router.push('/more')} accessibilityRole="button" accessibilityLabel="Open profile">
          <Avatar uri={user?.avatarUrl} name={`${user?.firstName} ${user?.lastName}`} size={sizes.avatarSm} />
          <Text variant="title" numberOfLines={1} style={styles.flex}>
            Hello, {user?.firstName || 'there'}!
          </Text>
        </Pressable>
        <View style={styles.actions}>
          <Button title="Donate" size="sm" onPress={() => router.push('/donate')} />
          <Pressable onPress={() => router.push('/notifications')} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Notifications${unread.data ? `, ${unread.data} unread` : ''}`}>
            <Icon name="bell" color="black" />
            {!!unread.data && <View style={styles.dot} />}
          </Pressable>
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Icon name="search" size={20} color="textTertiary" />
          <TextInput
          keyboardAppearance={scheme}
            value={text}
            onChangeText={(t) => {
              setText(t);
              if (!t) onSearch(''); // clearing the box resets results
            }}
            onSubmitEditing={submit}
            placeholder="Search Programs..."
            placeholderTextColor={colors.textTertiary}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            style={styles.input}
            accessibilityLabel="Search programs"
          />
        </View>
        <Pressable onPress={submit} hitSlop={8} accessibilityRole="button">
          <Text variant="label" color="primaryText">
            Search
          </Text>
        </Pressable>
      </View>
    </View>
    <OfflineNotice />
    </>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { backgroundColor: colors.surface, paddingHorizontal: gutter.app, paddingBottom: spacing.lg, gap: 20 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  greeting: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  flex: { flexShrink: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  dot: {
    position: 'absolute',
    top: 1,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.notificationDot,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  searchBox: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.borderSearch,
    borderRadius: radii.lg,
  },
  input: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.textPrimary, paddingVertical: 0 },
}));
