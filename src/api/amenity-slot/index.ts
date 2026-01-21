import { callApi } from '../interceptor';

// Fetch Amenity Slot List API function
export const fetchAmenitySlotListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'amenities_slots/list', method: 'POST', body: data });
  return response;
};

// Add Amenity Slot API function
export const addAmenitySlotApi = async ({ amenitySlotData }: any) => {
  const response = await callApi({
    url: 'amenities_slots/add',
    method: 'POST',
    body: amenitySlotData,
  });
  return response;
};

// function to delete Amenity Slot API function
export const deleteAmenitySlotApi = async ({ id }: any) => {
  const response = await callApi({ url: `amenities_slots/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Amenity Slot API function
export const editAmenitySlotApi = async ({ id }: any) => {
  const response = await callApi({ url: `amenities_slots/get/${id}`, method: 'GET' });
  return response;
};

// Update Amenity Slot API function
export const updateAmenitySlotApi = async ({ amenitySlotData }: any) => {
  const response = await callApi({
    url: `amenities_slots/update`,
    method: 'PUT',
    body: amenitySlotData,
  });
  return response;
};
