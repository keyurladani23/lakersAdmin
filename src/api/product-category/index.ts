import { callApi } from '../interceptor';

export const fetchProductCategoryListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'category/list', method: 'POST', body: data });
  return response;
};