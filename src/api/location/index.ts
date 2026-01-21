import { callApi } from '../interceptor';

// Fetch District List API function
export const fetchDistrictListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'district/list', method: 'POST', body: data });
  return response;
};

// Add District API function
export const addDistrictApi = async ({ districtData }: any) => {
  const response = await callApi({ url: 'district/add', method: 'POST', body: districtData });
  return response;
};

// function to delete District API function
export const deleteDistrictApi = async ({ id }: any) => {
  const response = await callApi({ url: `district/delete/${id}`, method: 'DELETE' });
  return response;
};

// Update District API function
export const updateDistrictApi = async ({ districtData }: any) => {
  const response = await callApi({ url: `district/update`, method: 'PUT', body: districtData });
  return response;
};

// Edit District API function
export const getDistrictByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `district/get/${id}`, method: 'GET' });
  return response;
};

// function to delete Taluka API function
export const deleteTalukaApi = async ({ id }: any) => {
  const response = await callApi({ url: `taluka/delete/${id}`, method: 'DELETE' });
  return response;
};

// Fetch Taluka List API function
export const fetchTalukaListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'taluka/list', method: 'POST', body: data });
  return response;
};

// Add Taluka API function
export const addTalukaApi = async ({ districtData }: any) => {
  const response = await callApi({ url: 'taluka/add', method: 'POST', body: districtData });
  return response;
};

// Update Taluka API function
export const updateTalukaApi = async ({ updateData }: any) => {
  const response = await callApi({ url: `taluka/update`, method: 'PUT', body: updateData });
  return response;
};

// Edit Taluka API function
export const getTalukaByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `taluka/get/${id}`, method: 'GET' });
  return response;
};

// function to delete Village API function
export const deleteVillageApi = async ({ id }: any) => {
  const response = await callApi({ url: `village/delete/${id}`, method: 'DELETE' });
  return response;
};

// Add Village API function
export const addVillageApi = async ({ districtData }: any) => {
  const response = await callApi({ url: 'village/add', method: 'POST', body: districtData });
  return response;
};

// Update Village API function
export const updateVillageApi = async ({ updateData }: any) => {
  const response = await callApi({ url: `village/update`, method: 'PUT', body: updateData });
  return response;
};

// Edit Village API function
export const getVillageByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `village/get/${id}`, method: 'GET' });
  return response;
};

// Fetch Village List API function
export const fetchVillageListApi = async (data?: any) => {
  const response = await callApi({ url: 'village/list', method: 'POST', body: data });
  return response;
};

// Fetch Village List API function for table
export const fetchAllVillageListWithCountApi = async (data?: any) => {
  const response = await callApi({ url: 'village/get_list', method: 'POST', body: data });
  return response;
};
