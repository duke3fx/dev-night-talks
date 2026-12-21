import { expect, test } from 'bun:test';
import { isUpcoming } from '../src/lib/events';

const now = new Date('2026-04-10T18:00:00Z');

test('excluye eventos que ya comenzaron', () => {
  expect(isUpcoming('2026-04-10T17:59:59Z', now)).toBe(false);
});

test('incluye el instante de inicio y respeta la zona horaria', () => {
  expect(isUpcoming('2026-04-10T12:00:00-06:00', now)).toBe(true);
  expect(isUpcoming('2026-04-10T18:00:01Z', now)).toBe(true);
});

test('mantiene visibles los eventos sin fecha válida', () => {
  expect(isUpcoming('', now)).toBe(true);
  expect(isUpcoming('por confirmar', now)).toBe(true);
});
