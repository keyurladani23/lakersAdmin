import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useRef, useState, useEffect, useCallback } from 'react';

import { fetchMemberListApi } from 'src/api/member';
import { fetchEducationListApi } from 'src/api/education';
import {
  addJobApi,
  editJobByIdApi,
  updateJobByIdApi,
  fetchJobTypeListApi,
  fetchJobSkillListApi,
  fetchJobSectorListApi,
} from 'src/api/job';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { countries } from 'src/utils/countries';
import {
  STATUS,
  OTHER_DATA,
  JOB_NATURE,
  JOB_TIMINGS,
  FOLDER_NAME,
  FORM_VALIDATION,
} from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import { RHMultiSelect } from 'src/components/hook-form/rhf-multiautocomplete';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';
import GoogleMapData from '../about-us/googleMap/googleMap';

interface Type {
  formType: string;
  fetchJobList: any;
  openAddJobForm: any;
  editJobRowId?: string | number | any;
}
export const CreateJob = ({ formType, fetchJobList, openAddJobForm, editJobRowId }: Type) => {
  const [jobSector, setJobSector] = useState([]);

  const [jobSkill, setJobSkill] = useState([]);
  const [jobType, setJobType] = useState([]);
  const [memberList, setMemberList] = useState([]);
  const hasFetchedInitialData = useRef(false);
  const openNoteForm = useBoolean();
  const [qualificationList, setQualificationList] = useState([]);
  const [isOther, setIsOther] = useState(false);
  const [isOtherSkill, setIsOtherSkill] = useState(false);
  const [isOtherJobType, setIsOtherJobType] = useState(false);
  const [isOtherQualification, setIsOtherQualification] = useState(false);
  const [isOtherTime, setIsOtherTime] = useState(false);
  const validationSchema = yup.object().shape({
    title: yup.string().required(FORM_VALIDATION?.REQUIRED?.TITLE),
    company_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.JOB?.COMPANY_NAME),
    sector_id: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.JOB?.JOB_SECTOR),
    member_id: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER),
    first_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.FIRST_NAME),
    last_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.LAST_NAME),
    qualification: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.QUALIFICATION),
    other_sector_name: isOther
      ? yup.string().required(FORM_VALIDATION?.REQUIRED?.JOB?.JOB_SECTOR)
      : yup.string().nullable(),
    other_job_type: isOtherJobType
      ? yup.string().required(FORM_VALIDATION?.REQUIRED?.JOB?.JOB_TYPE)
      : yup.string().nullable(),
    other_qualification: isOtherQualification
      ? yup.string().required(FORM_VALIDATION?.REQUIRED?.QUALIFICATION)
      : yup.string().nullable(),
    other_job_timing: isOtherTime
      ? yup.string().required(FORM_VALIDATION?.REQUIRED?.JOB?.JOB_TIME)
      : yup.string().nullable(),
    skills: yup
      .array()
      .of(
        yup.object({
          id: yup.number().required(),
          label: yup.string().required(),
        })
      )
      .min(1, FORM_VALIDATION?.REQUIRED?.JOB?.MIN_SKILLS)
      .required(FORM_VALIDATION?.REQUIRED?.JOB?.SKILLS),
    other_skill: isOtherSkill
      ? yup.string().required(FORM_VALIDATION?.REQUIRED?.JOB?.OTHER_SKILL)
      : yup.string().nullable(),
    description: yup.string().required(FORM_VALIDATION?.REQUIRED?.DESCRIPTION),
    company_description: yup.string().nullable(),
    job_timings: yup.object().nullable(),
    job_types: yup
      .array()
      .of(
        yup.object({
          id: yup.number().required(),
          label: yup.string().required(),
        })
      )
      .min(1, FORM_VALIDATION?.REQUIRED?.JOB?.MIN_JOB_TYPE)
      .required(FORM_VALIDATION?.REQUIRED?.JOB?.JOB_TYPE),
    experience: yup
      .number()
      .transform((value, originalValue) => (originalValue === '' ? undefined : value))
      .required(FORM_VALIDATION?.REQUIRED?.JOB?.EXPERIENCE)
      .typeError(FORM_VALIDATION?.REQUIRED?.JOB?.TYPE_EXPERIENCE)
      .min(0, FORM_VALIDATION?.REQUIRED?.JOB?.MIN_EXPERIENCE)
      .integer(FORM_VALIDATION?.REQUIRED?.JOB?.INT_EXPERIENCE),

    country_code: yup.object().required(FORM_VALIDATION?.REQUIRED?.COUNTRY_CODE),
    location: yup.string().required(FORM_VALIDATION?.REQUIRED?.LOCATION),
    phone_no: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.MOBILE_NUMBER)
      .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.MOBILE_NUMBER),

    email: yup
      .string()
      .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .required(FORM_VALIDATION?.REQUIRED?.JOB?.COMPANY_EMAIL),

    apply_before: yup
      .date()
      .nullable()
      .typeError('Please enter a valid date')
      .required('Date is required!'),

    // job_nature: yup.string().required('Job Nature is required!'),
    apply_link: yup.string().url(FORM_VALIDATION?.REQUIRED?.JOB?.APPLY_LINK),

    // content: yup.string().required('Content is required!'),
    // member_id: yup.object().nullable().required('Head member is required!'),

    // note: yup.string().required('Note is required!'),
    is_active: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.STATUS),
    image: yup.string().nullable().required(FORM_VALIDATION?.REQUIRED?.JOB?.JOB_PROFILE),
  });
  const defaultValues = {
    title: '',
    company_name: '',
    first_name: '',
    last_name: '',
    company_description: '',
    other_sector_name: '',
    other_job_type: '',
    other_qualification: '',
    other_job_timing: '',
    other_skill: '',
    sector_id: null,
    min_salary: '',
    max_salary: '',
    skills: [],
    description: '',
    content: '',
    job_types: [],
    experience: '',
    longitude: 0,
    latitude: 0,
    member_id: null,
    country_code: { code: 'IN', label: 'India', phone: '91' },
    phone_no: '',
    email: '',
    apply_before: null,
    job_nature: '',
    apply_link: '',
    location: '',
    qualification: null,
    job_timings: null,
    is_active: { id: 1, label: 'Active', value: 'active' },
    image: null as string | null,
  };
  const editDefaultValues = {
    title: '',
    company_name: '',
    first_name: '',
    last_name: '',
    company_description: '',
    other_sector_name: '',
    other_job_type: '',
    other_qualification: '',
    other_job_timing: '',
    other_skill: '',
    sector_id: null,
    min_salary: '',
    max_salary: '',
    skills: [],
    description: '',
    content: '',
    job_types: [],
    longitude: 0,
    latitude: 0,
    experience: '',
    member_id: null,
    country_code: { code: 'IN', label: 'India', phone: '91' },
    phone_no: '',
    email: '',
    apply_before: null,
    job_nature: '',
    apply_link: '',
    qualification: null,
    job_timings: null,
    location: '',
    is_active: { id: 1, label: 'Active', value: 'active' },
    image: null as string | null,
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
  } = methods;

  useEffect(() => {
    if (editJobRowId && formType === 'edit') {
      fetchJobById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editJobRowId, formType, memberList, jobSector, jobSkill, jobType]);

  const fetchInitialData = async () => {
    try {
      const [jobSectorRes, jobSkillRes, jobTypeRes, qualificationRes, memberRes] =
        await Promise.all([
          fetchJobSectorListApi({
            sortBy: [{ id: 'name', value: 'asc' }],
          }),
          fetchJobSkillListApi({
            sortBy: [{ id: 'name', value: 'asc' }],
          }),
          fetchJobTypeListApi({
            sortBy: [{ id: 'name', value: 'asc' }],
          }),
          fetchEducationListApi(),
          fetchMemberListApi({
            data: {
              filters: {
                is_active: '1',
              },
              sortBy: [{ id: 'first_name', value: 'asc' }],
            },
          }),
        ]);

      if (jobSectorRes?.status === 200) {
        setJobSector(jobSectorRes?.data?.data?.rows || []);
      }

      if (jobSkillRes?.status === 200) {
        const skillList = jobSkillRes?.data?.data?.rows.map((ad: any) => ({
          id: ad.id,
          label: ad.name,
        }));
        setJobSkill(skillList || []);
      }

      if (jobTypeRes?.status === 200) {
        const jobList = jobTypeRes?.data?.data?.rows.map((ad: any) => ({
          id: ad.id,
          label: ad.name,
        }));
        setJobType(jobList || []);
      }

      if (qualificationRes?.status === 200) {
        const qualificationsList = qualificationRes?.data?.data?.rows.map((ad: any) => ({
          id: ad.id,
          label: ad.name,
        }));
        setQualificationList(qualificationsList || []);
      }
      if (memberRes?.status === 200) {
        setMemberList(memberRes?.data?.data?.rows || []);
      }
    } catch (error) {
      console.error('Error while fetching initial data:', error);
    }
  };
  useEffect(() => {
    if (!hasFetchedInitialData.current) {
      fetchInitialData();
      hasFetchedInitialData.current = true;
    }
  }, []);
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const jobSkillList = data.skills?.map((ad: any) => ad.id) || [];
    const jobTypeList = data.job_types?.map((ad: any) => ad.id) || [];
    const Job = {
      ...data,
      member_id: data.member_id?.id,
      sector_id: data.sector_id?.id,
      longitude: data?.longitude,
      latitude: data?.latitude,
      other_sector_name: isOther ? data.other_sector_name : null,
      other_skill: isOtherSkill ? data.other_skill : null,
      other_job_type: isOtherJobType ? data.other_job_type : null,
      other_qualification: isOtherQualification ? data.other_qualification : null,
      other_job_timing: isOtherTime ? data.other_job_timing : null,
      qualification: data?.qualification?.id,
      first_name: data?.first_name,
      last_name: data?.last_name,
      company_description: data?.company_description,
      job_timings: data?.job_timings?.value,
      job_nature: data?.job_nature?.value,
      min_salary: data.min_salary,
      max_salary: data.max_salary,
      title: data.title,
      company_name: data.company_name,
      description: data.description,
      experience: data.experience,
      country_code: `+${data.country_code.phone}`,
      phone_no: parseInt(data.phone_no, 10),
      email: data.email,
      content: data.content,
      job_types: jobTypeList,
      skills: jobSkillList,
      is_recruiter: 1,
      image: data?.image,
      is_active: +data.is_active.id,
      ...(formType === 'edit' && editJobRowId && { id: editJobRowId }),
      ...(formType === 'edit' && { image: data?.image?.split('/').pop() }),
    };
    // API Call
    const response =
      formType === 'edit' ? await updateJobByIdApi({ Job }) : await addJobApi({ Job });

    if (response?.status === 200) {
      fetchJobList();
      openAddJobForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  const fetchJobById = useCallback(async () => {
    const response = await editJobByIdApi({ id: editJobRowId });
    if (response?.status === 200) {
      const headMember: any = memberList?.find(
        (member: any) => member.id === response?.data?.data?.member_id
      );
      setValue('member_id', headMember);
      const jobSectorId: any = jobSector?.find(
        (data: any) => data.id === response?.data?.data?.sector_id
      );
      if (jobSectorId?.name.toLowerCase() === OTHER_DATA.toLowerCase()) {
        setIsOther(true);
      }
      setValue('sector_id', jobSectorId);

      const skillIds = jobSkill?.filter((member: any) =>
        response?.data?.data?.job_skill_relations?.some(
          (relation: any) => relation.skill_id === member.id
        )
      );
      setValue('skills', skillIds);

      skillIds?.forEach((item: any) => {
        if (item?.label.toLowerCase() === OTHER_DATA.toLowerCase()) {
          setIsOtherSkill(true);
        }
      });

      const jobTime: any = JOB_TIMINGS?.find(
        (job: any) => job.value === response?.data?.data?.job_timings
      );
      if (jobTime?.label?.toLowerCase() === OTHER_DATA.toLowerCase()) {
        setIsOtherTime(true);
      }
      setValue('job_timings', jobTime);

      const jobNature: any = JOB_NATURE?.find(
        (job: any) => job.value === response?.data?.data?.job_nature
      );
      setValue('job_nature', jobNature);

      const skilType = jobType?.filter((member: any) =>
        response?.data?.data?.job_type_relations?.some(
          (relation: any) => relation.job_type_id === member.id
        )
      );

      skilType?.forEach((item: any) => {
        if (item?.label.toLowerCase() === OTHER_DATA.toLowerCase()) {
          setIsOtherJobType(true);
        }
      });
      const qualification: any = qualificationList?.find(
        (edu: any) => edu.id === response?.data?.data?.qualification
      );
      if (qualification?.label.toLowerCase() === OTHER_DATA.toLowerCase()) {
        setIsOtherQualification(true);
      }
      setValue('job_types', skilType);
      setValue('qualification', qualification ?? null);
      setValue('first_name', response?.data?.data?.first_name);
      setValue('last_name', response?.data?.data?.last_name);
      setValue('company_description', response?.data?.data?.company_description);
      setValue('title', response?.data?.data?.title);
      setValue('company_name', response?.data?.data?.company_name);
      setValue('min_salary', response?.data?.data?.min_salary);
      setValue('max_salary', response?.data?.data?.max_salary);
      setValue('description', response?.data?.data?.description);
      setValue('experience', response?.data?.data?.experience);
      // setValue('country_code', response?.data?.data?.country_code);
      setValue('apply_before', response?.data?.data?.apply_before);
      setValue('phone_no', response?.data?.data?.phone_no);
      setValue('email', response?.data?.data?.email);
      setValue('apply_link', response?.data?.data?.apply_link);
      setValue('content', response?.data?.data?.content);
      setValue('location', response?.data?.data?.location);
      setValue('longitude', response?.data?.data?.longitude);
      setValue('latitude', response?.data?.data?.latitude);
      setValue('image', response?.data?.data?.job_images[0]?.image);
      setValue('other_sector_name', response?.data?.data?.other_sector_name);
      setValue('other_skill', response?.data?.data?.other_skill);
      setValue('other_qualification', response?.data?.data?.other_qualification);
      setValue('other_job_type', response?.data?.data?.other_job_type);
      setValue('other_job_timing', response?.data?.data?.other_job_timing);

      const status = STATUS.find(
        (option: any) => option.id === response?.data?.data?.is_active.toString()
      );
      setValue('is_active', status || STATUS[1]);
    }
  }, [editJobRowId, memberList, setValue, jobSector, jobSkill, jobType, qualificationList]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Job Profile Image *
          </Typography>

          <RHFUploadAvatar
            name="image"
            maxSize={3145728}
            folder={FOLDER_NAME.JOB}
            onHandleDrop={(fileName: any, options) => {
              setValue('image', fileName, options);
            }}
            helperText
          />
        </Stack>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="title" label="Title" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={jobSector}
              fullWidth
              name="sector_id"
              label="Jod Sector"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => (option ? `${option.name} ` : '')}
              onChange={(_event, newValue: any) => {
                if (newValue?.name.toLowerCase() === OTHER_DATA.toLowerCase()) {
                  setValue('sector_id', newValue || null, { shouldValidate: true });
                  setIsOther(true);
                } else {
                  setIsOther(false);
                  setValue('sector_id', newValue || null, { shouldValidate: true });
                }
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option?.name}
                </li>
              )}
            />
          </Grid>
        </Grid>
        {isOther && (
          <Grid container spacing={3} mt={0}>
            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="other_sector_name" label="Other Sector Name" required />
            </Grid>
          </Grid>
        )}

        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={12}>
            <RHFTextField
              fullWidth
              multiline
              rows={4}
              name="description"
              label="Description"
              required
            />
          </Grid>
        </Grid>
        <Grid item xs={12} md={12} mt={3}>
          <RHMultiSelect
            fullWidth
            name="skills"
            required
            label="Job Skill"
            options={jobSkill}
            isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
            getOptionLabel={(option: any) => option?.title || option?.label}
            onChange={(_event, newValue: any) => {
              const hasOther = newValue?.some(
                (item: any) => item?.label?.toLowerCase() === OTHER_DATA.toLowerCase()
              );
              setValue('skills', newValue || null, { shouldValidate: true });
              setIsOtherSkill(hasOther);
            }}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {option.label}
              </li>
            )}
          />
        </Grid>
        {isOtherSkill && (
          <Grid container spacing={3} mt={0}>
            <Grid item xs={12} md={12}>
              <RHFTextField
                fullWidth
                multiline
                rows={4}
                name="other_skill"
                label="Other Skill"
                required
              />
            </Grid>
          </Grid>
        )}
        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={12}>
            <RHMultiSelect
              fullWidth
              name="job_types"
              label="Job Types"
              required
              options={jobType}
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.title || option?.label}
              onChange={(_event, newValue: any) => {
                const hasOther = newValue?.some(
                  (item: any) => item?.label?.toLowerCase() === OTHER_DATA.toLowerCase()
                );
                setValue('job_types', newValue || null, { shouldValidate: true });
                setIsOtherJobType(hasOther);
              }}
            />
          </Grid>
        </Grid>

        {isOtherJobType && (
          <Grid container spacing={3} mt={0}>
            <Grid item xs={12} md={12}>
              <RHFTextField fullWidth name="other_job_type" label="Other Job type" required />
            </Grid>
          </Grid>
        )}

        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="company_name" label="Company Name" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={memberList}
              fullWidth
              name="member_id"
              label="Head Member"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) =>
                option
                  ? `${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`
                  : ''
              }
              onChange={(_event, newValue: any) =>
                setValue('member_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {`${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`}
                </li>
              )}
            />
          </Grid>
        </Grid>
        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={12}>
            <RHFTextField
              fullWidth
              multiline
              rows={4}
              name="company_description"
              label="Company Description"
            />
          </Grid>
        </Grid>
        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="experience" label="Experience" type="number" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="qualification"
              label="Qualification"
              required
              options={qualificationList}
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.title || option?.label}
              onChange={(_event, newValue: any) => {
                if (newValue?.label.toLowerCase() === OTHER_DATA.toLowerCase()) {
                  setValue('qualification', newValue || null, { shouldValidate: true });
                  setIsOtherQualification(true);
                } else {
                  setValue('qualification', newValue || null, { shouldValidate: true });
                  setIsOtherQualification(false);
                }
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
        </Grid>

        {isOtherQualification && (
          <Grid container spacing={3} mt={0}>
            <Grid item xs={12} md={6}>
              <RHFTextField
                fullWidth
                name="other_qualification"
                label="Other Qualification"
                required
              />
            </Grid>
          </Grid>
        )}

        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="first_name" label="First Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="last_name" label="Last Name" required />
          </Grid>
        </Grid>

        <Grid item xs={12} md={12} mt={3}>
          <RHFTextField fullWidth rows={4} name="location" label="Location" multiline required />
        </Grid>
        <Grid
          item
          mb={2}
          xs={12}
          md={12}
          sx={{
            paddingTop: '30px !important',
          }}
        >
          <GoogleMapData
            onLocationChange={(loc) => {
              setValue('longitude', loc?.lng);
              setValue('latitude', loc?.lat);
            }}
          />
        </Grid>
        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={6}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
              <RHFAutocomplete
                type="country"
                options={countries}
                name="country_code"
                label="Code"
                required
                sx={{ width: { xs: '100%', sm: '30%' } }}
                getOptionLabel={(option: any) => `+${option.phone}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              />
              <RHFTextField
                fullWidth
                name="phone_no"
                label="Mobile No"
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
            <RHFTextField fullWidth name="email" label="Company Email" required />
          </Grid>
        </Grid>
        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={6}>
            <RHFDatePicker name="apply_before" label="Apply Before" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={JOB_NATURE}
              fullWidth
              name="job_nature"
              label="Job Nature"
              // required
              isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) => {
                setValue('job_nature', newValue || null, { shouldValidate: true });
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
        </Grid>

        <Grid container spacing={3} mt={0}>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={JOB_TIMINGS}
              fullWidth
              name="job_timings"
              label="Job Timing"
              // required
              isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) => {
                if (newValue?.label?.toLowerCase() === OTHER_DATA.toLowerCase()) {
                  setValue('job_timings', newValue || null, { shouldValidate: true });
                  setIsOtherTime(true);
                } else {
                  setValue('job_timings', newValue || null, { shouldValidate: true });
                  setIsOtherTime(false);
                }
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>

          {isOtherTime && (
            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="other_job_timing" label="Other Job Timing" required />
            </Grid>
          )}
        </Grid>
        <Grid item xs={12} md={6} mt={3}>
          <RHFTextField fullWidth name="apply_link" label="Apply Link" />
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={12} mt={1}>
            <Typography variant="caption" sx={{ mb: '4px', fontSize: '16px', padding: '4px' }}>
              Salary
            </Typography>
          </Grid>

          <Grid item xs={12} md={3}>
            <RHFTextField
              fullWidth
              name="min_salary"
              label="Min. Salary"
              InputProps={{
                endAdornment: (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    CTC
                  </Typography>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} md={3}>
            <RHFTextField
              fullWidth
              name="max_salary"
              label="Max. Salary"
              InputProps={{
                endAdornment: (
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    CTC
                  </Typography>
                ),
              }}
            />
          </Grid>
        </Grid>

        <Grid item xs={12} md={12} mt={3}>
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Content
          </Typography>
          <RHFEditor name="content" />
        </Grid>
        <Grid container spacing={3} mt={0} mb={3}>
          <Grid item xs={12} md={12}>
            <RHFAutocomplete
              options={STATUS}
              fullWidth
              name="is_active"
              label="Status"
              required
              isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
        </Grid>
        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Job' : 'Edit Job'}
          </Button>
          <Button variant="outlined" onClick={() => openAddJobForm.onFalse()}>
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
