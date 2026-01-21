import { callApi } from '../interceptor';

export const fetchRolePermissionListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'role/list', method: 'POST', body: data });
  return response;
};

// delete role row  API function
export const deleteRolePermissionApi = async ({ id }: any) => {
  const response = await callApi({ url: `role/delete/${id}`, method: 'DELETE' });
  return response;
};

// role toggle API function
export const updateRolesApi = async ({ roleData }: any) => {
  const response = await callApi({ url: 'role/update', method: 'PUT', body: roleData });
  return response;
};

// Role Add Api
export async function addRoleApi({ roleData }: any) {
  const response = await callApi({ url: 'role/add', method: 'POST', body: roleData });
  return response;
}

// Get Role By ID...
export async function getRole({ id }: any) {
  const response = await callApi({ url: `role/get/${id}`, method: 'GET' });
  return response;
}

// Get module list...
export async function getModuleListApi() {
  const response = await callApi({ url: 'module/list', method: 'GET' });
  return response;
}
