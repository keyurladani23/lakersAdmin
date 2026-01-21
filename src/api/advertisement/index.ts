import { callApi } from '../interceptor';

// Fetch Advertisement List API function
export const fetchAdvertisementListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'advertisements/list', method: 'POST', body: data });
  return response;
};

// Delete Advertisement API function
export const deleteAdvertisementApi = async ({ id }: any) => {
  const response = await callApi({ url: `advertisements/delete/${id}`, method: 'DELETE' });
  return response;
};

// Update Advertisement API function
export const updateAdvertisementByIdApi = async ({ Advertisement }: any) => {
  const response = await callApi({
    url: `advertisements/update`,
    method: 'PUT',
    body: Advertisement,
  });
  return response;
};

// Add Advertisement API function
export const addAdvertisementApi = async ({ Advertisement }: any) => {
  const response = await callApi({
    url: 'advertisements/add',
    method: 'POST',
    body: Advertisement,
  });
  return response;
};

// Edit Advertisement API function
export const editAdvertisementByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `advertisements/get/${id}`, method: 'GET' });
  return response;
};
