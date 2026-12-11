/**
 * Opening a card face sealed to this machine's key.
 *
 * The sealer here is written the way Orla's server does it (ephemeral ECDH,
 * one-round Concat KDF, AES-256-GCM, the protected header as AAD), plus one
 * vector the server itself produced, so a drift on either side fails here.
 */
import { deepStrictEqual, strictEqual, throws, ok } from "node:assert/strict";
import { test } from "node:test";
import {
  createCipheriv,
  createHash,
  createPrivateKey,
  diffieHellman,
  generateKeyPairSync,
  randomBytes,
} from "node:crypto";

import { concatKdfInfo, openAnswer, openSealed, publicJwk, thumbprint } from "../dist/cardKey.js";

const u32 = (n) => {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
};

const FACE = { card_number: "4111111111111111", cvv: "123", expiry: "12/29", secure_3d_password: "hunter2" };

function jwkOf(publicKey) {
  const { x, y } = publicKey.export({ format: "jwk" });
  return { kty: "EC", crv: "P-256", x, y };
}

function sealTo(keys, face, headerPatch) {
  const eph = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const header = {
    alg: "ECDH-ES",
    enc: "A256GCM",
    epk: jwkOf(eph.publicKey),
    kid: thumbprint(jwkOf(keys.publicKey)),
    ...headerPatch,
  };
  const protectedPart = Buffer.from(JSON.stringify(header)).toString("base64url");
  const z = diffieHellman({ privateKey: eph.privateKey, publicKey: keys.publicKey });
  const cek = createHash("sha256").update(Buffer.concat([u32(1), z, concatKdfInfo()])).digest();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", cek, iv);
  cipher.setAAD(Buffer.from(protectedPart, "ascii"));
  const ct = Buffer.concat([cipher.update(JSON.stringify(face ?? FACE), "utf8"), cipher.final()]);
  return [protectedPart, "", iv.toString("base64url"), ct.toString("base64url"), cipher.getAuthTag().toString("base64url")].join(".");
}

const mine = generateKeyPairSync("ec", { namedCurve: "prime256v1" });

test("a face sealed to this key opens", () => {
  const face = openSealed(sealTo(mine), mine.privateKey);
  deepStrictEqual(face, { number: "4111111111111111", expires: "12/29", cvv: "123", three_ds_password: "hunter2" });
});

test("a face without a 3-D Secure password opens with null", () => {
  const { secure_3d_password: _, ...bare } = FACE;
  strictEqual(openSealed(sealTo(mine, bare), mine.privateKey).three_ds_password, null);
});

test("a face sealed to another key does not open", () => {
  const other = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  throws(() => openSealed(sealTo(other), mine.privateKey), /different key/);
  // even without a kid to give it away, the GCM tag refuses
  throws(() => openSealed(sealTo(other, FACE, { kid: undefined }), mine.privateKey), /authentication failed/);
});

test("a tampered tag does not open", () => {
  const parts = sealTo(mine).split(".");
  const tag = Buffer.from(parts[4], "base64url");
  tag[0] ^= 1;
  parts[4] = tag.toString("base64url");
  throws(() => openSealed(parts.join("."), mine.privateKey), /authentication failed/);
});

test("a tampered header does not open (it is the AAD)", () => {
  const parts = sealTo(mine).split(".");
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString());
  parts[0] = Buffer.from(JSON.stringify({ ...header, extra: 1 })).toString("base64url");
  throws(() => openSealed(parts.join("."), mine.privateKey), /authentication failed/);
});

test("alg none, a wrong enc, a wrong kid and a bad epk are refused", () => {
  throws(() => openSealed(sealTo(mine, FACE, { alg: "none" }), mine.privateKey), /unsupported/);
  throws(() => openSealed(sealTo(mine, FACE, { enc: "A128GCM" }), mine.privateKey), /unsupported/);
  throws(() => openSealed(sealTo(mine, FACE, { kid: "nope" }), mine.privateKey), /different key/);
  throws(() => openSealed(sealTo(mine, FACE, { epk: { kty: "EC", crv: "P-256", x: "AA", y: "AA" } }), mine.privateKey), /ephemeral/);
  throws(() => openSealed(sealTo(mine, FACE, { epk: { kty: "OKP" } }), mine.privateKey), /ephemeral/);
});

