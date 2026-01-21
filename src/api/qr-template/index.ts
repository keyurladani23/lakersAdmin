import { callApi } from '../interceptor';

// Fetch Event List API function
export const fetchQrTemplateListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'qr_template/list', method: 'POST', body: data });
  return response;
};

// Add Event API function
export const addQrTemplateApi = async ({ qrTemplateData }: any) => {
  const response = await callApi({ url: 'qr_template/add', method: 'POST', body: qrTemplateData });
  return response;
};

// function to delete Event API function
export const deleteQrTemplateApi = async ({ id }: any) => {
  const response = await callApi({ url: `qr_template/delete/${id}`, method: 'DELETE' });
  return response;
};

// Update Event API function
export const updateQrTemplateApi = async ({ qrTemplateData }: any) => {
  const response = await callApi({
    url: `qr_template/update`,
    method: 'PUT',
    body: qrTemplateData,
  });
  return response;
};

// Edit Event API function
export const getQrTemplateByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `qr_template/get/${id}`, method: 'GET' });
  return response;
};
