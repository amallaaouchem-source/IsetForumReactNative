import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import AdminNavigator from './AdminNavigator';

const RootNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1D4ED8" />
        <Text style={styles.loadingText}>Restauration de la session...</Text>
      </View>
    );
  }

  // Navigation conditionnelle selon l'état d'authentification et le rôle
  let activeNavigator = <AuthNavigator />;
  if (user) {
    activeNavigator = user.role === 'ADMIN' ? <AdminNavigator /> : <MainTabNavigator />;
  }

  return <NavigationContainer>{activeNavigator}</NavigationContainer>;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#475569',
  },
});

export default RootNavigator;
