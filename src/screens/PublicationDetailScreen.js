import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import api from '../api/api';
import {
  getPublicationById,
  getComments,
  deletePublication,
  sharePublication,
  addComment,
  updateComment,
  deleteComment,
} from '../api/publicationService';
import CustomButton from '../components/CustomButton';

const formatDateTime = (isoDate) => {
  if (!isoDate) return '';
  try {
    return new Date(isoDate).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

const PublicationDetailScreen = ({ route, navigation }) => {
  const { publicationId } = route.params;
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [canWrite, setCanWrite] = useState(true);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [postData, commentsData] = await Promise.all([
        getPublicationById(publicationId),
        getComments(publicationId),
      ]);
      setPost(postData);
      setComments(Array.isArray(commentsData) ? commentsData : []);

      if (postData?.communityId) {
        const groupRes = await api.get(`/api/communities/${postData.communityId}`);
        const group = groupRes.data;
        setCanWrite(Boolean(group?.canManage || group?.membership === 'MEMBER'));
      } else {
        setCanWrite(true);
      }
    } catch (err) {
      setError(err?.message || 'Impossible de charger cette publication.');
    } finally {
      setLoading(false);
    }
  }, [publicationId]);

  useFocusEffect(
    useCallback(() => {
      loadDetail();
    }, [loadDetail])
  );

  const isAuthor = post?.author?.id != null && post.author.id === user?.id;
  const isAdmin = user?.role === 'ADMIN';

  const handleShare = async () => {
    setBusy(true);
    try {
      await sharePublication(publicationId);
      Alert.alert('Succès', 'Publication partagée.');
    } catch (err) {
      Alert.alert('Erreur', err?.message || 'Impossible de partager.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePost = () => {
    Alert.alert(
      'Supprimer la publication',
      'Supprimer cette publication et ses commentaires ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setBusy(true);
            try {
              await deletePublication(publicationId);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Erreur', err?.message || 'Suppression impossible.');
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  const handleSaveComment = async () => {
    if (!commentText.trim()) return;
    setBusy(true);
    try {
      if (editingCommentId) {
        await updateComment(editingCommentId, commentText);
      } else {
        await addComment(publicationId, commentText);
      }
      setCommentText('');
      setEditingCommentId(null);
      const updatedComments = await getComments(publicationId);
      setComments(Array.isArray(updatedComments) ? updatedComments : []);
    } catch (err) {
      Alert.alert('Erreur', err?.message || "Impossible d'enregistrer le commentaire.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteComment = (commentId) => {
    Alert.alert('Supprimer le commentaire', 'Confirmer la suppression ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await deleteComment(commentId);
            if (editingCommentId === commentId) {
              setEditingCommentId(null);
              setCommentText('');
            }
            setComments((prev) => prev.filter((c) => c.id !== commentId));
          } catch (err) {
            Alert.alert('Erreur', err?.message || 'Suppression impossible.');
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={40} color="#DC2626" />
        <Text style={styles.errorText}>{error || 'Publication introuvable.'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadDetail}>
          <Text style={styles.retryText}>Réessayer</Text>
        </TouchableOpacity>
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
            <Text style={styles.title}>{post.title}</Text>
            <Text style={styles.meta}>
              {post.author?.fullName || 'Auteur inconnu'}
              {post.date ? ` · ${formatDateTime(post.date)}` : ''}
            </Text>

            {post.sharedFromId ? (
              <TouchableOpacity
                onPress={() =>
                  navigation.push('PublicationDetail', { publicationId: post.sharedFromId })
                }
              >
                <Text style={styles.originalLink}>Voir la publication originale</Text>
              </TouchableOpacity>
            ) : null}

            <Text style={styles.content}>{post.content}</Text>

            <View style={styles.actionsRow}>
              {canWrite ? (
                <CustomButton
                  title="Partager"
                  variant="secondary"
                  onPress={handleShare}
                  disabled={busy}
                  style={styles.actionBtn}
                />
              ) : null}
              {isAuthor && canWrite ? (
                <CustomButton
                  title="Modifier"
                  variant="secondary"
                  onPress={() =>
                    navigation.navigate('PublicationForm', { publicationId: post.id })
                  }
                  disabled={busy}
                  style={styles.actionBtn}
                />
              ) : null}
              {isAuthor ? (
                <CustomButton
                  title="Supprimer"
                  variant="danger"
                  onPress={handleDeletePost}
                  disabled={busy}
                  style={styles.actionBtn}
                />
              ) : null}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Commentaires ({comments.length})</Text>

            {comments.length === 0 ? (
              <Text style={styles.emptyComments}>Aucun commentaire.</Text>
            ) : (
              comments.map((comment) => {
                const isCommentAuthor =
                  comment.author?.id != null && comment.author.id === user?.id;
                return (
                  <View key={comment.id} style={styles.commentBox}>
                    <Text style={styles.commentMeta}>
                      {comment.author?.fullName || 'Auteur inconnu'}
                      {comment.date ? ` · ${formatDateTime(comment.date)}` : ''}
                    </Text>
                    <Text style={styles.commentBody}>{comment.content}</Text>
                    <View style={styles.commentActions}>
                      {canWrite && isCommentAuthor ? (
                        <TouchableOpacity
                          onPress={() => {
                            setEditingCommentId(comment.id);
                            setCommentText(comment.content);
                          }}
                        >
                          <Text style={styles.editLink}>Modifier</Text>
                        </TouchableOpacity>
                      ) : null}
                      {isAdmin || isCommentAuthor ? (
                        <TouchableOpacity onPress={() => handleDeleteComment(comment.id)}>
                          <Text style={styles.deleteLink}>Supprimer</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  </View>
                );
              })
            )}

            {canWrite ? (
              <View style={styles.commentForm}>
                <Text style={styles.formLabel}>
                  {editingCommentId ? 'Modifier le commentaire' : 'Ajouter un commentaire'}
                </Text>
                <TextInput
                  style={styles.commentInput}
                  value={commentText}
                  onChangeText={setCommentText}
                  placeholder="Votre commentaire..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  editable={!busy}
                />
                <View style={styles.formButtons}>
                  <CustomButton
                    title={editingCommentId ? 'Mettre à jour' : 'Envoyer'}
                    onPress={handleSaveComment}
                    loading={busy}
                    disabled={!commentText.trim()}
                    style={styles.actionBtn}
                  />
                  {editingCommentId ? (
                    <CustomButton
                      title="Annuler"
                      variant="secondary"
                      onPress={() => {
                        setEditingCommentId(null);
                        setCommentText('');
                      }}
                      style={styles.actionBtn}
                    />
                  ) : null}
                </View>
              </View>
            ) : null}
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
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  meta: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
  },
  originalLink: {
    fontSize: 13,
    color: '#1D4ED8',
    fontWeight: '600',
    marginTop: 8,
  },
  content: {
    fontSize: 15,
    color: '#1E293B',
    lineHeight: 22,
    marginTop: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  actionBtn: {
    flexGrow: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  emptyComments: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 12,
  },
  commentBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  commentMeta: {
    fontSize: 11,
    color: '#64748B',
  },
  commentBody: {
    fontSize: 14,
    color: '#0F172A',
    marginTop: 4,
    lineHeight: 20,
  },
  commentActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  editLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  deleteLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
  },
  commentForm: {
    marginTop: 10,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  commentInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 8,
  },
  formButtons: {
    flexDirection: 'row',
    gap: 8,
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

export default PublicationDetailScreen;
