// Recordatorio diario de práctica. Guarda a qué hora avisar a cada dispositivo y envía los avisos.
// El aviso va vacío: el texto lo pone el propio dispositivo (sw.js), así que por aquí no pasa ningún dato de práctica.
// Se publica con verify_jwt desactivado: la dirección de aviso es secreta y hace de llave; «enviar» exige la clave de la base de datos.
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const res = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });

// Solo los servicios de avisos de los navegadores: Chrome y Android, Safari, Firefox y Edge
const HOSTS = /^(fcm\.googleapis\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*notify\.windows\.com)$/;
const valido = (s: unknown): s is string => {
  if (typeof s !== "string" || s.length > 1000) return false;
  try { const u = new URL(s); return u.protocol === "https:" && !u.port && !u.username && HOSTS.test(u.hostname); } catch { return false; }
};
const dia = (s: unknown) => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && Math.abs(Date.parse(s) - Date.now()) < 3 * 864e5 ? s : null;
const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
const txt = (o: unknown) => b64(new TextEncoder().encode(JSON.stringify(o)));

// Clave con la que los navegadores reconocen a Acordora: se crea una sola vez y se queda en la base de datos
async function claves() {
  const lee = async () => { const { data, error } = await db.from("avisos_claves").select("cron,vapid").single(); if (error) throw error; return data; };
  let c = await lee();
  if (!c.vapid) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
    const vapid = { pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)), jwk: await crypto.subtle.exportKey("jwk", k.privateKey) };
    await db.from("avisos_claves").update({ vapid }).is("vapid", null);
    c = await lee();
  }
  return c;
}

async function enviar(vapid: { pub: string; jwk: JsonWebKey }) {
  const { data, error } = await db.rpc("avisos_toca");
  if (error) throw error;
  const key = await crypto.subtle.importKey("jwk", vapid.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const firmas = new Map<string, string>(), out: Record<string, number> = {}, lista = data as string[];
  const firma = async (aud: string) => {
    if (!firmas.has(aud)) {
      const t = txt({ typ: "JWT", alg: "ES256" }) + "." + txt({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://acordora.com" });
      firmas.set(aud, t + "." + b64(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(t))));
    }
    return firmas.get(aud)!;
  };
  const uno = async (d: string) => {
    let s = 0;
    try {
      const r = await fetch(d, { method: "POST", redirect: "manual", signal: AbortSignal.timeout(10000),
        headers: { Authorization: `vapid t=${await firma(new URL(d).origin)}, k=${vapid.pub}`, TTL: "14400", Urgency: "normal", Topic: "practica", "Content-Length": "0" } });
      s = r.status; const m = await r.text();
      if (s >= 400) console.log(new URL(d).hostname, s, m.slice(0, 200));
      if (s === 404 || s === 410) await db.from("avisos").delete().eq("destino", d); // ya no existe: app borrada o avisos quitados
    } catch { /* sin respuesta: se intenta mañana */ }
    out[s] = (out[s] || 0) + 1;
  };
  for (let i = 0; i < lista.length; i += 25) await Promise.all(lista.slice(i, i + 25).map(uno));
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return res({ error: "método" }, 405);
  try {
    const t = await req.text(); if (t.length > 2000) return res({ error: "tamaño" }, 413);
    let q; try { q = JSON.parse(t); } catch { return res({ error: "formato" }, 400); }
    if (q?.a === "clave") return res({ clave: (await claves()).vapid.pub });
    if (q?.a === "enviar") {
      const c = await claves();
      if (req.headers.get("x-cron") !== c.cron) return res({ error: "permiso" }, 403);
      return res(await enviar(c.vapid));
    }
    if (!valido(q?.e)) return res({ error: "dirección" }, 400);
    if (q.a === "on") {
      if (!Number.isInteger(q.h) || q.h < 0 || q.h > 23 || typeof q.z !== "string" || q.z.length > 64) return res({ error: "hora" }, 400);
      const { error } = await db.rpc("avisos_poner", { p_destino: q.e, p_hora: q.h, p_zona: q.z, p_hecho: dia(q.d) });
      return error ? res({ error: "guardar" }, 400) : res({ ok: true });
    }
    if (q.a === "hecho") {
      const { error } = await db.from("avisos").update({ hecho: dia(q.d), visto: new Date().toISOString() }).eq("destino", q.e);
      return error ? res({ error: "guardar" }, 500) : res({ ok: true });
    }
    if (q.a === "off") {
      const { error } = await db.from("avisos").delete().eq("destino", q.e);
      return error ? res({ error: "borrar" }, 500) : res({ ok: true });
    }
    return res({ error: "acción" }, 400);
  } catch (e) { console.error(e); return res({ error: "servidor" }, 500); }
});
