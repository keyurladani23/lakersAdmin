import { callApi } from '../interceptor';

export const fetchSchemeListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'scheme/list', method: 'POST', body: data });
  return response;
};

// delete scheme row  API function
export const deleteSchemeApi = async ({ id }: any) => {
  const response = await callApi({ url: `scheme/delete/${id}`, method: 'DELETE' });
  return response;
};
// Add scheme API function
export const addSchemeApi = async ({ schemeData }: any) => {
  const response = await callApi({ url: 'scheme/add', method: 'POST', body: schemeData });
  return response;
};

// Edit scheme API function
export const editSchemeApi = async ({ id }: any) => {
  const response = await callApi({ url: `scheme/get/${id}`, method: 'GET' });
  return response;
};

// Update scheme API function
export const updateSchemeApi = async ({ schemeData }: any) => {
  const response = await callApi({
    url: `scheme/update`,
    method: 'PUT',
    body: schemeData,
  });
  return response;
};
