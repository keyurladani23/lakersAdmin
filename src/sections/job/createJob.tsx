import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { fetchMemberListApi } from 'src/api/member';
import { fetchBusinessListApi } from 'src/api/business';
import { addJobV2Api, editJobV2ByIdApi, updateJobV2ByIdApi } from 'src/api/job';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { countries } from 'src/utils/countries';
import { FORM_VALIDATION, JOB_TYPE_LOOKING } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchJobList: any;
  openJobForm: any;
  editJobRowId: string | number | any;
  setFormType: any;
}

const statusOptions = [
  { id: '1', label: 'Open' },
  { id: '0', label: 'Closed' },
];
const jobTypesOptions = [
  { id: 1, label: 'Looking' },
  { id: 2, label: 'Hiring' },
];
const CreateJob = ({ formType, setFormType, fetchJobList, openJobForm, editJobRowId }: Type) => {
  const [memberList, setMemberList] = useState([]);
  const [businessList, setBusinessList] = useState([]);
  const { enqueueSnackbar } = useSnackbar();
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.TITLE)
      .required(FORM_VALIDATION?.REQUIRED?.TITLE),
    description: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.DESCRIPTION)
      .required(FORM_VALIDATION?.REQUIRED?.DESCRIPTION),
    location: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.LOCATION)
      .required(FORM_VALIDATION?.REQUIRED?.LOCATION),
    member_id: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER),
    job_type: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.JOB_TYPE),
    business_id: yup
      .object()
      .nullable()
      .when('job_type', (jobType: any) => {
        if (jobType[0]?.id === JOB_TYPE_LOOKING.HIRING) {
          return yup
            .object()
            .nullable()
            .required(FORM_VALIDATION?.REQUIRED?.BUSINESS.BUSINESS_NAME);
        }
        return yup.object().nullable();
      }),
    email: yup
      .string()
      .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .required(FORM_VALIDATION?.REQUIRED?.EMAIL),
    phone_no: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.MOBILE_NUMBER)
      .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.MOBILE_NUMBER),
    status: yup.object().required(FORM_VALIDATION?.REQUIRED?.JOB_STATUS),
  });

  // Form defaultValues
  const defaultValues = {
    title: '',
    description: '',
    email: '',
    location: '',
    member_id: null,
    job_type: { id: 1, label: 'Looking', value: 1 },
    business_id: null,
    phone_no: '',
    country_code: { code: 'IN', label: 'India', phone_no: '91' },
    status: { id: 1, label: 'Open', value: 'open' },
  };

  const editDefaultValues = {
    title: '',
    description: '',
    email: '',
    location: '',
    phone_no: '',
    country_code: { code: 'IN', label: 'India', phone_no: '91' },
    member_id: null,
    job_type: { id: 1, label: 'Looking', value: 1 },
    business_id: null,
    status: { id: 0, label: 'Closed', value: 'closed' },
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues: formType === 'add' ? defaultValues : editDefaultValues,
    context: { formType },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    watch,
  } = methods;

  const onSubmit = handleSubmit(async (data: any) => {
    const jobData = {
      ...data,
      title: data?.title,
      description: data?.description,
      email: data?.email,
      location: data?.location,
      member_id: data.member_id?.id || null,
      job_type: data.job_type?.id || null,
      business_id: data.job_type?.id === JOB_TYPE_LOOKING.HIRING ? data.business_id?.id : null,
      phone_no: +data.phone_no,
      country_code: `+${data.country_code.phone_no}`,
      status: +data.status.id,
      ...(formType === 'edit' && { id: editJobRowId }),
    };

    // API Call
    const response =
      formType === 'edit' ? await updateJobV2ByIdApi(jobData) : await addJobV2Api(jobData);

    if (response?.status === 200) {
      fetchJobList();
      openJobForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  // fetch Job details by id
  const fetchJobDetailsById = useCallback(async () => {
    const response = await editJobV2ByIdApi(editJobRowId);
    await fetchMemberBusinessList(response?.data?.data?.member_id);
    if (response?.status === 200) {
      setValue('title', response?.data?.data?.title);
      setValue('description', response?.data?.data?.description);
      setValue('email', response?.data?.data?.email);
      setValue('location', response?.data?.data?.location);
      setValue('phone_no', response?.data?.data?.phone_no);
      const findMember = memberList?.find(
        (member: any) => member.id === response?.data?.data?.member_id
      );
      setValue('member_id', findMember || null);

      const findJobType = jobTypesOptions?.find(
        (job: any) => job.id === response?.data?.data?.job_type
      );
      setValue(
        'job_type',
        findJobType
          ? { ...findJobType, value: findJobType.id }
          : { id: 1, label: 'Looking', value: 1 }
      );

      const findBusiness = businessList?.find(
        (job: any) => job.id === response?.data?.data?.business_id
      );
      setValue('business_id', findBusiness || null);

      const status: any = statusOptions?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.status
      );
      setValue('status', status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editJobRowId, setValue, memberList, businessList]);

  useEffect(() => {
    if (editJobRowId && formType === 'edit') {
      fetchJobDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editJobRowId, formType, memberList]);

  // fetch member list
  const fetchMemberMainList = async () => {
    const response = await fetchMemberListApi({
      data: {
        filters: {
          is_head_person: '1',
          is_active: '1',
        },
        sortBy: [{ id: 'first_name', value: 'asc' }],
      },
    });
    if (response?.status === 200) {
      const members = response?.data?.data?.rows?.map((data: any) => ({
        label: `${data?.first_name} ${data?.middle_name} ${data?.surname} (${data.member_number})`,
        id: data?.id,
      }));
      setMemberList(members);
    }
  };

  const fetchMemberBusinessList = async (member_id: any) => {
    const response = await fetchBusinessListApi({
      data: {
        filters: {
          member_id,
          is_active: '1',
          is_delete: '0',
        },
        sortBy: [{ id: 'name', value: 'asc' }],
      },
    });
    if (response?.status === 200) {
      const business = response?.data?.data?.rows?.map((data: any) => ({
        label: data?.name,
        id: data?.id,
      }));
      setBusinessList(business);
    }
  };

  useEffect(() => {
    fetchMemberMainList();
  }, []);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="title" label="Title" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={jobTypesOptions}
              fullWidth
              name="job_type"
              label="Job Type"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) =>
                setValue('job_type', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Description *
            </Typography>

            <RHFEditor name="description" />
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="location" label="Location" rows={4} multiline required />
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="email" label="Email" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
              <RHFAutocomplete
                type="country"
                options={countries}
                name="country_code"
                label="Country Code"
                required
                sx={{ width: { xs: '100%', sm: '30%' } }}
                getOptionLabel={(option: any) => `+${option.phone_no}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              />
              <RHFTextField
                fullWidth
                name="phone_no"
                label="Phone No"
                required
                inputProps={{
                  maxLength: 10,
                  inputMode: 'numeric',
                  pattern: '[0-9]*',
                }}
              />
            </Stack>
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={memberList}
              fullWidth
              name="member_id"
              label="Head Member"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) => {
                setValue('member_id', newValue || null, { shouldValidate: true });
                setValue('business_id', null, { shouldValidate: true });
                fetchMemberBusinessList(newValue?.id);
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>

          {watch('job_type')?.id === 2 && (
            <Grid item xs={12} md={6}>
              <RHFAutocomplete
                options={businessList}
                fullWidth
                name="business_id"
                label="Business"
                required
                disabled={!(watch('member_id') as { id?: any } | null)?.id}
                isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                getOptionLabel={(option: any) => option?.label || ''}
                onChange={(_event, newValue: any) =>
                  setValue('business_id', newValue || null, { shouldValidate: true })
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {option.label}
                  </li>
                )}
              />
            </Grid>
          )}
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="status"
              label="Status"
              options={statusOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(_event, newValue: any) =>
                setValue('status', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>
        </Grid>
        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
            // onClick={() => openAdddmin.onTrue()}
          >
            {formType === 'add' ? 'Add Job' : 'Edit Job'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openJobForm.onFalse();
              setFormType('');
            }}
          >
            Cancel
          </Button>
        </Stack>
      </FormProvider>
      <ActionNote
        openNoteForm={openNoteForm}
        handleFormSubmit={handleSubmit}
        setNoteValue={setValue}
        onFormSubmit={onSubmit}
      />
    </>
  );
};

export default CreateJob;
