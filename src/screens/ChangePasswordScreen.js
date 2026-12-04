import React, { useState } from 'react';
import {
  View,
  Text,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { changePasswordRequest } from '../api/authService';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const ChangePasswordScreen = ({ navigation }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};

    if (!currentPassword) {
      errors.currentPassword = 'Le mot de passe actuel est obligatoire.';
    }
    if (!newPassword) {
      errors.newPassword = 'Le nouveau mot de passe est obligatoire.';
    } else if (newPassword.length < 8) {
      errors.newPassword = 'Minimum 8 caractères.';
    } else if (newPassword === currentPassword) {
      errors.newPassword = 'Le nouveau mot de passe doit être différent de l’ancien.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Veuillez confirmer le nouveau mot de passe.';
    } else if (confirmPassword !== newPassword) {
      errors.confirmPassword = 'Les mots de passe ne correspondent pas.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    setStatusMessage('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await changePasswordRequest(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Succès', 'Votre mot de passe a été mis à jour.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      setStatusMessage(
        error?.message || 'Impossible de modifier le mot de passe pour le moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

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
            {statusMessage ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
                <Text style={styles.errorBannerText}>{statusMessage}</Text>
              </View>
            ) : null}

            <CustomInput
              label="Mot de passe actuel"
              value={currentPassword}
              onChangeText={(text) => {
                setCurrentPassword(text);
                if (fieldErrors.currentPassword) {
                  setFieldErrors((prev) => ({ ...prev, currentPassword: null }));
                }
              }}
              placeholder="Entrez votre mot de passe actuel"
              secureTextEntry
              error={fieldErrors.currentPassword}
              editable={!submitting}
            />

            <CustomInput
              label="Nouveau mot de passe"
              value={newPassword}
              onChangeText={(text) => {
                setNewPassword(text);
                if (fieldErrors.newPassword) {
                  setFieldErrors((prev) => ({ ...prev, newPassword: null }));
                }
              }}
              placeholder="Minimum 8 caractères"
              secureTextEntry
              error={fieldErrors.newPassword}
              editable={!submitting}
            />

            <CustomInput
              label="Confirmer le nouveau mot de passe"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((prev) => ({ ...prev, confirmPassword: null }));
                }
              }}
              placeholder="Répétez le nouveau mot de passe"
              secureTextEntry
              error={fieldErrors.confirmPassword}
              editable={!submitting}
            />

            <CustomButton
              title="Mettre à jour le mot de passe"
              onPress={handleSubmit}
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
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    color: '#B91C1C',
  },
});

export default ChangePasswordScreen;
