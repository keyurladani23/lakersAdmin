import { callApi } from '../interceptor';

export const fetcNewsListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'news/list', method: 'POST', body: data });
  return response;
};

// delete news row  API function
export const deleteNewsApi = async ({ id }: any) => {
  const response = await callApi({ url: `news/delete/${id}`, method: 'DELETE' });
  return response;
};
// Add News API function
export const addNewsApi = async ({ newsData }: any) => {
  const response = await callApi({ url: 'news/add', method: 'POST', body: newsData });
  return response;
};

// Edit News API function
export const editNewsApi = async ({ id }: any) => {
  const response = await callApi({ url: `news/get/${id}`, method: 'GET' });
  return response;
};

// Update News API function
export const updateNewsApi = async ({ newsData }: any) => {
  const response = await callApi({
    url: `news/update`,
    method: 'PUT',
    body: newsData,
  });
  return response;
};
