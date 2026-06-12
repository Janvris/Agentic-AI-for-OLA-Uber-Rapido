import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, View } from 'react-native';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import CompareScreen from './src/screens/CompareScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="Compare" component={CompareScreen} />
      <Stack.Screen name="Tracking" component={TrackingScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: '#0A0A0F',
              borderTopColor: 'rgba(255,255,255,0.08)',
              paddingBottom: 5,
              paddingTop: 5,
              height: 60,
            },
            tabBarActiveTintColor: '#6C63FF',
            tabBarInactiveTintColor: '#666',
            tabBarIcon: ({ color, focused }) => {
              let icon = '';
              if (route.name === 'Home') icon = '🏠';
              else if (route.name === 'History') icon = '⏱️';
              else if (route.name === 'Profile') icon = '👤';

              return (
                <View style={{ opacity: focused ? 1 : 0.5, transform: [{ scale: focused ? 1.1 : 1 }] }}>
                  <Text style={{ fontSize: 20 }}>{icon}</Text>
                </View>
              );
            },
          })}
        >
          <Tab.Screen name="Home" component={HomeStack} />
          <Tab.Screen name="History" component={HistoryScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
