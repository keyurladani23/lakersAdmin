import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState, useEffect, useCallback } from 'react';

import { addStoryApi, editStoryByIdApi, updateStoryByIdApi } from 'src/api/story/inde';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import MDDropzone from 'src/components/multi-upload/multi-upload';
import FormProvider, { RHFCheckbox, RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';
// import { RHFMultiUploadAvatar } from 'src/components/hook-form/rhf-multi-upload';
// import UploadMultiMedia from 'src/components/upload/multi-upload';

interface Type {
  formType: string;
  fetchStoryList: any;
  openAddStoryForm: any;
  editStoryRowId?: string | number | any;
}

interface FormValues {
  title: string;
  caption: string;
  is_private: number | null;
  is_active: { id: number; label: string; value: string };
  image: string[];
}

export const AddStory = ({ formType, fetchStoryList, openAddStoryForm, editStoryRowId }: Type) => {
  const [image, setImage] = useState<any>([]);
  const [FileName, setFileName] = useState<[] | null | undefined>([]);
  const openNoteForm = useBoolean();
  const validationSchema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.TITLE)
      .required(FORM_VALIDATION?.REQUIRED?.TITLE),
    is_active: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.STATUS),
    image: yup.array().required(FORM_VALIDATION?.REQUIRED?.IMAGE),
  });

  const defaultValues: FormValues = {
    title: '',
    caption: '',
    is_private: null,
    is_active: { id: 1, label: 'Active', value: 'active' },
    image: [] as string[],
  };
  const editDefaultValues: FormValues = {
    title: '',
    caption: '',
    is_private: null,
    is_active: { id: 0, label: 'Inactive', value: 'inactive' },
    image: [] as string[],
  };
  const methods = useForm<FormValues>({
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

  useEffect(() => {
    if (editStoryRowId && formType === 'edit') {
      fetchAdvertisementById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editStoryRowId, formType]);

  const fetchAdvertisementById = useCallback(async () => {
    const response = await editStoryByIdApi({ id: editStoryRowId });
    if (response?.status === 200) {
      const imageList =
        response?.data?.data?.story?.map((img: any) => ({
          name: img.name || '',
          url: img.image || '',
        })) || [];

      setFileName(imageList);
      setImage(imageList);
      setValue('image', imageList);
      setValue('title', response?.data?.data?.title);
      setValue('caption', response?.data?.data?.caption);
      setValue('is_private', response?.data?.data?.is_private);
      const status: any = STATUS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
    }
  }, [editStoryRowId, setValue]);

  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const Story = {
      ...data,
      is_private: watch('is_private') ? 1 : 0,
      title: data.title,
      caption: data.caption,
      is_active: +data.is_active.id,
      image: image.map((img: any) => img.name),
      ...(formType === 'edit' && editStoryRowId && { id: editStoryRowId }),
    };

    // API Call
    const response =
      formType === 'edit' ? await updateStoryByIdApi({ Story }) : await addStoryApi({ Story });

    if (response?.status === 200) {
      fetchStoryList();
      openAddStoryForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={12}>
            <RHFCheckbox
              name="is_private"
              onValChange={(_, checked) => setValue('is_private', checked ? 1 : 0)}
              checked={Number(watch('is_private')) === 1}
              label="Is Private"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="title" label="Title" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="caption" label="Caption" />
          </Grid>

          <Grid item xs={12} md={12}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={STATUS}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>
        </Grid>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Story Image
          </Typography>
          <Grid item xs={12} md={12}>
            {/* <MDDropzone
              maxSize={5 * 1024 * 1024}
              fileName={FileName}
              folder="Stories"
              onHandleDrop={(fileName: any) => {
                setImage((prev: any) => [...prev, fileName]);
              }}
              onRemove={(fileName: any) => {
                setImage((prev: any) => prev.filter((img: any) => img?.name !== fileName));
              }}
            /> */}

            <MDDropzone
              multiple
              folder={FOLDER_NAME.STORY}
              fileName={FileName}
              onHandleDrop={(fileName: any) => {
                setImage((prev: any) => [...prev, fileName]);
              }}
              onRemove={(fileName: any) => {
                setImage((prev: any) => prev.filter((img: any) => img?.name !== fileName));
              }}
            />
          </Grid>
        </Stack>

        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Story' : 'Edit Story'}
          </Button>
          <Button variant="outlined" onClick={() => openAddStoryForm.onFalse()}>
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