test("the wrong shape is refused", () => {
  throws(() => openSealed("a.b.c", mine.privateKey), /five parts/);
  const parts = sealTo(mine).split(".");
  parts[1] = "AAAA";
  throws(() => openSealed(parts.join("."), mine.privateKey), /encrypted key/);
  throws(() => openSealed(sealTo(mine, { cvv: "1" }), mine.privateKey), /no card number/);
});

test("the vector Orla's server produced opens", () => {
  const privateKey = createPrivateKey({
    key: {
      kty: "EC",
      crv: "P-256",
      d: "Hx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8",
      x: "a_hdX-hFmLEMphmewJzNfTXc1xlf3R3Hc3oMZwBu8lE",
      y: "uVLyXuwd7tH8oZGDiZBGY1fTFK37fpdguNmvyPOala0",
    },
    format: "jwk",
  });
  strictEqual(thumbprint(publicJwk(privateKey)), "PypibSbF5m1Gccn93S70AQoOITKZeDXpPTyfRY-cAHc");
  const jwe =
    "eyJhbGciOiJFQ0RILUVTIiwiZW5jIjoiQTI1NkdDTSIsImVwayI6eyJrdHkiOiJFQyIsImNydiI6IlAtMjU2IiwieCI6ImozODhwX3NtQ1FZdDhXZWYtNnBLQXFCdkExQ0gyX194Z0M5OUhSa3FFNUEiLCJ5IjoiNm5oemhSdi01eG9oOUJsTjk5RFp2X25PWXg2bktPMkY4NlBET0F0dEFUayJ9LCJraWQiOiJQeXBpYlNiRjVtMUdjY245M1M3MEFRb09JVEtaZURYcFBUeWZSWS1jQUhjIn0..IAsoJsG-xWBc74md._xLxiX3YXg4vC3AhrTKAg5yG8n68O1T9eksuwBLrM9qsu6352c9Rmi8LI-gOX1cM93uL549PVDPa0mwuDXBT_0esL-8.K-28yt7uu3lakpmvybB6Uw";
  const face = openSealed(jwe, privateKey);
  strictEqual(face.number, "4000000000005678");
  strictEqual(face.cvv, "321");
  strictEqual(face.expires, "09/30");
});

function resultOf(data) {
  const envelope = { notice: "untrusted", data };
  return { content: [{ type: "text", text: JSON.stringify(envelope) }], structuredContent: envelope };
}

test("openAnswer replaces both copies and drops sealed and how", () => {
  const answer = resultOf({ sealed: sealTo(mine), how: "decrypt it", detail: "ok", sandbox: true });
  const opened = openAnswer(answer, mine.privateKey);
  const data = opened.structuredContent.data;
  strictEqual(data.number, "4111111111111111");
  strictEqual(data.detail, "ok");
  strictEqual(data.sandbox, true);
  strictEqual(data.opened_by, "orla-cli");
  ok(!("sealed" in data) && !("how" in data));
  const text = JSON.parse(opened.content[0].text);
  deepStrictEqual(text, opened.structuredContent);
  ok(!opened.content[0].text.includes("sealed"));
  strictEqual(opened.structuredContent.notice, "untrusted");
});

test("a plain answer comes back unchanged", () => {
  const answer = resultOf({ number: "4111111111111111", expires: "12/29", cvv: "123", three_ds_password: null });
  strictEqual(openAnswer(answer, mine.privateKey), answer);
  const refusal = { isError: true, content: [{ type: "text", text: "no" }] };
  strictEqual(openAnswer(refusal, mine.privateKey), refusal);
});

test("a sealed answer that cannot be opened throws instead of passing through", () => {
  const other = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  throws(() => openAnswer(resultOf({ sealed: sealTo(other) }), mine.privateKey));
});
