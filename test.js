import CryptoJS from "crypto-js";

const ENCRYPTION_SECRET = "12345678901234567890123456789012";

function decryptOtp(encryptedOtp) {
  try {
    const [ivHex, encryptedHex] = encryptedOtp.split(":");
    const iv = CryptoJS.enc.Hex.parse(ivHex);
    const encrypted = CryptoJS.enc.Hex.parse(encryptedHex);

    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: encrypted },
      CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET),
      {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error("Decryption error", error);
    return null;
  }
}

console.log(decryptOtp("88972369988612558c478532eee8dc89:eb80e1b9a588c5ccb4b3633807e8c1f7"));
