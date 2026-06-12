import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Switch,
} from 'react-native';

const PREFERENCES = {
  platform: 'Auto (Best Pick)',
  type: 'Any',
  payment: 'UPI',
};

export default function ProfileScreen() {
  const [autoBook, setAutoBook] = useState(false);
  const [notifications, setNotifications] = useState(true);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0F" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile & Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>U</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>User Name</Text>
            <Text style={styles.userPhone}>+91 98765 43210</Text>
          </View>
          <TouchableOpacity style={styles.editBtn}>
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Preferences */}
        <Text style={styles.sectionTitle}>RIDE PREFERENCES</Text>
        <View style={styles.section}>
          <TouchableOpacity style={styles.row}>
            <Text style={styles.rowLabel}>Preferred Platform</Text>
            <View style={styles.rowValueBox}>
              <Text style={styles.rowValue}>{PREFERENCES.platform}</Text>
              <Text style={styles.arrow}>›</Text>
            </View>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row}>
            <Text style={styles.rowLabel}>Preferred Ride Type</Text>
            <View style={styles.rowValueBox}>
              <Text style={styles.rowValue}>{PREFERENCES.type}</Text>
              <Text style={styles.arrow}>›</Text>
            </View>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row}>
            <Text style={styles.rowLabel}>Payment Method</Text>
            <View style={styles.rowValueBox}>
              <Text style={styles.rowValue}>{PREFERENCES.payment}</Text>
              <Text style={styles.arrow}>›</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Agent Settings */}
        <Text style={styles.sectionTitle}>AI AGENT</Text>
        <View style={styles.section}>
          <View style={styles.row}>
            <View>
              <Text style={styles.rowLabel}>Auto-book best option</Text>
              <Text style={styles.rowSub}>Agent books without confirmation</Text>
            </View>
            <Switch 
              value={autoBook} 
              onValueChange={setAutoBook} 
              trackColor={{ false: '#333', true: '#6C63FF' }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* App Settings */}
        <Text style={styles.sectionTitle}>APP SETTINGS</Text>
        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Push Notifications</Text>
            <Switch 
              value={notifications} 
              onValueChange={setNotifications} 
              trackColor={{ false: '#333', true: '#22C55E' }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.row}>
            <Text style={[styles.rowLabel, { color: '#EF4444' }]}>Log Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>RideBot AI v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  header: { padding: 20, paddingTop: 10 },
  headerTitle: { color: '#fff', fontSize: 28, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 100 },
  userCard: {
    backgroundColor: '#13131A', borderRadius: 20, padding: 16,
    flexDirection: 'row', alignItems: 'center', marginBottom: 24,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  avatar: {
    width: 60, height: 60, borderRadius: 30, backgroundColor: '#6C63FF',
    alignItems: 'center', justifyContent: 'center', marginRight: 16,
  },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  userInfo: { flex: 1 },
  userName: { color: '#fff', fontSize: 18, fontWeight: '700' },
  userPhone: { color: '#666', fontSize: 14, marginTop: 4 },
  editBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  editBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  sectionTitle: { color: '#666', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginLeft: 8 },
  section: {
    backgroundColor: '#13131A', borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 24, overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  rowLabel: { color: '#fff', fontSize: 15, fontWeight: '500' },
  rowSub: { color: '#666', fontSize: 12, marginTop: 4 },
  rowValueBox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowValue: { color: '#aaa', fontSize: 15 },
  arrow: { color: '#444', fontSize: 20, marginTop: -2 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginLeft: 16 },
  version: { textAlign: 'center', color: '#444', fontSize: 12, marginTop: 10 },
});
