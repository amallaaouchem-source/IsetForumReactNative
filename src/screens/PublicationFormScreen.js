import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import {
  getPublicationById,
  createPublication,
  updatePublication,
} from '../api/publicationService';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const PublicationFormScreen = ({ route, navigation }) => {
  const publicationId = route.params?.publicationId || null;
  const isEditing = Boolean(publicationId);
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [communityId, setCommunityId] = useState(route.params?.communityId || null);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? 'Modifier la publication' : 'Nouvelle publication',
    });

    if (!isEditing) return;

    const load = async () => {
      try {
        const post = await getPublicationById(publicationId);
        if (post?.author?.id !== user?.id) {
          setForbidden(true);
          setError('Accès refusé : seul l’auteur peut modifier cette publication.');
          return;
        }
        setTitle(post.title || '');
        setContent(post.content || '');
        setCommunityId(post.communityId || null);
      } catch (err) {
        setError(err?.message || 'Impossible de charger la publication.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [isEditing, publicationId, user, navigation]);

  const handleSave = async () => {
    setError('');
    if (!title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    if (!content.trim()) {
      setError('Le contenu est obligatoire.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await updatePublication(publicationId, { title, content, communityId });
      } else {
        await createPublication({ title, content, communityId });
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
              placeholder="Titre de la publication"
              autoCapitalize="sentences"
              editable={!submitting}
            />

            <Text style={styles.label}>Contenu</Text>
            <TextInput
              style={styles.textarea}
              value={content}
              onChangeText={setContent}
              placeholder="Rédigez votre publication..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={7}
              textAlignVertical="top"
              editable={!submitting}
            />

            <CustomButton
              title={isEditing ? 'Enregistrer les modifications' : 'Publier'}
              onPress={handleSave}
              loading={submitting}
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
    minHeight: 150,
    marginBottom: 16,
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

export default PublicationFormScreen;
