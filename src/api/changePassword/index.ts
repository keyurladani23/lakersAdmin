import { callApi } from '../interceptor';

// Chage Password API function
export const ChanegPasswordAPI = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/change_password', method: 'POST', body: data });
  return response;
};

// Featch Admin Profile API Function
export const AdminProfile = async () => {
  const response = await callApi({ url: 'admin/profile', method: 'GET' });
  return response;
};

export const UpdateAdminProfile = async ({ admindata }: any) => {
  const response = await callApi({ url: `admin/update_profile`, method: 'PUT', body: admindata });

  return response;
};
