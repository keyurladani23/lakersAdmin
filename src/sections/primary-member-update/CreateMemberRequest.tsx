import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { addMemberRequestApi } from 'src/api/member-request';
import { editMemberApi, updatePrimaryMemberApi } from 'src/api/member';

import { Grid, Stack, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';

import { countries } from 'src/utils/countries';
import { FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchMemberRequestList: any;
  openPrimaryMemberForm: any;
  editMemberRequestRowId: string | number | any;
  setFormType: any;
  surnameList: any;
}

const CreateMemberRequest = ({
  formType,
  setFormType,
  fetchMemberRequestList,
  openPrimaryMemberForm,
  editMemberRequestRowId,
  surnameList,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [MemberRequestList] = useState<any>([]);
  const openNoteForm = useBoolean();
  const { handleCallListApi } = useTreeDataStore();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    member_number: yup.string().nullable(),
    first_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.FIRST_NAME),
    middle_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.MIDDLE_NAME),
    surname: yup
      .object()
      .nullable()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION?.REQUIRED?.SURNAME),
    mobile_number: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^\d{10}$/, 'Phone number must be 10 digits'),
    country_code: yup.object().nullable(),
  });

  // Form defaultValues
  const defaultValues = {
    member_number: '',
    first_name: '',
    middle_name: '',
    surname: '',
    mobile_number: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues,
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
    //   openNoteForm.onTrue();
    //   return;
    // }
    const requestedData = {
      ...data,
      mobile_number: +data.mobile_number,
      country_code: data?.country_code?.phone ? `+${data?.country_code?.phone}` : null,
      surname: data.surname.name,
      surname_id: data?.surname?.id ?? null,
      // eslint-disable-next-line no-unsafe-optional-chaining
    };

    if (formType !== 'edit') {
      const response = await addMemberRequestApi({ requestedData });
      if (response?.status === 200) {
        handleCallListApi(fetchMemberRequestList);
        openPrimaryMemberForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const memberdata = {
        ...data,
        mobile_number: +data.mobile_number,
        country_code: data?.country_code?.phone ? `+${data?.country_code?.phone}` : null,
        surname: data.surname.name,
        surname_id: data?.surname?.id ?? null,
        id: editMemberRequestRowId,
      };
      const response = await updatePrimaryMemberApi({ memberdata });
      if (response?.status === 200) {
        handleCallListApi(fetchMemberRequestList);
        openPrimaryMemberForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // Member get by id
  const fetchMemberRequestDetailsById = useCallback(async () => {
    const response = await editMemberApi({ id: editMemberRequestRowId });
    if (response?.status === 200) {
      const memberData = response?.data?.data;
      setValue('member_number', memberData?.member_number);
      setValue('first_name', memberData?.first_name);
      setValue('middle_name', memberData?.middle_name);
      setValue('mobile_number', memberData?.mobile_number);

      const surname: any = surnameList?.find((edu: any) => edu?.id === memberData?.surname_id);
      setValue('surname', surname);
    }
  }, [editMemberRequestRowId, setValue, surnameList]);

  useEffect(() => {
    if (editMemberRequestRowId && formType === 'edit') {
      fetchMemberRequestDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMemberRequestRowId, formType, MemberRequestList]);

  useEffect(() => {
    if (editMemberRequestRowId && formType === 'edit') {
      fetchMemberRequestDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMemberRequestRowId, formType]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField
              fullWidth
              name="member_number"
              label="Member Number"
              type="number"
              disabled
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="first_name" label="First Name" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="middle_name" label="Last Name" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={[...surnameList].sort((a: any, b: any) => a.name.localeCompare(b.name))}
              fullWidth
              name="surname"
              label="Surname"
              required
              isOptionEqualToValue={(option: any, value: any) => option.name === value.name}
              getOptionLabel={(option: any) => option?.name || ''}
              onChange={(_event, newValue: any) =>
                setValue('surname', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.name}
                </li>
              )}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
              <RHFAutocomplete
                type="country"
                options={countries}
                name="country_code"
                label="Country Code"
                getOptionLabel={(option: any) => `+${option.phone}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                // value={countries.find(c => c.phone === (watch('country_code') as unknown as string)) || null}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              />
              <RHFTextField fullWidth name="mobile_number" type="number" label="Mobile No" />
            </Stack>
          </Grid>
        </Grid>
        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            Edit Member
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openPrimaryMemberForm.onFalse();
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

export default CreateMemberRequest;
