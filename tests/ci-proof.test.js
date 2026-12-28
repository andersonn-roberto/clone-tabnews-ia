import { expect, test, vi } from "vitest";

const naoUsada = 1;

test("mock proibido", () => {
  const funcao = vi.fn(() => 1);

  expect(funcao()).toBe(1);
});

test("expect que nunca é executado", () => {
  [].forEach((item) => expect(item).toBeDefined());
});
