export class JobQueue {
  constructor(name, concurrency = 1) {
    this.name = name;
    this.concurrency = Math.max(1, concurrency);
    this.running = 0;
    this.queue = [];
  }

  get pending() {
    return this.queue.length;
  }

  get active() {
    return this.running;
  }

  enqueue(fn) {
    return new Promise((resolve, reject) => {
      this.queue.push({ fn, resolve, reject });
      this.#drain();
    });
  }

  async #drain() {
    while (this.running < this.concurrency && this.queue.length > 0) {
      const job = this.queue.shift();
      this.running++;
      (async () => {
        try {
          const out = await job.fn();
          job.resolve(out);
        } catch (e) {
          job.reject(e);
        } finally {
          this.running--;
          this.#drain();
        }
      })();
    }
  }
}

export const transcribeQueue = new JobQueue('transcribe', 1);
export const exportQueue = new JobQueue('export', 2);
