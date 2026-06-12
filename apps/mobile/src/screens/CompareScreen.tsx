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
  RefreshControl,
  Platform,
} from 'react-native';

interface RideEstimate {
  platform: 'uber' | 'ola' | 'rapido';
  ride_type: string;
  price_min: number;
  price_max: number;
  eta_minutes: number;
  distance_km: number;
  surge_multiplier: number;
}

const PLATFORM_COLORS: Record<string, string> = {
  uber: '#000', ola: '#25b847', rapido: '#FF6B2B',
};
const PLATFORM_EMOJI: Record<string, string> = {
  uber: '⚫', ola: '🟢', rapido: '🟠',
};

const MOCK_ESTIMATES: RideEstimate[] = [
  { platform: 'rapido', ride_type: 'Bike', price_min: 45, price_max: 52, eta_minutes: 3, distance_km: 5.2, surge_multiplier: 1.0 },
  { platform: 'ola', ride_type: 'Auto', price_min: 68, price_max: 78, eta_minutes: 4, distance_km: 5.2, surge_multiplier: 1.0 },
  { platform: 'rapido', ride_type: 'Auto', price_min: 72, price_max: 83, eta_minutes: 5, distance_km: 5.2, surge_multiplier: 1.0 },
  { platform: 'ola', ride_type: 'Mini', price_min: 95, price_max: 112, eta_minutes: 6, distance_km: 5.2, surge_multiplier: 1.1 },
  { platform: 'uber', ride_type: 'Go', price_min: 142, price_max: 170, eta_minutes: 7, distance_km: 5.2, surge_multiplier: 1.2 },
  { platform: 'uber', ride_type: 'Comfort', price_min: 225, price_max: 270, eta_minutes: 11, distance_km: 5.2, surge_multiplier: 1.3 },
];

function EstimateCard({ item, isBest, maxPrice, onBook }: { item: RideEstimate; isBest: boolean; maxPrice: number; onBook: () => void }) {
  const savings = maxPrice - item.price_min;
  return (
    <TouchableOpacity
      style={[styles.card, isBest && styles.bestCard]}
      onPress={onBook}
      activeOpacity={0.8}
    >
      {isBest && (
        <View style={styles.bestBadge}>
          <Text style={styles.bestBadgeText}>🏆 BEST PICK</Text>
        </View>
      )}
      <View style={styles.cardTop}>
        <View style={[styles.platformBadge, { backgroundColor: PLATFORM_COLORS[item.platform] + '30', borderColor: PLATFORM_COLORS[item.platform] + '60' }]}>
          <Text style={styles.platformEmoji}>{PLATFORM_EMOJI[item.platform]}</Text>
          <Text style={[styles.platformName, { color: PLATFORM_COLORS[item.platform] === '#000' ? '#fff' : PLATFORM_COLORS[item.platform] }]}>
            {item.platform.toUpperCase()}
          </Text>
          <Text style={styles.rideType}>{item.ride_type}</Text>
        </View>
        <View style={styles.priceBlock}>
          <Text style={styles.price}>₹{item.price_min}–{item.price_max}</Text>
          {item.surge_multiplier > 1 && (
            <Text style={styles.surge}>{item.surge_multiplier}x surge</Text>
          )}
        </View>
      </View>
      <View style={styles.cardMeta}>
        <Text style={styles.meta}>⏱ {item.eta_minutes} min</Text>
        <Text style={styles.meta}>📍 {item.distance_km} km</Text>
        {savings > 0 && <Text style={styles.savings}>💚 Save ₹{savings}</Text>}
      </View>
      <TouchableOpacity
        style={[styles.bookBtn, isBest && styles.bookBtnBest]}
        onPress={onBook}
        activeOpacity={0.8}
      >
        <Text style={styles.bookBtnText}>{isBest ? '⚡ Book Now' : 'Book'}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export default function CompareScreen({ route, navigation }: any) {
  const [estimates, setEstimates] = useState<RideEstimate[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { pickup = 'Koramangala', drop = 'Indiranagar' } = route?.params ?? {};

  const fetchEstimates = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    try {
      const baseUrl = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';
      const res = await fetch(`${baseUrl}/api/rides/estimate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pickup_lat: 12.9279, pickup_lng: 77.6271, drop_lat: 12.9784, drop_lng: 77.6408 }),
      });
      const data = await res.json();
      setEstimates(data.all.sort((a: RideEstimate, b: RideEstimate) => a.price_min - b.price_min));
    } catch {
      setEstimates(MOCK_ESTIMATES);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchEstimates(); }, []);

  const maxPrice = estimates.length ? Math.max(...estimates.map(e => e.price_max)) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Price Comparison</Text>
          <Text style={styles.headerSub}>{pickup} → {drop}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#6C63FF" />
          <Text style={styles.loadingText}>Checking all platforms...</Text>
        </View>
      ) : (
        <FlatList
          data={estimates}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchEstimates(true)} tintColor="#6C63FF" />}
          renderItem={({ item, index }) => (
            <EstimateCard
              item={item}
              isBest={index === 0}
              maxPrice={maxPrice}
              onBook={() => navigation?.navigate('Tracking', { rideId: 'demo' })}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#13131A', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  backBtnText: { color: '#fff', fontSize: 20 },
  headerText: { flex: 1 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  headerSub: { color: '#666', fontSize: 12, marginTop: 2 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingText: { color: '#666', fontSize: 14 },
  list: { padding: 16, paddingBottom: 100, gap: 12 },
  card: {
    backgroundColor: '#13131A', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  bestCard: {
    borderColor: 'rgba(34,197,94,0.4)',
    shadowColor: '#22C55E', shadowOpacity: 0.2, shadowRadius: 16,
  },
  bestBadge: {
    backgroundColor: '#22C55E', borderRadius: 100, paddingHorizontal: 10, paddingVertical: 3,
    alignSelf: 'flex-start', marginBottom: 10,
  },
  bestBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  platformBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 12, borderWidth: 1,
  },
  platformEmoji: { fontSize: 16 },
  platformName: { fontSize: 13, fontWeight: '700' },
  rideType: { color: '#666', fontSize: 12 },
  priceBlock: { alignItems: 'flex-end' },
  price: { color: '#fff', fontSize: 20, fontWeight: '800' },
  surge: { color: '#F59E0B', fontSize: 11, marginTop: 2 },
  cardMeta: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  meta: { color: '#666', fontSize: 13 },
  savings: { color: '#22C55E', fontSize: 13, fontWeight: '600' },
  bookBtn: {
    backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 14, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  bookBtnBest: { backgroundColor: '#22C55E' },
  bookBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
