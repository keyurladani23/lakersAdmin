import { callApi } from '../interceptor';

// Fetch Member request List API function
export const fetchMemberRequestListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'member_inquires/list', method: 'POST', body: data });
  return response;
};

// Add Member request API function
export const addMemberRequestApi = async ({ requestedData }: any) => {
  const response = await callApi({
    url: 'member_inquires/add',
    method: 'POST',
    body: requestedData,
  });
  return response;
};

// // function to delete Member request API function
export const deleteMemberRequestApi = async ({ id }: any) => {
  const response = await callApi({ url: `member_inquires/delete/${id}`, method: 'DELETE' });
  return response;
};

// // Edit MemberRequest API function
export const editMemberRequestApi = async ({ id }: any) => {
  const response = await callApi({ url: `member_inquires/get/${id}`, method: 'GET' });
  return response;
};

// // Update MemberRequest API function
export const updateMemberRequestApi = async ({ updatedData }: any) => {
  const response = await callApi({
    url: `member_inquires/update`,
    method: 'PUT',
    body: updatedData,
  });
  return response;
};

// Status toggle API function
export const toggleStatusApi = async ({ data }: any) => {
  const response = await callApi({ url: 'utils/update/status', method: 'POST', body: data });
  return response;
};
