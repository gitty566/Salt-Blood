// Tiny synchronous event bus. Systems register for "slot", "day", "week", etc.
// Handlers run in priority order (lower first), then registration order.

export class Bus {
  constructor() { this.map = new Map(); this.seq = 0; }
  on(evt, fn, priority = 100) {
    if (!this.map.has(evt)) this.map.set(evt, []);
    const list = this.map.get(evt);
    list.push({ fn, priority, seq: this.seq++ });
    list.sort((a, b) => a.priority - b.priority || a.seq - b.seq);
    return () => this.off(evt, fn);
  }
  off(evt, fn) {
    const list = this.map.get(evt);
    if (!list) return;
    const i = list.findIndex((h) => h.fn === fn);
    if (i >= 0) list.splice(i, 1);
  }
  emit(evt, ...args) {
    const list = this.map.get(evt);
    if (!list) return;
    for (const h of list.slice()) h.fn(...args);
  }
  has(evt) { return (this.map.get(evt) || []).length > 0; }
}
