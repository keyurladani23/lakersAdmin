import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import {
  addMemberRequestApi,
  editMemberRequestApi,
  updateMemberRequestApi,
} from 'src/api/member-request';

import { Grid, Stack, Button } from '@mui/material';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';

import { FORM_VALIDATION, MEMBER_REQUEST_STATUS } from 'src/utils/constants';

import ListboxComponent from 'src/components/hook-form/customeScrollList';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchMemberRequestList: any;
  openMemberRequestForm: any;
  editMemberRequestRowId: string | number | any;
  setFormType: any;
  villageList: any;
}

const CreateMemberRequest = ({
  formType,
  setFormType,
  fetchMemberRequestList,
  openMemberRequestForm,
  editMemberRequestRowId,
  villageList,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [MemberRequestList] = useState<any>([]);
  const openNoteForm = useBoolean();
  const [inputValue, setInputValue] = useState<string>();
  const { handleCallListApi } = useTreeDataStore();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    member_number: yup.string().nullable(),
    native_village: yup.object().required(FORM_VALIDATION?.REQUIRED?.NATIVE_VILLAGE),
    full_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.FULL_NAME),
    mobile_number: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^\d{10}$/, 'Phone number must be 10 digits'),
    status: yup.object().required(FORM_VALIDATION?.REQUIRED?.STATUS),
  });

  // Form defaultValues
  const defaultValues = {
    member_number: '',
    native_village: null,
    full_name: '',
    mobile_number: '',
    status: { id: '0', label: 'Pending' },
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
      native_village: data?.native_village?.name,
      member_number: data?.member_number === '0' ? null : Number(data?.member_number),
      full_name: data?.full_name,
      mobile_number: data?.mobile_number,
      // eslint-disable-next-line no-unsafe-optional-chaining
      status: +data?.status?.id,
    };

    if (formType !== 'edit') {
      const response = await addMemberRequestApi({ requestedData });
      if (response?.status === 200) {
        handleCallListApi(fetchMemberRequestList);
        openMemberRequestForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const updatedData = {
        ...data,
        native_village: data?.native_village?.name,
        member_number: data?.member_number,
        full_name: data?.full_name,
        mobile_number: data?.mobile_number,
        status: +data.status.id,
        id: editMemberRequestRowId,
      };
      const response = await updateMemberRequestApi({ updatedData });
      if (response?.status === 200) {
        handleCallListApi(fetchMemberRequestList);
        openMemberRequestForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // Member request get by id
  const fetchMemberRequestDetailsById = useCallback(async () => {
    const response = await editMemberRequestApi({ id: editMemberRequestRowId });
    if (response?.status === 200) {
      setValue('native_village', response?.data?.data?.native_village);
      setValue('full_name', response?.data?.data?.full_name);
      setValue('member_number', response?.data?.data?.member_number);
      setValue('mobile_number', response?.data?.data?.mobile_number);

      const findVillage = villageList?.find(
        (village: any) => village.name === response?.data?.data?.native_village
      );
      setValue('native_village', findVillage);
      const status: any = MEMBER_REQUEST_STATUS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.status
      );
      setValue('status', status);
    }
  }, [editMemberRequestRowId, setValue, villageList]);

  useEffect(() => {
    if (editMemberRequestRowId && formType === 'edit') {
      fetchMemberRequestDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMemberRequestRowId, formType, MemberRequestList]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="member_number" label="Member Number" type="number" />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="full_name" label="Full Name" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={villageList}
              fullWidth
              name="native_village"
              label="Native Village"
              required
              inputValue={inputValue}
              onInputChange={(_, value) => setInputValue(value)}
              ListboxComponent={ListboxComponent}
              isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
              getOptionLabel={(option: any) => option?.name || ''}
              onChange={(_, newValue: any) => {
                setValue('native_village', newValue || null, { shouldValidate: true });
                setInputValue('');
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.id} style={{ display: 'flex', alignItems: 'center' }}>
                  {option.name}
                  <ArrowRightAltIcon />
                  {option?.taluka?.name}
                  <ArrowRightAltIcon />
                  {option?.district?.name}
                </li>
              )}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField
              fullWidth
              name="mobile_number"
              label="Mobile Number"
              type="number"
              required
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="status"
              label="Status"
              options={MEMBER_REQUEST_STATUS}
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
            {formType === 'add' ? 'Add Member Request' : 'Edit Member Request'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openMemberRequestForm.onFalse();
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
