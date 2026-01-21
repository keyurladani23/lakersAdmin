import { callApi } from '../interceptor';

// Fetch Admin List API function
export const fetchEducationListApi = async (data?: any) => {
  const response = await callApi({ url: 'education/list', method: 'POST', body: data });
  return response;
};
