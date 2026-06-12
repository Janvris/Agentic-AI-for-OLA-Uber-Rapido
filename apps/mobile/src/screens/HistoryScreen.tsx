import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

const PLATFORM_EMOJI: Record<string, string> = {
  uber: '⚫', ola: '🟢', rapido: '🟠',
};

const MOCK_HISTORY = [
  {
    id: 'RPD-A1B2C3D4', platform: 'rapido', type: 'Bike', status: 'COMPLETED',
    date: 'Today, 8:30 AM', price: '₹45', pickup: 'Koramangala', drop: 'Indiranagar'
  },
  {
    id: 'OLA-E5F6G7H8', platform: 'ola', type: 'Mini', status: 'COMPLETED',
    date: 'Yesterday, 6:15 PM', price: '₹142', pickup: 'MG Road', drop: 'Electronic City'
  },
  {
    id: 'UBR-I9J0K1L2', platform: 'uber', type: 'Go', status: 'CANCELLED',
    date: 'May 20, 11:45 AM', price: '₹98', pickup: 'HSR Layout', drop: 'Cubbon Park'
  },
];

export default function HistoryScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate network
    setTimeout(() => setLoading(false), 800);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ride History</Text>
      </View>

      {/* Savings summary */}
      <View style={styles.savingsCard}>
        <View style={styles.savingsRow}>
          <Text style={styles.savingsIcon}>📉</Text>
          <Text style={styles.savingsTitle}>Savings Summary</Text>
        </View>
        <View style={styles.statsGrid}>
          <View style={styles.statCol}>
            <Text style={styles.statValGreen}>₹280</Text>
            <Text style={styles.statLabel}>Total Saved</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={styles.statVal}>₹285</Text>
            <Text style={styles.statLabel}>Total Spent</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCol}>
            <Text style={styles.statValPurple}>49%</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#6C63FF" />
        </View>
      ) : (
        <FlatList
          data={MOCK_HISTORY}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.card} 
              activeOpacity={0.8}
              onPress={() => navigation?.navigate('Tracking', { rideId: item.id })}
            >
              <View style={styles.cardHeader}>
                <View style={styles.platformBadge}>
                  <Text style={styles.platformEmoji}>{PLATFORM_EMOJI[item.platform]}</Text>
                </View>
                <View style={styles.rideInfo}>
                  <Text style={styles.rideName}>{item.platform.toUpperCase()} {item.type}</Text>
                  <Text style={styles.rideDate}>{item.date}</Text>
                </View>
                <View style={styles.priceInfo}>
                  <Text style={styles.price}>{item.price}</Text>
                  <View style={[styles.statusBadge, item.status === 'COMPLETED' ? styles.statusGreen : styles.statusRed]}>
                    <Text style={[styles.statusText, item.status === 'COMPLETED' ? styles.statusTextGreen : styles.statusTextRed]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.routeBox}>
                <View style={styles.routeRow}>
                  <View style={[styles.dot, { backgroundColor: '#22C55E' }]} />
                  <Text style={styles.routeText}>{item.pickup}</Text>
                </View>
                <View style={styles.routeLine} />
                <View style={styles.routeRow}>
                  <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
                  <Text style={styles.routeText}>{item.drop}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  header: { padding: 20, paddingTop: 10 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: '800' },
  savingsCard: {
    backgroundColor: '#13131A', margin: 16, marginTop: 0, borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)',
  },
  savingsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  savingsIcon: { fontSize: 20 },
  savingsTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  statsGrid: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statCol: { alignItems: 'center', flex: 1 },
  statDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.1)' },
  statValGreen: { color: '#22C55E', fontSize: 22, fontWeight: '800' },
  statVal: { color: '#fff', fontSize: 22, fontWeight: '800' },
  statValPurple: { color: '#a78bfa', fontSize: 22, fontWeight: '800' },
  statLabel: { color: '#666', fontSize: 11, marginTop: 4, textTransform: 'uppercase' },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, paddingBottom: 100, gap: 12 },
  card: {
    backgroundColor: '#13131A', borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  platformBadge: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  platformEmoji: { fontSize: 20 },
  rideInfo: { flex: 1, marginLeft: 12 },
  rideName: { color: '#fff', fontSize: 16, fontWeight: '700' },
  rideDate: { color: '#666', fontSize: 12, marginTop: 2 },
  priceInfo: { alignItems: 'flex-end' },
  price: { color: '#fff', fontSize: 16, fontWeight: '800' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 100, marginTop: 4 },
  statusGreen: { backgroundColor: 'rgba(34,197,94,0.15)' },
  statusRed: { backgroundColor: 'rgba(239,68,68,0.15)' },
  statusText: { fontSize: 10, fontWeight: '800' },
  statusTextGreen: { color: '#22C55E' },
  statusTextRed: { color: '#EF4444' },
  routeBox: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 12 },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  routeText: { color: '#aaa', fontSize: 13 },
  routeLine: { width: 2, height: 12, backgroundColor: 'rgba(255,255,255,0.1)', marginLeft: 3, marginVertical: 2 },
});
