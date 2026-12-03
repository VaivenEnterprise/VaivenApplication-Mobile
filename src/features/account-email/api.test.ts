import {
  confirmEmailVerification,
  confirmPasswordReset,
  requestEmailVerification,
  requestPasswordReset,
  resendVerificationEmail,
} from '@/features/account-email/api';
import { resetAuthInterceptor, setAccessToken } from '@/lib/api/authInterceptor';
import { ApiError } from '@/lib/api/errors';
import { failure, installFakeApi } from '@/test/fakeApi';

jest.mock('@/lib/config', () => ({
  getConfig: () => ({ apiBaseUrl: 'http://api.test', appEnv: 'development' }),
}));

const accepted = () => ({ status: 202 });
const noContent = () => ({ status: 204 });

beforeEach(() => setAccessToken('t1'));
afterEach(() => {
  jest.restoreAllMocks();
  resetAuthInterceptor();
});

describe('API de correo de cuenta (spec 022)', () => {
  it('la verificación de correo viaja con la sesión (RF-03, CA-02)', async () => {
    const { calls } = installFakeApi({
      'POST /auth/email-verification/request': accepted,
      'POST /auth/email-verification/confirm': noContent,
    });
    await requestEmailVerification();
    await confirmEmailVerification('01234567');
    expect(calls.map((c) => c.authorization)).toEqual(['Bearer t1', 'Bearer t1']);
    expect(calls[1]?.body).toEqual({ code: '01234567' });
  });

  it('la recuperación es pública: sin token aunque haya sesión (CA-02)', async () => {
    const { calls } = installFakeApi({
      'POST /auth/password-reset/request': accepted,
      'POST /auth/password-reset/confirm': noContent,
    });
    await requestPasswordReset('ana@example.com');
    await confirmPasswordReset({
      email: 'ana@example.com',
      code: '00000001',
      newPassword: 'una-nueva-larga',
    });
    expect(calls.map((c) => c.authorization)).toEqual([undefined, undefined]);
    expect(calls[0]?.body).toEqual({ email: 'ana@example.com' });
    expect(calls[1]?.body).toEqual({
      email: 'ana@example.com',
      code: '00000001',
      newPassword: 'una-nueva-larga',
    });
  });

  it('propaga el error del servidor como ApiError', async () => {
    installFakeApi({
      'POST /auth/password-reset/request': () => failure(503, 'service_unavailable'),
    });
    await expect(requestPasswordReset('ana@example.com')).rejects.toMatchObject({
      code: 'service_unavailable',
    });
    await expect(requestPasswordReset('ana@example.com')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('reenvío del correo de verificación (spec 023)', () => {
  it('es público: manda solo el correo y va sin token aunque haya uno en memoria (CA-04)', async () => {
    const { calls } = installFakeApi({ 'POST /auth/email-verification/resend': accepted });
    await resendVerificationEmail('ana@example.com');
    expect(calls[0]?.authorization).toBeUndefined();
    expect(calls[0]?.body).toEqual({ email: 'ana@example.com' });
  });
});
