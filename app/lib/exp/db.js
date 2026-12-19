import "server-only";
import { Redis } from "@upstash/redis";

/*
  Where the Experiences page keeps its data: a free Upstash Redis database
  connected to the Vercel project (Vercel adds KV_REST_API_URL and
  KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN).

  For testing on a computer, EXPERIENCES_STORE=memory keeps everything in
  memory instead (it is wiped when the server stops). Never use that on Vercel.
*/

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const useMemory = process.env.EXPERIENCES_STORE === "memory";

export const isConfigured = () => useMemory || Boolean(url && token);

export function secret() {
  return process.env.SESSION_SECRET || token || (useMemory ? "local-test-secret" : "");
}

let client = null;
export function db() {
  if (client) return client;
  if (useMemory) client = globalThis.__etmMemoryDb || (globalThis.__etmMemoryDb = new MemoryRedis());
  else if (url && token) client = new Redis({ url, token });
  else throw new Error("The Experiences database isn't connected yet.");
  return client;
}

/* A tiny stand-in for the few Redis commands the site uses (testing only). */
class MemoryRedis {
  constructor() {
    this.kv = new Map();
    this.z = new Map();
    this.s = new Map();
  }
  _alive(key) {
    const e = this.kv.get(key);
    if (e && e.exp && e.exp <= Date.now()) { this.kv.delete(key); return undefined; }
    return e;
  }
  async get(key) { const e = this._alive(key); return e ? structuredClone(e.v) : null; }
  async mget(...keys) { return Promise.all(keys.flat().map((k) => this.get(k))); }
  async set(key, value, opts = {}) {
    if (opts.nx && this._alive(key)) return null;
    this.kv.set(key, { v: structuredClone(value), exp: opts.ex ? Date.now() + opts.ex * 1000 : 0 });
    return "OK";
  }
  async del(...keys) { let n = 0; for (const k of keys.flat()) { if (this.kv.delete(k) || this.z.delete(k) || this.s.delete(k)) n++; } return n; }
  async incr(key) {
    const e = this._alive(key);
    const v = (e ? Number(e.v) : 0) + 1;
    this.kv.set(key, { v, exp: e ? e.exp : 0 });
    return v;
  }
  async expire(key, seconds) { const e = this._alive(key); if (!e) return 0; e.exp = Date.now() + seconds * 1000; return 1; }
  async zadd(key, ...items) {
    const m = this.z.get(key) || new Map();
    for (const it of items) m.set(it.member, it.score);
    this.z.set(key, m);
    return items.length;
  }
  async zrem(key, ...members) { const m = this.z.get(key); if (!m) return 0; let n = 0; for (const x of members) if (m.delete(x)) n++; return n; }
  async zcard(key) { return this.z.get(key)?.size || 0; }
  async zscore(key, member) { return this.z.get(key)?.get(member) ?? null; }
  async zrange(key, start, stop, opts = {}) {
    const m = this.z.get(key);
    if (!m) return [];
    const arr = [...m.entries()].sort((a, b) => a[1] - b[1]).map((e) => e[0]);
    if (opts.rev) arr.reverse();
    const end = stop < 0 ? arr.length + stop : stop;
    return arr.slice(start, end + 1);
  }
  async hincrby(key, field, n) {
    const e = this._alive(key);
    const h = e && typeof e.v === "object" ? e.v : {};
    h[field] = (Number(h[field]) || 0) + n;
    this.kv.set(key, { v: h, exp: e ? e.exp : 0 });
    return h[field];
  }
  async hgetall(key) { const e = this._alive(key); return e && typeof e.v === "object" ? structuredClone(e.v) : null; }
  async scan(cursor, { match = "*" } = {}) {
    const re = new RegExp("^" + match.split("*").map((x) => x.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$");
    const keys = [...this.kv.keys(), ...this.z.keys(), ...this.s.keys()].filter((k) => re.test(k) && (this.kv.has(k) ? this._alive(k) : true));
    return ["0", keys];
  }
  // Commands queued and run in order by exec(), like Upstash's pipeline.
  pipeline() {
    const ops = [];
    const self = this;
    return new Proxy({}, {
      get(_, name) {
        if (name === "exec") return async () => { const out = []; for (const [m, a] of ops) out.push(await self[m](...a)); return out; };
        return (...args) => { ops.push([name, args]); return this; };
      },
    });
  }
  async sadd(key, ...members) { const s = this.s.get(key) || new Set(); members.forEach((x) => s.add(x)); this.s.set(key, s); return members.length; }
  async sismember(key, member) { return this.s.get(key)?.has(member) ? 1 : 0; }
}
