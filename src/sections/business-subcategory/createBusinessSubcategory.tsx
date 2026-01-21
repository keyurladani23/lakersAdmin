import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import {
  addBusinessSubcategoryApi,
  editBusinessSubCategoryApi,
  updateBusinessSubcategoryApi,
  fetchBusinessCategoriesListApi,
} from 'src/api/businessSubcategory';

import { Grid, Stack, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchBusinessSubcategoryList: any;
  openBusinessSubcategoryForm: any;
  editBusinessSubcategoryRowId: string | number | any;
  setFormType: any;
}

const CreateBusinessSubcategory = ({
  formType,
  setFormType,
  fetchBusinessSubcategoryList,
  openBusinessSubcategoryForm,
  editBusinessSubcategoryRowId,
}: Type) => {
  const [businessCategories, setBusinessCategoriesList] = useState<any>([]);
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    name: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.BUSINESS_SUBCATEGORY?.NAME)
      .required(FORM_VALIDATION?.REQUIRED?.BUSINESS_SUBCATEGORY?.NAME),
    category_id: yup
      .object()
      .required(FORM_VALIDATION?.REQUIRED?.BUSINESS_SUBCATEGORY?.BUSINESS_CATEGORY),
    is_active: yup.object().required(FORM_VALIDATION?.REQUIRED?.STATUS),
  });

  // Form defaultValues
  const defaultValues = {
    name: '',
    category_id: null,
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

  // fetch Categories  List
  const fetchCategoryListData = useCallback(async () => {
    const response = await fetchBusinessCategoriesListApi();

    if (response.status === 200) {
      setBusinessCategoriesList(response?.data?.data?.rows);
    }
  }, []);

  useEffect(() => {
    fetchCategoryListData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const businessSubcategoryAddData = {
      ...data,
      name: data?.name,
      category_id: data?.category_id?.id,
      is_active: +data.is_active.id,
    };

    if (formType !== 'edit') {
      const response = await addBusinessSubcategoryApi({ businessSubcategoryAddData });

      if (response?.status === 200) {
        fetchBusinessSubcategoryList({});
        openBusinessSubcategoryForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const updateData = {
        ...data,
        name: data?.name,
        category_id: data?.category_id?.id,
        is_active: +data.is_active.id,
        id: editBusinessSubcategoryRowId,
      };

      const response = await updateBusinessSubcategoryApi({ updateData });
      if (response?.status === 200) {
        fetchBusinessSubcategoryList({});
        openBusinessSubcategoryForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });
  // Business get by id

  const fetchBusinessSubcategoryDetailsById = useCallback(async () => {
    const response = await editBusinessSubCategoryApi({ id: editBusinessSubcategoryRowId });

    if (response?.status === 200) {
      setValue('name', response?.data?.data?.name);

      const findCategories = businessCategories?.find(
        (role: any) => role.id === response?.data?.data?.category_id
      );

      setValue('category_id', findCategories);

      const status: any = STATUS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editBusinessSubcategoryRowId, setValue, businessCategories]);

  useEffect(() => {
    if (editBusinessSubcategoryRowId && formType === 'edit') {
      fetchBusinessSubcategoryDetailsById();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editBusinessSubcategoryRowId, formType, businessCategories]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="Business Subcategory Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="category_id"
              label="Business Category Name"
              options={businessCategories}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => `${option.name}`}
              onChange={(_event, newValue: any) =>
                setValue('category_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {`${option.name} `}
                </li>
              )}
              required
            />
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
            {formType === 'add' ? 'Add Business Subcategory' : 'Edit Business Subcategory'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openBusinessSubcategoryForm.onFalse();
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

export default CreateBusinessSubcategory;
