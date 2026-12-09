import fs from 'node:fs';
import path from 'node:path';

export class OutputRegistry {
  constructor(ttlMs) {
    this.ttlMs = ttlMs;
    this.entries = new Map();
  }

  register(filePath, uid) {
    const name = path.basename(filePath);
    const timer = setTimeout(() => this.remove(name), this.ttlMs);
    timer.unref();
    this.entries.set(name, { uid, filePath, timer });
    return name;
  }

  pathFor(name, uid) {
    const entry = this.entries.get(name);
    if (!entry || entry.uid !== uid) return null;
    return entry.filePath;
  }

  remove(name) {
    const entry = this.entries.get(name);
    if (!entry) return;
    clearTimeout(entry.timer);
    this.entries.delete(name);
    fs.rm(entry.filePath, { force: true }, () => {});
  }

  clear() {
    for (const name of [...this.entries.keys()]) this.remove(name);
  }
}
