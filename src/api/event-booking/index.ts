import { callApi } from '../interceptor';

// Fetch the Admin Member list API function
export const fetchMemberListApi = async (data: any) => {
  const response = await callApi({ url: 'admin/get/member/list', method: 'POST', body: data });
  return response;
};

// Fetch the Admin Submember list API function
export const fetchSubMemberListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/get/sub_member', method: 'POST', body: data });
  return response;
};

// Fetch the Event list API function
export const fetchEventListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'events/list', method: 'POST', body: data });
  return response;
};

// Fetch the Event Booking list API function
export const fetchEventBookingListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'events/booking/list', method: 'POST', body: data });
  return response;
};

// Add Event Booking API function
export const addEventBookingApi = async ({ eventBookingData }: any) => {
  const response = await callApi({
    url: 'events/booking/add',
    method: 'POST',
    body: eventBookingData,
  });
  return response;
};

// function to delete Event booking API function
export const deleteEventBookingApi = async ({ id }: any) => {
  const response = await callApi({ url: `events/booking/delete/${id}`, method: 'DELETE' });
  return response;
};

// Update Event Booking Status API function
export const updateEventBookingStatusApi = async ({ Booking }: any) => {
  const response = await callApi({
    url: `events/booking/update_status`,
    method: 'PUT',
    body: Booking,
  });
  return response;
};

// Add Event Booking Callback API function
export const callbackApi = async ({ data }: any) => {
  console.log('data: ', data);
  const response = await callApi({
    url: 'utils/payment/callback/v2',
    method: 'POST',
    body: data,
  });
  return response;
};
