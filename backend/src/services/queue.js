/**
 * Tiny in-memory FIFO job queue. Used to serialise CPU/GPU-heavy work
 * (whisper transcription, ffmpeg burn) so two simultaneous client
 * requests don't fight for the same hardware and finish 4× slower than
 * if they'd just queued.
 */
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

  /**
   * Enqueue a function and resolve with whatever it returns. The function
   * is called when a slot opens up.
   */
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

// Singletons used by the routes. Whisper is heavily Metal-bound on M1 —
// running two at once tanks throughput, so concurrency=1. Ffmpeg burn is
// less GPU-bound; allow 2 concurrent.
export const transcribeQueue = new JobQueue('transcribe', 1);
export const exportQueue = new JobQueue('export', 2);
