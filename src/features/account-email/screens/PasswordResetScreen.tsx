import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { FormNotice } from '@/components/FormNotice';
import { PasswordField } from '@/components/PasswordField';
import { TextField } from '@/components/TextField';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { IconBadge } from '@/components/ui/IconBadge';
import { Screen } from '@/components/ui/Screen';
import { BackHeader, CodeField, ResendButton } from '@/features/account-email/components/parts';
import { accountEmailErrorMessage } from '@/features/account-email/errors';
import { useConfirmPasswordReset, useRequestPasswordReset } from '@/features/account-email/hooks';
import {
  resetConfirmSchema,
  resetRequestSchema,
  type ResetConfirmInput,
  type ResetConfirmValues,
  type ResetRequestInput,
  type ResetRequestValues,
} from '@/features/account-email/schemas';
import { useResendCooldown } from '@/features/account-email/useResendCooldown';
import { useSensitiveScreen } from '@/features/auth/screenCapture';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';
import { spacing } from '@/theme';

const t = es.accountEmail.reset;

type Step = 'email' | 'code' | 'done';

/**
 * «¿Olvidaste tu contraseña?» (spec 022 RF-04 a RF-06): correo → código y contraseña nueva →
 * listo. El correo vive solo en memoria, no en la URL (RNF-01). No inicia sesión: el servidor
 * cierra las sesiones anteriores y la persona entra con la contraseña nueva.
 */
export function PasswordResetScreen() {
  useSensitiveScreen();
  const router = useRouter();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const requestCode = useRequestPasswordReset();
  const confirm = useConfirmPasswordReset();
  const cooldown = useResendCooldown();

  const emailForm = useForm<ResetRequestInput, unknown, ResetRequestValues>({
    mode: 'onTouched',
    resolver: zodResolver(resetRequestSchema),
    defaultValues: { email: '' },
  });
  const codeForm = useForm<ResetConfirmInput, unknown, ResetConfirmValues>({
    mode: 'onTouched',
    resolver: zodResolver(resetConfirmSchema),
    defaultValues: { code: '', newPassword: '', confirmPassword: '' },
  });

  const sendTo = async (address: string): Promise<boolean> => {
    setFormError(null);
    try {
      await requestCode.mutateAsync(address);
      cooldown.start();
      return true;
    } catch (error) {
      setFormError(accountEmailErrorMessage(error, 'request'));
      return false;
    }
  };

  const submitEmail = emailForm.handleSubmit(async (values) => {
    if (!(await sendTo(values.email))) return;
    setEmail(values.email);
    setStep('code');
  });

  const submitCode = codeForm.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await confirm.mutateAsync({ email, code: values.code, newPassword: values.newPassword });
      codeForm.reset();
      setStep('done');
    } catch (error) {
      setFormError(accountEmailErrorMessage(error, 'confirm'));
    }
  });

  const changeEmail = () => {
    setFormError(null);
    codeForm.reset();
    setStep('email');
  };

  if (step === 'done') {
    return (
      <Screen background="auth">
        <View style={styles.done}>
          <IconBadge icon="success" tone="secondary" size="lg" />
          <AppText variant="heading" accessibilityRole="header" style={styles.centered}>
            {t.title}
          </AppText>
          <AppText style={styles.centered}>{t.done}</AppText>
        </View>
        <Button
          label={es.auth.login.submit}
          icon="arrowForward"
          onPress={() => router.replace(routes.login)}
        />
      </Screen>
    );
  }

  return (
    <Screen background="auth">
      <BackHeader title={t.title} onBack={() => router.back()} />

      {step === 'email' ? (
        <View style={styles.form}>
          <AppText color="muted">{t.description}</AppText>
          <Controller
            control={emailForm.control}
            name="email"
            render={({ field, fieldState }) => (
              <TextField
                label={t.email}
                icon="mail"
                placeholder={t.emailPlaceholder}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                error={fieldState.error?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                textContentType="emailAddress"
                returnKeyType="go"
                onSubmitEditing={() => void submitEmail()}
              />
            )}
          />
          {formError === null ? null : <FormNotice message={formError} />}
          <Button
            label={t.send}
            icon="arrowForward"
            loading={emailForm.formState.isSubmitting}
            onPress={() => void submitEmail()}
          />
        </View>
      ) : (
        <View style={styles.form}>
          <AppText>{t.sent}</AppText>
          <Controller
            control={codeForm.control}
            name="code"
            render={({ field, fieldState }) => (
              <CodeField
                label={t.code}
                placeholder={t.codePlaceholder}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            control={codeForm.control}
            name="newPassword"
            render={({ field, fieldState }) => (
              <PasswordField
                label={t.newPassword}
                placeholder={t.newPasswordPlaceholder}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                error={fieldState.error?.message}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
              />
            )}
          />
          <Controller
            control={codeForm.control}
            name="confirmPassword"
            render={({ field, fieldState }) => (
              <PasswordField
                label={t.confirm}
                placeholder={t.confirmPlaceholder}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                error={fieldState.error?.message}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={() => void submitCode()}
              />
            )}
          />
          {formError === null ? null : <FormNotice message={formError} />}
          <Button
            label={t.submit}
            loading={codeForm.formState.isSubmitting}
            onPress={() => void submitCode()}
          />
          <ResendButton
            remaining={cooldown.remaining}
            loading={requestCode.isPending}
            onPress={() => void sendTo(email)}
          />
          <Button label={t.changeEmail} variant="link" onPress={changeEmail} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  done: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  centered: { textAlign: 'center' },
});
