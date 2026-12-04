#!/usr/bin/env node
// Spec 021-T038 — Flujos de dispositivo con una cuenta de prueba EXISTENTE, sin registro ni baja.
//   E2E_EMAIL=… E2E_PASSWORD=… npm run test:device:cuenta -- --modo expo-go --link exp://127.0.0.1:8081
//   E2E_EMAIL=… E2E_PASSWORD=… npm run test:device:cuenta -- --modo apk
// Nunca corre 00-registro ni 09-baja (eliminaría la cuenta); 03 y 08 piden cuentas de demostración.
// Trabaja sobre una copia temporal de `.maestro/` y guarda JUnit y capturas sin credenciales.
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_IDS,
  EntornoError,
  cargarHostsPermitidos,
  evaluarApi,
  parseAdbDevices,
  parseArgs,
  urlDeApi,
} from './device-tests.mjs';

export const FLUJOS = [
  '01-login',
  '02-explorar',
  '04-sesion-persiste',
  '05-publicar',
  '06-recomendaciones',
  '10-recorrido',
  '07-logout',
];

/** Capturas que se conservan: las pedidas por nombre. La de 06 sale en negro y no se guarda. */
const CAPTURA = /^(01|02|04|05|07)-[a-z-]+\.png$|^10-(avisos|mis-objetos)\.png$/;

const CERRAR_SI_HAY_SESION = [
  '- runFlow: _shared/pasar-demo.yaml',
  '- runFlow:',
  '    when:',
  "      visible: 'Perfil'",
  '    file: _shared/cerrar-sesion.yaml',
].join('\n');

/** 01-login sin `clearState` (en Expo Go borraría sus datos) y cerrando una sesión abierta. */
export function adaptarLogin(texto) {
  const lf = texto.replace(/\r\n/g, '\n');
  const sinLimpieza = lf.replace(/^- launchApp:\n\s+clearState: true$/m, '- launchApp');
  const paso = '- runFlow: _shared/pasar-demo.yaml';
  if (sinLimpieza === lf || !sinLimpieza.includes(paso))
    throw new EntornoError('01-login cambió: no pude quitar clearState ni preparar la sesión.');
  return sinLimpieza.replace(paso, () => CERRAR_SI_HAY_SESION);
}

/** Quita la cuenta, la contraseña y la ruta temporal de cualquier texto que se guarde o muestre. */
export function limpiar(texto, { email, password, copia }) {
  return texto
    .replaceAll(password, '[oculto]')
    .replaceAll(email, '[cuenta de prueba]')
    .replaceAll(copia + sep, '.maestro/');
}

/** Copia los flujos permitidos a una carpeta temporal, en orden y con captura final. */
export function prepararCopia(raiz, destino) {
  const origen = join(raiz, '.maestro');
  cpSync(join(origen, '_shared'), join(destino, '_shared'), { recursive: true });
  cpSync(join(origen, 'media'), join(destino, 'media'), { recursive: true });
  for (const f of FLUJOS) {
    const propio = f === '10-recorrido';
    const ruta = propio ? join(origen, 'cuenta', `${f}.yaml`) : join(origen, `${f}.yaml`);
    let texto = readFileSync(ruta, 'utf8').replace(/\r\n/g, '\n');
    if (f === '01-login') texto = adaptarLogin(texto);
    if (propio) texto = texto.replaceAll('../_shared/', '_shared/');
    else texto = `${texto.trimEnd()}\n- takeScreenshot: ${f}\n`;
    writeFileSync(join(destino, `${f}.yaml`), texto);
  }
  const orden = FLUJOS.map((f) => `    - ${f}`).join('\n');
  writeFileSync(
    join(destino, 'config.yaml'),
    `flows:\n  - '*.yaml'\nexecutionOrder:\n  continueOnFailure: true\n  flowsOrder:\n${orden}\n`,
  );
}

/** Deja solo las capturas pedidas por nombre: nada de registros del teléfono ni de fallos. */
export function podarCapturas(carpeta) {
  if (!existsSync(carpeta)) return [];
  const archivos = readdirSync(carpeta, { recursive: true, withFileTypes: true }).filter((e) =>
    e.isFile(),
  );
  const guardadas = new Map();
  for (const e of archivos)
    if (CAPTURA.test(e.name)) guardadas.set(e.name, readFileSync(join(e.parentPath, e.name)));
  rmSync(carpeta, { recursive: true, force: true });
  mkdirSync(carpeta, { recursive: true });
  for (const [nombre, datos] of guardadas) writeFileSync(join(carpeta, nombre), datos);
  return [...guardadas.keys()].sort();
}

