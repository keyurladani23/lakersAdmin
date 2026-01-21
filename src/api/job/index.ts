import { callApi } from '../interceptor';

// Fetch job Recruiter List API function
export const fetchJobRecruiterListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'job/recruiter/list', method: 'POST', body: data });
  return response;
};
// Delete job Recruiter API function
export const deleteJobtApi = async ({ id }: any) => {
  const response = await callApi({ url: `job/delete/${id}`, method: 'DELETE' });
  return response;
};

// Edit Job Recruiter API function
export const editJobByIdApi = async ({ id }: any) => {
  const response = await callApi({ url: `job/get/${id}`, method: 'GET' });
  return response;
};

// Fetch the job sector list API function
export const fetchJobSectorListApi = async (data: any) => {
  const response = await callApi({ url: 'job/sector/list', method: 'POST', body: data });
  return response;
};
// Fetch the Skill list API function
export const fetchJobSkillListApi = async (data: any) => {
  const response = await callApi({ url: 'job/skills/list', method: 'POST', body: data });
  return response;
};

// Fetch the Job Type list API function
export const fetchJobTypeListApi = async (data: any) => {
  const response = await callApi({ url: 'job/job_type/list', method: 'POST', body: data });
  return response;
};

// Update Job API function
export const updateJobByIdApi = async ({ Job }: any) => {
  const response = await callApi({
    url: `job/update`,
    method: 'PUT',
    body: Job,
  });
  return response;
};

// Add Job API function
export const addJobApi = async ({ Job }: any) => {
  const response = await callApi({
    url: 'job/add',
    method: 'POST',
    body: Job,
  });
  return response;
};

// Fetch job Seeker List API function
export const fetchJobSeekerListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'job/seeker/list', method: 'POST', body: data });
  return response;
};

// Fetch Job V2 List API
export const fetchJobListApi = async ({ data }: any) => {
  const response = await callApi({ url: 'job/v2/list', method: 'POST', body: data });
  return response;
};

// Add Job V2 API
export const addJobV2Api = async (job: any) => {
  const response = await callApi({
    url: 'job/v2/add',
    method: 'POST',
    body: job,
  });
  return response;
};

// Get By Id job v2 API
export const editJobV2ByIdApi = async (id: any) => {
  const response = await callApi({ url: `job/v2/get/${id}`, method: 'GET' });
  return response;
};

// Delete Job V2 API
export const deleteJobV2Api = async (id: any) => {
  const response = await callApi({ url: `job/v2/delete/${id}`, method: 'DELETE' });
  return response;
};

// Update job V2 API
export const updateJobV2ByIdApi = async (Job: any) => {
  const response = await callApi({
    url: `job/v2/update`,
    method: 'PUT',
    body: Job,
  });
  return response;
};
