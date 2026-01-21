import { callApi } from '../interceptor';

// Delete Skill API function
export const deleteSkillApi = async ({ id }: any) => {
  const response = await callApi({ url: `job_skill/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Skill API function
export const editSkillByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `job_skill/get/${id}`, method: 'GET' });
  return response;
};

// Update Skill API function
export const updateSkillByIdApi = async ({ skill }: any) => {
  const response = await callApi({
    url: `job_skill/update`,
    method: 'PUT',
    body: skill,
  });
  return response;
};

// Add Skill API function
export const addSkillApi = async ({ skill }: any) => {
  const response = await callApi({
    url: 'job_skill/add',
    method: 'POST',
    body: skill,
  });
  return response;
};
