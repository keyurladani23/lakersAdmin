import { callApi } from '../interceptor';

export const getProjectApi = async () => {
  const response = await callApi({ url: `project/get`, method: 'GET' });
  return response;
};

// Update project API function
export const updateProjectApi = async ({ payload }: any) => {
  const response = await callApi({
    url: `project/update`,
    method: 'PUT',
    body: payload,
  });
  return response;
};
