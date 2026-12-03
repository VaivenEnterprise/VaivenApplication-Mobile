import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PATHS, buildPlan, checkTarget, evaluate} from './dast.mjs';

const allowed = ['api.example.test:8443'];
const origin = 'https://api.example.test:8443';
const report = (alerts = []) => ({site: [{'@host': 'api.example.test', '@port': '8443', alerts}]});
const alert = riskcode => ({pluginid: '10035', alert: 'HSTS', riskcode});

test('solo acepta https y hosts de la lista, con el puerto incluido', () => {
  assert.equal(checkTarget(origin + '/', allowed), origin);
  assert.throws(() => checkTarget('http://api.example.test:8443', allowed), /https/);
  assert.throws(() => checkTarget('https://api.example.test', allowed), /no autorizado/);
});
test('el plan solo hace GET y no incluye spider ni ataques activos', () => {
  const plan = buildPlan(origin);
  assert.deepEqual(plan.jobs.map(job => job.type), ['requestor', 'passiveScan-wait', 'report']);
  assert.equal(plan.jobs[0].requests.length, PATHS.length);
  assert.ok(plan.jobs[0].requests.every(request => request.method === 'GET'));
});
test('falla si el reporte no incluye la API', () => {
  assert.equal(evaluate({site: []}, [], '2026-12-03', origin).errors.length, 1);
});
test('bloquea riesgo medio o alto y solo informa el bajo', () => {
  assert.equal(evaluate(report([alert('2'), alert('3')]), [], '2026-12-03', origin).blocking.length, 2);
  assert.equal(evaluate(report([alert('1')]), [], '2026-12-03', origin).blocking.length, 0);
});
test('una excepcion vigente acepta la alerta y una vencida falla', () => {
  const exception = expires => [{pluginid: '10035', reason: 'motivo', approvedBy: 'persona', expires}];
  assert.equal(evaluate(report([alert('2')]), exception('2027-01-01'), '2026-12-03', origin).blocking.length, 0);
  const expired = evaluate(report([alert('2')]), exception('2026-01-01'), '2026-12-03', origin);
  assert.equal(expired.blocking.length, 1);
  assert.equal(expired.errors.length, 1);
});
test('el destino del flujo versionado esta en la lista autorizada', () => {
  const flow = fs.readFileSync(new URL('../workflows/dast.yml', import.meta.url), 'utf8');
  const hosts = JSON.parse(fs.readFileSync(new URL('../../scripts/e2e-allowed-hosts.json', import.meta.url), 'utf8')).hosts;
  const target = flow.match(/API_URL: (\S+)/)[1];
  assert.equal(checkTarget(target, hosts), target);
});
