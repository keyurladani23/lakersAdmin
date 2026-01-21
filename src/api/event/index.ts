import { callApi } from '../interceptor';

// Fetch Event List API function
export const fetchEventListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'events/list', method: 'POST', body: data });
  return response;
};

// Add Event API function
export const addEventApi = async ({ eventData }: any) => {
  const response = await callApi({ url: 'events/add', method: 'POST', body: eventData });
  return response;
};

// function to delete Event API function
export const deleteEventApi = async ({ id }: any) => {
  const response = await callApi({ url: `events/delete/${id}`, method: 'DELETE' });
  return response;
};

// Update Event API function
export const updateEventApi = async ({ eventData }: any) => {
  const response = await callApi({ url: `events/update`, method: 'PUT', body: eventData });
  return response;
};

// Edit Event API function
export const getEventByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `events/get/${id}`, method: 'GET' });
  return response;
};
