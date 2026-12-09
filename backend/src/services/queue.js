export class QueueFullError extends Error {
  constructor(name) {
    super(`${name} queue is full`);
  }
}

export class JobQueue {
  constructor(name, concurrency = 1, maxQueued = 10) {
    this.name = name;
    this.maxQueued = Math.max(1, maxQueued);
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

  get isFull() {
    return this.queue.length >= this.maxQueued;
  }

  enqueue(fn) {
    if (this.isFull) return Promise.reject(new QueueFullError(this.name));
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

