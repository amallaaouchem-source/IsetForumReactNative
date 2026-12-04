import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { TOKEN_KEY } from '../api/api';
import {
  getResourceById,
  deleteResource,
  getResourceFileUrl,
} from '../api/resourceService';
import CustomButton from '../components/CustomButton';

const ResourceDetailScreen = ({ route, navigation }) => {
  const { resourceId } = route.params;
  const { user } = useAuth();

  const [resource, setResource] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [data, storedToken] = await Promise.all([
        getResourceById(resourceId),
        SecureStore.getItemAsync(TOKEN_KEY),
      ]);
      setResource(data);
      setToken(storedToken);
    } catch (err) {
      setError(err?.message || 'Impossible de charger cette ressource.');
    } finally {
      setLoading(false);
    }
  }, [resourceId]);

  useFocusEffect(
    useCallback(() => {
      loadDetail();
    }, [loadDetail])
  );

  const canManage =
    user?.role === 'ADMIN' ||
    (resource?.owner?.id != null && resource.owner.id === user?.id);

  const handleDelete = () => {
    Alert.alert(
      'Supprimer la ressource',
      'Supprimer cette ressource et ses fichiers ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteResource(resourceId);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Erreur', err?.message || 'Suppression impossible.');
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  if (error || !resource) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={40} color="#DC2626" />
        <Text style={styles.errorText}>{error || 'Ressource introuvable.'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadDetail}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>{resource.title}</Text>
          <Text style={styles.meta}>
            Publié par {resource.owner?.fullName || 'Auteur inconnu'}
          </Text>
          <Text style={styles.description}>{resource.description}</Text>

          {resource.media && token ? (
            <View style={styles.mediaSection}>
              <Text style={styles.sectionLabel}>Média ({resource.media})</Text>
              <Image
                source={{
                  uri: getResourceFileUrl(resource.id, 'media'),
                  headers: { Authorization: `Bearer ${token}` },
                }}
                style={styles.mediaImage}
                resizeMode="contain"
              />
            </View>
          ) : null}

          {resource.attachment ? (
            <View style={styles.attachmentBox}>
              <Ionicons name="document-attach-outline" size={20} color="#1D4ED8" />
              <Text style={styles.attachmentText}>{resource.attachment}</Text>
            </View>
          ) : null}
        </View>

        {canManage ? (
          <View style={styles.actions}>
            <CustomButton
              title="Modifier"
              variant="secondary"
              onPress={() =>
                navigation.navigate('ResourceForm', { resourceId: resource.id })
              }
              disabled={deleting}
            />
            <CustomButton
              title="Supprimer"
              variant="danger"
              onPress={handleDelete}
              loading={deleting}
            />
          </View>
        ) : null}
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
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  meta: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
  },
  description: {
    fontSize: 15,
    color: '#1E293B',
    lineHeight: 22,
    marginTop: 14,
  },
  mediaSection: {
    marginTop: 16,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  mediaImage: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  attachmentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    padding: 12,
    marginTop: 14,
    gap: 8,
  },
  attachmentText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  actions: {
    gap: 4,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 10,
    backgroundColor: '#F8FAFC',
  },
  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default ResourceDetailScreen;
