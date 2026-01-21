import * as yup from 'yup';
import { enqueueSnackbar } from 'notistack';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState, useEffect, useCallback } from 'react';

import { fetchEventListApi } from 'src/api/event';
import {
  addAdvertisementApi,
  editAdvertisementByIdApi,
  updateAdvertisementByIdApi,
} from 'src/api/advertisement';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { PAGE, STATUS, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import { RHMultiSelect } from 'src/components/hook-form/rhf-multiautocomplete';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchAdvertisementList: any;
  openAddAdvertisementForm: any;
  editAdvertisementRowId?: string | number | any;
}
type PageOption = {
  id: string;
};
export const AddAdvertisement = ({
  formType,
  fetchAdvertisementList,
  openAddAdvertisementForm,
  editAdvertisementRowId,
}: Type) => {
  const [eventList, setEventList] = useState([]);
  const openNoteForm = useBoolean();

  const validationSchema = yup.object().shape({
    title: yup.string().required(FORM_VALIDATION?.REQUIRED?.TITLE),
    description: yup.string().required(FORM_VALIDATION?.REQUIRED?.DESCRIPTION),
    link: yup.string().required(FORM_VALIDATION?.REQUIRED?.LINK),
    is_active: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.STATUS),
    advertisement_images: yup
      .string()
      .nullable()
      .required(FORM_VALIDATION?.REQUIRED?.ADVERTISEMENT?.ADVERTISEMENT_IMAGE),
    page: yup.object().required(FORM_VALIDATION?.REQUIRED?.ADVERTISEMENT?.ADVERTISEMENT_PAGE),
  });
  const defaultValues = {
    title: '',
    page: null,
    event_advertisements: [],
    description: '',
    link: '',
    is_active: { id: 1, label: 'Active', value: 'active' },
    advertisement_images: null as string | null,
  };
  const editDefaultValues = {
    title: '',
    description: '',
    page: null,
    event_advertisements: [],
    link: '',
    is_active: { id: 0, label: 'Inactive', value: 'inactive' },
    image: null,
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
    control,
  } = methods;

  useEffect(() => {
    if (editAdvertisementRowId && formType === 'edit') {
      fetchAdvertisementById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editAdvertisementRowId, formType, eventList]);

  // fetch event List
  const fetchEventListData = useCallback(async () => {
    const response = await fetchEventListApi({});
    if (response.status === 200) {
      const evetList = response?.data?.data?.rows.map((ad: any) => ({
        id: ad.id,
        label: ad.title,
      }));
      setEventList(evetList);
    }
  }, []);

  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const eventAdvertisementList = data.event_advertisements?.map((ad: any) => ad.id) || [];
    const Advertisement = {
      ...data,
      title: data.title,
      link: data.link,
      page: data?.page?.label,
      description: data.description,
      event_advertisements: eventAdvertisementList,
      is_active: +data.is_active.id,
      advertisement_images: data.advertisement_images.split('/').pop(),
      ...(formType === 'edit' && { id: editAdvertisementRowId }),
    };
    // API Call
    const response =
      formType === 'edit'
        ? await updateAdvertisementByIdApi({ Advertisement })
        : await addAdvertisementApi({ Advertisement });

    if (response?.status === 200) {
      fetchAdvertisementList();
      openAddAdvertisementForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });
  useEffect(() => {
    fetchEventListData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const fetchAdvertisementById = useCallback(async () => {
    const response = await editAdvertisementByIdApi({ id: editAdvertisementRowId });
    if (response?.status === 200) {
      setValue('advertisement_images', response?.data?.data?.advertisement_images[0]?.image);
      setValue('title', response?.data?.data?.title);
      const pagerId: any = PAGE?.find((data: any) => data.label === response?.data?.data?.page);
      setValue('page', pagerId);
      // setValue('page', response?.data?.data?.page?.label);
      setValue('link', response?.data?.data?.link);
      const eventIds = eventList?.filter((member: any) =>
        response?.data?.data?.event_advertisements?.some(
          (relation: any) => relation.event_id === member.id
        )
      );
      setValue('event_advertisements', eventIds);
      setValue('description', response?.data?.data?.description);
      const status: any = STATUS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
    }
  }, [editAdvertisementRowId, setValue, eventList]);
  const selectedPage = useWatch({ name: 'page', control }) as PageOption | null;
  useEffect(() => {
    if (selectedPage?.id !== 'Eventpage') {
      setValue('event_advertisements', [], { shouldValidate: true });
    }
  }, [selectedPage, setValue]);
  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Advertisement Image *
          </Typography>

          <RHFUploadAvatar
            name="advertisement_images"
            maxSize={3145728}
            folder={FOLDER_NAME.ADVERTISEMENTS}
            onHandleDrop={(fileName: any, options) => {
              setValue('advertisement_images', fileName, options);
            }}
            helperText
          />
        </Stack>
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={PAGE}
              fullWidth
              name="page"
              label="Page"
              required
              isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) =>
                setValue('page', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
          {selectedPage?.id === 'Eventpage' && (
            <Grid item xs={12} md={6}>
              <RHMultiSelect
                fullWidth
                name="event_advertisements"
                label="Event"
                options={eventList}
                isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                getOptionLabel={(option: any) => option?.title || option?.label}
                onChange={(_event, newValue: any) =>
                  setValue('event_advertisements', newValue || null, { shouldValidate: true })
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {option.label}
                  </li>
                )}
              />
            </Grid>
          )}
        </Grid>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="title" label="Title" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="link" label="Link" required />
          </Grid>
        </Grid>

        <Grid item xs={12} md={12} mt={3}>
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Description *
          </Typography>
          <RHFEditor name="description" />
        </Grid>

        <Grid item xs={12} md={6} mt={3} mb={3}>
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

        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Advertisement' : 'Edit Advertisement'}
          </Button>
          <Button variant="outlined" onClick={() => openAddAdvertisementForm.onFalse()}>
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
