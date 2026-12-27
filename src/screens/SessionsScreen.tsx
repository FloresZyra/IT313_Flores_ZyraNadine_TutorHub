import React, { useCallback, useMemo } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, TabParamList } from '@/navigation/types';
import { Category, TutorSession } from '@/types/tutoring';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useFilterStore } from '@/store/useFilterStore';
import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';
import { FilterChip } from '@/components/FilterChip';
import { SessionCard } from '@/components/SessionCard';
import { StatusView } from '@/components/StatusView';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, 'Sessions'>,
  NativeStackScreenProps<RootStackParamList>
>;

const CATEGORIES: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

export function SessionsScreen({ navigation }: Props) {
  const {
    data: sessions = [],
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useSessions();
  const { data: bookings = [], refetch: refetchBookings } = useBookings();

 
  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clear = useFilterStore((s) => s.clear);

  const bookedBySessionId = useMemo(() => {
    const map = new Map<number, boolean>();
    for (const b of bookings) {
      map.set(b.session_id, b.checked_in);
    }
    return map;
  }, [bookings]);

  const bookedSessions = useMemo(
    () => sessions.filter((s) => bookedBySessionId.has(s.id)),
    [sessions, bookedBySessionId]
  );

  const filtered = useMemo(
    () => filterSessions(sessions, query, category),
    [sessions, query, category]
  );

  const handleOpenDetails = useCallback(
    (sessionId: number) => {
      navigation.navigate('SessionDetails', { sessionId });
    },
    [navigation]
  );

  const handleRefresh = useCallback(() => {
    refetch();
    refetchBookings();
  }, [refetch, refetchBookings]);

  const renderItem = useCallback(
    ({ item }: { item: TutorSession }) => {
      const isBooked = bookedBySessionId.has(item.id);
      const isCheckedIn = bookedBySessionId.get(item.id) === true;
      const conflict = !isBooked && hasConflict(item, bookedSessions) !== null;

      return (
        <SessionCard
          session={item}
          booked={isBooked}
          checkedIn={isCheckedIn}
          hasConflict={conflict}
          onPress={handleOpenDetails}
        />
      );
    },
    [bookedBySessionId, bookedSessions, handleOpenDetails]
  );

  if (isLoading) {
    return <StatusView loading />;
  }

  if (isError) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load sessions.'}
        onRetry={handleRefresh}
      />
    );
  }

  const hasFilters = query.trim().length > 0 || category !== 'All';

  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search subject or tutor..."
            placeholderTextColor="#94A3B8"
            value={query}
            onChangeText={setQuery}
          />
          {hasFilters ? (
            <Pressable onPress={clear} style={styles.clearBtn}>
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => (
            <FilterChip
              key={cat}
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.headerCount}>
            {filtered.length} {filtered.length === 1 ? 'session' : 'sessions'} this week
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No sessions match your search.</Text>
        }
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  controls: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  clearText: { fontSize: 13, fontWeight: '700', color: '#1E293B' },
  chipsRow: { paddingVertical: 10 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  headerCount: { fontSize: 13, color: '#64748B', marginBottom: 10, fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#64748B', marginTop: 40, fontSize: 14 },
});