import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  getUsers,
  getAllowedMembers,
  addAllowedMember,
  removeAllowedMember,
} from '../api/adminService';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const ROLES = ['STUDENT', 'PROF', 'ADMIN'];

const AdminUsersScreen = () => {
  const [users, setUsers] = useState([]);
  const [allowed, setAllowed] = useState([]);
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState('STUDENT');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');
    try {
      const [usersData, allowedData] = await Promise.all([
        getUsers(),
        getAllowedMembers(),
      ]);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setAllowed(Array.isArray(allowedData) ? allowedData : []);
    } catch (err) {
      setError(err?.message || 'Impossible de charger les utilisateurs.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(false);
    }, [loadData])
  );

  const handleAddAllowed = async () => {
    setError('');
    if (!email.trim()) {
      setError("Veuillez saisir une adresse email à autoriser.");
      return;
    }
    setSubmitting(true);
    try {
      await addAllowedMember(email, selectedRole);
      setEmail('');
      await loadData(false);
    } catch (err) {
      setError(err?.message || "Impossible d'autoriser cette adresse.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveAllowed = (item) => {
    Alert.alert(
      'Retirer l’autorisation',
      `Retirer ${item.email} de la liste des adresses autorisées ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Retirer',
          style: 'destructive',
          onPress: async () => {
            setSubmitting(true);
            try {
              await removeAllowedMember(item.email);
              await loadData(false);
            } catch (err) {
              Alert.alert('Erreur', err?.message || 'Suppression impossible.');
            } finally {
              setSubmitting(false);
            }
          },
        },
      ]
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1D4ED8" />
        <Text style={styles.stateText}>Chargement des comptes...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadData(true)} />
        }
        keyboardShouldPersistTaps="handled"
      >
        {error ? (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Autoriser une inscription</Text>
          <CustomInput
            label="Adresse email"
            value={email}
            onChangeText={setEmail}
            placeholder="nouveau@iset.tn"
            keyboardType="email-address"
            editable={!submitting}
          />

          <Text style={styles.label}>Rôle attribué</Text>
          <View style={styles.roleRow}>
            {ROLES.map((role) => {
              const active = selectedRole === role;
              return (
                <TouchableOpacity
                  key={role}
                  style={[styles.roleChip, active && styles.roleChipActive]}
                  onPress={() => setSelectedRole(role)}
                  disabled={submitting}
                >
                  <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                    {role}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <CustomButton
            title="Autoriser"
            onPress={handleAddAllowed}
            loading={submitting}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Adresses autorisées ({allowed.length})</Text>
          {allowed.length === 0 ? (
            <Text style={styles.emptyText}>Aucune adresse autorisée.</Text>
          ) : (
            allowed.map((item) => (
              <View key={item.id} style={styles.listRow}>
                <View style={styles.listInfo}>
                  <Text style={styles.listPrimary}>{item.email}</Text>
                  <Text style={styles.listSecondary}>{item.role}</Text>
                </View>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={() => handleRemoveAllowed(item)}
                  disabled={submitting}
                >
                  <Text style={styles.removeBtnText}>Retirer</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Comptes inscrits ({users.length})</Text>
          <View style={styles.infoNote}>
            <Ionicons name="information-circle-outline" size={16} color="#475569" />
            <Text style={styles.infoNoteText}>
              La suppression ou modification des comptes déjà inscrits n’est pas disponible sur le backend actuel.
            </Text>
          </View>

          {users.length === 0 ? (
            <Text style={styles.emptyText}>Aucun compte inscrit.</Text>
          ) : (
            users.map((account) => (
              <View key={account.id} style={styles.listRow}>
                <View style={styles.listInfo}>
                  <Text style={styles.listPrimary}>{account.fullName}</Text>
                  <Text style={styles.listSecondary}>{account.email}</Text>
                </View>
                <View style={styles.userRoleBadge}>
                  <Text style={styles.userRoleText}>{account.role}</Text>
                </View>
              </View>
            ))
          )}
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
    gap: 14,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F8FAFC',
  },
  stateText: {
    fontSize: 14,
    color: '#64748B',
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  roleChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  roleChipActive: {
    backgroundColor: '#1D4ED8',
    borderColor: '#1D4ED8',
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  roleChipTextActive: {
    color: '#FFFFFF',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 10,
  },
  listInfo: {
    flex: 1,
  },
  listPrimary: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  listSecondary: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  removeBtn: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  removeBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  userRoleBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  userRoleText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    gap: 8,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#475569',
    lineHeight: 17,
  },
});

export default AdminUsersScreen;
