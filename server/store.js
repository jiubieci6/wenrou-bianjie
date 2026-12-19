import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const EMPTY = () => ({ checkins: [], feedback: [] });
const MAX_RECORDS = 50000;

// 一个足够小的 JSON 文件存储：写入合并到 200ms 后统一落盘，用临时文件 + rename 保证不写坏。
export class Store {
  constructor(file) {
    this.file = file;
    this.timer = null;
    mkdirSync(path.dirname(file), { recursive: true });
    this.data = EMPTY();
    if (existsSync(file)) {
      try {
        const saved = JSON.parse(readFileSync(file, 'utf8'));
        this.data = { ...EMPTY(), ...saved };
      } catch {
        renameSync(file, `${file}.broken-${Date.now()}`);
      }
    }
  }

  add(kind, record) {
    const list = this.data[kind];
    list.push(record);
    if (list.length > MAX_RECORDS) list.splice(0, list.length - MAX_RECORDS);
    this.schedule();
  }

  schedule() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 200);
  }

  flush() {
    clearTimeout(this.timer);
    this.timer = null;
    const tmp = `${this.file}.tmp`;
    writeFileSync(tmp, JSON.stringify(this.data));
    renameSync(tmp, this.file);
  }
}
