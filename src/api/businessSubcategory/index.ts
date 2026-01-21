import { callApi } from '../interceptor';

// Fetch the Business subcategory list API function
export const fetchBusinessSubcategoryListApi = async ({ data }: any) => {
  const response = await callApi({
    url: 'business_sub_categories/list',
    method: 'POST',
    body: data,
  });
  return response;
};

// Fetch the Business categories list API function
export const fetchBusinessCategoriesListApi = async () => {
  const response = await callApi({ url: 'business_categories/list', method: 'POST' });
  return response;
};

// function to delete Business Subcategory API function
export const deleteBusinessSubcategoryApi = async ({ id }: any) => {
  const response = await callApi({ url: `business_sub_categories/delete/${id}`, method: 'DELETE' });
  return response;
};

// Status toggle API function
export const toggleStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/status', method: 'POST', body: data });
  return response;
};

// Add business subcategory API function
export const addBusinessSubcategoryApi = async ({ businessSubcategoryAddData }: any) => {
  const response = await callApi({
    url: 'business_sub_categories/add',
    method: 'POST',
    body: businessSubcategoryAddData,
  });
  return response;
};

// Edit business Subcategory API function
export const editBusinessSubCategoryApi = async ({ id }: any) => {
  const response = await callApi({ url: `business_sub_categories/get/${id}`, method: 'GET' });
  return response;
};

// Update business Subcategory API function
export const updateBusinessSubcategoryApi = async ({ updateData }: any) => {
  const response = await callApi({
    url: `business_sub_categories/update`,
    method: 'PUT',
    body: updateData,
  });
  return response;
};
