import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { registerRequest } from '../api/authService';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const RegisterScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (!fullName.trim()) {
      errors.fullName = 'Le nom complet est obligatoire.';
    }
    if (!email.trim()) {
      errors.email = "L'adresse email est obligatoire.";
    } else if (!/\S+@\S+\.\S+/.test(email.trim())) {
      errors.email = "Format d'adresse email invalide.";
    }
    if (!password) {
      errors.password = 'Le mot de passe est obligatoire.';
    } else if (password.length < 8) {
      errors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async () => {
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await registerRequest({ fullName, email, password });
      navigation.replace('VerifyEmail', {
        email: email.trim(),
        justRegistered: true,
      });
    } catch (error) {
      setApiError(error?.message || "Impossible de créer le compte.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Ionicons name="person-add-outline" size={32} color="#1D4ED8" />
            </View>
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>
              Votre adresse email doit être autorisée par l’établissement.
            </Text>
          </View>

          <View style={styles.card}>
            {apiError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={20} color="#B91C1C" />
                <Text style={styles.errorBannerText}>{apiError}</Text>
              </View>
            ) : null}

            <CustomInput
              label="Nom complet"
              value={fullName}
              onChangeText={(text) => {
                setFullName(text);
                if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: null }));
              }}
              placeholder="Ex. Ahmed Ben Ali"
              autoCapitalize="words"
              error={fieldErrors.fullName}
              editable={!submitting}
            />

            <CustomInput
              label="Adresse email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: null }));
              }}
              placeholder="etudiant@iset.rnu.tn"
              keyboardType="email-address"
              error={fieldErrors.email}
              editable={!submitting}
            />

            <CustomInput
              label="Mot de passe (8 caractères minimum)"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: null }));
              }}
              placeholder="Choisissez un mot de passe"
              secureTextEntry
              error={fieldErrors.password}
              editable={!submitting}
            />

            <CustomButton
              title="S'inscrire"
              onPress={handleRegister}
              loading={submitting}
              style={styles.submitButton}
            />
          </View>

          <TouchableOpacity
            style={styles.linkRow}
            onPress={() => navigation.goBack()}
            disabled={submitting}
          >
            <Text style={styles.linkText}>Déjà inscrit ? Retour à la connexion</Text>
          </TouchableOpacity>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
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
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorBannerText: {
    flex: 1,
    color: '#B91C1C',
    fontSize: 13,
    lineHeight: 18,
  },
  submitButton: {
    marginTop: 8,
  },
  linkRow: {
    alignItems: 'center',
    marginTop: 18,
    padding: 8,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D4ED8',
  },
});

export default RegisterScreen;
