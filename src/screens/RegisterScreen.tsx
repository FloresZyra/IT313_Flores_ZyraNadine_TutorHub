import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@/navigation/types';
import { FormField } from '@/components/FormField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { signUp } from '@/services/authApi';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await signUp(trimmedEmail, password);
      Alert.alert(
        'Account Created',
        'If email confirmation is enabled in Supabase, check your inbox before logging in.'
      );
      navigation.navigate('Login');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not create account. Please try again.'
      );
    } finally {
      setLoading(false);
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
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join TutorHub CDO Campus.</Text>

        <FormField
          label="Email"
          placeholder="you@ustp.edu.ph"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <FormField
          label="Password"
          placeholder="At least 6 characters"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <FormField
          label="Confirm Password"
          placeholder="Re-enter your password"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
          error={error ?? undefined}
        />

        <View style={styles.btnWrap}>
          <PrimaryButton
            title="Register"
            onPress={handleRegister}
            loading={loading}
          />
        </View>

        <Pressable
          onPress={() => navigation.navigate('Login')}
          style={styles.linkWrap}
        >
          <Text style={styles.linkText}>Already have an account? Log in</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F8FAFC' },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 30, fontWeight: '800', color: '#1A1751' },
  subtitle: { fontSize: 15, color: '#64748B', marginTop: 4, marginBottom: 24 },
  btnWrap: { marginTop: 8 },
  linkWrap: { marginTop: 18, alignItems: 'center' },
  linkText: { color: '#1A1751', fontSize: 14, fontWeight: '700' },
});
