import { callApi } from '../interceptor';

// Fetch Committee List API function
export const fetchCommitteeListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'committee/list', method: 'POST', body: data });
  return response;
};

// Add Committee API function
export const addCommitteeApi = async ({ committeeData }: any) => {
  const response = await callApi({ url: 'committee/add', method: 'POST', body: committeeData });
  return response;
};

// // Fetch the Admin Member list API function
export const fetchMemberListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/get/member/list', method: 'POST', body: data });
  return response;
};

// // function to delete Committee API function
export const deleteCommitteeApi = async ({ id }: any) => {
  const response = await callApi({ url: `committee/delete/${id}`, method: 'DELETE' });
  return response;
};

// // Edit Committee API function
export const editCommitteeApi = async ({ id }: any) => {
  const response = await callApi({ url: `committee/get/${id}`, method: 'GET' });
  return response;
};

// // Update Committee API function
export const updateCommitteeApi = async ({ committeeDataUpdate }: any) => {
  const response = await callApi({
    url: `committee/update`,
    method: 'PUT',
    body: committeeDataUpdate,
  });
  return response;
};

// Status toggle API function
export const toggleStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/status', method: 'POST', body: data });
  return response;
};
