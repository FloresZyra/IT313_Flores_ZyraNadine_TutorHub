import React, { useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, TabParamList } from '@/navigation/types';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';
import { TutorSession } from '@/types/tutoring';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'MyBookings'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function MyBookingsScreen({ navigation }: Props) {
  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const {
    data: bookings = [],
    isLoading: loadingBookings,
    isError,
    error,
    refetch,
    isRefetching,
  } = useBookings();

  const items = useMemo(() => {
    return bookings
      .map((b) => {
        const session = sessions.find((s) => s.id === b.session_id);
        return session ? { session, checkedIn: b.checked_in, bookingId: b.id } : null;
      })
      .filter(
        (x): x is { session: TutorSession; checkedIn: boolean; bookingId: number } =>
          x !== null
      );
  }, [bookings, sessions]);

  const handlePress = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation]
  );

  if (loadingSessions || loadingBookings) return <StatusView loading />;

  if (isError) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load bookings.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.bookingId)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <SessionCard
            session={item.session}
            booked
            checkedIn={item.checkedIn}
            onPress={handlePress}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>You have no bookings yet.</Text>
        }
        ListFooterComponent={
          items.length > 0 ? (
            <Text style={styles.rlsNote}>
              Only your own bookings appear here (RLS).
            </Text>
          ) : undefined
        }
        refreshControl={
            <RefreshControl
                refreshing={isRefetching}
                onRefresh={() => {
                refetch();
                }}
            />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  listContent: { padding: 16, paddingBottom: 32 },
  empty: { textAlign: 'center', color: '#64748B', marginTop: 40, fontSize: 14 },
  rlsNote: {
    textAlign: 'center',
    fontSize: 12,
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: 8,
  },
});
