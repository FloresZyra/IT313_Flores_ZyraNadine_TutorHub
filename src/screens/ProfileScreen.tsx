import React, { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { useProfileStore } from '@/store/useProfileStore';
import { signOut } from '@/services/authApi';
import { PrimaryButton } from '@/components/PrimaryButton';

export function ProfileScreen() {
  const { session } = useAuth();
  const { data: bookings = [] } = useBookings();
  const photoUri = useProfileStore((s) => s.photoUri);
  const setPhotoUri = useProfileStore((s) => s.setPhotoUri);

  const [permMessage, setPermMessage] = useState<string | null>(null);
  const [permBlocked, setPermBlocked] = useState(false);

  const checkedInCount = bookings.filter((b) => b.checked_in).length;

  const pickFromLibrary = async () => {
    setPermMessage(null);
    setPermBlocked(false);

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setPermMessage(
        perm.canAskAgain
          ? 'Photo library permission denied.'
          : 'Photo library permission blocked. Open Settings to allow it.'
      );
      setPermBlocked(!perm.canAskAgain);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    setPermMessage(null);
    setPermBlocked(false);

    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setPermMessage(
        perm.canAskAgain
          ? 'Camera permission denied.'
          : 'Camera permission blocked. Open Settings to allow it.'
      );
      setPermBlocked(!perm.canAskAgain);
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut() },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatarWrap}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.placeholderText}>No photo</Text>
          </View>
        )}
      </View>

      <Text style={styles.email}>{session?.user.email ?? 'Student'}</Text>
      <Text style={styles.stats}>
        {bookings.length} bookings • {checkedInCount} checked in
      </Text>

      <View style={styles.btnRow}>
        <View style={styles.btnCol}>
          <PrimaryButton title="Choose photo" onPress={pickFromLibrary} />
        </View>
        <View style={styles.btnCol}>
          <PrimaryButton
            title="Take photo"
            variant="outline"
            onPress={takePhoto}
          />
        </View>
      </View>

      {permMessage ? (
        <View style={styles.permCard}>
          <Text style={styles.permText}>{permMessage}</Text>
          {permBlocked ? (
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

      <View style={styles.logoutWrap}>
        <PrimaryButton title="Log out" variant="danger" onPress={handleLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20, alignItems: 'center' },
  avatarWrap: { marginTop: 16, marginBottom: 14 },
  avatar: { width: 112, height: 112, borderRadius: 56 },
  avatarPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderColor: '#FACC15',
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { color: '#64748B', fontSize: 13, fontWeight: '600' },
  email: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  stats: { fontSize: 13, color: '#64748B', marginTop: 4, marginBottom: 22 },
  btnRow: { flexDirection: 'row', gap: 10, width: '100%' },
  btnCol: { flex: 1 },
  permCard: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  permText: { fontSize: 13, color: '#1E293B', textAlign: 'center' },
  settingsBtn: { marginTop: 10 },
  logoutWrap: { width: '100%', marginTop: 'auto', marginBottom: 16 },
});
