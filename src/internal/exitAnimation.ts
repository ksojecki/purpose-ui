/**
 * Calls `done` once the exit animations running on `element` have finished.
 *
 * Calls it at once when nothing animates: under reduced motion `theme.css` drops the animation,
 * and jsdom has no `getAnimations`. A cancelled animation counts as finished.
 */
export function whenExitAnimationEnds(element: Element | null, done: () => void): void {
  if (element === null || typeof element.getAnimations !== 'function') {
    done();
    return;
  }

  const running = element.getAnimations();
  if (running.length === 0) {
    done();
    return;
  }

  void callWhenSettled(running, done);
}

async function callWhenSettled(animations: Animation[], done: () => void): Promise<void> {
  await Promise.allSettled(animations.map((animation) => animation.finished));
  done();
}
