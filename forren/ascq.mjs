import { createSign } from "node:crypto";
import { readFileSync } from "node:fs";

const API = "https://api.appstoreconnect.apple.com";
const b64 = (x) => Buffer.from(typeof x === "string" ? x : JSON.stringify(x)).toString("base64url");
for (const k of ["ASC_KEY_PATH", "ASC_KEY_ID", "ASC_ISSUER_ID"]) if (!process.env[k]) throw new Error(`${k} is not set (run under zsh -lc)`);
const now = Math.floor(Date.now() / 1000);
const head = b64({ alg: "ES256", kid: process.env.ASC_KEY_ID, typ: "JWT" });
const body = b64({ iss: process.env.ASC_ISSUER_ID, iat: now, exp: now + 1200, aud: "appstoreconnect-v1" });
const sig = createSign("SHA256").update(`${head}.${body}`)
  .sign({ key: readFileSync(process.env.ASC_KEY_PATH), dsaEncoding: "ieee-p1363" }).toString("base64url");
const token = `${head}.${body}.${sig}`;
const [method, path, data] = process.argv.slice(2);
const r = await fetch(API + path, { method, headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: data });
const t = await r.text();
console.log(r.status, t.slice(0, 3000));
