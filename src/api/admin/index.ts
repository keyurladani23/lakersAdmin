import { callApi } from '../interceptor';

// Fetch Admin List API function
export const fetchAdminListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/get/list', method: 'POST', body: data });
  return response;
};

// Add admin API function
export const addAdminApi = async ({ admindata }: any) => {
  const response = await callApi({ url: 'admin/add', method: 'POST', body: admindata });
  return response;
};
// Fetch the admin role list API function
export const fetchAdminRoleListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'role/list', method: 'POST', body: data });
  return response;
};
// function to delete admin API function
export const deleteAdminApi = async ({ id }: any) => {
  const response = await callApi({ url: `admin/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit admin API function
export const editAdminApi = async ({ id }: any) => {
  const response = await callApi({ url: `admin/get/${id}`, method: 'GET' });
  return response;
};
// Update admin API function
export const updateAdminApi = async ({ admindata }: any) => {
  const response = await callApi({ url: `admin/update`, method: 'PUT', body: admindata });
  return response;
};

// Image Upload API function
export const uploadImageApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/upload/multiple', method: 'POST', body: data });
  return response;
};

// Status toggle API function
export const toggleStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/status', method: 'POST', body: data });
  return response;
};
