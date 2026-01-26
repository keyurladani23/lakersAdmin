import { callApi } from '../interceptor';

export const fetchProductListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'product/list', method: 'POST', body: data });
  return response;
};

export const addProductApi = async ({ data }: any) => {
  const response = await callApi({ url: 'product/add', method: 'POST', body: data });
  return response;
};

export const deleteProductApi = async ({ id }: any) => {
  const response = await callApi({ url: `product/delete/${id}`, method: 'DELETE' });
  return response;
};

export const getProductApi = async ({ id }: any) => {
  const response = await callApi({ url: `product/get/${id}`, method: 'GET' });
  return response;
};

export const updateProductApi = async ({ updateData }: any) => {
  const response = await callApi({ url: `product/update`, method: 'PUT', body: updateData });
  return response;
};