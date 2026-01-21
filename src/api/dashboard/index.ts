import { callApi } from '../interceptor';

// Get dashboard count API
export const getDashboardCountApi = async () => {
  const response = await callApi({ url: `dashboard/count`, method: 'GET' });
  return response;
};

export const fetchNewsListApi = async () => {
  const response = await callApi({ url: 'news/list', method: 'POST' });
  return response;
};

export const fetchMatrimonialListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'matrimonial/list', method: 'POST', body: data });
  return response;
};

// Fetch the Business list API function
export const fetchBusinessListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'business/list', method: 'POST', body: data });
  return response;
};

// Fetch Admin List API function
export const fetchMemberListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/get/member/list', method: 'POST', body: data });
  return response;
};

// Fetch Member List API function
export const fetchFilteredMemberListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/get/member-list', method: 'POST', body: data });
  return response;
};

// Get Dashboard Booking List
export const getDashboardBookingApi = async () => {
  const response = await callApi({ url: `dashboard/bookinglist`, method: 'GET' });
  return response;
};

// Fetch Event List API function
export const fetchEventListApi = async () => {
  const response = await callApi({ url: 'dashboard/eventlist', method: 'GET' });
  return response;
};
