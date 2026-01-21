import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { useEffect, useCallback } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';

import { addNewsApi, editNewsApi, updateNewsApi } from 'src/api/news';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchNewsList: any;
  openNewsForm: any;
  editNewRowId: string | number | any;
  setFormType: any;
}

const statusOptions = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];
const CreateNews = ({ formType, setFormType, fetchNewsList, openNewsForm, editNewRowId }: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.TITLE)
      .required(FORM_VALIDATION?.REQUIRED?.TITLE),
    content: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.CONTENT)
      .required(FORM_VALIDATION?.REQUIRED?.CONTENT),
    image: yup.string().nullable(),
    is_active: yup.object().required(FORM_VALIDATION?.REQUIRED?.STATUS),
    createdAt: yup.date().required('Date From is required!'),
  });

  // Form defaultValues
  const defaultValues = {
    title: '',
    content: '',
    image: null as string | null,
    is_active: { id: 1, label: 'Active' },
    createdAt: new Date(),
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
  // const onSubmit = handleSubmit(async (data: any) => {
  //   if (!data?.note || data.note === '') {
  //     openNoteForm.onTrue();
  //     return;
  //   }
  //   const newsData = {
  //     ...data,
  //     content: data?.content,
  //     title: data?.title,
  //     // image: data?.image,
  //     is_active: +data.is_active.id,
  //     ...(formType === 'edit' && { image: data?.image.split('/').pop() }),
  //   };

  //   if (formType !== 'edit') {
  //     const response = await addNewsApi({ newsData });
  //     if (response?.status === 200) {
  //       fetchNewsList({});
  //       openNewsForm.onFalse();
  //       openNoteForm.onFalse();
  //       enqueueSnackbar(response?.data?.message, { variant: 'success' });
  //     } else {
  //       enqueueSnackbar(response?.data?.message, { variant: 'error' });
  //     }
  //   } else {
  //     const newsUpdateData = {
  //       ...data,
  //       content: data?.content,
  //       title: data?.title,
  //       image: data?.image,
  //       is_active: +data.is_active.id,
  //       id: editNewRowId,
  //     };
  //     const response = await updateNewsApi({ newsUpdateData });

  //     if (response?.status === 200) {
  //       fetchNewsList({});
  //       openNewsForm.onFalse();
  //       openNoteForm.onFalse();
  //       enqueueSnackbar(response?.data?.message, { variant: 'success' });
  //     } else {
  //       enqueueSnackbar(response?.data?.message, { variant: 'error' });
  //     }
  //   }
  // });
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const newsData = {
      ...data,
      title: data?.title,
      content: data?.content,
      image: data?.image,
      is_active: +data.is_active.id,
      ...(formType === 'edit' && { image: data?.image?.split('/').pop() }),
      ...(formType === 'edit' && { id: editNewRowId }),
    };

    // API Call
    const response =
      formType === 'edit' ? await updateNewsApi({ newsData }) : await addNewsApi({ newsData });

    if (response?.status === 200) {
      fetchNewsList();
      openNewsForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });
  // News get by id
  const fetchNewsDetailsById = useCallback(async () => {
    const response = await editNewsApi({ id: editNewRowId });
    if (response?.status === 200) {
      setValue('image', response?.data?.data?.news_images[0]?.image ?? null);
      setValue('title', response?.data?.data?.title);
      setValue('content', response?.data?.data?.content);
      setValue('createdAt', response?.data?.data?.createdAt);
      const status: any = statusOptions?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
    }
  }, [editNewRowId, setValue]);

  useEffect(() => {
    if (editNewRowId && formType === 'edit') {
      fetchNewsDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editNewRowId, formType]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              News Image *
            </Typography>
            <RHFUploadAvatar
              name="image"
              maxSize={3145728}
              folder={FOLDER_NAME.NEWS}
              onHandleDrop={(fileName: any, options) => {
                setValue('image', fileName, options);
              }}
              helperText
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="title" label="Title" required />
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Content *
            </Typography>
            <RHFEditor name="content" />
            {/* <RHFTextField fullWidth multiline rows={4} name="content" label="Content" required /> */}
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={statusOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(_event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFDatePicker name="createdAt" label="Date" />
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
            {formType === 'add' ? 'Add News' : 'Edit News'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openNewsForm.onFalse();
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

export default CreateNews;
