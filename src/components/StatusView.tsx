import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from './PrimaryButton';

type Props = {
  loading?: boolean;
  error?: string | null;
  emptyText?: string;
  onRetry?: () => void;
};

export function StatusView({ loading, error, emptyText, onRetry }: Props) {
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1A1751" />
        <Text style={styles.msg}>Loading...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errTitle}>Something went wrong</Text>
        <Text style={styles.msg}>{error}</Text>
        {onRetry ? (
          <View style={styles.btnWrap}>
            <PrimaryButton title="Retry" onPress={onRetry} />
          </View>
        ) : null}
      </View>
    );
  }
  return (
    <View style={styles.center}>
      <Text style={styles.msg}>{emptyText ?? 'No items found.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errTitle: { fontSize: 16, fontWeight: '700', color: '#DC2626', marginBottom: 4 },
  msg: { fontSize: 14, color: '#64748B', textAlign: 'center', marginTop: 8 },
  btnWrap: { marginTop: 16, width: 140 },
});

