import { callApi } from './interceptor';

// Admin login API function
export const loginApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/sign_in', method: 'POST', body: data });
  return response;
};

// Admin forgetPassword API function
export const forgetPasswordApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/forgot_password', method: 'POST', body: data });
  return response;
};

// Admin Reset Paswword API function
export const resetPasswordApi = async ({ resetData }: any) => {
  const response = await callApi({
    url: 'admin/reset_password',
    method: 'POST',
    body: resetData,
  });
  return response;
};

// Signout API function
export const signOutApi = async () => {
  const response = await callApi({ url: 'admin/sign_out', method: 'DELETE' });
  return response;
};
