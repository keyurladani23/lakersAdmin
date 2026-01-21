import { callApi } from '../interceptor';

// Fetch Amenities List API function
export const fetchAmenitiesListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'amenities/list', method: 'POST', body: data });
  return response;
};

// Add Amenities API function
export const addAmenitiesApi = async ({ amenitiesData }: any) => {
  const response = await callApi({ url: 'amenities/add', method: 'POST', body: amenitiesData });
  return response;
};

// function to delete Amenities API function
export const deleteAmenitiesApi = async ({ id }: any) => {
  const response = await callApi({ url: `amenities/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Amenities API function
export const editAmenitiesApi = async ({ id }: any) => {
  const response = await callApi({ url: `amenities/get/${id}`, method: 'GET' });
  return response;
};

// Update Amenities API function
export const updateAmenitiesApi = async ({ amenitiesData }: any) => {
  const response = await callApi({ url: `amenities/update`, method: 'PUT', body: amenitiesData });
  return response;
};
