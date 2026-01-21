import dayjs from 'dayjs';
import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { fetchAllTemplatesApi } from 'src/api/member';
import { fetchAdvertisementListApi } from 'src/api/advertisement';
import { addEventApi, updateEventApi, getEventByIdApi } from 'src/api/event';

import { Grid, Stack, Button, Typography, InputAdornment } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import RHFTimePicker from 'src/components/hook-form/rhf-time-picker';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
// import RHFUploader from 'src/components/hook-form/rhf-uploader';
import { RHMultiSelect } from 'src/components/hook-form/rhf-multiautocomplete';
import FormProvider, { RHFCheckbox, RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';
import GoogleMapData from '../about-us/googleMap/googleMap';

interface Type {
  formType: string;
  fetchEventList: any;
  openEventForm: any;
  editEventRowId: string | number | any;
  advertisementsData: any;
}

const statusOptions = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];

const popularOptions = [
  { id: '1', label: 'Popular' },
  { id: '0', label: 'Not Popular' },
];

const CreateEvent = ({
  formType,
  fetchEventList,
  openEventForm,
  editEventRowId,
  advertisementsData,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [advertisements, setAdvertisements] = useState<any>([]);
  const [templates, setTemplates] = useState<any>([]);
  const [templatesLoaded, setTemplatesLoaded] = useState(false); // Add loading state
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    title: yup.string().required(FORM_VALIDATION.REQUIRED.TITLE),
    description: yup.string().required(FORM_VALIDATION.REQUIRED.DESCRIPTION),
    location: yup.string().required(FORM_VALIDATION.REQUIRED.LOCATION),
    template_id: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .nullable(),
    booking_amount: yup.string().required(FORM_VALIDATION.REQUIRED.EVENT.BOOKING_AMOUNT),
    is_popular: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.POPULAR_STATUS),
    start_date: yup.date().nullable().required(FORM_VALIDATION.REQUIRED.EVENT.START_DATE),
    end_date: yup.date().nullable().required(FORM_VALIDATION.REQUIRED.EVENT.END_DATE),
    start_time: yup.date().nullable().required(FORM_VALIDATION.REQUIRED.EVENT.START_TIME),
    end_time: yup.date().nullable().required(FORM_VALIDATION.REQUIRED.EVENT.END_TIME),
    is_active: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.STATUS),
    image: yup.string().nullable().required(FORM_VALIDATION.REQUIRED.EVENT.IMAGE),
    instagram_link: yup
      .string()
      .trim()
      .url('Please enter a valid instagram url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),

    yt_link: yup
      .string()
      .trim()
      .url('Please enter a valid youtube url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),

    facebook_link: yup
      .string()
      .trim()
      .url('Please enter a valid facebook url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),
  });

  // Form defaultValues
  const defaultValues = {
    title: '',
    sub_title: '',
    description: '',
    start_date: null,
    start_time: null,
    end_date: null,
    end_time: null,
    location: '',
    template_id: null,
    longitude: 0,
    latitude: 0,
    max_attendees: 0,
    is_hide_total_bookings: 0,
    member_only: 0,
    is_allow_guest_booking: 0,
    guest_limit_for_booking: 0,
    guest_price: 0,
    is_private: 0,
    booking_amount: 0,
    member_price: 0,
    special_price: 0,
    instagram_link: '',
    facebook_link: '',
    yt_link: '',
    advertisements: [],
    is_popular: { id: 0, label: 'Not Popular' },
    is_active: { id: 1, label: 'Active', value: 'active' },
    is_online_booking_available: 1,
    is_allow_draw: 0,
    image: null as string | null,
  };

  // Form defaultValues for edit
  const editDefaultValues = {
    title: '',
    sub_title: '',
    description: '',
    start_date: null,
    start_time: null,
    end_date: null,
    end_time: null,
    location: '',
    template_id: null,
    longitude: 0,
    latitude: 0,
    max_attendees: 0,
    is_hide_total_bookings: 0,
    member_only: 0,
    is_allow_guest_booking: 0,
    guest_limit_for_booking: 0,
    guest_price: 0,
    is_private: 0,
    booking_amount: 0,
    member_price: 0,
    special_price: 0,
    instagram_link: '',
    facebook_link: '',
    yt_link: '',
    advertisements: [],
    is_popular: { id: 0, label: 'Not Popular' },
    is_active: { id: 1, label: 'Active', value: 'active' },
    is_online_booking_available: 1,
    is_allow_draw: 0,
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
    watch,
    setValue,
  } = methods;

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const formattedStartTime = data.start_time ? dayjs(data.start_time).format('HH:mm:ss') : null;
    const formattedEndTime = data.end_time ? dayjs(data.end_time).format('HH:mm:ss') : null;
    const formattedStartDate = data.start_date ? dayjs(data.start_date).format('YYYY-MM-DD') : null;
    const formattedEndDate = data.end_date ? dayjs(data.end_date).format('YYYY-MM-DD') : null;

    // Extract only advertisement IDs
    const advertisementIds = data.advertisements?.map((ad: any) => ad.id) || [];

    const eventData = {
      ...data,
      longitude: data?.longitude,
      latitude: data?.latitude,
      is_active: +data.is_active.id,
      template_id: data.template_id?.id || null,
      is_popular: +data.is_popular.id,
      advertisements: advertisementIds,
      start_time: formattedStartTime,
      end_time: formattedEndTime,
      start_date: formattedStartDate,
      end_date: formattedEndDate,
      guest_limit_for_booking: data.is_allow_guest_booking ? data.guest_limit_for_booking : null,
      guest_price: data.is_allow_guest_booking ? data.guest_price : null,
      ...(formType === 'edit' && { id: editEventRowId }),
      ...(formType === 'edit' && { image: data.image.split('/').pop() }),
    };

    if (formType !== 'edit') {
      const response = await addEventApi({ eventData });
      if (response?.status === 200) {
        fetchEventList();
        openEventForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const response = await updateEventApi({ eventData });
      if (response?.status === 200) {
        fetchEventList();
        openEventForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // event get by id
  const fetchEventDetailsById = useCallback(async () => {
    const response = await getEventByIdApi({ id: editEventRowId });
    if (response?.status === 200) {
      const eventData = response.data.data;

      // Set basic fields
      setValue('image', eventData.events_images[0]?.image || null);
      setValue('title', eventData.title || '');
      setValue('sub_title', eventData.sub_title || '');
      setValue('description', eventData.description || '');
      setValue('location', eventData.location || '');
      setValue('max_attendees', eventData.max_attendees || 0);
      setValue('is_hide_total_bookings', eventData.is_hide_total_bookings || 0);
      setValue('member_only', eventData.member_only || 0);
      setValue('is_allow_guest_booking', eventData.is_allow_guest_booking || 0);
      setValue('guest_limit_for_booking', eventData.guest_limit_for_booking || 0);
      setValue('guest_price', eventData.guest_price || 0);
      setValue('is_private', eventData.is_private || 0);
      setValue('booking_amount', eventData.booking_amount || 0);
      setValue('member_price', eventData.event_prices[0]?.member_price || 0);
      setValue('special_price', eventData.event_prices[0]?.special_price || 0);
      setValue('instagram_link', eventData.instagram_link || '');
      setValue('facebook_link', eventData.facebook_link || '');
      setValue('yt_link', eventData.yt_link || '');
      setValue('longitude', eventData?.longitude || 0);
      setValue('latitude', eventData?.latitude || 0);

      // Set dates and times
      setValue('start_date', eventData.start_date && new Date(eventData.start_date));
      setValue('end_date', eventData.end_date && new Date(eventData.end_date));
      setValue(
        'start_time',
        eventData.start_time && new Date(`1970-01-01T${eventData.start_time}`)
      );
      setValue('end_time', eventData.end_time && new Date(`1970-01-01T${eventData.end_time}`));

      // Set dropdown values
      const status: any = statusOptions?.find(
        (statusId: any) => +statusId.id === eventData?.is_active
      );
      const popular: any = popularOptions?.find(
        (statusId: any) => +statusId.id === eventData?.is_popular
      );
      setValue('is_active', status);

      if (templatesLoaded && templates.length > 0 && eventData?.template_id) {
        const temp_id: any = templates?.find(
          (templateItem: any) => +templateItem.id === eventData?.template_id
        );
        setValue('template_id', temp_id || null);
      }

      setValue('is_online_booking_available', eventData.is_online_booking_available);
      setValue('is_allow_draw', eventData.is_allow_draw);
      setValue('is_popular', popular);

      // Set advertisements
      const advertisementIds =
        eventData.event_advertisements?.map((ad: any) => ad.advertisement_id) || [];
      const selectedAds = advertisementsData.filter((ad: any) => advertisementIds.includes(ad.id));
      setValue('advertisements', selectedAds);
    }
  }, [editEventRowId, setValue, templates, templatesLoaded, advertisementsData]);

  const fetchAdvertisements = async () => {
    const response = await fetchAdvertisementListApi({
      data: {
        sortBy: [{ id: 'title', value: 'asc' }],
      },
    });
    if (response?.status === 200) {
      setAdvertisements(
        response.data.data.rows.map((ad: any) => ({
          id: ad.id,
          label: ad.title,
        }))
      );
    }
  };

  const fetchAllTemplates = async () => {
    try {
      const response = await fetchAllTemplatesApi({});
      if (response?.status === 200) {
        const templateData = response.data.data.rows.map((template: any) => ({
          id: template.id,
          label: template.title,
          title: template.title,
          image: template.qr_templates_images?.image,
        }));
        setTemplates(templateData);
        setTemplatesLoaded(true);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      setTemplatesLoaded(true);
    }
  };

  useEffect(() => {
    fetchAllTemplates();
  }, []);

  useEffect(() => {
    if (editEventRowId && formType === 'edit' && templatesLoaded) {
      fetchEventDetailsById();
    }
  }, [editEventRowId, formType, templatesLoaded, fetchEventDetailsById]);

  useEffect(() => {
    fetchAdvertisements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Event Image *
          </Typography>
          {/* <RHFUploader
          name="image"
          required
          folderName="Admins"
          // onUpload={(file) => {
          //   setValue('image', file, { shouldValidate: true });
          // }}
        /> */}

          <RHFUploadAvatar
            name="image"
            maxSize={3145728}
            folder={FOLDER_NAME.EVENT}
            onHandleDrop={(fileName: any, options) => {
              setValue('image', fileName, options);
            }}
            helperText
          />
        </Stack>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={12}>
            <RHFTextField name="title" label="Event Title" required />
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Description *
            </Typography>
            <RHFEditor name="description" />
            {/* <RHFTextField
              fullWidth
              name="description"
              label="Description"
              rows={4}
              multiline
              required
            /> */}
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFDatePicker name="start_date" label="Start Date" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFDatePicker name="end_date" label="End Date" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTimePicker name="start_time" label="Start Time" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTimePicker name="end_time" label="End Time" required />
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="location" label="Location" rows={4} multiline required />
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFAutocomplete
              options={templates}
              fullWidth
              name="template_id"
              label="Template"
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.title || option?.label || ''}
              onChange={(_event, newValue: any) =>
                setValue('template_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li
                  {...props}
                  key={option.id}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
                >
                  <img
                    src={option.image}
                    alt={option.title || option.label}
                    style={{
                      width: '40px',
                      height: '40px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      border: '1px solid #ddd',
                    }}
                    onError={(e: any) => {
                      e.target.style.display = 'none';
                    }}
                  />
                  <span>{option.title || option.label}</span>
                </li>
              )}
            />
          </Grid>
          <Grid
            item
            xs={12}
            md={12}
            sx={{
              paddingTop: '30px !important',
            }}
          >
            <GoogleMapData
              onLocationChange={(loc) => {
                setValue('longitude', loc?.lng);
                setValue('latitude', loc?.lat);
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth type="number" name="max_attendees" label="Max Attendance" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField
              type="number"
              name="booking_amount"
              label="Booking Amount"
              // required
              InputProps={{
                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField
              type="number"
              name="member_price"
              label="Member Amount"
              InputProps={{
                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField
              type="number"
              name="special_price"
              label="Special Amount"
              InputProps={{
                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFCheckbox
              name="member_only"
              onValChange={(_, checked) => {
                setValue('member_only', checked ? 1 : 0);
                setValue('is_allow_guest_booking', 0);
                setValue('is_allow_draw', 0);
              }}
              checked={watch('member_only') === 1}
              label="Member Only"
              // @ts-ignore
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFCheckbox
              name="is_hide_total_bookings"
              onValChange={(_, checked) => setValue('is_hide_total_bookings', checked ? 1 : 0)}
              checked={watch('is_hide_total_bookings') === 1}
              label="Hide Total Bookings"
              // @ts-ignore
            />
          </Grid>
          {watch('member_only') === 1 && (
            <>
              <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
                <RHFCheckbox
                  name="is_allow_draw"
                  onValChange={(_, checked) => setValue('is_allow_draw', checked ? 1 : 0)}
                  checked={watch('is_allow_draw') === 1}
                  label="This event is available for lucky draw"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <RHFCheckbox
                  name="is_allow_guest_booking"
                  onValChange={(_, checked) => setValue('is_allow_guest_booking', checked ? 1 : 0)}
                  checked={watch('is_allow_guest_booking') === 1}
                  label="Allow Guest Bookings"
                  // @ts-ignore
                />
              </Grid>
            </>
          )}

          {watch('is_allow_guest_booking') === 1 && (
            <>
              <Grid item xs={12} md={6}>
                <RHFTextField
                  fullWidth
                  type="number"
                  name="guest_limit_for_booking"
                  label="Guest Limit For Booking"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <RHFTextField
                  type="number"
                  name="guest_price"
                  label="Guest Price"
                  // required
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>
            </>
          )}
          <Grid item xs={12} md={12}>
            <Typography variant="h6">Advertisement</Typography>
          </Grid>
          <Grid item xs={12} md={12}>
            <RHMultiSelect
              fullWidth
              name="advertisements"
              label="Advertisement"
              options={advertisements}
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option.title || option.label || ''}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.title || option.label}
                </li>
              )}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant="h6">Social Media Links</Typography>
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="instagram_link" label="Instagram Link" />
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="facebook_link" label="Facebook Link" />
          </Grid>
          <Grid item xs={12} md={12} sx={{ mb: '40px' }}>
            <RHFTextField fullWidth name="yt_link" label="Youtube Link" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_popular"
              label="Popular"
              options={popularOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) =>
                setValue('is_popular', newValue || null, { shouldValidate: true })
              }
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
          <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
            <RHFCheckbox
              name="is_online_booking_available"
              onValChange={(_, checked) => setValue('is_online_booking_available', checked ? 1 : 0)}
              checked={watch('is_online_booking_available') === 1}
              label="This event is available for online booking"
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
            {formType === 'add' ? 'Add Event' : 'Edit Event'}
          </Button>
          <Button variant="outlined" onClick={() => openEventForm.onFalse()}>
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

export default CreateEvent;
