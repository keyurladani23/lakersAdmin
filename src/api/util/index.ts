import { callApi } from '../interceptor';

// Update Verification API function
export const updateVerificationApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/verification', method: 'POST', body: data });
  return response;
};

// Get Json Data API function
export const getJsonDataApi = async () => {
  const response = await callApi({ url: 'utils/get/json', method: 'POST' });
  return response;
};
