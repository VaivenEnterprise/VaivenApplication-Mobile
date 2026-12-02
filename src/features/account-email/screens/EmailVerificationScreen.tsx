import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { FormNotice } from '@/components/FormNotice';
import { AppText } from '@/components/ui/AppText';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { BackHeader, CodeField, ResendButton } from '@/features/account-email/components/parts';
import { accountEmailErrorMessage } from '@/features/account-email/errors';
import {
  useConfirmEmailVerification,
  useRequestEmailVerification,
} from '@/features/account-email/hooks';
import {
  verifyCodeSchema,
  type VerifyCodeInput,
  type VerifyCodeValues,
} from '@/features/account-email/schemas';
import { useResendCooldown } from '@/features/account-email/useResendCooldown';
import { useSensitiveScreen } from '@/features/auth/screenCapture';
import { useSession } from '@/features/auth/useSession';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';
import { motion, spacing } from '@/theme';

const t = es.accountEmail.verify;

type EmailVerificationScreenProps = {
  /**
   * `profile` (por defecto): desde la fila «Correo» del Perfil, con sesión; al terminar regresa.
   * `signUp`: paso entre «Crear cuenta» e «Iniciar sesión». Envía el código al abrir y, al
   * confirmar o al dejarlo para después, cierra la sesión del registro y lleva al login.
   */
  flow?: 'profile' | 'signUp';
};

/** Confirmar el correo de la cuenta con un código (spec 022 RF-02). */
export function EmailVerificationScreen({ flow = 'profile' }: EmailVerificationScreenProps) {
  // RNF-01: muestra el correo y recibe un código de un solo uso.
  useSensitiveScreen();
  const router = useRouter();
  const session = useSession();
  const { finishSignUp } = session;
  const signUp = flow === 'signUp';
  const account = signUp ? session.pendingVerification : session.user;
  const requestCode = useRequestEmailVerification();
  const confirm = useConfirmEmailVerification();
  const cooldown = useResendCooldown();
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const autoSent = useRef(false);
  const { control, handleSubmit, formState } = useForm<VerifyCodeInput, unknown, VerifyCodeValues>({
    mode: 'onTouched',
    resolver: zodResolver(verifyCodeSchema),
    defaultValues: { code: '' },
  });

  const { mutateAsync: requestMutate } = requestCode;
  const { start: startCooldown } = cooldown;
  const send = useCallback(async () => {
    setFormError(null);
    try {
      await requestMutate();
      setSent(true);
      startCooldown();
    } catch (error) {
      setFormError(accountEmailErrorMessage(error, 'request'));
    }
  }, [requestMutate, startCooldown]);

  // En el registro el código se pide solo, una vez, al abrir la pantalla.
  useEffect(() => {
    if (!signUp || account === null || autoSent.current) return;
    autoSent.current = true;
    void send();
  }, [signUp, account, send]);

  // El aviso se ve un momento; luego se regresa al Perfil o, en el registro, al login.
  useEffect(() => {
    if (!done) return undefined;
    const timer = setTimeout(() => {
      if (signUp) void finishSignUp(true);
      else router.back();
    }, motion.duration.saved);
    return () => clearTimeout(timer);
  }, [done, signUp, finishSignUp, router]);

  if (account === null) return signUp ? <Redirect href={routes.login} /> : null;

  const leave = () => {
    if (signUp) void finishSignUp(false);
    else router.back();
  };

  const submit = handleSubmit(async ({ code }) => {
    setFormError(null);
    try {
      await confirm.mutateAsync(code);
      setDone(true);
    } catch (error) {
      setFormError(accountEmailErrorMessage(error, 'confirm'));
    }
  });

  const later = signUp ? (
    <Button label={t.later} variant="link" disabled={done} onPress={leave} />
  ) : null;

  return (
    <>
      {done ? <Banner variant="success" message={t.done} /> : null}
      <Screen>
        <BackHeader title={t.title} onBack={leave} />
        <AppText color="muted">{`${t.descriptionLead} ${account.email}.`}</AppText>

        {sent ? (
          <View style={styles.form}>
            <AppText>{t.sent}</AppText>
            <Controller
              control={control}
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
                  onSubmitEditing={() => void submit()}
                />
              )}
            />
            {formError === null ? null : <FormNotice message={formError} />}
            <Button
              label={t.submit}
              disabled={done}
              loading={formState.isSubmitting}
              onPress={() => void submit()}
            />
            <ResendButton
              remaining={cooldown.remaining}
              loading={requestCode.isPending}
              onPress={() => void send()}
            />
            {later}
          </View>
        ) : (
          <View style={styles.form}>
            {formError === null ? null : <FormNotice message={formError} />}
            <Button
              label={t.send}
              icon="mail"
              loading={requestCode.isPending}
              onPress={() => void send()}
            />
            {later}
          </View>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
