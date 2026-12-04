import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Switch,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import {
  getResourceById,
  createResource,
  updateResource,
} from '../api/resourceService';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const ResourceFormScreen = ({ route, navigation }) => {
  const resourceId = route.params?.resourceId || null;
  const isEditing = Boolean(resourceId);
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [existingMedia, setExistingMedia] = useState(null);
  const [existingAttachment, setExistingAttachment] = useState(null);
  const [removeMedia, setRemoveMedia] = useState(false);
  const [removeAttachment, setRemoveAttachment] = useState(false);

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? 'Modifier la ressource' : 'Nouvelle ressource',
    });

    if (!isEditing) {
      if (user?.role === 'STUDENT') {
        setForbidden(true);
        setError('La création de ressources est réservée aux professeurs et administrateurs.');
      }
      return;
    }

    const load = async () => {
      try {
        const data = await getResourceById(resourceId);
        const canManage =
          user?.role === 'ADMIN' ||
          (data?.owner?.id != null && data.owner.id === user?.id);

        if (!canManage) {
          setForbidden(true);
          setError('Accès refusé : vous ne pouvez pas modifier cette ressource.');
          return;
        }

        setTitle(data.title || '');
        setDescription(data.description || '');
        setExistingMedia(data.media || null);
        setExistingAttachment(data.attachment || null);
      } catch (err) {
        setError(err?.message || 'Impossible de charger la ressource.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isEditing, resourceId, user, navigation]);

  const handleSave = async () => {
    setError('');
    if (!title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    if (!description.trim()) {
      setError('La description est obligatoire.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateResource(resourceId, {
          title,
          description,
          removeMedia,
          removeAttachment,
        });
      } else {
        await createResource({ title, description });
      }
      navigation.goBack();
    } catch (err) {
      setError(err?.message || "Erreur lors de l'enregistrement.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  if (forbidden) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

            <CustomInput
              label="Titre"
              value={title}
              onChangeText={setTitle}
              placeholder="Titre de la ressource"
              autoCapitalize="sentences"
              editable={!submitting}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={styles.textarea}
              value={description}
              onChangeText={setDescription}
              placeholder="Décrivez la ressource pédagogique..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              editable={!submitting}
            />

            {existingMedia ? (
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Retirer média ({existingMedia})</Text>
                <Switch value={removeMedia} onValueChange={setRemoveMedia} />
              </View>
            ) : null}

            {existingAttachment ? (
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Retirer pièce jointe ({existingAttachment})</Text>
                <Switch value={removeAttachment} onValueChange={setRemoveAttachment} />
              </View>
            ) : null}

            <CustomButton
              title={isEditing ? 'Enregistrer les modifications' : 'Créer la ressource'}
              onPress={handleSave}
              loading={submitting}
              style={styles.submitBtn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  flex: {
    flex: 1,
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
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 6,
  },
  textarea: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: '#0F172A',
    minHeight: 130,
    marginBottom: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  switchLabel: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
    marginRight: 10,
  },
  submitBtn: {
    marginTop: 6,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    color: '#B91C1C',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
    fontSize: 13,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F8FAFC',
  },
  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
  },
});

export default ResourceFormScreen;
