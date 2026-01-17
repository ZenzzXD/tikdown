import crypto from "crypto";

const SECRET_KEY = "tikdown-super-secure-rolling-key-v2";

export function createToken() {
  const random = crypto.randomBytes(16).toString("hex");
  const expires = Date.now() + 60 * 60 * 1000; 
  const data = `${random}:${expires}`;
  
  const signature = crypto
    .createHmac("sha256", SECRET_KEY)
    .update(data)
    .digest("hex");
    
  return Buffer.from(`${data}:${signature}`).toString("base64");
}

export function verifyToken(token) {
  if (!token) return false;

  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [random, expires, signature] = decoded.split(":");

    if (!random || !expires || !signature) return false;

    const now = Date.now();
    if (now > parseInt(expires, 10)) return false;

    const data = `${random}:${expires}`;
    const expectedSignature = crypto
      .createHmac("sha256", SECRET_KEY)
      .update(data)
      .digest("hex");

    return signature === expectedSignature;
  } catch (e) {
    return false;
  }
}