const citar = (a) => (process.platform === 'win32' ? `"${String(a).replaceAll('"', '\\"')}"` : a);

export function main(argv, deps = {}) {
  const raiz = deps.raiz ?? resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const env = deps.env ?? process.env;
  const log = deps.log ?? ((m) => console.log(m));
  const err = deps.err ?? ((m) => console.error(m));
  const run =
    deps.run ??
    ((cmd, args) =>
      spawnSync(cmd, args.map(citar), { encoding: 'utf8', shell: process.platform === 'win32' }));
  const opts = parseArgs(argv);
  let copia;
  try {
    const email = env.E2E_EMAIL;
    const password = env.E2E_PASSWORD;
    if (!email || !password)
      throw new EntornoError(
        'Define E2E_EMAIL y E2E_PASSWORD de una cuenta de prueba que ya exista (solo en esta terminal).',
      );
    if (!APP_IDS[opts.modo]) throw new EntornoError(`Modo «${opts.modo}» desconocido.`);
    const link = opts.link || env.E2E_APP_LINK || '';
    if (opts.modo === 'expo-go' && link === '')
      throw new EntornoError('En modo expo-go indica la dirección de Metro con --link.');
    const api = urlDeApi({ modo: opts.modo, env, raiz });
    const juicio = evaluarApi(api.url, cargarHostsPermitidos({ env, raiz }));
    log(`API que usará la app: ${api.url} (fuente: ${api.fuente})`);
    if (!juicio.ok) throw new EntornoError(`Me niego a correr: ${juicio.motivo}.`);
    const adb = run('adb', ['devices', '-l']);
    if (adb.error || adb.status !== 0) throw new EntornoError('No encuentro `adb` en el PATH.');
    const telefono = parseAdbDevices(adb.stdout).find((d) => d.estado === 'device' && !d.emulador);
    if (!telefono) throw new EntornoError('No hay ningún teléfono físico conectado.');
    const version = run('maestro', ['--version']);
    if (version.error || version.status !== 0)
      throw new EntornoError('No encuentro Maestro en el PATH.');
    if (opts.modo === 'expo-go') run('adb', ['reverse', 'tcp:8081', 'tcp:8081']);

    const fecha = (deps.ahora?.() ?? new Date()).toISOString().replace(/[:.]/g, '-');
    const salida = join(raiz, 'docs', 'calidad', 'dispositivo');
    const informe = join(salida, `informe-cuenta-${fecha}.xml`);
    const capturas = join(salida, `capturas-cuenta-${fecha}`);
    mkdirSync(capturas, { recursive: true });
    copia = mkdtempSync(join(tmpdir(), 'vaiven-maestro-'));
    prepararCopia(raiz, copia);
    const variables = {
      APP_ID: APP_IDS[opts.modo],
      APP_LINK: link,
      E2E_EMAIL: email,
      E2E_PASSWORD: password,
      E2E_RUN_ID: String(Date.now()),
    };
    const r = run('maestro', [
      '--device',
      telefono.serial,
      'test',
      ...Object.entries(variables).flatMap(([k, v]) => ['-e', `${k}=${v}`]),
      '--format',
      'junit',
      '--output',
      informe,
      '--test-output-dir',
      capturas,
      copia,
    ]);
    const secretos = { email, password, copia };
    if (r.stdout) log(limpiar(String(r.stdout), secretos));
    if (r.stderr) err(limpiar(String(r.stderr), secretos));
    if (existsSync(informe))
      writeFileSync(informe, limpiar(readFileSync(informe, 'utf8'), secretos));
    const guardadas = podarCapturas(capturas);
    log(`Informe: ${informe}\nCapturas: ${guardadas.join(', ') || 'ninguna'}`);
    return r.status === 0 ? 0 : 1;
  } catch (e) {
    if (e instanceof EntornoError) {
      err(`✖ ${e.message}\nNo se ejecutó nada y no se escribió ningún resultado.`);
      return 2;
    }
    throw e;
  } finally {
    if (copia) rmSync(copia, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
