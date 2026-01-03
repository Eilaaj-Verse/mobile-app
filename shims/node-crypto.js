const CryptoJS = require("crypto-js");

let BufferImpl = global.Buffer;
try {
  if (!BufferImpl) {
    BufferImpl = require("@craftzdog/react-native-buffer").Buffer;
  }
} catch (error) {
  BufferImpl = undefined;
}

const toWordArray = (data, encoding) => {
  if (typeof data === "string") {
    if (encoding === "base64") {
      return CryptoJS.enc.Base64.parse(data);
    }
    return CryptoJS.enc.Utf8.parse(data);
  }

  if (BufferImpl && BufferImpl.isBuffer && BufferImpl.isBuffer(data)) {
    return CryptoJS.lib.WordArray.create(data);
  }

  if (ArrayBuffer.isView(data)) {
    return CryptoJS.lib.WordArray.create(data);
  }

  if (data instanceof ArrayBuffer) {
    return CryptoJS.lib.WordArray.create(new Uint8Array(data));
  }

  return CryptoJS.enc.Utf8.parse(String(data));
};

const createHmac = (algorithm, key) => {
  if (algorithm !== "sha256") {
    throw new Error(`Unsupported HMAC algorithm: ${algorithm}`);
  }

  const keyWordArray = toWordArray(key, "base64");
  let message = CryptoJS.lib.WordArray.create();

  return {
    update(data, encoding) {
      const chunk = toWordArray(data, encoding);
      message = message.concat(chunk);
      return this;
    },
    digest(format) {
      const hmac = CryptoJS.HmacSHA256(message, keyWordArray);
      if (format === "hex") {
        return CryptoJS.enc.Hex.stringify(hmac);
      }
      return CryptoJS.enc.Base64.stringify(hmac);
    },
  };
};

module.exports = {
  createHmac,
};
