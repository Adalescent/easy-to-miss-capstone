import "server-only";
import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { secret } from "./db";

/*
  Who is who, without accounts:
  - Visitors who join the Experiences page get a random ID kept in a cookie
    that only this site's server can read. It is signed, so it can't be faked.
    That ID is how the site knows which posts are yours (to edit or delete)
    and who is blocked. No names, emails or passwords are collected.
  - The admin page uses one password, ADMIN_PASSWORD, set in Vercel.
*/

export const UID_COOKIE = "etm_uid";
export const ADMIN_COOKIE = "etm_admin";
const TWO_YEARS = 60 * 60 * 24 * 365 * 2;
const ADMIN_HOURS = 12;

const sign = (value, extra = "") => createHmac("sha256", secret() + extra).update(value).digest("base64url").slice(0, 32);

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

export function newUid() {
  return "u_" + randomBytes(12).toString("base64url");
}

export function readUid(cookieStore) {
  const raw = cookieStore.get(UID_COOKIE)?.value;
  if (!raw) return null;
  const [uid, sig] = raw.split(".");
  if (!uid || !sig || !/^u_[A-Za-z0-9_-]{8,40}$/.test(uid)) return null;
  return safeEqual(sig, sign(uid)) ? uid : null;
}

export function uidCookie(uid) {
  return {
    name: UID_COOKIE,
    value: `${uid}.${sign(uid)}`,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.EXPERIENCES_STORE !== "memory",
    path: "/",
    maxAge: TWO_YEARS,
  };
}

/* ---- admin ---- */
const adminPassword = () => process.env.ADMIN_PASSWORD || "";
export const adminIsSetUp = () => adminPassword().length >= 8;
// Changing the password signs every admin session out.
const passwordTag = () => createHash("sha256").update(adminPassword()).digest("base64url").slice(0, 12);

export function checkAdminPassword(given) {
  if (!adminIsSetUp()) return false;
  const a = createHash("sha256").update(String(given || "")).digest();
  const b = createHash("sha256").update(adminPassword()).digest();
  return timingSafeEqual(a, b);
}

export function adminCookie() {
  const until = Date.now() + ADMIN_HOURS * 3600 * 1000;
  return {
    name: ADMIN_COOKIE,
    value: `${until}.${sign("admin:" + until, passwordTag())}`,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production" && process.env.EXPERIENCES_STORE !== "memory",
    path: "/",
    maxAge: ADMIN_HOURS * 3600,
  };
}

export function isAdmin(cookieStore) {
  if (!adminIsSetUp()) return false;
  const raw = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!raw) return false;
  const [until, sig] = raw.split(".");
  if (!until || !sig || Number(until) < Date.now()) return false;
  return safeEqual(sig, sign("admin:" + until, passwordTag()));
}

/* ---- requests ---- */
export function ipKey(headers) {
  const ip = (headers.get("x-real-ip") || headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  return sign("ip:" + ip).slice(0, 16);
}

// Only accept changes sent from this site's own pages.
export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from older browsers may leave it out; cookies are SameSite anyway
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}
