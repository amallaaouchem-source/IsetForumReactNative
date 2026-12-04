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
import {
  verifyEmailRequest,
  resendVerificationRequest,
} from '../api/authService';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

/**
 * Permet de coller soit le jeton brut (43 caractères),
 * soit le lien complet reçu par email (?token=...).
 */
const extractToken = (rawInput) => {
  const trimmed = rawInput.trim();
  const match = trimmed.match(/[?&]token=([A-Za-z0-9_-]+)/);
  return match ? match[1] : trimmed;
};

const VerifyEmailScreen = ({ route, navigation }) => {
  const initialEmail = route.params?.email || '';
  const justRegistered = Boolean(route.params?.justRegistered);

  const [tokenInput, setTokenInput] = useState('');
  const [resendEmail, setResendEmail] = useState(initialEmail);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(
    justRegistered
      ? 'Compte créé. Un e-mail de vérification a été envoyé. Collez le jeton (ou le lien) reçu pour activer votre compte.'
      : ''
  );

  const handleVerify = async () => {
    setError('');
    setNotice('');
    const token = extractToken(tokenInput);
    if (!token) {
      setError('Veuillez saisir le jeton ou le lien de vérification reçu par email.');
      return;
    }

    setVerifying(true);
    try {
      await verifyEmailRequest(token);
      setVerified(true);
      setNotice('Votre adresse a été vérifiée. Vous pouvez maintenant vous connecter.');
    } catch (err) {
      setError(err?.message || 'Jeton invalide ou expiré.');
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setNotice('');
    if (!resendEmail.trim()) {
      setError("Veuillez saisir l'adresse email du compte.");
      return;
    }

    setResending(true);
    try {
      await resendVerificationRequest(resendEmail);
      setNotice(
        'Si le compte attend une vérification et que le dernier envoi date d’au moins une minute, un nouveau lien vous sera envoyé.'
      );
    } catch (err) {
      setError(err?.message || "Impossible de renvoyer l'email de vérification.");
    } finally {
      setResending(false);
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
              <Ionicons name="mail-open-outline" size={32} color="#1D4ED8" />
            </View>
            <Text style={styles.title}>Vérifier mon email</Text>
          </View>

          {notice ? (
            <View style={styles.successBanner}>
              <Ionicons name="checkmark-circle-outline" size={20} color="#047857" />
              <Text style={styles.successBannerText}>{notice}</Text>
            </View>
          ) : null}

          {error ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle-outline" size={20} color="#B91C1C" />
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          ) : null}

          {!verified ? (
            <>
              <View style={styles.card}>
                <CustomInput
                  label="Jeton ou lien de vérification"
                  value={tokenInput}
                  onChangeText={setTokenInput}
                  placeholder="Collez le jeton ou le lien reçu par email"
                  editable={!verifying}
                />
                <CustomButton
                  title="Vérifier mon adresse"
                  onPress={handleVerify}
                  loading={verifying}
                />
              </View>

              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Renvoyer le lien de vérification</Text>
                <CustomInput
                  label="Adresse email du compte"
                  value={resendEmail}
                  onChangeText={setResendEmail}
                  placeholder="etudiant@iset.rnu.tn"
                  keyboardType="email-address"
                  editable={!resending}
                />
                <CustomButton
                  title="Renvoyer le lien"
                  variant="secondary"
                  onPress={handleResend}
                  loading={resending}
                />
              </View>
            </>
          ) : (
            <CustomButton
              title="Aller à la connexion"
              onPress={() => navigation.navigate('Login')}
            />
          )}

          {!verified ? (
            <TouchableOpacity
              style={styles.linkRow}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.linkText}>Retour à la connexion</Text>
            </TouchableOpacity>
          ) : null}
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
    gap: 14,
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
  },
  logoBadge: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  successBannerText: {
    flex: 1,
    color: '#047857',
    fontSize: 13,
    lineHeight: 18,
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
  errorBannerText: {
    flex: 1,
    color: '#B91C1C',
    fontSize: 13,
    lineHeight: 18,
  },
  linkRow: {
    alignItems: 'center',
    marginTop: 6,
    padding: 8,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D4ED8',
  },
});

export default VerifyEmailScreen;
