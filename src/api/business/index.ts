import { callApi } from '../interceptor';

// Fetch the Business list API function
export const fetchBusinessListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'business/list', method: 'POST', body: data });
  return response;
};

// function to delete Business API function
export const deleteBusinessApi = async ({ id }: any) => {
  const response = await callApi({ url: `business/delete/${id}`, method: 'DELETE' });
  return response;
};

// Add business API function
export const addBusinessApi = async ({ businessAddData }: any) => {
  const response = await callApi({ url: 'business/add', method: 'POST', body: businessAddData });
  return response;
};

// Status toggle API function
export const toggleStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/status', method: 'POST', body: data });
  return response;
};

export const toggleVerificationStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/verification', method: 'POST', body: data });
  return response;
};

// Edit business API function
export const editBusinessApi = async ({ id }: any) => {
  const response = await callApi({ url: `business/get/${id}`, method: 'GET' });
  return response;
};
// Update business API function
export const updateBusinessApi = async ({ admindata }: any) => {
  const response = await callApi({ url: `business/update`, method: 'PUT', body: admindata });
  return response;
};

// Fetch the Business categories list API function
export const fetchBusinessCategoriesListApi = async (data: any) => {
  const response = await callApi({ url: 'business_categories/list', method: 'POST', body: data });
  return response;
};

// Fetch the Business Sub categories  list API function
export const fetchBusinessSubCategoriesListApi = async (data: any) => {
  const response = await callApi({
    url: 'business_sub_categories/list',
    method: 'POST',
    body: data,
  });
  return response;
};

// Fetch the Admin Member list API function
export const fetchMemberListApi = async () => {
  const response = await callApi({ url: 'admin/get/member/list', method: 'POST' });
  return response;
};
