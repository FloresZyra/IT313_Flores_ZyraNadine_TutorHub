import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '@/context/AuthContext';
import { useBookings } from '@/hooks/useBookings';
import { AuthStackParamList, RootStackParamList, TabParamList } from './types';

import { SplashScreen } from '@/screens/SplashScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { RegisterScreen } from '@/screens/RegisterScreen';
import { SessionsScreen } from '@/screens/SessionsScreen';
import { MyBookingsScreen } from '@/screens/MyBookingsScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { SessionDetailsScreen } from '@/screens/SessionDetailsScreen';
import { BookSessionScreen } from '@/screens/BookSessionScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

function AppTabs() {
  const { data: bookings = [] } = useBookings();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: '#1A1751' },
        headerTintColor: 'white',
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: '#1A1751',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarIcon: ({ focused, color, size }) => {
          let name: keyof typeof Ionicons.glyphMap = 'book';
          if (route.name === 'Sessions') {
            name = focused ? 'people' : 'people-outline';
          } else if (route.name === 'MyBookings') {
            name = focused ? 'checkmark-circle' : 'checkmark-circle-outline';
          } else if (route.name === 'Profile') {
            name = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={name} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Sesissions"
        component={SessionsScreen}
        options={{ title: 'TutorHub' }}
      />
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
          tabBarBadge: bookings.length > 0 ? bookings.length : undefined,
          tabBarBadgeStyle: { backgroundColor: '#DC2626', color: 'white' },
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

export function RootNavigator() {
  const { session, loading } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {session === null ? (
        <AuthNavigator />
      ) : (
        <RootStack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#1A1751' },
            headerTintColor: 'white',
            headerTitleStyle: { fontWeight: '700' },
          }}
        >
          <RootStack.Screen
            name="AppTabs"
            component={AppTabs}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="SessionDetails"
            component={SessionDetailsScreen}
            options={{ title: 'Session Details', headerBackTitle: 'Back' }}
          />
          <RootStack.Screen
            name="BookSession"
            component={BookSessionScreen}
            options={{ title: 'Book Session', presentation: 'modal' }}
          />
        </RootStack.Navigator>
      )}
    </NavigationContainer>
  );
}