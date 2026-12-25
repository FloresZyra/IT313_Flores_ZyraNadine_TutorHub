import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { TutorSession } from '@/types/tutoring';

type Props = {
  session: TutorSession;
  booked?: boolean;
  checkedIn?: boolean;
  hasConflict?: boolean;
  onPress: (sessionId:number) => void;
};

function SessionCardComponent({
  session,
  booked = false,
  checkedIn = false,
  hasConflict = false,
  onPress,
}: Props) {
  const initial = session.subject .charAt(0).toUpperCase();

  return (
    <Pressable
      onPress={() => onPress(session.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.avatar, { backgroundColor: session.color }]}>
        <Text style={styles.avatarText}>{initial}</Text>
      </View>

      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {checkedIn ? (
            <View style={styles.checkedInBadge}>
              <Text style={styles.checkedInText}>Checked in</Text>
            </View>
          ) : booked ? (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedText}>Booked</Text>
            </View>
          ) : hasConflict ? (
            <View style={styles.conflictBadge}>
              <Text style={styles.conflictText}>Conflict</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.meta}>
          {session.category} • {session.day} {session.start_time}–{session.end_time}
        </Text>
        <Text style={styles.desc} numberOfLines={2}>
          {session.description}
        </Text>
      </View>
    </Pressable>
  );
}

export const SessionCard = React.memo(SessionCardComponent);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: 'black',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    })
},
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: 'white', fontSize: 18, fontWeight: '700' },
  info: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subject: { fontSize: 16, fontWeight: '700', color: '#0F172A', flex: 1 },
  bookedBadge: {
    backgroundColor: '#FACC15',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  bookedText: { fontSize: 11, fontWeight: '700', color: '#1E293B' },
  checkedInBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  checkedInText: { fontSize: 11, fontWeight: '700', color: '#166534' },
  conflictBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  conflictText: { fontSize: 11, fontWeight: '700', color: '#991B1B' },
  meta: { fontSize: 12, color: '#64748B', marginTop: 2 },
  desc: { fontSize: 13, color: '#334155', marginTop: 4, lineHeight: 18 },
});