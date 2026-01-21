import { callApi } from '../interceptor';

// Fetch Admin List API function
export const fetchMemberListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'admin/get/member/list', method: 'POST', body: data });
  return response;
};

// Add Member API function
export const addMemberApi = async ({ memberdata }: any) => {
  const response = await callApi({ url: 'admin/member/add', method: 'POST', body: memberdata });
  return response;
};

// Edit Member API function
export const editMemberApi = async ({ id }: any) => {
  const response = await callApi({ url: `admin/get/member/${id}`, method: 'GET' });
  return response;
};

// Update Member API function
export const updateMemberApi = async ({ memberdata }: any) => {
  const response = await callApi({ url: `admin/member/update`, method: 'PUT', body: memberdata });
  return response;
};

// Update primary Member API function
export const updatePrimaryMemberApi = async ({ memberdata }: any) => {
  const response = await callApi({ url: `primary_member/update`, method: 'PUT', body: memberdata });
  return response;
};

// Delete Member API function
export const deleteMemberApi = async ({ id }: any) => {
  const response = await callApi({ url: `admin/member/delete/${id}`, method: 'DELETE' });
  return response;
};

// Fetch sub memeber list API function
export const fetchSubMemberApi = async ({ subMemberData }: any) => {
  const response = await callApi({
    url: 'admin/get/sub_member/list',
    method: 'POST',
    body: subMemberData,
  });
  return response;
};

// member verification API function
export const memberVerificationApi = async ({ data }: any) => {
  const response = await callApi({
    url: 'utils/update/verification',
    method: 'POST',
    body: data,
  });
  return response;
};

// Fetch Surname List API function
export const fetchSurnameListApi = async () => {
  const response = await callApi({ url: 'surname/list', method: 'POST' });
  return response;
};

export const memberResetPhoneViewLimitApi = async ({ id }: any) => {
  const response = await callApi({ url: `admin/member/reset/${id}`, method: 'DELETE' });
  return response;
};

export const fetchAllTemplatesApi = async ({ data }: any) => {
  const response = await callApi({ url: `qr_template/list`, body: data, method: 'POST' });
  return response;
};
