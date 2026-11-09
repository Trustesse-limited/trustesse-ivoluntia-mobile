import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radii, spacing } from '@/theme';
import { Button } from './Button';
import { Icon, type IconName } from './icons/Icon';
import { Text } from './Text';

interface StateViewProps {
  icon: IconName;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'primary' | 'error';
}

/** Generic centred illustration + text + optional CTA, used by the empty and error states. */
function StateView({ icon, title, message, actionLabel, onAction, tone = 'primary' }: StateViewProps) {
  return (
    <View style={styles.container} accessibilityRole="summary">
      <View style={[styles.iconWrap, { backgroundColor: tone === 'error' ? colors.errorTint : colors.primaryTint }]}>
        <Icon name={icon} size={32} color={tone === 'error' ? 'error' : 'primary'} />
      </View>
      <Text variant="title" align="center">
        {title}
      </Text>
      {message && (
        <Text variant="body" color="textTertiary" align="center">
          {message}
        </Text>
      )}
      {actionLabel && onAction && (
        <Button title={actionLabel} onPress={onAction} variant={tone === 'error' ? 'outline' : 'primary'} size="md" fullWidth={false} style={styles.action} />
      )}
    </View>
  );
}

export function EmptyState(props: Omit<StateViewProps, 'tone' | 'icon'> & { icon?: IconName }) {
  return <StateView {...props} icon={props.icon ?? 'search'} />;
}

export function ErrorState({
  message = 'Something went wrong. Check your connection and try again.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return <StateView tone="error" icon="alert" title="Couldn't load this" message={message} actionLabel="Try again" onAction={onRetry} />;
}

/**
 * Picks the right UI for a TanStack Query result: skeleton while loading, error with retry,
 * empty state, or the content.
 */
export function QueryState<T>({
  query,
  loading,
  empty,
  isEmpty = (d) => Array.isArray(d) && d.length === 0,
  children,
}: {
  query: { data: T | undefined; isPending: boolean; isError: boolean; error?: unknown; refetch: () => unknown };
  loading: ReactNode;
  empty?: ReactNode;
  isEmpty?: (data: T) => boolean;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <>{loading}</>;
  if (query.isError || query.data === undefined) {
    const msg = query.error instanceof Error ? query.error.message : undefined;
    return <ErrorState message={msg} onRetry={() => query.refetch()} />;
  }
  if (empty && isEmpty(query.data)) return <>{empty}</>;
  return <>{children(query.data)}</>;
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xxl },
  iconWrap: { width: 72, height: 72, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  action: { marginTop: spacing.sm },
});
