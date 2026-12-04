import type { FakeReply } from '@/test/fakeApi';

// Solo para pruebas de seguridad: un fallo del servidor cuyo mensaje trae detalles internos.
export const INTERNAL = 'mongo: auth failed for admin at 10.0.0.5:27017';

export const leakyFailure = (status = 500, code = 'internal_error'): FakeReply => ({
  status,
  body: { error: { code, message: INTERNAL, requestId: 'req-1', details: [] } },
});
