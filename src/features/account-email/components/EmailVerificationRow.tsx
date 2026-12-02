import { useRouter } from 'expo-router';
import { IconBadge } from '@/components/ui/IconBadge';
import { ListRow } from '@/components/ui/ListRow';
import { useSession } from '@/features/auth/useSession';
import { es } from '@/i18n/es-MX';
import { routes } from '@/lib/routes';

const t = es.accountEmail.row;

/**
 * Fila «Correo» del Perfil (`renderExtraRows` de 003, spec 022 RF-01). El Perfil ya refresca
 * `GET /me`, que deja la sesión al día; aquí solo se lee. Confirmado, la fila no es pulsable.
 */
export function EmailVerificationRow() {
  const router = useRouter();
  const { user } = useSession();
  if (user === null) return null;
  const verified = user.emailVerifiedAt !== undefined;
  return (
    <ListRow
      title={t.title}
      subtitle={verified ? t.verified : t.unverified}
      leading={<IconBadge icon={verified ? 'success' : 'mail'} />}
      onPress={verified ? undefined : () => router.push(routes.verifyEmail)}
    />
  );
}
