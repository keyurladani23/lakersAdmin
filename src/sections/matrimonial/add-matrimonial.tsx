import dayjs from 'dayjs';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState, useEffect, useCallback } from 'react';

import { getJsonDataApi } from 'src/api/util';
import { fetchMemberListApi } from 'src/api/member';
import { addMatrimonialApi, editMatrimonialApi, updateMatrimonialApi } from 'src/api/matrimonial';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { countries } from 'src/utils/countries';
import { STATUS, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

// import MDDropzone from 'src/components/file-dropZone/image';
import MDDropzone from 'src/components/multi-upload/multi-upload';
import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import FormProvider, {
  RHFCheckbox,
  RHFTextField,
  RHFRadioGroup,
  RHFAutocomplete,
} from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchMatrimonialList: any;
  openMatrimonialForm: any;
  editMatrimonialRowId?: string | number | any;
}
export const AddMatrimonial = ({
  formType,
  fetchMatrimonialList,
  openMatrimonialForm,
  editMatrimonialRowId,
}: Type) => {
  const [memberList, setMemberList] = useState([]);
  const [maritalStatusList, setMaritalStatusList] = useState<{ label: string; id: number }[]>([]);
  const [FileName, setFileName] = useState<string | null>(null);
  // const [FileName, setFileName] = useState<[] | null | undefined>([]);
  const openNoteForm = useBoolean();
  const validationSchema = yup.object().shape({
    full_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.FULL_NAME),
    phone: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.MOBILE_NUMBER)
      .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.MOBILE_NUMBER),
    country_code: yup.object().required(FORM_VALIDATION?.REQUIRED?.COUNTRY_CODE),
    birth_date: yup.string().required(FORM_VALIDATION?.REQUIRED?.DATE_OF_BIRTH),
    marital_status: yup.string().required(FORM_VALIDATION?.REQUIRED?.MARITAL_STATUS),
    gender: yup.string().required(FORM_VALIDATION?.REQUIRED?.GENDER),
    email: yup
      .string()
      .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .required(FORM_VALIDATION?.REQUIRED?.EMAIL),
    member_id: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER),
    // note: yup.string().required(FORM_VALIDATION?.REQUIRED?.NOTE),
    address: yup.string().required(FORM_VALIDATION?.REQUIRED?.ADDRESS),
    height: yup.string().required(FORM_VALIDATION?.REQUIRED?.HEIGHT),
    weight: yup.string().required(FORM_VALIDATION?.REQUIRED?.WEIGHT),
    // caste: yup.string().required(FORM_VALIDATION?.REQUIRED?.CASTE),
    native_place: yup.string().required(FORM_VALIDATION?.REQUIRED?.NATIV_PLACE),
    birth_place: yup.string().required(FORM_VALIDATION?.REQUIRED?.BIRTH_PLACE),
    is_active: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.STATUS),
    matrimonial_image: yup.string().nullable().required(FORM_VALIDATION?.REQUIRED?.PROFILE_IMAGE),
    matrimonial_document: yup.string().nullable().required(FORM_VALIDATION?.REQUIRED?.DOCUMENT),
  });

  const defaultValues = {
    full_name: '',
    birth_date: '',
    marital_status: '',
    phone: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
    gender: '',
    email: '',
    native_place: '',
    birth_place: '',
    member_id: null,
    is_active: { id: 1, label: 'Active', value: 'active' },
    matrimonial_image: null as string | null,
    matrimonial_document: null as string | null,
    note: '',
    height: '',
    weight: '',
    // caste: '',
    address: '',
    is_verified: 0,
  };
  const editDefaultValues = {
    full_name: '',
    birth_date: '',
    phone: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
    marital_status: '',
    gender: '',
    email: '',
    native_place: '',
    birth_place: '',
    member_id: null,
    is_active: { id: 0, label: 'Inactive', value: 'inactive' },
    matrimonial_image: null,
    matrimonial_document: null,
    height: '',
    weight: '',
    // caste: '',
    address: '',
    is_verified: 0,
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
    watch,
    setValue,
  } = methods;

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

  const fetchMaritalStatusList = async () => {
    const response = await getJsonDataApi();

    if (response?.status === 200) {
      const maritalStatus = response?.data?.data?.matrimonialMaritalStatusData?.map(
        (data: any) => ({
          label: data.label,
          id: data?.id,
        })
      );
      setMaritalStatusList(maritalStatus);
    }
  };

  useEffect(() => {
    fetchMemberMainList();
    fetchMaritalStatusList();
  }, []);

  useEffect(() => {
    if (editMatrimonialRowId && formType === 'edit') {
      fetchMatrimonialDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMatrimonialRowId, formType, memberList]);

  // fetch matrimonial details by id and edit matrimonial
  const fetchMatrimonialDetailsById = useCallback(async () => {
    const response = await editMatrimonialApi({ id: editMatrimonialRowId });
    if (response?.status === 200) {
      const matrimonialDocuments = response?.data?.data?.matrimonial_documents || [];
      const imageDoc = matrimonialDocuments.find((doc: any) => doc?.type === 'Image');
      const fileDoc = matrimonialDocuments.find((doc: any) => doc?.type === 'Document');
      setValue('matrimonial_image', imageDoc?.image || '');
      setValue('matrimonial_document', fileDoc?.image || '');
      setFileName(fileDoc?.image || '');
      setValue('full_name', response?.data?.data?.full_name);
      const countryCode: any = countries?.find(
        (country: any) => `+${country.phone}` === response?.data?.data?.country_code
      );
      setValue('country_code', countryCode);
      // setValue('country_code', response?.data?.data?.country_code);
      setValue('phone', response?.data?.data?.phone);
      setValue('email', response?.data?.data?.email);
      setValue('address', response?.data?.data?.address);
      setValue('height', response?.data?.data?.height);
      setValue('weight', response?.data?.data?.weight);
      // setValue('caste', response?.data?.data?.caste);
      setValue('native_place', response?.data?.data?.native_place);
      setValue('birth_place', response?.data?.data?.birth_place);
      setValue('birth_date', response?.data?.data?.birth_date);
      const maritalValue = maritalStatusList.find(
        (option) =>
          (option as { label: string }).label.toLowerCase() ===
          response?.data?.data?.marital_status.toLowerCase()
      );
      setValue('marital_status', (maritalValue as { label: string })?.label || '');
      setValue('gender', response?.data?.data?.gender);

      const findMember = memberList?.find(
        (member: any) => member.id === response?.data?.data?.member_id
      );
      setValue('member_id', findMember || null);
      const status = STATUS.find(
        (option: any) => option.id === response?.data?.data?.is_active.toString()
      );
      setValue('is_active', status || STATUS[1]);
      setValue('is_verified', response?.data?.data?.is_verified || 0);
    }
  }, [editMatrimonialRowId, setValue, memberList, maritalStatusList]);

  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const formattedBirthDate = data.birth_date ? dayjs(data.birth_date).format('YYYY-MM-DD') : null;
    const Matrimonial = {
      ...data,
      marital_status: data.marital_status,
      gender: data.gender,
      // birth_date: dayjs(data.birth_date).format('DD-MM-YYYY'),
      birth_date: formattedBirthDate,
      full_name: data.full_name,
      country_code: `+${data.country_code.phone}`,
      phone: data?.phone,
      email: data.email,
      height: data.height,
      weight: data.weight,
      // caste: data.caste,
      native_place: data.native_place,
      birth_place: data.birth_place,
      is_verified: data.is_verified ? 1 : 0,
      member_id: data.member_id?.id || null,
      is_active: +data.is_active.id,
      note: data.note,
      address: data.address,
      matrimonial_image:
        formType === 'edit' ? data.matrimonial_image.split('/').pop() : data.matrimonial_image,
      matrimonial_document:
        formType === 'edit'
          ? data.matrimonial_document.split('/').pop()
          : data.matrimonial_document,
      ...(editMatrimonialRowId && { id: editMatrimonialRowId }),
    };
    // API Call
    const response =
      formType === 'edit'
        ? await updateMatrimonialApi({ Matrimonial })
        : await addMatrimonialApi({ Matrimonial });

    if (response?.status === 200) {
      fetchMatrimonialList();
      openMatrimonialForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Profile Image *
          </Typography>
          {/* <RHFUploader
          name="image"
          required
          folderName="Admins"
          // onUpload={(file) => {
          //   setValue('image', file, { shouldValidate: true });
          // }}
        /> */}

          <RHFUploadAvatar
            name="matrimonial_image"
            maxSize={3145728}
            folder={FOLDER_NAME.MATRIMONIALS}
            onHandleDrop={(fileName: any, options) => {
              setValue('matrimonial_image', fileName, options);
            }}
            helperText
          />
        </Stack>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="full_name" label="Full Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFDatePicker
              fullWidth
              name="birth_date"
              label="Date of Birth"
              required
              disableFuture
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={maritalStatusList}
              fullWidth
              required
              name="marital_status"
              label="Marital Status"
              isOptionEqualToValue={(option: any, label: any) => option.label === label}
              getOptionLabel={(option: any) =>
                typeof option === 'string' ? option : option?.label
              }
              onChange={(_event, newValue: any) => {
                setValue('marital_status', newValue?.label || '', { shouldValidate: true });
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.label}>
                  {option.label}
                </li>
              )}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFRadioGroup
              row
              name="gender"
              label="Gender"
              required
              spacing={2}
              options={[
                {
                  label: 'Male',
                  value: 'Male',
                },
                {
                  label: 'Female',
                  value: 'Female',
                },
              ]}
            />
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
                getOptionLabel={(option: any) => `+${option.phone}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              />
              <RHFTextField
                fullWidth
                name="phone"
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
            <RHFTextField fullWidth name="email" label="Email" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="height" label="Height (Cm)" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="weight" label="Weight (Kg)" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="native_place" label="Native Place" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="birth_place" label="Birth Place" required />
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="address" label="Address" rows={4} multiline required />
          </Grid>
          {/* <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="caste" label="Caste" required />
          </Grid> */}
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={memberList}
              fullWidth
              name="member_id"
              label="Head Member"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) =>
                setValue('member_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
          {/* <Grid item xs={12} md={12}>
          <RHFTextField fullWidth name="note" label="Note" rows={4} multiline required />
        </Grid> */}
          <Grid item xs={12} md={6}>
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

          {/* <Grid item xs={6} md={3.7} ml="16px">
            <RHFTextField fullWidth name="mobile_number" label="Mobile No" required />
          </Grid> */}
          {/* {formType === 'add' && ( */}

          <Grid item xs={12} md={12}>
            <Typography variant="h6">Upload Bio Data *</Typography>
          </Grid>
          <Grid item xs={12} md={12}>
            {/* <MDDropzone
              name="matrimonial_document"
              maxSize={5 * 1024 * 1024}
              fileName={FileName}
              folder="Documents"
              onHandleDrop={(fileName: any) => {
                setValue('matrimonial_document', fileName, { shouldValidate: true });
              }}
              error={!!methods.formState.errors?.matrimonial_document}
              helperText={methods.formState.errors?.matrimonial_document?.message}
            /> */}
            <MDDropzone
              folder={FOLDER_NAME.DOCUMENTS}
              name="matrimonial_document"
              fileName={FileName}
              onHandleDrop={(fileName: any) => {
                setValue('matrimonial_document', fileName, { shouldValidate: true });
              }}
              error={!!methods.formState.errors?.matrimonial_document}
              helperText={methods.formState.errors?.matrimonial_document?.message}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFCheckbox
              name="is_verified"
              label="This Matrimonial is verified."
              checked={watch('is_verified') === 1}
              onChange={(_, checked) =>
                setValue('is_verified', checked ? 1 : 0, { shouldValidate: true })
              }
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
            {formType === 'add' ? 'Add Matrimonial' : 'Edit Matrimonial'}
          </Button>
          <Button variant="outlined" onClick={() => openMatrimonialForm.onFalse()}>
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
