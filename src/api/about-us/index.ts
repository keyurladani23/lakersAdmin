import { callApi } from '../interceptor';

// Edit information API function
export const editInformationApi = async () => {
  const response = await callApi({ url: `information/get`, method: 'GET' });
  return response;
};

// Update information API function
export const updateInformationApi = async ({ aboutUsData }: any) => {
  const response = await callApi({
    url: `information/update`,
    method: 'PUT',
    body: aboutUsData,
  });
  return response;
};
