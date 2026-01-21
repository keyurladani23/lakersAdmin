import { callApi } from '../interceptor';

// Fetch Admin List API function
export const fetchOccupationListApi = async (data?: any) => {
  const response = await callApi({ url: 'occupation/list', method: 'POST', body: data });
  return response;
};
