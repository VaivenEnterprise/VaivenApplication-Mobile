import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FormNotice } from '@/components/FormNotice';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { BackHeader, ResendButton } from '@/features/account-email/components/parts';
import { accountEmailErrorMessage } from '@/features/account-email/errors';
import { useResendVerificationEmail } from '@/features/account-email/hooks';
import { useResendCooldown } from '@/features/account-email/useResendCooldown';
import { useSensitiveScreen } from '@/features/auth/screenCapture';
import { useSession } from '@/features/auth/useSession';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';
import { spacing } from '@/theme';

const t = es.accountEmail.link;

/**
 * «Revisa tu correo» (spec 023): sin sesión, la cuenta se verifica con el enlace del correo y
 * después se entra desde el login. El correo ya lo envió el servidor; aquí solo se puede reenviar.
 */
export function CheckEmailScreen() {
  // RNF-01: muestra el correo de la cuenta.
  useSensitiveScreen();
  const router = useRouter();
  const { unverifiedEmail: email } = useSession();
  const resend = useResendVerificationEmail();
  const { remaining, start } = useResendCooldown();
  const [resent, setResent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // El correo acaba de salir (registro o login): el servidor admite otro hasta pasado un minuto.
  useEffect(() => start(), [start]);

  if (email === null) return <Redirect href={routes.login} />;

  const toLogin = () => router.dismissTo(routes.login);

  const send = async () => {
    setFormError(null);
    setResent(false);
    try {
      await resend.mutateAsync(email);
      setResent(true);
      start();
    } catch (error) {
      setFormError(accountEmailErrorMessage(error, 'request'));
    }
  };

  return (
    <Screen>
      <BackHeader title={t.title} onBack={toLogin} />
      <AppText color="muted">{`${t.descriptionLead} ${email}.`}</AppText>
      <AppText>{t.steps}</AppText>
      <View style={styles.actions}>
        {resent ? <AppText accessibilityLiveRegion="polite">{t.resent}</AppText> : null}
        {formError === null ? null : <FormNotice message={formError} />}
        <Button label={t.toLogin} icon="arrowForward" onPress={toLogin} />
        <ResendButton
          remaining={remaining}
          loading={resend.isPending}
          idleLabel={t.resend}
          waitingLead={t.resendInLead}
          onPress={() => void send()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { gap: spacing.md },
});
