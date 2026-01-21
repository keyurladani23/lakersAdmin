import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { addAdminApi, editAdminApi, updateAdminApi } from 'src/api/admin';

import { Grid, Stack, Button, IconButton, InputAdornment } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { countries } from 'src/utils/countries';
import { FORM_VALIDATION } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
// import RHFUploader from 'src/components/hook-form/rhf-uploader';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchAdminList: any;
  openAdminForm: any;
  editAdminRowId: string | number | any;
}

const statusOptions = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];
const CreateAdmin = ({ formType, fetchAdminList, openAdminForm, editAdminRowId }: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    first_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.FIRST_NAME),
    last_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.LAST_NAME),
    email: yup
      .string()
      .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .required(FORM_VALIDATION?.REQUIRED?.EMAIL),
    country_code: yup.object().required(FORM_VALIDATION?.REQUIRED?.COUNTRY_CODE),
    mobile_number: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.MOBILE_NUMBER)
      .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.MOBILE_NUMBER),
    password: yup.string().when('$formType', {
      is: 'add',
      then: (schema) =>
        schema
          .required(FORM_VALIDATION?.REQUIRED?.PASSWORD)
          .min(6, FORM_VALIDATION?.REQUIRED?.RANGE?.PASSWORD),
      otherwise: (schema) => schema.notRequired(),
    }),
    confirm_password: yup.string().when('$formType', {
      is: 'add',
      then: (schema) =>
        schema
          .required(FORM_VALIDATION?.REQUIRED?.CONFIRM_PASSWORD)
          .oneOf([yup.ref('password')], FORM_VALIDATION?.REQUIRED?.MATCH?.PASSWORD),
      otherwise: (schema) => schema.notRequired(),
    }),
    is_active: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION?.REQUIRED?.STATUS),
  });

  // Form defaultValues
  const defaultValues = {
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: '',
    password: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
    is_active: { id: 1, label: 'Active' },
  };
  const editDefaultValues = {
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
    is_active: { id: 1, label: 'Active' },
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

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   // openNoteForm.onTrue();
    //   return;
    // }
    const admindata = {
      ...data,
      country_code: `+${data.country_code.phone}`,
      is_active: +data.is_active.id,
      mobile_number: +data.mobile_number,
      ...(formType === 'edit' && { id: editAdminRowId }),
      ...(formType === 'edit' && { image: data?.image.split('/').pop() }),
    };
    if (formType !== 'edit') {
      const response = await addAdminApi({ admindata });
      if (response?.status === 200) {
        fetchAdminList();
        openAdminForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const response = await updateAdminApi({ admindata });
      if (response?.status === 200) {
        fetchAdminList();
        openAdminForm.onFalse();
        // openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // admin get by id
  const fetchAdmindetailsById = useCallback(async () => {
    const response = await editAdminApi({ id: editAdminRowId });
    if (response?.status === 200) {
      setValue('first_name', response?.data?.data?.first_name);
      setValue('last_name', response?.data?.data?.last_name);
      setValue('email', response?.data?.data?.email);
      setValue('mobile_number', response?.data?.data?.mobile_number);
      const countryCode: any = countries?.find(
        (country: any) => `+${country.phone}` === response?.data?.data?.country_code
      );
      setValue('country_code', countryCode);
      const status: any = statusOptions?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
    }
  }, [editAdminRowId, setValue]);

  useEffect(() => {
    if (editAdminRowId && formType === 'edit') {
      fetchAdmindetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editAdminRowId, formType]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        {/* <Stack justifyContent="start" mb="20px" pl="8px">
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

        {/* <RHFUploadAvatar
            name="image"
            maxSize={3145728}
            folder={FOLDER_NAME.ADMIN}
            onHandleDrop={(fileName: any, options) => {
              setValue('image', fileName, options);
            }}
            helperText
          />
        </Stack> */}
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="first_name" label="First Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="last_name" label="Last Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="email" label="Email" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
              {/* <RHFAutocomplete
                type="country"
                options={countries}
                name="country_code"
                label="Country Code"
                required
                getOptionLabel={(option: any) => `+${option.phone}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                // value={countries.find(c => c.phone === (watch('country_code') as unknown as string)) || null}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              /> */}
              <RHFTextField
                fullWidth
                name="mobile_number"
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
          {formType === 'add' && (
            <Grid item xs={12} md={6}>
              {/* <RHFTextField fullWidth name="password" label="Password" required /> */}
              <RHFTextField
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        <Iconify icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          )}
          {formType === 'add' && (
            <Grid item xs={12} md={6}>
              {/* <RHFTextField fullWidth name="confirm_password" label="Confirm Password" required /> */}
              <RHFTextField
                name="confirm_password"
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                      >
                        <Iconify
                          icon={showConfirmPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                        />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
          )}
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={statusOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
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
            {formType === 'add' ? 'Add Admin' : 'Edit Admin'}
          </Button>
          <Button variant="outlined" onClick={() => openAdminForm.onFalse()}>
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

export default CreateAdmin;
