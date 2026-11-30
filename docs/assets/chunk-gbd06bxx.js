// ../core/src/refine.js
var now = typeof performance !== "undefined" ? () => performance.now() : () => Date.now();
function breathe() {
  if (typeof MessageChannel !== "undefined") {
    return new Promise((resolve) => {
      const { port1, port2 } = new MessageChannel;
      port1.onmessage = () => {
        port1.close();
        port2.close();
        resolve();
      };
      port2.postMessage(0);
    });
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}
function abortError() {
  const e = new Error("Refinement aborted");
  e.name = "AbortError";
  return e;
}

class Refinement2 {
  #quickFn;
  #exactGen;
  #quick;
  #exact;
  #hasExact = false;
  constructor(quick, exact) {
    this.#quickFn = quick;
    this.#exactGen = exact;
  }
  get quick() {
    if (!this.#quick) {
      const { value, trust } = this.#quickFn();
      this.#quick = Object.freeze({ stage: "float", exact: false, value, trust });
    }
    return this.#quick;
  }
  get settled() {
    return this.#hasExact;
  }
  *stages() {
    yield this.quick;
    if (!this.#hasExact) {
      const gen = this.#exactGen();
      let step;
      while (!(step = gen.next()).done)
        yield { stage: "progress", exact: false, ...step.value };
      this.#exact = Object.freeze({ stage: "exact", exact: true, value: step.value.value, via: step.value.via });
      this.#hasExact = true;
    }
    yield this.#exact;
  }
  exactStage() {
    if (!this.#hasExact)
      for (const _ of this.stages())
        ;
    return this.#exact;
  }
  exact() {
    return this.exactStage().value;
  }
  async settle({ signal, sliceMs = 8, onStage, onProgress } = {}) {
    if (signal?.aborted)
      throw abortError();
    let start = now();
    for (const s of this.stages()) {
      if (signal?.aborted)
        throw abortError();
      if (s.stage === "progress")
        onProgress?.(s);
      else
        onStage?.(s);
      if (s.exact)
        return s.value;
      if (now() - start > sliceMs) {
        await breathe();
        if (signal?.aborted)
          throw abortError();
        start = now();
      }
    }
  }
}
function live2(compute, onStage, { idleMs = 30, sliceMs = 8, onProgress, onError } = {}) {
  let controller = null;
  let timer = null;
  const cancel = () => {
    controller?.abort();
    controller = null;
    if (timer !== null)
      clearTimeout(timer);
    timer = null;
  };
  const update = (...args) => {
    cancel();
    const job = compute(...args);
    onStage(job.quick, job);
    const mine = controller = new AbortController;
    const go = () => {
      timer = null;
      job.settle({ signal: mine.signal, sliceMs, onProgress, onStage: (s) => s.exact && onStage(s, job) }).catch((e) => {
        if (e?.name === "AbortError")
          return;
        if (!onError)
          throw e;
        onError(e);
      });
    };
    if (idleMs > 0)
      timer = setTimeout(go, idleMs);
    else
      go();
    return job;
  };
  update.cancel = cancel;
  return update;
}

export { Refinement2, live2 };

//# debugId=2125A6B4D28085E164756E2164756E21
//# sourceMappingURL=chunk-gbd06bxx.js.map
