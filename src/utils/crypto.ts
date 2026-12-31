const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98,
  0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8,
  0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
  0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2,
])

const SHA256_HASH_LENGTH = 32
const BIGINT_ZERO = BigInt(0)
const BIGINT_ONE = BigInt(1)
const BIGINT_EIGHT = BigInt(8)
const BIGINT_BYTE_MASK = BigInt(0xff)

function pemToDerBytes(publicKeyPem: string): Uint8Array<ArrayBuffer> {
  const b64 = publicKeyPem
    .replace(/-----BEGIN [^-]+-----/g, '')
    .replace(/-----END [^-]+-----/g, '')
    .replace(/\s+/g, '')
  const binary = atob(b64)
  const buffer = new ArrayBuffer(binary.length)
  const bytes = new Uint8Array(buffer)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]!)
  }
  return btoa(binary)
}

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits))
}

function sha256(message: Uint8Array): Uint8Array {
  const bitLenHi = Math.floor((message.length * 8) / 0x100000000)
  const bitLenLo = (message.length * 8) >>> 0
  const paddedLen = Math.ceil((message.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(message)
  padded[message.length] = 0x80

  const view = new DataView(padded.buffer)
  view.setUint32(paddedLen - 8, bitLenHi, false)
  view.setUint32(paddedLen - 4, bitLenLo, false)

  let h0 = 0x6a09e667
  let h1 = 0xbb67ae85
  let h2 = 0x3c6ef372
  let h3 = 0xa54ff53a
  let h4 = 0x510e527f
  let h5 = 0x9b05688c
  let h6 = 0x1f83d9ab
  let h7 = 0x5be0cd19

  const w = new Uint32Array(64)

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false)
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15]!, 7) ^ rotr(w[i - 15]!, 18) ^ (w[i - 15]! >>> 3)
      const s1 = rotr(w[i - 2]!, 17) ^ rotr(w[i - 2]!, 19) ^ (w[i - 2]! >>> 10)
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0
    }

    let a = h0
    let b = h1
    let c = h2
    let d = h3
    let e = h4
    let f = h5
    let g = h6
    let h = h7

    for (let i = 0; i < 64; i += 1) {
      const s1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + s1 + ch + SHA256_K[i]! + w[i]!) >>> 0
      const s0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (s0 + maj) >>> 0

      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }

    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
    h5 = (h5 + f) >>> 0
    h6 = (h6 + g) >>> 0
    h7 = (h7 + h) >>> 0
  }

  const out = new Uint8Array(SHA256_HASH_LENGTH)
  const outView = new DataView(out.buffer)
  outView.setUint32(0, h0, false)
  outView.setUint32(4, h1, false)
  outView.setUint32(8, h2, false)
  outView.setUint32(12, h3, false)
  outView.setUint32(16, h4, false)
  outView.setUint32(20, h5, false)
  outView.setUint32(24, h6, false)
  outView.setUint32(28, h7, false)
  return out
}

function mgf1Sha256(seed: Uint8Array, maskLength: number): Uint8Array {
  const mask = new Uint8Array(maskLength)
  const input = new Uint8Array(seed.length + 4)
  input.set(seed)
  const inputView = new DataView(input.buffer)

  let offset = 0
  for (let counter = 0; offset < maskLength; counter += 1) {
    inputView.setUint32(seed.length, counter, false)
    const block = sha256(input)
    const copyLen = Math.min(block.length, maskLength - offset)
    mask.set(block.subarray(0, copyLen), offset)
    offset += copyLen
  }
  return mask
}

function readAsn1Element(
  bytes: Uint8Array,
  offset: number,
): {
  tag: number
  contentStart: number
  contentLength: number
  nextOffset: number
} {
  if (offset >= bytes.length) {
    throw new Error('Invalid ASN.1 DER: unexpected end of data')
  }
  const tag = bytes[offset]!
  let pos = offset + 1
  if (pos >= bytes.length) {
    throw new Error('Invalid ASN.1 DER: missing length')
  }
  const firstLen = bytes[pos]!
  pos += 1

  let contentLength = firstLen
  if ((firstLen & 0x80) !== 0) {
    const numBytes = firstLen & 0x7f
    if (numBytes === 0 || pos + numBytes > bytes.length) {
      throw new Error('Invalid ASN.1 DER: invalid length encoding')
    }
    contentLength = 0
    for (let i = 0; i < numBytes; i += 1) {
      contentLength = (contentLength << 8) | bytes[pos + i]!
    }
    pos += numBytes
  }

  const nextOffset = pos + contentLength
  if (nextOffset > bytes.length) {
    throw new Error('Invalid ASN.1 DER: length exceeds buffer')
  }
  return { tag, contentStart: pos, contentLength, nextOffset }
}

function bytesToBigInt(bytes: Uint8Array): bigint {
  let result = BIGINT_ZERO
  for (let i = 0; i < bytes.length; i += 1) {
    result = (result << BIGINT_EIGHT) | BigInt(bytes[i]!)
  }
  return result
}

function bigIntToBytes(value: bigint, length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  let current = value
  for (let i = length - 1; i >= 0; i -= 1) {
    bytes[i] = Number(current & BIGINT_BYTE_MASK)
    current >>= BIGINT_EIGHT
  }
  return bytes
}

function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  if (modulus === BIGINT_ONE) return BIGINT_ZERO
  let result = BIGINT_ONE
  let b = base % modulus
  let e = exponent
  while (e > BIGINT_ZERO) {
    if ((e & BIGINT_ONE) === BIGINT_ONE) {
      result = (result * b) % modulus
    }
    e >>= BIGINT_ONE
    b = (b * b) % modulus
  }
  return result
}

