import { callApi } from '../interceptor';

export const fetchMatrimonialListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'matrimonial/list', method: 'POST', body: data });
  return response;
};

export const deleteMatrimonialApi = async ({ id }: any) => {
  const response = await callApi({ url: `matrimonial/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Matrimonial API function
export const editMatrimonialApi = async ({ id }: any) => {
  const response = await callApi({ url: `matrimonial/get/${id}`, method: 'GET' });
  return response;
};

// Add admin API function
export const addMatrimonialApi = async ({ Matrimonial }: any) => {
  const response = await callApi({ url: 'matrimonial/add', method: 'POST', body: Matrimonial });
  return response;
};

// Update Matrimonial API function
export const updateMatrimonialApi = async ({ Matrimonial }: any) => {
  const response = await callApi({ url: `matrimonial/update`, method: 'PUT', body: Matrimonial });
  return response;
};
