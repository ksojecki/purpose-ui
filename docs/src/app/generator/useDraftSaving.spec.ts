import { act, renderHook } from '@testing-library/react';
import { DRAFT_KEY, STARTER_CONFIG } from './generatorConfig';
import { DRAFT_DELAY_MS, useDraftSaving } from './useDraftSaving';

describe('useDraftSaving', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('writes a drag once, on pointer up', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const { result } = renderHook(() => useDraftSaving());
    act(() => {
      for (let step = 0; step < 30; step += 1) {
        result.current.schedule({ ...STARTER_CONFIG, name: `step-${step}` });
        vi.advanceTimersByTime(16);
      }
      result.current.flush();
      vi.advanceTimersByTime(DRAFT_DELAY_MS * 2);
    });
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}')).toMatchObject({
      name: 'step-29',
    });
  });

  it('writes key presses once they pause', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const { result } = renderHook(() => useDraftSaving());
    act(() => {
      result.current.schedule({ ...STARTER_CONFIG, name: 'a' });
      vi.advanceTimersByTime(100);
      result.current.schedule({ ...STARTER_CONFIG, name: 'b' });
    });
    expect(setItem).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(DRAFT_DELAY_MS));
    expect(setItem).toHaveBeenCalledTimes(1);
  });
});
