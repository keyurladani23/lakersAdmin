import type { AxiosRequestConfig } from 'axios';

import axios from 'axios';

import { encryptId, decryptData, encryptValue } from 'src/utils/cryptography';

interface ApiOptions {
  url: string;
  body?: any;
  headers?: Record<string, string>;
  endpointHost?: string;
  params?: any;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
}
const API_URL = import.meta.env.VITE_HOST_API;

const PLAIN_TEXT = true;
// const PLAIN_TEXT = false;

export async function callApi({ url, body, headers, params, method }: ApiOptions): Promise<any> {
  const encryptedStore = localStorage.getItem('tree-data-store');
  const resetStorage = localStorage.getItem('resetToken');
  let storeData = null;
  let resetDataDecrypted = null;

  if (encryptedStore) {
    try {
      const decrypted = decryptData(encryptedStore);
      storeData = decrypted;
    } catch (error) {
      console.error('Failed to Decrypt Data', error);
    }
  }

  if (resetStorage) {
    try {
      const decrypted = decryptData(resetStorage);
      resetDataDecrypted = decrypted;
    } catch (error) {
      console.error('Failed to Decrypt Data', error);
    }
  }

  // const storeData = localStorage.getItem('tree-data-store')
  //   ? JSON.parse(localStorage.getItem('tree-data-store') || '{}')
  //   : null;

  const authHeader = storeData?.state?.token
    ? { token: storeData?.state?.token }
    : { admin_reset_token: resetDataDecrypted };

  // const authHeader = storeData?.state?.token
  //   ? { token: storeData?.state?.token }
  //   : { admin_reset_token: localStorage.getItem('resetToken') };

  const cryptoObj = { 'plain-text': PLAIN_TEXT };

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const payload = !PLAIN_TEXT && !isFormData ? encryptValue(body) : body;

  // Encrypt ID in URL if needed (for GET or DELETE)
  if (!PLAIN_TEXT && (method === 'GET' || method === 'DELETE')) {
    const urlParts = url.split('/');
    const lastPart = urlParts[urlParts.length - 1];
    if (/^[0-9a-fA-F]{24}$|^\d+$/.test(lastPart)) {
      urlParts[urlParts.length - 1] = encryptId(lastPart);
      url = urlParts.join('/');
    }
  }
  try {
    const config: AxiosRequestConfig = {
      url: API_URL + url,
      method,
      headers: {
        ...authHeader,
        ...headers,
        ...cryptoObj,
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      },
      // data: cryptoObj?.['plain-text'] === true && body,
      ...(method !== 'GET' && method !== 'DELETE' && { data: payload }),
      params,
      timeout: 120000,
      validateStatus: () => true,
    };

    const result = await axios(config);

    const responseData = result.data;
    if (!PLAIN_TEXT && responseData) {
      const decrypted = decryptData(responseData);
      return { ...result, data: decrypted };
    }

    return result;
  } catch (error: any) {
    // console.log(`ERROR IN ${method} INTERCEPTOR:`, error);
    // throw error.response;
    return error.response;
  }
}
