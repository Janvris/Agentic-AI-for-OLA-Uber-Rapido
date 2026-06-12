import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');
const API_BASE = 'http://localhost:8000/api';

const POPULAR_ROUTES = [
  { from: 'Koramangala', to: 'Indiranagar', fromLat: 12.9279, fromLng: 77.6271, toLat: 12.9784, toLng: 77.6408 },
  { from: 'MG Road', to: 'Electronic City', fromLat: 12.9756, fromLng: 77.6099, toLat: 12.8399, toLng: 77.677 },
];

export default function HomeScreen({ navigation }: any) {
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');

  const handleSearch = () => {
    if (!pickup.trim() || !drop.trim()) return;
    navigation?.navigate('Compare', { pickup, drop });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>⚡</Text>
          </View>
          <Text style={styles.title}>RideBot <Text style={styles.titleAccent}>AI</Text></Text>
          <Text style={styles.subtitle}>Compare Uber, Ola & Rapido instantly</Text>
        </View>

        {/* Search */}
        <View style={styles.searchCard}>
          <View style={styles.inputRow}>
            <View style={styles.dot} />
            <TextInput
              value={pickup}
              onChangeText={setPickup}
              placeholder="Pickup location"
              placeholderTextColor="#666"
              style={styles.input}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.inputRow}>
            <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
            <TextInput
              value={drop}
              onChangeText={setDrop}
              placeholder="Drop location"
              placeholderTextColor="#666"
              style={styles.input}
            />
          </View>
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch} activeOpacity={0.8}>
            <Text style={styles.searchBtnText}>⚡ Compare Prices</Text>
          </TouchableOpacity>
        </View>

        {/* Popular routes */}
        <Text style={styles.sectionTitle}>Popular Routes</Text>
        {POPULAR_ROUTES.map(route => (
          <TouchableOpacity
            key={route.from}
            style={styles.routeCard}
            onPress={() => {
              setPickup(route.from);
              setDrop(route.to);
            }}
            activeOpacity={0.7}
          >
            <View style={styles.routeRow}>
              <View style={[styles.dot, { backgroundColor: '#22C55E' }]} />
              <Text style={styles.routeText}>{route.from}</Text>
            </View>
            <View style={styles.routeRow}>
              <View style={[styles.dot, { backgroundColor: '#EF4444' }]} />
              <Text style={styles.routeText}>{route.to}</Text>
            </View>
            <Text style={styles.routeArrow}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { value: '3', label: 'Platforms' },
            { value: '₹2.4k', label: 'Avg saved' },
            { value: '<2s', label: 'Compare' },
          ].map(stat => (
            <View key={stat.label} style={styles.statBox}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  scroll: { padding: 20, paddingBottom: 100 },
  header: { alignItems: 'center', marginVertical: 32 },
  logoContainer: {
    width: 60, height: 60, borderRadius: 18,
    backgroundColor: '#6C63FF', alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, shadowColor: '#6C63FF', shadowOpacity: 0.4, shadowRadius: 20,
  },
  logoIcon: { fontSize: 28 },
  title: { fontSize: 32, fontWeight: '800', color: '#fff' },
  titleAccent: { color: '#6C63FF' },
  subtitle: { color: '#666', marginTop: 6, fontSize: 15 },
  searchCard: {
    backgroundColor: '#13131A',
    borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 24,
  },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#22C55E', flexShrink: 0 },
  input: { flex: 1, color: '#fff', fontSize: 15, paddingVertical: 10 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginVertical: 4, marginLeft: 22 },
  searchBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 14, padding: 16,
    alignItems: 'center', marginTop: 16,
  },
  searchBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  sectionTitle: { color: '#666', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  routeCard: {
    backgroundColor: '#13131A', borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 10, position: 'relative',
  },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 3 },
  routeText: { color: '#aaa', fontSize: 14 },
  routeArrow: { position: 'absolute', right: 16, top: '50%', color: '#444', fontSize: 24 },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  statBox: {
    flex: 1, backgroundColor: '#13131A', borderRadius: 14,
    padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  statValue: { color: '#fff', fontSize: 22, fontWeight: '800' },
  statLabel: { color: '#666', fontSize: 11, marginTop: 4 },
});
