import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// Configuration d'affichage par rôle (sans présumer que la liste est exhaustive).
// La sécurité réelle et le contrôle d'accès restent assurés par le backend Spring Security.
const ROLE_CONFIG = {
  STUDENT: {
    label: 'Étudiant',
    color: '#1D4ED8',
    bgColor: '#DBEAFE',
    icon: 'school-outline',
    description: 'Accès aux discussions du forum étudiant et aux ressources pédagogiques.',
  },
  PROF: {
    label: 'Professionnel / Enseignant',
    color: '#047857',
    bgColor: '#D1FAE5',
    icon: 'briefcase-outline',
    description: 'Accès aux échanges professionnels et à l’accompagnement des étudiants.',
  },
  ADMIN: {
    label: 'Administrateur',
    color: '#B45309',
    bgColor: '#FEF3C7',
    icon: 'shield-checkmark-outline',
    description: 'Compte disposant des droits d’administration .',
  },
};

const getRoleMeta = (role) => {
  if (role && ROLE_CONFIG[role]) {
    return ROLE_CONFIG[role];
  }
  return {
    label: role || 'Utilisateur',
    color: '#475569',
    bgColor: '#E2E8F0',
    icon: 'person-outline',
    description: 'Accès standard à la plateforme ISET Forum.',
  };
};

const HomeScreen = () => {
  const { user } = useAuth();
  const roleMeta = getRoleMeta(user?.role);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.welcomeCard}>
          <Text style={styles.greeting}>Bienvenue,</Text>
          <Text style={styles.userName}>{user?.fullName || 'Utilisateur'}</Text>
          <Text style={styles.userEmail}>{user?.email}</Text>

          <View style={[styles.roleBadge, { backgroundColor: roleMeta.bgColor }]}>
            <Ionicons name={roleMeta.icon} size={16} color={roleMeta.color} />
            <Text style={[styles.roleText, { color: roleMeta.color }]}>
              {roleMeta.label} ({user?.role || 'N/A'})
            </Text>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="layers-outline" size={20} color="#1D4ED8" />
            <Text style={styles.sectionTitle}>Espace adapté à votre rôle</Text>
          </View>
          <Text style={styles.sectionDescription}>{roleMeta.description}</Text>

          {user?.role === 'PROF' ? (
            <View style={styles.profNote}>
              <Ionicons name="folder-open-outline" size={16} color="#047857" />
              <Text style={styles.profNoteText}>
                En tant que professeur, vous pouvez créer et gérer vos ressources pédagogiques dans l’onglet Ressources.
              </Text>
            </View>
          ) : null}

          {user?.role === 'ADMIN' ? (
            <View style={styles.adminNote}>
              <Ionicons name="lock-closed-outline" size={16} color="#92400E" />
              <Text style={styles.adminNoteText}>
                 routes d’administration  sont protégées par Spring Security côté backend.
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="chatbubbles-outline" size={20} color="#1D4ED8" />
            <Text style={styles.sectionTitle}>ISET Forum</Text>
          </View>
          <Text style={styles.sectionDescription}>
            Votre session est authentifiée via JWT (Bearer Token) stocké de manière sécurisée dans SecureStore.
          </Text>
        </View>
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
    gap: 16,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  greeting: {
    fontSize: 14,
    color: '#64748B',
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 2,
  },
  userEmail: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 14,
    gap: 6,
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  profNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
    gap: 8,
  },
  profNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#047857',
    lineHeight: 17,
  },
  adminNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
    gap: 8,
  },
  adminNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#92400E',
    lineHeight: 17,
  },
});

export default HomeScreen;
