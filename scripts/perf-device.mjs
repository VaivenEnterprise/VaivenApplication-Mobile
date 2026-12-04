#!/usr/bin/env node
// Spec 021-T039 — Rendimiento del APK en un Android físico: arranque en frío, memoria y fluidez.
//   npm run test:perf            (requiere adb y el APK `mx.vaiven.app` instalado)
// Solo lee métricas del sistema; no borra datos ni cierra la sesión. Escribe docs/calidad/rendimiento.json.
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EntornoError, parseAdbDevices } from './device-tests.mjs';

export const PAQUETE = 'mx.vaiven.app';
const ARRANQUES = 5;

/** Presupuestos: 5 s es el límite de «arranque en frío excesivo» de Android vitals; el resto, propios. */
export const PRESUPUESTOS = { arranqueMs: 5000, memoriaMb: 400, cuadrosLentosPct: 25 };

export const tiempoDeArranque = (salida) => {
  const m = /^TotalTime:\s*(\d+)/m.exec(salida);
  return m ? Number(m[1]) : null;
};

export const memoriaMb = (salida) => {
  const m = /TOTAL PSS:\s*(\d+)/.exec(salida) ?? /^\s*TOTAL\s+(\d+)/m.exec(salida);
  return m ? Math.round(Number(m[1]) / 1024) : null;
};

export const cuadros = (salida) => {
  const total = /Total frames rendered:\s*(\d+)/.exec(salida);
  const lentos = /Janky frames:\s*\d+\s*\(([\d.]+)%\)/.exec(salida);
  return total && lentos ? { total: Number(total[1]), lentosPct: Number(lentos[1]) } : null;
};

export const mediana = (valores) => {
  const v = [...valores].sort((a, b) => a - b);
  const mitad = Math.floor(v.length / 2);
  return v.length % 2 === 1 ? v[mitad] : (v[mitad - 1] + v[mitad]) / 2;
};

export function evaluar({ arranques, memoria, fluidez }) {
  return [
    ['arranque en frío (mediana, ms)', mediana(arranques), PRESUPUESTOS.arranqueMs],
    ['memoria PSS (MB)', memoria, PRESUPUESTOS.memoriaMb],
    ['cuadros lentos (%)', fluidez.lentosPct, PRESUPUESTOS.cuadrosLentosPct],
  ].map(([metrica, valor, limite]) => ({ metrica, valor, limite, cumple: valor <= limite }));
}

function main() {
  const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const adb = (...args) => spawnSync('adb', args, { encoding: 'utf8' });
  const shell = (comando) => String(adb('shell', comando).stdout ?? '');
  const lista = adb('devices', '-l');
  if (lista.error || lista.status !== 0) throw new EntornoError('No encuentro `adb` en el PATH.');
  const telefono = parseAdbDevices(lista.stdout).find((d) => d.estado === 'device' && !d.emulador);
  if (!telefono) throw new EntornoError('No hay ningún teléfono físico conectado.');
  const version = /versionName=(\S+)/.exec(shell(`dumpsys package ${PAQUETE}`))?.[1];
  if (!version) throw new EntornoError(`El APK ${PAQUETE} no está instalado.`);
  const actividad = shell(`cmd package resolve-activity --brief ${PAQUETE}`)
    .trim()
    .split(/\r?\n/)
    .pop();

  const arranques = [];
  for (let i = 0; i < ARRANQUES; i++) {
    shell(`am force-stop ${PAQUETE}`);
    shell('sleep 2');
    const ms = tiempoDeArranque(shell(`am start -W -n ${actividad}`));
    if (ms === null) throw new EntornoError('No pude medir el arranque (¿pantalla bloqueada?).');
    arranques.push(ms);
    shell('sleep 4');
  }
  shell(`dumpsys gfxinfo ${PAQUETE} reset`);
  for (let i = 0; i < 6; i++) {
    shell('input swipe 500 1700 500 600 300; sleep 1; input swipe 500 700 500 1800 300; sleep 1');
  }
  const fluidez = cuadros(shell(`dumpsys gfxinfo ${PAQUETE}`));
  const memoria = memoriaMb(shell(`dumpsys meminfo ${PAQUETE}`));
  if (!fluidez || memoria === null) throw new EntornoError('No pude leer memoria o cuadros.');

  const resultados = evaluar({ arranques, memoria, fluidez });
  const informe = {
    fecha: new Date().toISOString(),
    app: { paquete: PAQUETE, version },
    modelo: shell('getprop ro.product.model').trim(),
    android: shell('getprop ro.build.version.release').trim(),
    arranquesEnFrioMs: arranques,
    cuadrosMedidos: fluidez.total,
    resultados,
  };
  writeFileSync(
    join(raiz, 'docs', 'calidad', 'rendimiento.json'),
    JSON.stringify(informe, null, 2) + '\n',
  );
  console.log(JSON.stringify(informe, null, 2));
  return resultados.every((r) => r.cumple) ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exit(main());
  } catch (e) {
    if (!(e instanceof EntornoError)) throw e;
    console.error(`✖ ${e.message}\nNo se escribió ningún resultado.`);
    process.exit(2);
  }
}
