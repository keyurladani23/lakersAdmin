import { callApi } from '../interceptor';

// Delete Job Type API function
export const deleteJobTypeApi = async ({ id }: any) => {
  const response = await callApi({ url: `job_type/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Job Type API function
export const editJobTypeByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `job_type/get/${id}`, method: 'GET' });
  return response;
};

// Update Job Type API function
export const updateJobTypeByIdApi = async ({ JobType }: any) => {
  const response = await callApi({
    url: `job_type/update`,
    method: 'PUT',
    body: JobType,
  });
  return response;
};

// Add Job Type API function
export const addJobTypeApi = async ({ JobType }: any) => {
  const response = await callApi({
    url: 'job_type/add',
    method: 'POST',
    body: JobType,
  });
  return response;
};
