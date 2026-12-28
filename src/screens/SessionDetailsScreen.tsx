import React, { useLayoutEffect, useState } from 'react';
import { Alert, Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { RootStackParamList } from '@/navigation/types';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useCancelBooking, useCheckIn } from '@/hooks/useBookSession';
import { distanceM } from '@/utils/distance';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [], isLoading } = useSessions();
  const { data: bookings = [] } = useBookings();
  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckIn();

  const [checkInMsg, setCheckInMsg] = useState<string | null>(null);
  const [locationBlocked, setLocationBlocked] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [reminderId, setReminderId] = useState<string | null>(null);

  const session = sessions.find((s) => s.id === sessionId);
  const booking = bookings.find((b) => b.session_id === sessionId);

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: session.subject });
    }
  }, [navigation, session]);

  if (isLoading) return <StatusView loading />;
  if (!session) return <StatusView emptyText="Session not found." />;

  const handleCheckIn = async () => {
    if (!booking) return;
    setCheckInMsg(null);
    setLocationBlocked(false);
    setCheckingIn(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) {
        setLocationBlocked(!perm.canAskAgain);
        setCheckInMsg(
          perm.canAskAgain
            ? 'Location permission denied. Allow location access to check in.'
            : 'Location permission blocked. Open Settings to allow it.'
        );
        return;
      }

      const pos = await Location.getCurrentPositionAsync({});
      const dist = distanceM(
        pos.coords.latitude,
        pos.coords.longitude,
        session.lat,
        session.lng
      );

      if (dist > 200) {
        setCheckInMsg(
          `You are ${Math.round(dist)} m away. Move within 200 m of ${session.room} to check in.`
        );
        return;
      }

      await checkInMutation.mutateAsync(booking.id);
      setCheckInMsg('Checked in successfully!');
    } catch {
      setCheckInMsg('Could not verify your location. Please try again.');
    } finally {
      setCheckingIn(false);
    }
  };

  const handleToggleReminder = async () => {
    if (reminderId) {
      await Notifications.cancelScheduledNotificationAsync(reminderId);
      setReminderId(null);
      Alert.alert('Reminder canceled', 'Your session reminder has been removed.');
      return;
    }

    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission needed',
        'Enable notifications in Settings to receive session reminders.'
      );
      return;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Session Reminders',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Upcoming Session: ${session.subject}`,
        body: `Starts ${session.day} ${session.start_time} at ${session.room}.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5,
        channelId: Platform.OS === 'android' ? 'reminders' : undefined,
      },
    });
    setReminderId(id);
    Alert.alert('Reminder set', 'You will receive a test notification in 5 seconds.');
  };

  const handleCancel = () => {
    if (!booking) return;
    Alert.alert(
      'Cancel booking',
      `Are you sure you want to cancel your booking for ${session.subject}?`,
      [
        { text: 'Keep it', style: 'cancel' },
        {
          text: 'Cancel booking',
          style: 'destructive',
          onPress: () => cancelMutation.mutate(booking.id),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={[styles.banner, { backgroundColor: session.color }]}>
        <Text style={styles.bannerLetter}>
          {session.subject.charAt(0).toUpperCase()}
        </Text>
      </View>

      <Text style={styles.subject}>{session.subject}</Text>
      <Text style={styles.meta}>
        {session.category} • {session.seats} seats
      </Text>
      <Text style={styles.desc}>{session.description}</Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Tutor</Text>
        <Text style={styles.infoValue}>{session.tutor}</Text>
        <Text style={[styles.infoLabel, styles.spacing]}>When</Text>
        <Text style={styles.infoValue}>
          {session.day}, {session.start_time} – {session.end_time}
        </Text>
        <Text style={[styles.infoLabel, styles.spacing]}>Where</Text>
        <Text style={styles.infoValue}>{session.room}</Text>
      </View>

      {booking ? (
        <View style={styles.bookedSection}>
          <Text style={styles.statusText}>
            {booking.checked_in
              ? 'You are checked in to this session.'
              : 'You booked this session.'}
          </Text>

          <View style={styles.actionRow}>
            <View style={styles.actionCol}>
              <PrimaryButton
                title={booking.checked_in ? 'Checked in' : 'Check in'}
                onPress={handleCheckIn}
                disabled={booking.checked_in}
                loading={checkingIn || checkInMutation.isPending}
              />
            </View>
            
            <View style={styles.actionCol}>
              <PrimaryButton
                title={reminderId ? 'Cancel reminder' : 'Remind me'}
                variant="outline"
                onPress={handleToggleReminder}
              />
            </View>
          </View>

          {checkInMsg ? (
            <View style={styles.msgBox}>
              <Text style={styles.msgText}>{checkInMsg}</Text>
              {locationBlocked ? (
                <View style={styles.settingsBtn}>
                  <PrimaryButton
                    title="Open Settings"
                    variant="outline"
                    onPress={() => Linking.openSettings()}
                  />
                </View>
              ) : null}
            </View>
          ) : null}

          <View style={styles.cancelWrap}>
            <PrimaryButton
              title="Cancel booking"
              variant="danger"
              onPress={handleCancel}
              loading={cancelMutation.isPending}
            />
          </View>
        </View>
      ) : (
        <View style={styles.bookBtnWrap}>
          <PrimaryButton
            title="Book this session"
            onPress={() => navigation.navigate('BookSession', { sessionId: session.id })}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 40 },
  banner: {
    height: 110,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  bannerLetter: { color: 'white', fontSize: 44, fontWeight: '800' },
  subject: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  meta: { fontSize: 13, color: '#64748B', marginTop: 2 },
  desc: { fontSize: 14, color: '#334155', marginTop: 10, lineHeight: 20 },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  infoValue: { fontSize: 15, color: '#0F172A', fontWeight: '700', marginTop: 2 },
  spacing: { marginTop: 12 },
  settingsBtn: { marginTop: 10 },
  bookedSection: { marginTop: 20 },
  statusText: {
    textAlign: 'center',
    color: '#15803D',
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 12,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionCol: { flex: 1 },
  msgBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
  },
  msgText: { color: '#92400E', fontSize: 13, textAlign: 'center' },
  cancelWrap: { marginTop: 14 },
  bookBtnWrap: { marginTop: 24 },
});