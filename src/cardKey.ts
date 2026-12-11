/**
 * The key a card number is sealed to.
 *
 * Where the card issuer seals the card face, Orla's server never holds the
 * number: `orla_card_details` answers with a compact JWE (ECDH-ES, A256GCM)
 * encrypted to a public key the caller sent along. This machine keeps the
 * private half, so the number is readable here and nowhere in between: not in
 * Orla's logs, not in the model's transcript unless this bridge puts it there
 * on purpose.
 *
 * Everything is `node:crypto`: no JOSE library, so `npx orla` still installs
 * nothing.
 */

import {
  createDecipheriv,
  createHash,
  createPrivateKey,
  createPublicKey,
  diffieHellman,
  generateKeyPairSync,
} from "node:crypto";
import type { KeyObject } from "node:crypto";

import { load, save } from "./store.js";

/** The public half as the server wants it: a P-256 JWK, never with `d`. */
export type PublicJwk = { kty: "EC"; crv: "P-256"; x: string; y: string };

/** The card face, as `orla_card_details` answers when the issuer does not seal it. */
export type CardFace = { number: string; expires: string; cvv: string; three_ds_password: string | null };

const ENC = "A256GCM";

/** Kept for the life of the process when there is no session to store a key in. */
let processKey: KeyObject | undefined;

function newKey(): KeyObject {
  return generateKeyPairSync("ec", { namedCurve: "prime256v1" }).privateKey;
}

/**
 * This machine's card key, made on first use.
 *
 * It lives in the stored session, next to the tokens and under the same
 * keychain-or-0600 rules, so a card sealed in one command opens in the next
 * and in the bridge. Without a session it lasts as long as the process.
 */
export function cardKey(): { privateKey: KeyObject; jwk: PublicJwk } {
  const session = load();
  let privateKey: KeyObject | undefined;
  if (session?.cardKey) {
    try {
      privateKey = createPrivateKey(session.cardKey);
    } catch {
      // an unreadable key is replaced: a card sealed to it could not be opened anyway
    }
  }
  if (!privateKey) {
    privateKey = session ? newKey() : (processKey ??= newKey());
    if (session) save({ ...session, cardKey: privateKey.export({ type: "pkcs8", format: "pem" }).toString() });
  }
  return { privateKey, jwk: publicJwk(privateKey) };
}

export function publicJwk(privateKey: KeyObject): PublicJwk {
  const { x, y } = createPublicKey(privateKey).export({ format: "jwk" });
  return { kty: "EC", crv: "P-256", x: String(x), y: String(y) };
}

/** RFC 7638: SHA-256 over the required members in lexicographic order. */
export function thumbprint(jwk: PublicJwk): string {
  const canonical = `{"crv":"P-256","kty":"EC","x":${JSON.stringify(jwk.x)},"y":${JSON.stringify(jwk.y)}}`;
  return createHash("sha256").update(canonical).digest("base64url");
}

const u32 = (n: number): Buffer => {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
};

/** RFC 7518 4.6.2 OtherInfo for ECDH-ES direct: algorithm id, empty apu and apv, key length in bits. */
export function concatKdfInfo(): Buffer {
  const id = Buffer.from(ENC, "ascii");
  return Buffer.concat([u32(id.length), id, u32(0), u32(0), u32(256)]);
}

function fail(why: string): never {
  throw new Error(`sealed card face: ${why}`);
}

/** Open a compact JWE sealed to `privateKey`. Throws on anything that is not exactly that. */
export function openSealed(jwe: string, privateKey: KeyObject): CardFace {
  const parts = jwe.split(".");
  if (parts.length !== 5) fail("not a compact JWE with five parts");
  const [protectedPart, keyPart, ivPart, cipherPart, tagPart] = parts as [string, string, string, string, string];
  if (keyPart !== "") fail("unexpected encrypted key (only direct ECDH-ES is supported)");

  let header: { alg?: unknown; enc?: unknown; epk?: Partial<PublicJwk>; kid?: unknown };
  try {
    header = JSON.parse(Buffer.from(protectedPart, "base64url").toString("utf8"));
  } catch {
    return fail("unreadable protected header");
  }
  if (header.alg !== "ECDH-ES" || header.enc !== ENC) fail("unsupported alg or enc");
  if (header.kid !== undefined && header.kid !== thumbprint(publicJwk(privateKey))) fail("sealed to a different key");

  const epk = header.epk;
  if (!epk || epk.kty !== "EC" || epk.crv !== "P-256" || typeof epk.x !== "string" || typeof epk.y !== "string") {
    fail("bad ephemeral key");
  }
  let publicKey: KeyObject;
  try {
    publicKey = createPublicKey({ key: { kty: "EC", crv: "P-256", x: epk.x, y: epk.y }, format: "jwk" });
  } catch {
    return fail("bad ephemeral key");
  }

  // one round of Concat KDF is enough for a 256-bit key and a 256-bit hash
  const z = diffieHellman({ privateKey, publicKey });
  const cek = createHash("sha256").update(Buffer.concat([u32(1), z, concatKdfInfo()])).digest();

  let plain: string;
  try {
    const decipher = createDecipheriv("aes-256-gcm", cek, Buffer.from(ivPart, "base64url"), { authTagLength: 16 });
    decipher.setAAD(Buffer.from(protectedPart, "ascii"));
    decipher.setAuthTag(Buffer.from(tagPart, "base64url"));
    plain = Buffer.concat([decipher.update(Buffer.from(cipherPart, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return fail("authentication failed");
  }

  let body: { card_number?: unknown; cvv?: unknown; expiry?: unknown; secure_3d_password?: unknown };
  try {
    body = JSON.parse(plain);
  } catch {
    return fail("the plaintext is not JSON");
  }
  if (typeof body.card_number !== "string" || !body.card_number) fail("no card number inside");
  return {
    number: body.card_number,
    expires: typeof body.expiry === "string" ? body.expiry : "",
    cvv: typeof body.cvv === "string" ? body.cvv : "",
    three_ds_password: typeof body.secure_3d_password === "string" ? body.secure_3d_password : null,
  };
}

type Envelope = { notice?: unknown; data?: Record<string, unknown> };
type ToolResult = {
  content?: { type?: string; text?: string }[];
  structuredContent?: Envelope;
  [key: string]: unknown;
};

/**
 * The tool result with the sealed face opened in place.
 *
 * `data` becomes the face plus whatever else the server said (`detail`,
 * `sandbox`) minus `sealed` and `how`, which are about the envelope and mean
 * nothing once it is open. Both copies change: a client reads either
 * `structuredContent` or the text parts, and a sealed blob left in one would
 * be read as the answer. A result with nothing sealed is returned as it came.
 */
export function openAnswer(result: unknown, privateKey: KeyObject): unknown {
  const res = result as ToolResult | null;
  const data = res?.structuredContent?.data;
  if (!res || !data || typeof data.sealed !== "string") return result;
  const { sealed, how: _how, ...rest } = data;
  void _how;
  const opened = { ...openSealed(sealed, privateKey), ...rest, opened_by: "orla-cli" };
  const envelope: Envelope = { ...res.structuredContent, data: opened };
  return {
    ...res,
    structuredContent: envelope,
    content: (res.content ?? []).map((part) =>
      part.type === "text" ? { ...part, text: JSON.stringify(envelope) } : part,
    ),
  };
}
