import assert from 'node:assert/strict';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FLUJOS, limpiar, main, podarCapturas, prepararCopia } from './device-account.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const temporal = () => mkdtempSync(join(tmpdir(), 'cuenta-test-'));

test('nunca incluye el registro ni la baja de la cuenta', () => {
  assert.ok(!FLUJOS.some((f) => /^(00|09)-/.test(f)));
  const destino = temporal();
  prepararCopia(RAIZ, destino);
  const copiados = readdirSync(destino).filter((f) => /^\d\d-/.test(f));
  assert.deepEqual(copiados.sort(), FLUJOS.map((f) => `${f}.yaml`).sort());
  assert.doesNotMatch(readFileSync(join(destino, '01-login.yaml'), 'utf8'), /clearState/);
  rmSync(destino, { recursive: true, force: true });
});

test('el recorrido es de solo lectura', () => {
  const texto = readFileSync(join(RAIZ, '.maestro', 'cuenta', '10-recorrido.yaml'), 'utf8');
  assert.doesNotMatch(texto, /inputText|eraseText|tapOn: '(Eliminar|Publicar|Enviar|Marcar)/);
});

test('sin credenciales no ejecuta nada', () => {
  const llamadas = [];
  const codigo = main([], { env: {}, run: (c) => llamadas.push(c), log() {}, err() {} });
  assert.equal(codigo, 2);
  assert.deepEqual(llamadas, []);
});

test('lo que se guarda no lleva la cuenta, la contraseña ni la ruta temporal', () => {
  const copia = join('C:', 'tmp', 'x');
  const texto = limpiar(`a@b.example Clave-1 ${copia}${sep}01-login.yaml`, {
    email: 'a@b.example',
    password: 'Clave-1',
    copia,
  });
  assert.equal(texto, '[cuenta de prueba] [oculto] .maestro/01-login.yaml');
});

test('solo conserva las capturas pedidas por nombre', () => {
  const carpeta = temporal();
  mkdirSync(join(carpeta, 'sub'));
  for (const f of ['01-login.png', '06-recomendaciones.png', 'fallo.png', 'maestro.log'])
    writeFileSync(join(carpeta, 'sub', f), 'x');
  assert.deepEqual(podarCapturas(carpeta), ['01-login.png']);
  assert.ok(!existsSync(join(carpeta, 'sub')));
  rmSync(carpeta, { recursive: true, force: true });
});
