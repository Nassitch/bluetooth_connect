import { animationsSettled } from './animation.util';

describe('animationsSettled', () => {
  let host: HTMLElement;
  let child: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    child = document.createElement('span');
    host.appendChild(child);
    document.body.appendChild(host);
  });

  afterEach(() => {
    host.remove();
  });

  it('should resolve once the finite animations of the subtree are finished', async () => {
    const animation: Animation = child.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 20,
    });

    await animationsSettled(host);

    expect(animation.playState).toBe('finished');
  });

  it('should not wait for infinite animations such as a spinner', async () => {
    const spinner: Animation = child.animate([{ rotate: '0deg' }, { rotate: '360deg' }], {
      duration: 20,
      iterations: Infinity,
    });

    await animationsSettled(host);

    expect(spinner.playState).toBe('running');
  });
});
