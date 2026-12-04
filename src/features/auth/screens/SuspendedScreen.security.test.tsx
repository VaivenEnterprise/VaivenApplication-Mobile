import { render, screen } from '@testing-library/react-native';
import { SuspendedScreen } from '@/features/auth/screens/SuspendedScreen';
import { es } from '@/i18n/es-MX';

const t = es.auth.suspended;

describe('SuspendedScreen — seguridad', () => {
  it('S-05 (M4): una fecha manipulada por el servidor no se muestra tal cual', async () => {
    const hostil = '<script>token=abc123</script>';
    await render(<SuspendedScreen until={hostil} onDismiss={jest.fn()} />);
    expect(screen.getByRole('header', { name: t.title })).toBeTruthy();
    expect(screen.queryByText(/script|abc123/)).toBeNull();
    expect(screen.queryByText(new RegExp(t.untilPrefix))).toBeNull();
  });

  it('S-04 (M3): solo ofrece salir del aviso, sin acciones de la cuenta', async () => {
    await render(<SuspendedScreen until={null} onDismiss={jest.fn()} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
