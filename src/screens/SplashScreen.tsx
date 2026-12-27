import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>TutorHub</Text>
      <Text style={styles.sub}>CDO Campus Peer Tutoring</Text>
      <ActivityIndicator size="large" color="#FACC15" style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1751',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logo: { color: 'white', fontSize: 34, fontWeight: '800' },
  sub: { color: '#CBD5E1', fontSize: 14, marginTop: 6 },
  spinner: { marginTop: 28 },
});
