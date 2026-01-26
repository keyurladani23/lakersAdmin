import { callApi } from '../interceptor';

export const fetchProductCategoryListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'category/list', method: 'POST', body: data });
  return response;
};

export const addProductCategoryApi = async ({ data }: any) => {
  const response = await callApi({ url: 'category/add', method: 'POST', body: data });
  return response;
};

export const deleteProductCategoryApi = async ({ id }: any) => {
  const response = await callApi({ url: `category/delete/${id}`, method: 'DELETE' });
  return response;
};

export const getProductCategoryApi = async ({ id }: any) => {
  const response = await callApi({ url: `category/get/${id}`, method: 'GET' });
  return response;
};

export const updateProductCategoryApi = async ({ updateData }: any) => {
  const response = await callApi({ url: `category/update`, method: 'PUT', body: updateData });
  return response;
};