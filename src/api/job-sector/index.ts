import { callApi } from '../interceptor';

// Delete Job Sector API function
export const deleteJobSectorApi = async ({ id }: any) => {
  const response = await callApi({ url: `sector/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Job Sector API function
export const editJobSectorByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `sector/get/${id}`, method: 'GET' });
  return response;
};

// Update Job Sector API function
export const updateJobSectorByIdApi = async ({ JobSector }: any) => {
  const response = await callApi({
    url: `sector/update`,
    method: 'PUT',
    body: JobSector,
  });
  return response;
};

// Add Job Sector API function
export const addJobSectorApi = async ({ JobSector }: any) => {
  const response = await callApi({
    url: 'sector/add',
    method: 'POST',
    body: JobSector,
  });
  return response;
};
