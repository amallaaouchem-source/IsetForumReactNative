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
import { useAuth } from '../context/AuthContext';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "L'adresse email est obligatoire.";
    } else if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
      errors.email = "Format d'adresse email invalide.";
    }

    if (!password) {
      errors.password = 'Le mot de passe est obligatoire.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async () => {
    setApiError('');
    setNeedsVerification(false);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login(email, password);
    } catch (error) {
      setApiError(error?.message || 'Impossible de se connecter.');
      if (error?.status === 403) {
        setNeedsVerification(true);
      }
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
              <Ionicons name="school-outline" size={34} color="#1D4ED8" />
            </View>
            <Text style={styles.title}>ISET Forum</Text>
            <Text style={styles.subtitle}>
              Connectez-vous avec votre compte universitaire vérifié
            </Text>
          </View>

          <View style={styles.card}>
            {apiError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={20} color="#B91C1C" />
                <Text style={styles.errorBannerText}>{apiError}</Text>
              </View>
            ) : null}

            {needsVerification ? (
              <CustomButton
                title="Vérifier mon email / Renvoyer le lien"
                variant="secondary"
                onPress={() =>
                  navigation.navigate('VerifyEmail', { email: email.trim() })
                }
              />
            ) : null}

            <CustomInput
              label="Adresse email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: null }));
              }}
              placeholder="etudiant@iset.rnu.tn"
              keyboardType="email-address"
              error={fieldErrors.email}
              editable={!submitting}
            />

            <CustomInput
              label="Mot de passe"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: null }));
              }}
              placeholder="Votre mot de passe"
              secureTextEntry
              error={fieldErrors.password}
              editable={!submitting}
            />

            <CustomButton
              title="Se connecter"
              onPress={handleLogin}
              loading={submitting}
              style={styles.submitButton}
            />
          </View>

          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
            disabled={submitting}
          >
            <Text style={styles.registerLinkText}>Créer un compte / S'inscrire</Text>
          </TouchableOpacity>

          <View style={styles.infoBox}>
            <Ionicons name="information-circle-outline" size={18} color="#475569" />
            <Text style={styles.infoText}>
              Votre adresse email doit être vérifiée avant de pouvoir vous connecter.
            </Text>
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
    fontSize: 28,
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
  registerLink: {
    alignItems: 'center',
    marginTop: 18,
    padding: 8,
  },
  registerLinkText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1D4ED8',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    paddingHorizontal: 12,
    gap: 6,
  },
  infoText: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
    flexShrink: 1,
  },
});

export default LoginScreen;
