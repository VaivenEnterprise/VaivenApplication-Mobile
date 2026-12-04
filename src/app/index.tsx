import { Redirect } from 'expo-router';
import { useSession } from '@/features/auth/useSession';
import { routes } from '@/lib/routes';

/**
 * Raíz «/»: con sesión, las pestañas; al abrir la app sin ella, las vistas de ejemplo. Si la
 * sesión se cerró o venció, o hay un aviso que dar, va directo a inicio de sesión.
 */
export default function Index() {
  const { status, signedOutReason, sessionEnded } = useSession();
  if (status === 'signedIn') return <Redirect href={routes.home} />;
  const showDemo = !sessionEnded && signedOutReason === null;
  return <Redirect href={showDemo ? routes.demo : routes.login} />;
}
