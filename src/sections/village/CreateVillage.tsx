import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { useEffect, useCallback } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';

import { addVillageApi, updateVillageApi, getVillageByIdApi } from 'src/api/location';

import { Grid, Stack, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchVillageList: any;
  openVillageForm: any;
  editVillageRowId: string | number | any;
  setFormType: any;
  talukaList: any;
}

const CreateVillage = ({
  formType,
  setFormType,
  fetchVillageList,
  openVillageForm,
  editVillageRowId,
  talukaList,
}: Type) => {
  const openNoteForm = useBoolean();
  //  Validation Schema
  const validationSchema = yup.object().shape({
    name: yup.string().required(FORM_VALIDATION?.REQUIRED?.VILLAGE_NAME),
    parent_id: yup.object().required(FORM_VALIDATION?.REQUIRED?.TALUKA_NAME),
    is_active: yup.object().required(FORM_VALIDATION?.REQUIRED?.STATUS),
  });

  // Form defaultValues
  const defaultValues = {
    name: '',
    parent_id: null,
    is_active: { id: 1, label: 'Active' },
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
    const districtData = {
      ...data,
      name: data?.name,
      is_active: +data.is_active.id,
      parent_id: +data.parent_id.id,
    };

    if (formType !== 'edit') {
      const response = await addVillageApi({ districtData });

      if (response?.status === 200) {
        fetchVillageList({});
        openVillageForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const updateData = {
        ...data,
        name: data?.name,
        is_active: +data.is_active.id,
        parent_id: +data.parent_id.id,
        id: editVillageRowId,
      };

      const response = await updateVillageApi({ updateData });
      if (response?.status === 200) {
        fetchVillageList({});
        openVillageForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // village get by id
  const fetchTalukaById = useCallback(async () => {
    const response = await getVillageByIdApi({ id: editVillageRowId });

    if (response?.status === 200) {
      setValue('name', response?.data?.data?.name);

      const status: any = STATUS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );

      const talukas: any = talukaList?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.taluka_id
      );
      setValue('is_active', status);
      setValue('parent_id', talukas);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editVillageRowId, setValue]);

  useEffect(() => {
    if (editVillageRowId && formType === 'edit') {
      fetchTalukaById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editVillageRowId, formType]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={12}>
            <RHFAutocomplete
              fullWidth
              name="parent_id"
              label="Select Taluka"
              options={talukaList}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) => setValue('parent_id', newValue || '')}
              required
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="Village Name" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={STATUS}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(_event, newValue: any) =>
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
          >
            {formType === 'add' ? 'Add Village' : 'Edit Village'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openVillageForm.onFalse();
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

export default CreateVillage;
