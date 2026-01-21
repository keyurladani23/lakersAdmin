import { callApi } from '../interceptor';

// Fetch Booking List API function
export const fetchBookingListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'booking_orders/list', method: 'POST', body: data });
  return response;
};

// Add Booking API function
export const addBookingApi = async ({ Booking }: any) => {
  const response = await callApi({
    url: 'booking_orders/add',
    method: 'POST',
    body: Booking,
  });
  return response;
};

// function to delete Booking API function
export const deleteBookingApi = async ({ id }: any) => {
  const response = await callApi({ url: `booking_orders/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Booking API function
export const getBookingApi = async ({ id }: any) => {
  const response = await callApi({ url: `booking_orders/get/${id}`, method: 'GET' });
  return response;
};

// Update Booking API function
export const updateBookingApi = async ({ Booking }: any) => {
  const response = await callApi({
    url: `booking_orders/update`,
    method: 'PUT',
    body: Booking,
  });
  return response;
};

// Update Booking Status API function
export const updateBookingStatusApi = async ({ updatedData }: any) => {
  const response = await callApi({
    url: `booking_orders/update_status`,
    method: 'PUT',
    body: updatedData,
  });
  return response;
};

export const fetchAmenitySlotListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'amenities_slots/list', method: 'POST', body: data });
  return response;
};
