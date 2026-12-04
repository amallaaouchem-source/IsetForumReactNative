import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import PublicationsScreen from '../screens/PublicationsScreen';
import PublicationDetailScreen from '../screens/PublicationDetailScreen';
import PublicationFormScreen from '../screens/PublicationFormScreen';
import ResourcesScreen from '../screens/ResourcesScreen';
import ResourceDetailScreen from '../screens/ResourceDetailScreen';
import ResourceFormScreen from '../screens/ResourceFormScreen';

const Tab = createBottomTabNavigator();
const ProfileStack = createNativeStackNavigator();
const PublicationsStack = createNativeStackNavigator();
const ResourcesStack = createNativeStackNavigator();

const stackScreenOptions = {
  headerStyle: { backgroundColor: '#FFFFFF' },
  headerTintColor: '#0F172A',
  headerTitleStyle: { fontWeight: '600' },
};

export const PublicationsStackNavigator = () => (
  <PublicationsStack.Navigator screenOptions={stackScreenOptions}>
    <PublicationsStack.Screen
      name="PublicationsList"
      component={PublicationsScreen}
      options={{ title: 'Publications' }}
    />
    <PublicationsStack.Screen
      name="PublicationDetail"
      component={PublicationDetailScreen}
      options={{ title: 'Publication' }}
    />
    <PublicationsStack.Screen
      name="PublicationForm"
      component={PublicationFormScreen}
      options={{ title: 'Publication' }}
    />
  </PublicationsStack.Navigator>
);

export const ResourcesStackNavigator = () => (
  <ResourcesStack.Navigator screenOptions={stackScreenOptions}>
    <ResourcesStack.Screen
      name="ResourcesList"
      component={ResourcesScreen}
      options={{ title: 'Ressources' }}
    />
    <ResourcesStack.Screen
      name="ResourceDetail"
      component={ResourceDetailScreen}
      options={{ title: 'Détail ressource' }}
    />
    <ResourcesStack.Screen
      name="ResourceForm"
      component={ResourceFormScreen}
      options={{ title: 'Ressource' }}
    />
  </ResourcesStack.Navigator>
);

export const ProfileStackNavigator = () => (
  <ProfileStack.Navigator screenOptions={stackScreenOptions}>
    <ProfileStack.Screen
      name="ProfileMain"
      component={ProfileScreen}
      options={{ title: 'Mon Profil' }}
    />
    <ProfileStack.Screen
      name="ChangePassword"
      component={ChangePasswordScreen}
      options={{ title: 'Changer le mot de passe' }}
    />
  </ProfileStack.Navigator>
);

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#1D4ED8',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
        },
        headerStyle: { backgroundColor: '#FFFFFF' },
        headerTintColor: '#0F172A',
        headerTitleStyle: { fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'PublicationsTab') {
            iconName = focused ? 'newspaper' : 'newspaper-outline';
          } else if (route.name === 'ResourcesTab') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{ title: 'Accueil' }}
      />
      <Tab.Screen
        name="PublicationsTab"
        component={PublicationsStackNavigator}
        options={{ title: 'Publications', headerShown: false }}
      />
      <Tab.Screen
        name="ResourcesTab"
        component={ResourcesStackNavigator}
        options={{ title: 'Ressources', headerShown: false }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{ title: 'Profil', headerShown: false }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
