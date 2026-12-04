import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { getUsers, getAllowedMembers } from '../api/adminService';
import { getPublications } from '../api/publicationService';
import { getResources } from '../api/resourceService';

const AdminScreen = ({ navigation }) => {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    users: 0,
    allowed: 0,
    publications: 0,
    resources: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadStats = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const [usersData, allowedData, postsData, resourcesData] = await Promise.all([
        getUsers(),
        getAllowedMembers(),
        getPublications(),
        getResources(),
      ]);
      setStats({
        users: Array.isArray(usersData) ? usersData.length : 0,
        allowed: Array.isArray(allowedData) ? allowedData.length : 0,
        publications: Array.isArray(postsData) ? postsData.length : 0,
        resources: Array.isArray(resourcesData) ? resourcesData.length : 0,
      });
    } catch (err) {
      setError(err?.message || 'Impossible de charger les statistiques.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats(false);
    }, [loadStats])
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadStats(true)} />
        }
      >
        <View style={styles.welcomeCard}>
          <Text style={styles.greeting}>Espace Administration</Text>
          <Text style={styles.userName}>{user?.fullName || 'Administrateur'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#B45309" />
            <Text style={styles.roleText}>Administrateur ({user?.role})</Text>
          </View>
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>Statistiques de la plateforme</Text>
          {loading && !refreshing ? (
            <ActivityIndicator size="small" color="#1D4ED8" />
          ) : null}
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={22} color="#1D4ED8" />
            <Text style={styles.statValue}>{stats.users}</Text>
            <Text style={styles.statLabel}>Comptes inscrits</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-done-outline" size={22} color="#047857" />
            <Text style={styles.statValue}>{stats.allowed}</Text>
            <Text style={styles.statLabel}>Emails autorisés</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="newspaper-outline" size={22} color="#7C3AED" />
            <Text style={styles.statValue}>{stats.publications}</Text>
            <Text style={styles.statLabel}>Publications</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="folder-outline" size={22} color="#B45309" />
            <Text style={styles.statValue}>{stats.resources}</Text>
            <Text style={styles.statLabel}>Ressources</Text>
          </View>
        </View>

        <Text style={styles.sectionHeading}>Outils de gestion</Text>

        <TouchableOpacity
          style={styles.actionCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('AdminUsers')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#DBEAFE' }]}>
            <Ionicons name="people-outline" size={24} color="#1D4ED8" />
          </View>
          <View style={styles.actionBody}>
            <Text style={styles.actionTitle}>Gestion des utilisateurs</Text>
            <Text style={styles.actionSubtitle}>
              Voir les comptes inscrits et autoriser ou retirer des adresses email.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('AdminPublicationsTab')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#EDE9FE' }]}>
            <Ionicons name="chatbubbles-outline" size={24} color="#7C3AED" />
          </View>
          <View style={styles.actionBody}>
            <Text style={styles.actionTitle}>Modération des publications</Text>
            <Text style={styles.actionSubtitle}>
              Consulter le fil, publier et supprimer les commentaires inappropriés.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('AdminResourcesTab')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#FEF3C7' }]}>
            <Ionicons name="folder-open-outline" size={24} color="#B45309" />
          </View>
          <View style={styles.actionBody}>
            <Text style={styles.actionTitle}>Gestion des ressources</Text>
            <Text style={styles.actionSubtitle}>
              Ajouter, modifier ou supprimer toutes les ressources pédagogiques.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    padding: 16,
    gap: 14,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  greeting: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#475569',
    marginTop: 2,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 12,
    gap: 6,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#B45309',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#B91C1C',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBody: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 17,
  },
});

export default AdminScreen;
