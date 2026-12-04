import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import AdminScreen from '../screens/AdminScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import {
  PublicationsStackNavigator,
  ResourcesStackNavigator,
  ProfileStackNavigator,
} from './MainTabNavigator';

const Tab = createBottomTabNavigator();
const AdminStack = createNativeStackNavigator();

const stackScreenOptions = {
  headerStyle: { backgroundColor: '#FFFFFF' },
  headerTintColor: '#0F172A',
  headerTitleStyle: { fontWeight: '600' },
};

const AdminDashboardStack = () => (
  <AdminStack.Navigator screenOptions={stackScreenOptions}>
    <AdminStack.Screen
      name="AdminDashboard"
      component={AdminScreen}
      options={{ title: 'Administration' }}
    />
    <AdminStack.Screen
      name="AdminUsers"
      component={AdminUsersScreen}
      options={{ title: 'Gestion des utilisateurs' }}
    />
  </AdminStack.Navigator>
);

const AdminNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#1D4ED8',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
        },
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'shield-outline';
          if (route.name === 'AdminDashboardTab') {
            iconName = focused ? 'shield-checkmark' : 'shield-checkmark-outline';
          } else if (route.name === 'AdminPublicationsTab') {
            iconName = focused ? 'newspaper' : 'newspaper-outline';
          } else if (route.name === 'AdminResourcesTab') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'AdminProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="AdminDashboardTab"
        component={AdminDashboardStack}
        options={{ title: 'Admin' }}
      />
      <Tab.Screen
        name="AdminPublicationsTab"
        component={PublicationsStackNavigator}
        options={{ title: 'Publications' }}
      />
      <Tab.Screen
        name="AdminResourcesTab"
        component={ResourcesStackNavigator}
        options={{ title: 'Ressources' }}
      />
      <Tab.Screen
        name="AdminProfileTab"
        component={ProfileStackNavigator}
        options={{ title: 'Profil' }}
      />
    </Tab.Navigator>
  );
};

export default AdminNavigator;
