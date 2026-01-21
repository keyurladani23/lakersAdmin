import { callApi } from '../interceptor';

// Fetch the Business Category list API function
export const fetchBusinessCategoryListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'business_categories/list', method: 'POST', body: data });
  return response;
};

// function to delete Business Category API function
export const deleteBusinessCategoryApi = async ({ id }: any) => {
  const response = await callApi({ url: `business_categories/delete/${id}`, method: 'DELETE' });
  return response;
};

// Status toggle API function
export const toggleStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/status', method: 'POST', body: data });
  return response;
};

// Add business Category API function
export const addBusinessCategoryApi = async ({ businessCategoryAddData }: any) => {
  const response = await callApi({
    url: 'business_categories/add',
    method: 'POST',
    body: businessCategoryAddData,
  });
  return response;
};

// Edit business Category API function
export const editBusinessCategoryApi = async ({ id }: any) => {
  const response = await callApi({ url: `business_categories/get/${id}`, method: 'GET' });
  return response;
};

// Update business Category API function
export const updateBusinessCategoryApi = async ({ updateData }: any) => {
  const response = await callApi({
    url: `business_categories/update`,
    method: 'PUT',
    body: updateData,
  });
  return response;
};
