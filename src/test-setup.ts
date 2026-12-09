process.env.NODE_ENV = 'test';

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom has no canvas, so getContext() logs "Not implemented". Components draw into a stub instead.
const canvasContext2d = {
  createImageData: (width: number, height: number) => ({
    width,
    height,
    data: new Uint8ClampedArray(width * height * 4),
  }),
  putImageData: () => {},
};
HTMLCanvasElement.prototype.getContext = function getContext(contextId: string) {
  return contextId === '2d' ? canvasContext2d : null;
} as unknown as HTMLCanvasElement['getContext'];

const unexpectedConsole: string[] = [];

beforeEach(() => {
  unexpectedConsole.length = 0;
  for (const method of ['error', 'warn'] as const) {
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      unexpectedConsole.push(`console.${method}: ${args.map(String).join(' ')}`);
    });
  }
});

afterEach(() => {
  vi.restoreAllMocks();

  if (unexpectedConsole.length > 0) {
    throw new Error(`Unexpected console output:\n${unexpectedConsole.join('\n')}`);
  }
});
