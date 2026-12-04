import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cuadros, evaluar, mediana, memoriaMb, tiempoDeArranque } from './perf-device.mjs';

test('lee el arranque, la memoria y los cuadros de la salida de Android', () => {
  assert.equal(tiempoDeArranque('Status: ok\nTotalTime: 812\nWaitTime: 820'), 812);
  assert.equal(memoriaMb('  TOTAL PSS:   204800   TOTAL RSS: 1'), 200);
  assert.deepEqual(cuadros('Total frames rendered: 300\nJanky frames: 12 (4.00%)'), {
    total: 300,
    lentosPct: 4,
  });
  assert.equal(tiempoDeArranque('Error'), null);
});

test('un valor por encima del presupuesto no cumple', () => {
  assert.equal(mediana([5, 1, 3]), 3);
  const r = evaluar({ arranques: [9000, 9000, 9000], memoria: 100, fluidez: { lentosPct: 1 } });
  assert.deepEqual(
    r.map((x) => x.cumple),
    [false, true, true],
  );
});
