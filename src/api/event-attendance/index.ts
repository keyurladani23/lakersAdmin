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

// Fetch the Event Attendance list API function
export const fetchAttendanceListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'event_attendances/list', method: 'POST', body: data });
  return response;
};

// Add Event Attendance API function
export const addEventAttendanceApi = async ({ eventAttendanceData }: any) => {
  const response = await callApi({
    url: 'event_attendances/add/event_attendance',
    method: 'POST',
    body: eventAttendanceData,
  });
  return response;
};

// function to delete Event Attendance API function
export const deleteEventAttendanceApi = async ({ id }: any) => {
  const response = await callApi({ url: `event_attendances/delete/${id}`, method: 'DELETE' });
  return response;
};

// Update Event Attendance Status API function
export const updateEventAttendanceApi = async ({ eventAttendanceData }: any) => {
  const response = await callApi({
    url: `event_attendances/update`,
    method: 'PUT',
    body: eventAttendanceData,
  });
  return response;
};

// Edit Event API function
export const getEventAttendanceByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `event_attendances/get/${id}`, method: 'GET' });
  return response;
};
