import type { Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { TextField, type TextFieldInstance } from '@/components/TextField';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { CODE_LENGTH } from '@/features/account-email/schemas';
import { es } from '@/i18n/es-MX';
import { colors, radius, sizes, spacing } from '@/theme';

const t = es.accountEmail;

type BackHeaderProps = { title: string; onBack: () => void };

/** Barra con «Volver» y título, como «Editar perfil» (003 §7.9). */
export function BackHeader({ title, onBack }: BackHeaderProps) {
  return (
    <View style={styles.topBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={es.common.back}
        onPress={onBack}
        style={styles.back}
      >
        <AppIcon name="arrowBack" />
      </Pressable>
      <AppText variant="heading" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
    </View>
  );
}

type CodeFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  onBlur: () => void;
  inputRef?: Ref<TextFieldInstance>;
  error?: string | undefined;
  onSubmitEditing?: () => void;
};

/** Código de 8 dígitos del correo; el sistema puede autocompletarlo (RF-08). */
export function CodeField(props: CodeFieldProps) {
  return (
    <TextField
      {...props}
      icon="lock"
      keyboardType="number-pad"
      autoComplete="one-time-code"
      textContentType="oneTimeCode"
      autoCorrect={false}
      // Margen para los espacios que se pegan desde el correo; el esquema los quita.
      maxLength={CODE_LENGTH + 4}
      returnKeyType="go"
    />
  );
}

type ResendButtonProps = { remaining: number; loading: boolean; onPress: () => void };

/** «Reenviar código», deshabilitado mientras corre la espera (RF-06, CA-07). */
export function ResendButton({ remaining, loading, onPress }: ResendButtonProps) {
  const label = remaining > 0 ? `${t.resendInLead} ${remaining} ${t.seconds}` : t.resend;
  return (
    <Button
      label={label}
      variant="link"
      disabled={remaining > 0}
      loading={loading}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.smd },
  back: {
    width: sizes.roundButton,
    height: sizes.roundButton,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1 },
});
