import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';

type RideStatus = 'SEARCHING' | 'DRIVER_ASSIGNED' | 'EN_ROUTE' | 'ARRIVED' | 'IN_RIDE' | 'COMPLETED' | 'CANCELLED';

const STATUS_STEPS: { key: RideStatus; label: string; icon: string }[] = [
  { key: 'SEARCHING', label: 'Finding Driver', icon: '🔍' },
  { key: 'DRIVER_ASSIGNED', label: 'Driver Assigned', icon: '👤' },
  { key: 'EN_ROUTE', label: 'Driver En Route', icon: '🚗' },
  { key: 'ARRIVED', label: 'Driver Arrived', icon: '📍' },
  { key: 'IN_RIDE', label: 'In Ride', icon: '🛣️' },
  { key: 'COMPLETED', label: 'Completed', icon: '✅' },
];
const STATUS_ORDER: RideStatus[] = ['SEARCHING', 'DRIVER_ASSIGNED', 'EN_ROUTE', 'ARRIVED', 'IN_RIDE', 'COMPLETED'];

export default function TrackingScreen({ route, navigation }: any) {
  const { rideId = 'demo' } = route?.params ?? {};
  const [status, setStatus] = useState<RideStatus>('SEARCHING');
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const baseUrl = Platform.OS === 'android' ? 'ws://10.0.2.2:8000' : 'ws://localhost:8000';
    const ws = new WebSocket(`${baseUrl}/ws/${rideId}?pickup_lat=12.9279&pickup_lng=77.6271&drop_lat=12.9784&drop_lng=77.6408`);
    wsRef.current = ws;
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === 'STATUS_CHANGE' && msg.status) setStatus(msg.status as RideStatus);
    };
    return () => ws.close();
  }, [rideId]);

  const currentIndex = STATUS_ORDER.indexOf(status);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Live Tracking</Text>
        {status !== 'COMPLETED' && status !== 'CANCELLED' && (
          <TouchableOpacity 
            onPress={() => {
              setStatus('CANCELLED');
              setTimeout(() => navigation?.navigate('HomeMain'), 1000);
            }} 
            style={{ backgroundColor: 'rgba(239,68,68,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)' }}
          >
            <Text style={{ color: '#EF4444', fontSize: 13, fontWeight: '600' }}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Map placeholder (react-native-maps in production) */}
      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapEmoji}>🗺️</Text>
        <Text style={styles.mapText}>Live Map</Text>
        <Text style={styles.mapSub}>Driver moving towards you</Text>
        <View style={styles.mapStatusBadge}>
          <View style={[styles.statusDot, { backgroundColor: status === 'COMPLETED' ? '#22C55E' : '#6C63FF' }]} />
          <Text style={styles.mapStatusText}>{status.replace('_', ' ')}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Driver card */}
        <View style={styles.driverCard}>
          <Text style={styles.driverAvatar}>👤</Text>
          <View style={styles.driverInfo}>
            <Text style={styles.driverName}>Rajesh Kumar</Text>
            <Text style={styles.driverVehicle}>Maruti Swift • KA01AB1234</Text>
            <Text style={styles.driverRating}>⭐ 4.8</Text>
          </View>
          <View style={styles.driverActions}>
            <TouchableOpacity style={styles.actionBtn}>
              <Text>📞</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Text>💬</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Status stepper */}
        <View style={styles.stepper}>
          <Text style={styles.stepperTitle}>Ride Progress</Text>
          {STATUS_STEPS.map((step, i) => {
            const stepIdx = STATUS_ORDER.indexOf(step.key);
            const done = stepIdx < currentIndex;
            const current = step.key === status;
            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  <View style={[styles.stepCircle, done && styles.stepCircleDone, current && styles.stepCircleCurrent]}>
                    <Text style={styles.stepIcon}>{done ? '✓' : step.icon}</Text>
                  </View>
                  {i < STATUS_STEPS.length - 1 && (
                    <View style={[styles.stepLine, done && styles.stepLineDone]} />
                  )}
                </View>
                <Text style={[styles.stepLabel, done && styles.stepLabelDone, current && styles.stepLabelCurrent]}>
                  {step.label} {current && '←'}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Fare */}
        <View style={styles.fareCard}>
          <Text style={styles.fareLabel}>Estimated Fare</Text>
          <Text style={styles.fareAmount}>₹142–170</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  header: { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#13131A', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  backText: { color: '#fff', fontSize: 20 },
  headerTitle: { flex: 1, color: '#fff', fontSize: 20, fontWeight: '700' },
  rideId: { color: '#666', fontSize: 12 },
  mapPlaceholder: {
    height: 220, backgroundColor: '#0f1020', margin: 16, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  mapEmoji: { fontSize: 40, marginBottom: 8 },
  mapText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  mapSub: { color: '#666', fontSize: 13, marginTop: 4 },
  mapStatusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(108,99,255,0.15)', borderRadius: 100,
    paddingHorizontal: 12, paddingVertical: 6, marginTop: 12,
    borderWidth: 1, borderColor: 'rgba(108,99,255,0.3)',
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  mapStatusText: { color: '#a78bfa', fontSize: 12, fontWeight: '600' },
  content: { padding: 16, gap: 16, paddingBottom: 100 },
  driverCard: {
    backgroundColor: '#13131A', borderRadius: 20, padding: 16,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  driverAvatar: { fontSize: 40 },
  driverInfo: { flex: 1 },
  driverName: { color: '#fff', fontSize: 16, fontWeight: '700' },
  driverVehicle: { color: '#666', fontSize: 13, marginTop: 2 },
  driverRating: { color: '#F59E0B', fontSize: 13, marginTop: 4 },
  driverActions: { flexDirection: 'row', gap: 10 },
  actionBtn: {
    width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  stepper: {
    backgroundColor: '#13131A', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  stepperTitle: { color: '#666', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 0 },
  stepLeft: { alignItems: 'center' },
  stepCircle: {
    width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  stepCircleDone: { backgroundColor: 'rgba(34,197,94,0.15)', borderColor: '#22C55E' },
  stepCircleCurrent: { backgroundColor: 'rgba(108,99,255,0.15)', borderColor: '#6C63FF' },
  stepLine: { width: 2, height: 24, backgroundColor: 'rgba(255,255,255,0.06)', marginVertical: 2 },
  stepLineDone: { backgroundColor: '#22C55E' },
  stepIcon: { fontSize: 14 },
  stepLabel: { color: '#555', fontSize: 14, paddingTop: 6, paddingBottom: 20 },
  stepLabelDone: { color: '#555', textDecorationLine: 'line-through' },
  stepLabelCurrent: { color: '#fff', fontWeight: '600' },
  fareCard: {
    backgroundColor: '#13131A', borderRadius: 20, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  fareLabel: { color: '#666', fontSize: 14 },
  fareAmount: { color: '#fff', fontSize: 24, fontWeight: '800' },
});
