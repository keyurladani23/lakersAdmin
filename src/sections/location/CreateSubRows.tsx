import * as yup from 'yup';
import { useEffect } from 'react';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { updateDistrictApi, getDistrictByIdApi } from 'src/api/location';

import { Grid, Stack, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchDistrictList: any;
  openAddForm: any;
  editDistrictRowId: string | number | any;
}

const statusOptions = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];
const CreateSubRows = ({ formType, fetchDistrictList, openAddForm, editDistrictRowId }: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const openNoteForm = useBoolean();

  const validationSchema = yup.object().shape({
    name: yup.string().required(FORM_VALIDATION.REQUIRED.NAME),
    is_active: yup.object().required(FORM_VALIDATION.REQUIRED.STATUS),
  });

  // Form defaultValues
  const defaultValues = {
    name: '',
    is_active: { id: 1, label: 'Active' },
    parent_id: null,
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
      is_active: +data.is_active.id,
      ...(formType === 'edit' && { id: editDistrictRowId }),
    };

    const response = await updateDistrictApi({ districtData });

    if (response?.status === 200) {
      fetchDistrictList();
      openAddForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  const getLocationById = async () => {
    const response = await getDistrictByIdApi({ id: editDistrictRowId });

    if (response?.status === 200) {
      setValue('name', response?.data?.data?.name);
      setValue(
        'is_active',
        response?.data?.data?.is_active === 1
          ? { id: '1', label: 'Active' }
          : { id: '0', label: 'Inactive' }
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  };

  useEffect(() => {
    getLocationById();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="District Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={statusOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) => setValue('is_active', newValue || '')}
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
            // onClick={() => openAddForm.onTrue()}
          >
            Edit District
          </Button>
          <Button variant="outlined" onClick={() => openAddForm.onFalse()}>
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

export default CreateSubRows;
