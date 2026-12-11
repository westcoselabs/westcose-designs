import { gsap } from "@/lib/motion/gsap";

export function createDesignScope(root: HTMLElement) {
  const context = gsap.context(() => {}, root);
  const controller = new AbortController();
  const cleanups: Array<() => void> = [];
  const timeouts = new Set<number>();
  const intervals = new Set<number>();
  const frames = new Set<number>();

  function run<Args extends unknown[]>(callback: (...args: Args) => void) {
    return (...args: Args) => {
      if (controller.signal.aborted) return;
      context.add(() => {
        callback(...args);
      });
    };
  }

  function listen(
    target: EventTarget,
    type: string,
    callback: EventListener,
    options?: AddEventListenerOptions,
  ) {
    target.addEventListener(type, run(callback), { ...options, signal: controller.signal });
  }

  function delay(callback: () => void, ms: number) {
    const invoke = run(callback);
    const id = window.setTimeout(() => {
      timeouts.delete(id);
      invoke();
    }, ms);
    timeouts.add(id);
    return id;
  }

  function repeat(callback: () => void, ms: number) {
    const id = window.setInterval(run(callback), ms);
    intervals.add(id);
    return id;
  }

  function stopRepeating(id: number) {
    window.clearInterval(id);
    intervals.delete(id);
  }

  function frameRequest(callback: FrameRequestCallback) {
    const id = requestAnimationFrame((time) => {
      frames.delete(id);
      if (!controller.signal.aborted) callback(time);
    });
    frames.add(id);
    return id;
  }

  function cancelFrame(id: number) {
    cancelAnimationFrame(id);
    frames.delete(id);
  }

  function observe(target: Element, callback: IntersectionObserverCallback) {
    const observer = new IntersectionObserver(run(callback));
    observer.observe(target);
    cleanups.push(() => observer.disconnect());
  }

  function dispose() {
    controller.abort();
    timeouts.forEach((id) => window.clearTimeout(id));
    intervals.forEach(stopRepeating);
    frames.forEach(cancelFrame);
    cleanups.reverse().forEach((cleanup) => cleanup());
    context.revert();
  }

  return {
    $: (selector: string, scope: ParentNode = root) => scope.querySelector(selector),
    $$: (selector: string, scope: ParentNode = root) => [...scope.querySelectorAll(selector)],
    signal: controller.signal,
    run,
    listen,
    delay,
    repeat,
    stopRepeating,
    frameRequest,
    cancelFrame,
    observe,
    onCleanup: (cleanup: () => void) => {
      cleanups.push(cleanup);
    },
    dispose,
  };
}
