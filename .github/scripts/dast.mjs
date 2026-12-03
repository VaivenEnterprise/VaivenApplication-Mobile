import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

// Spec 021-T039: analisis dinamico (DAST) pasivo con OWASP ZAP contra la API de pruebas.
//   node .github/scripts/dast.mjs plan <base> <plan.yaml>   comprueba el destino, exige 200 y escribe el plan
//   node .github/scripts/dast.mjs report <reporte.json> <base>   decide con el reporte de ZAP
// Solo GET publicos, sin credenciales y sin ataques activos. El destino debe estar en
// scripts/e2e-allowed-hosts.json. Bloquea riesgo medio o alto sin excepcion vigente.

export const PATHS = ['/healthz', '/readyz', '/api/v1/meta'];

export function checkTarget(base, allowed) {
  let url;
  try { url = new URL(base); } catch { throw new Error('URL de API no valida: ' + base); }
  if (url.protocol !== 'https:') throw new Error('El DAST solo corre contra https.');
  const host = url.hostname + ':' + (url.port || '443');
  if (!allowed.some(item => (item.includes(':') ? item : item + ':443') === host)) throw new Error('Host no autorizado para DAST: ' + host + ' (scripts/e2e-allowed-hosts.json).');
  return url.origin;
}

// Plan de ZAP Automation Framework (JSON es YAML valido). No incluye spider ni activeScan.
export function buildPlan(origin) {
  return {
    env: {contexts: [{name: 'api', urls: [origin]}], parameters: {failOnError: true}},
    jobs: [
      {type: 'requestor', requests: PATHS.map(path => ({url: origin + path, method: 'GET', responseCode: 200}))},
      {type: 'passiveScan-wait', parameters: {maxDuration: 5}},
      {type: 'report', parameters: {template: 'traditional-json', reportDir: '/zap/wrk', reportFile: 'zap-report.json'}},
    ],
  };
}

export function evaluate(report, exceptions, today, origin) {
  const errors = [];
  const notes = [];
  const url = new URL(origin);
  const sites = (report.site || []).filter(s => s['@host'] === url.hostname && String(s['@port']) === (url.port || '443'));
  if (!sites.length) return {blocking: [], errors: ['El reporte de ZAP no incluye la API: el analisis no llego a ejecutarse.'], notes};
  const accepted = [];
  for (const item of exceptions) {
    if (!item.pluginid || !item.reason || !item.approvedBy || !item.expires) { errors.push('Excepcion incompleta (pluginid, reason, approvedBy y expires son obligatorios): ' + JSON.stringify(item)); continue; }
    if (item.expires < today) { errors.push('Excepcion vencida el ' + item.expires + ': ' + item.pluginid + '.'); continue; }
    accepted.push(item.pluginid);
  }
  const blocking = [];
  for (const alert of sites.flatMap(s => s.alerts || [])) {
    const line = alert.pluginid + ' ' + alert.alert + ' (riesgo ' + alert.riskcode + ')';
    if (Number(alert.riskcode) < 2) notes.push('Informativo: ' + line);
    else if (accepted.includes(alert.pluginid)) notes.push('Aceptado hasta su vencimiento: ' + line);
    else blocking.push(line);
  }
  return {blocking, errors, notes};
}

async function run() {
  const [command, first, second] = process.argv.slice(2);
  const read = path => JSON.parse(fs.readFileSync(path, 'utf8'));
  const allowed = read('scripts/e2e-allowed-hosts.json').hosts;
  if (command === 'plan') {
    const origin = checkTarget(first, allowed);
    // Sin esta comprobacion, una API caida podria dejar un reporte vacio y un falso verde.
    for (const path of PATHS) {
      const response = await fetch(origin + path, {signal: AbortSignal.timeout(15000)});
      if (response.status !== 200) throw new Error('GET ' + path + ' respondio ' + response.status + '; no se analiza.');
    }
    fs.writeFileSync(second, JSON.stringify(buildPlan(origin), null, 2));
    return;
  }
  if (command !== 'report') throw new Error('Uso: dast.mjs plan <base> <plan> | report <reporte> <base>');
  const today = new Date().toISOString().slice(0, 10);
  const {blocking, errors, notes} = evaluate(read(first), read('.github/dast-exceptions.json'), today, checkTarget(second, allowed));
  notes.forEach(note => console.log(note));
  errors.forEach(error => console.error('ERROR: ' + error));
  blocking.forEach(line => console.error('ERROR: ' + line));
  if (blocking.length || errors.length) process.exit(1);
  console.log('ZAP pasivo: sin alertas de riesgo medio o alto sin excepcion.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch(error => { console.error('ERROR: ' + error.message); process.exit(1); });
}
