import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState, useEffect, useCallback } from 'react';

import { addSchemeApi, editSchemeApi, updateSchemeApi } from 'src/api/scheme';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { STATUS, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import MDDropzone from 'src/components/multi-upload/multi-upload';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

interface Type {
  formType: string;
  fetchSchemeList: any;
  openSchemeForm: any;
  editSchemeRowId?: string | number | any;
}

export const AddScheme = ({ formType, fetchSchemeList, openSchemeForm, editSchemeRowId }: Type) => {
  const [FileName, setFileName] = useState<string | null>(null);

  const validationSchema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.TITLE)
      .required(FORM_VALIDATION?.REQUIRED?.TITLE),
    content: yup.string(),
    documents: yup.string().nullable(),
    is_active: yup.object().nullable(),
  });

  const defaultValues = {
    title: '',
    content: '',
    documents: null as string | null,
    is_active: { id: 1, label: 'Active', value: 'active' },
  };

  const editDefaultValues = {
    title: '',
    content: '',
    documents: null,
    is_active: { id: 0, label: 'Inactive', value: 'inactive' },
  };

  const methods = useForm({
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
    if (editSchemeRowId && formType === 'edit') {
      fetchSchemeDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editSchemeRowId, formType]);

  // fetch scheme details by id and edit scheme
  const fetchSchemeDetailsById = useCallback(async () => {
    const response = await editSchemeApi({ id: editSchemeRowId });
    if (response?.status === 200) {
      setValue('title', response?.data?.data?.title || '');
      setValue('content', response?.data?.data?.content || '');
      setValue('documents', response?.data?.data?.documents[0]?.image || '');
      setFileName(response?.data?.data?.documents[0]?.image || '');

      const status = STATUS.find(
        (option: any) => option.id === response?.data?.data?.is_active.toString()
      );
      setValue('is_active', status || STATUS[1]);
    }
  }, [editSchemeRowId, setValue]);

  const onSubmit = handleSubmit(async (data: any) => {
    const schemeData = {
      ...data,
      title: data.title || '',
      content: data.content || '',
      is_active: +data.is_active.id,
      documents:
        formType === 'edit' ? data.documents?.split('/').pop() || data.documents : data.documents,
      ...(editSchemeRowId && { id: editSchemeRowId }),
    };

    // API Call
    const response =
      formType === 'edit'
        ? await updateSchemeApi({ schemeData })
        : await addSchemeApi({ schemeData });

    if (response?.status === 200) {
      fetchSchemeList();
      openSchemeForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  return (
    <FormProvider methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3} sx={{ p: 1 }}>
        <Grid item xs={12} md={12}>
          <RHFTextField fullWidth name="title" label="Title" required />
        </Grid>

        <Grid item xs={12} md={12}>
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Content
          </Typography>
          <RHFEditor simple name="content" placeholder="Content..." />
        </Grid>

        <Grid item xs={12} md={12}>
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Upload File
          </Typography>
          <MDDropzone
            folder={FOLDER_NAME.SCHEMES}
            name="documents"
            fileName={FileName}
            onHandleDrop={(fileName: any) => {
              setValue('documents', fileName);
            }}
          />
        </Grid>

        <Grid item xs={12} md={12}>
          <RHFAutocomplete
            options={STATUS}
            fullWidth
            name="is_active"
            label="Status"
            isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
            getOptionLabel={(option: any) => option?.label || ''}
            onChange={(_event, newValue: any) => setValue('is_active', newValue || null)}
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
          {formType === 'add' ? 'Add Scheme' : 'Edit Scheme'}
        </Button>
        <Button variant="outlined" onClick={() => openSchemeForm.onFalse()}>
          Cancel
        </Button>
      </Stack>
    </FormProvider>
  );
};
