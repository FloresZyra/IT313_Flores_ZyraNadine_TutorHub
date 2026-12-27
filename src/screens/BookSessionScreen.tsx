import React, { useLayoutEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/types';
import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';
import { useBookSession } from '@/hooks/useBookSession';
import { hasConflict } from '@/utils/hasConflict';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { StatusView } from '@/components/StatusView';

type Props = NativeStackScreenProps<RootStackParamList, 'BookSession'>;

export function BookSessionScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookMutation = useBookSession();

  const session = sessions.find((s) => s.id === sessionId);

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [idError, setIdError] = useState<string | undefined>();
  const [topicError, setTopicError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: `Book ${session.subject}` });
    }
  }, [navigation, session]);

  const conflictSession = useMemo(() => {
    if (!session) return null;
    const bookedIds = new Set(bookings.map((b) => b.session_id));
    const bookedSessions = sessions.filter((s) => bookedIds.has(s.id));
    return hasConflict(session, bookedSessions);
  }, [session, bookings, sessions]);

  if (!session) return <StatusView emptyText="Session not found." />;

  const handleSubmit = async () => {
    const cleanId = studentId.trim();
    const cleanTopic = topic.trim();

    let valid = true;
    if (!/^\d{10}$/.test(cleanId)) {
      setIdError('A student ID must have exactly 10 digits.');
      valid = false;
    } else {
      setIdError(undefined);
    }

    if (cleanTopic.length < 5) {
      setTopicError('Describe the topic in at least 5 characters.');
      valid = false;
    } else {
      setTopicError(undefined);
    }

    if (!valid) return;

    setSubmitError(null);
    try {
      await bookMutation.mutateAsync({
        session_id: session.id,
        student_id: cleanId,
        topic: cleanTopic,
      });
      navigation.goBack();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not save your booking.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {conflictSession ? (
          <View style={styles.warningBox}>
            <Text style={styles.warningTitle}>Schedule conflict</Text>
            <Text style={styles.warningBody}>
              You already booked {conflictSession.subject} on{' '}
              {conflictSession.day} {conflictSession.start_time}–
              {conflictSession.end_time}.
            </Text>
          </View>
        ) : null}

        <FormField
          label="Student ID"
          placeholder="2023301234"
          keyboardType="number-pad"
          maxLength={10}
          value={studentId}
          onChangeText={setStudentId}
          error={idError}
        />

        <FormField
          label="What do you need help with?"
          placeholder="e.g. Limits and derivatives practice"
          multiline
          style={styles.textArea}
          value={topic}
          onChangeText={setTopic}
          error={topicError}
        />

        {submitError ? <Text style={styles.submitErr}>{submitError}</Text> : null}

        <View style={styles.btnWrap}>
          <PrimaryButton
            title={conflictSession ? 'Book anyway' : 'Confirm booking'}
            onPress={handleSubmit}
            loading={bookMutation.isPending}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { padding: 20, paddingBottom: 40 },
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warningTitle: { fontSize: 14, fontWeight: '700', color: '#92400E' },
  warningBody: { fontSize: 13, color: '#92400E', marginTop: 2 },
  textArea: { minHeight: 88, textAlignVertical: 'top' },
  submitErr: { color: '#DC2626', fontSize: 13, marginBottom: 10 },
  btnWrap: { marginTop: 8 },
});
