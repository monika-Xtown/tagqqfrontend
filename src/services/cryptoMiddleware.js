import CryptoJS from "crypto-js";

const ENCRYPTION_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
const IV = "abcdef9876543210abcdef9876543210";

const keyWordArray = CryptoJS.enc.Hex.parse(ENCRYPTION_KEY.substring(0, 64));
const ivWordArray = CryptoJS.enc.Hex.parse(IV.substring(0, 32));

export const encryptPayload = (data) => {
  const json = JSON.stringify(data);
  const encrypted = CryptoJS.AES.encrypt(json, keyWordArray, {
    iv: ivWordArray,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).toString();

  return { encrypted }; 
};

export const decryptResponse = (encrypted) => {
  if (typeof encrypted !== "string" || !encrypted) {
    throw new Error("Invalid encrypted data");
  }

  const decrypted = CryptoJS.AES.decrypt(encrypted, keyWordArray, {
    iv: ivWordArray,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
  if (!decryptedText) {
    throw new Error("Decryption failed");
  }

  return JSON.parse(decryptedText);
};
