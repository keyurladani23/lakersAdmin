import CryptoJS from 'crypto-js';

const generateRandomKey = () => {
  const keyLength = 128;
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let randomKey = '';
  for (let i = 0; i < keyLength; i++) {
    randomKey += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return randomKey;
};

// Encryption Data
export const encryptValue = (values: any) => {
  const valuesString = JSON.stringify(values || {});
  const encryptionKey = generateRandomKey();
  const encryptedValues = CryptoJS.AES.encrypt(valuesString, encryptionKey).toString();
  return { security_text: encryptionKey + encryptedValues };
};

export const encryptId = (values: any) => {
  const valuesString = JSON.stringify(values);
  const encryptionKey = generateRandomKey();
  const encryptedValues = CryptoJS.AES.encrypt(valuesString, encryptionKey).toString();
  const encodedEncryptedValues = encodeURIComponent(encryptedValues);
  return encryptionKey + encodedEncryptedValues;
};

// Decryption Data
export const decryptData = (encryptedData: any) => {
  const secretKey = encryptedData.slice(0, 128);
  const encryptedMessage = encryptedData.substring(128);
  const decryptedData = CryptoJS.AES.decrypt(encryptedMessage, secretKey).toString(
    CryptoJS.enc.Utf8
  );
  return JSON.parse(decryptedData);
};

// Encrypted Localstorage data
export const setEncryptedItem = (key: string, value: any): void => {
  const encrypted: any = encryptValue(value);
  localStorage.setItem(key, encrypted.security_text);
};
