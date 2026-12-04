// Integración contra el backend REAL (spec 021). Sin dependencias: inicia sesión con una cuenta de
// prueba existente, lee, hace escrituras que no dejan rastro (reescribe el nombre con su mismo
// valor; registra un token de avisos ficticio y lo da de baja) y cierra la sesión.
// Uso:  E2E_EMAIL=… E2E_PASSWORD=… npm run test:live
// No corre en `npm test` ni en el CI. Nunca imprime credenciales ni tokens.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

const HOST = process.env.E2E_API_URL ?? 'https://vaiven-api.westus2.cloudapp.azure.com:8443';
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;

async function call(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${HOST}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  return { status: res.status, body: text === '' ? null : JSON.parse(text) };
}

const api = (path, options) => call(`/api/v1${path}`, options);

describe('integración con el backend real', { skip: !email || !password }, () => {
  let tokens;

  test('el servidor está vivo', async () => {
    assert.equal((await call('/healthz')).status, 200);
  });

  test('sin token no se puede leer el perfil', async () => {
    const res = await api('/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'unauthorized');
  });

  test('una contraseña incorrecta no entra', async () => {
    const res = await api('/auth/login', { method: 'POST', body: { email, password: 'mala-123' } });
    assert.equal(res.status, 401);
    assert.equal(res.body.tokens, undefined);
  });

  test('el inicio de sesión entrega los tokens', async () => {
    const res = await api('/auth/login', { method: 'POST', body: { email, password } });
    assert.equal(res.status, 200);
    assert.equal(typeof res.body.tokens.accessToken, 'string');
    assert.equal(typeof res.body.tokens.refreshToken, 'string');
    tokens = res.body.tokens;
  });

  test('el perfil es el de la cuenta', async () => {
    const res = await api('/me', { token: tokens.accessToken });
    assert.equal(res.status, 200);
    assert.equal(JSON.stringify(res.body).toLowerCase().includes(email.toLowerCase()), true);
  });

  test('las categorías llegan', async () => {
    const res = await api('/categories', { token: tokens.accessToken });
    assert.equal(res.status, 200);
    const list = Array.isArray(res.body) ? res.body : Object.values(res.body).find(Array.isArray);
    assert.ok(list.length > 0);
  });

  test('la búsqueda devuelve objetos', async () => {
    const res = await api('/items?q=escalera', { token: tokens.accessToken });
    assert.equal(res.status, 200);
    const list = Object.values(res.body).find(Array.isArray);
    assert.ok(list.length > 0);
  });

  test('escribir el perfil con su mismo nombre se guarda y no cambia nada', async () => {
    const antes = await api('/me', { token: tokens.accessToken });
    const { displayName } = antes.body;
    assert.equal(typeof displayName, 'string');
    const res = await api('/me', {
      method: 'PATCH',
      token: tokens.accessToken,
      body: { displayName },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.displayName, displayName);
  });

  test('un nombre inválido se rechaza al escribir', async () => {
    const res = await api('/me', {
      method: 'PATCH',
      token: tokens.accessToken,
      body: { displayName: '' },
    });
    assert.ok([400, 422].includes(res.status), `estado ${res.status}`);
    assert.equal(typeof res.body.error.code, 'string');
  });

  test('un token de avisos ficticio se registra y se da de baja', async () => {
    const token = 'ExponentPushToken[prueba-integracion-vaiven]';
    const alta = await api('/me/push-tokens', {
      method: 'POST',
      token: tokens.accessToken,
      body: { token, platform: 'android' },
    });
    try {
      assert.equal(alta.status, 204);
    } finally {
      const baja = await api('/me/push-tokens', {
        method: 'DELETE',
        token: tokens.accessToken,
        body: { token },
      });
      assert.equal(baja.status, 204);
    }
  });

  test('renovar la sesión rota el token', async () => {
    const res = await api('/auth/refresh', {
      method: 'POST',
      body: { refreshToken: tokens.refreshToken },
    });
    assert.equal(res.status, 200);
    assert.notEqual(res.body.tokens.refreshToken, tokens.refreshToken);
    tokens = res.body.tokens;
  });

  test('cerrar sesión invalida el token de renovación', async () => {
    const body = { refreshToken: tokens.refreshToken };
    assert.equal((await api('/auth/logout', { method: 'POST', body })).status, 204);
    assert.equal((await api('/auth/refresh', { method: 'POST', body })).status, 401);
  });
});