function parseSpkiRsaPublicKey(der: Uint8Array): { n: bigint; e: bigint; keyByteLength: number } {
  const outer = readAsn1Element(der, 0)
  if (outer.tag !== 0x30) {
    throw new Error('Invalid SPKI PEM: expected outer SEQUENCE')
  }

  const algId = readAsn1Element(der, outer.contentStart)
  if (algId.tag !== 0x30) {
    throw new Error('Invalid SPKI PEM: expected AlgorithmIdentifier SEQUENCE')
  }

  const bitString = readAsn1Element(der, algId.nextOffset)
  if (bitString.tag !== 0x03 || bitString.contentLength < 2 || der[bitString.contentStart] !== 0x00) {
    throw new Error('Invalid SPKI PEM: expected BIT STRING')
  }

  const rsaKeyBytes = der.subarray(bitString.contentStart + 1, bitString.nextOffset)
  const rsaSeq = readAsn1Element(rsaKeyBytes, 0)
  if (rsaSeq.tag !== 0x30) {
    throw new Error('Invalid SPKI PEM: expected RSAPublicKey SEQUENCE')
  }

  const nElem = readAsn1Element(rsaKeyBytes, rsaSeq.contentStart)
  if (nElem.tag !== 0x02) {
    throw new Error('Invalid SPKI PEM: expected modulus INTEGER')
  }
  const eElem = readAsn1Element(rsaKeyBytes, nElem.nextOffset)
  if (eElem.tag !== 0x02) {
    throw new Error('Invalid SPKI PEM: expected exponent INTEGER')
  }

  let nStart = nElem.contentStart
  const nEnd = nElem.nextOffset
  while (nStart < nEnd - 1 && rsaKeyBytes[nStart] === 0x00) {
    nStart += 1
  }
  const nBytes = rsaKeyBytes.subarray(nStart, nEnd)
  const eBytes = rsaKeyBytes.subarray(eElem.contentStart, eElem.nextOffset)

  return {
    n: bytesToBigInt(nBytes),
    e: bytesToBigInt(eBytes),
    keyByteLength: nBytes.length,
  }
}

function getRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length)
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes)
    return bytes
  }
  for (let i = 0; i < length; i += 1) {
    bytes[i] = Math.floor(Math.random() * 256)
  }
  return bytes
}

/**
 * 纯 TypeScript BigInt RSA-OAEP-SHA256 加密实现，用于在非 HTTPS 内网 HTTP 环境下回退（此时 crypto.subtle 不可用）
 */
export function encryptRsaOaepFallback(plainText: string, publicKeyPem: string): string {
  const der = pemToDerBytes(publicKeyPem)
  const { n, e, keyByteLength: k } = parseSpkiRsaPublicKey(der)
  const message = new TextEncoder().encode(plainText)

  const maxMessageLength = k - 2 * SHA256_HASH_LENGTH - 2
  if (message.length > maxMessageLength) {
    throw new Error('Plaintext too long for RSA-OAEP encryption')
  }

  const lHash = sha256(new Uint8Array(0))
  const dbLength = k - SHA256_HASH_LENGTH - 1
  const db = new Uint8Array(dbLength)
  db.set(lHash, 0)
  const psLength = k - message.length - 2 * SHA256_HASH_LENGTH - 2
  db[SHA256_HASH_LENGTH + psLength] = 0x01
  db.set(message, SHA256_HASH_LENGTH + psLength + 1)

  const seed = getRandomBytes(SHA256_HASH_LENGTH)
  const dbMask = mgf1Sha256(seed, dbLength)
  const maskedDB = new Uint8Array(dbLength)
  for (let i = 0; i < dbLength; i += 1) {
    maskedDB[i] = db[i]! ^ dbMask[i]!
  }

  const seedMask = mgf1Sha256(maskedDB, SHA256_HASH_LENGTH)
  const maskedSeed = new Uint8Array(SHA256_HASH_LENGTH)
  for (let i = 0; i < SHA256_HASH_LENGTH; i += 1) {
    maskedSeed[i] = seed[i]! ^ seedMask[i]!
  }

  const em = new Uint8Array(k)
  em[0] = 0x00
  em.set(maskedSeed, 1)
  em.set(maskedDB, 1 + SHA256_HASH_LENGTH)

  const m = bytesToBigInt(em)
  const c = modPow(m, e, n)
  return bytesToBase64(bigIntToBytes(c, k))
}

/**
 * 使用 RSA-OAEP (SHA-256) 公钥加密明文，优先调用 Web Crypto API，在非安全上下文（如内网 HTTP）自动回退到纯 JS 实现
 */
export async function encryptRsaOaep(plainText: string, publicKeyPem: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    const spkiBytes = pemToDerBytes(publicKeyPem)
    const cryptoKey = await globalThis.crypto.subtle.importKey(
      'spki',
      spkiBytes,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt'],
    )
    const encoded = new TextEncoder().encode(plainText)
    const plainBuffer = new ArrayBuffer(encoded.byteLength)
    new Uint8Array(plainBuffer).set(encoded)
    const encrypted = await globalThis.crypto.subtle.encrypt({ name: 'RSA-OAEP' }, cryptoKey, plainBuffer)
    return bytesToBase64(new Uint8Array(encrypted))
  }
  return encryptRsaOaepFallback(plainText, publicKeyPem)
}
