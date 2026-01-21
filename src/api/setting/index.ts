import { callApi } from '../interceptor';

// Edit setting API function
export const settingListApi = async () => {
  const response = await callApi({ url: `setting/list`, method: 'POST' });
  return response;
};

// Update setting API function
export const updateSetting = async ({ payload }: any) => {
  const response = await callApi({
    url: `setting/update`,
    method: 'PUT',
    body: payload,
  });
  return response;
};
