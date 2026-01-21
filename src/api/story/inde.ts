import { callApi } from '../interceptor';

// fetch story list API function
export const fetchStoryListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'story/admin/list', method: 'POST', body: data });
  return response;
};

// Delete Story API function
export const deleteStoryApi = async ({ id }: any) => {
  const response = await callApi({ url: `story/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Story API function
export const editStoryByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `story/get/${id}`, method: 'GET' });
  return response;
};

// Update Story API function
export const updateStoryByIdApi = async ({ Story }: any) => {
  const response = await callApi({
    url: `story/update`,
    method: 'PUT',
    body: Story,
  });
  return response;
};

// Add Story API function
export const addStoryApi = async ({ Story }: any) => {
  const response = await callApi({
    url: 'Story/add',
    method: 'POST',
    body: Story,
  });
  return response;
};

// Status toggle API function
export const toggleStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/status', method: 'POST', body: data });
  return response;
};
