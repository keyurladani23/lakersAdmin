import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { addAmenitiesApi, editAmenitiesApi, updateAmenitiesApi } from 'src/api/amenities';

import { Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import MDDropzone from 'src/components/multi-upload/multi-upload';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
// import RHFUploader from 'src/components/hook-form/rhf-uploader';
import FormProvider, { RHFCheckbox, RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';
import GoogleMapData from '../about-us/googleMap/googleMap';

interface Type {
  formType: string;
  fetchAmenitiesList: any;
  openAmenitiesForm: any;
  editAmenitiesRowId: string | number | any;
}

interface DurationTypeOption {
  id: string;
  label: string;
}

interface StatusOption {
  id: string;
  label: string;
}

type FormValues = {
  name: string;
  description: string;
  location: string;
  duration_type: DurationTypeOption | null;
  longitude: number;
  latitude: number;
  terms_and_condition: string;
  is_active: any;
  is_online_booking_available: number;
  is_allowed_multi_slot_booking: number;
  amenity_image: string | null;
};

const statusOptions: StatusOption[] = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];

const durationTypesOptions: DurationTypeOption[] = [
  { id: 'Half Day', label: 'Half Day' },
  { id: 'Full Day', label: 'Full Day' },
];

const CreateAmenities = ({
  formType,
  fetchAmenitiesList,
  openAmenitiesForm,
  editAmenitiesRowId,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [image, setImage] = useState<any>([]);
  const [FileName, setFileName] = useState<[] | null | undefined>([]);
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    name: yup.string().required(FORM_VALIDATION.REQUIRED.NAME),
    location: yup.string().required(FORM_VALIDATION.REQUIRED.LOCATION),
    duration_type: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.AMENITY.DURATION_TYPE),
    is_active: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.STATUS),
    amenity_image: yup.string().nullable().required(FORM_VALIDATION.REQUIRED.AMENITY.IMAGE),
  });

  // Form defaultValues
  const defaultValues: FormValues = {
    name: '',
    description: '',
    location: '',
    duration_type: null,
    longitude: 0,
    latitude: 0,
    terms_and_condition: '',
    is_active: { id: 1, label: 'Active' },
    is_online_booking_available: 1,
    is_allowed_multi_slot_booking: 1,
    amenity_image: null as string | null,
  };
  const editDefaultValues: FormValues = {
    name: '',
    description: '',
    location: '',
    longitude: 0,
    latitude: 0,
    duration_type: null,
    terms_and_condition: '',
    is_active: { id: 1, label: 'Active' },
    is_online_booking_available: 1,
    is_allowed_multi_slot_booking: 1,
    amenity_image: null,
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

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const amenitiesData = {
      ...data,
      is_active: +data.is_active.id,
      duration_type: data.duration_type.id,
      amenity_gallery: image.map((img: any) => img.name),
      ...(formType === 'edit' && editAmenitiesRowId && { id: editAmenitiesRowId }),
      ...(formType === 'edit' && { amenity_image: data.amenity_image.split('/').pop() }),
    };

    if (formType !== 'edit') {
      const response = await addAmenitiesApi({ amenitiesData });
      if (response?.status === 200) {
        fetchAmenitiesList();
        openAmenitiesForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const response = await updateAmenitiesApi({ amenitiesData });
      if (response?.status === 200) {
        fetchAmenitiesList();
        openAmenitiesForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // admin get by id
  const fetchAmenitiesDetailsById = useCallback(async () => {
    const response = await editAmenitiesApi({ id: editAmenitiesRowId });
    if (response?.status === 200) {
      const imageList =
        response?.data?.data?.amenities_gallery_images?.map((img: any) => ({
          name: img.name || '',
          url: img.image || '',
        })) || [];

      setFileName(imageList);
      setImage(imageList);
      setValue('amenity_image', response?.data?.data?.amenities_images?.image);
      setValue('name', response?.data?.data?.name);
      setValue('description', response?.data?.data?.description);
      setValue('location', response?.data?.data?.location);
      setValue('terms_and_condition', response?.data?.data?.terms_and_condition);
      setValue('longitude', response?.data?.data?.longitude);
      setValue('latitude', response?.data?.data?.latitude);
      const status: any = statusOptions?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
      setValue('is_online_booking_available', response?.data?.data?.is_online_booking_available);
      setValue(
        'is_allowed_multi_slot_booking',
        response?.data?.data?.is_allowed_multi_slot_booking
      );
      const matchedDuration = durationTypesOptions?.find(
        (option) => option.id === response?.data?.data.duration_type
      );
      setValue('duration_type', matchedDuration || null);
    }
  }, [editAmenitiesRowId, setValue]);

  useEffect(() => {
    if (editAmenitiesRowId && formType === 'edit') {
      fetchAmenitiesDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editAmenitiesRowId, formType]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Amenity Image *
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
            name="amenity_image"
            maxSize={3145728}
            folder={FOLDER_NAME.AMENITIES}
            onHandleDrop={(fileName: any, options) => {
              setValue('amenity_image', fileName, options);
            }}
            helperText
          />
        </Stack>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="duration_type"
              label="Duration Type"
              options={durationTypesOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(amenities, newValue: any) =>
                setValue('duration_type', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Description
            </Typography>
            <RHFEditor name="description" />
            {/* <RHFTextField fullWidth rows={4} name="description" label="Description" multiline /> */}
          </Grid>
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth rows={4} name="location" label="Location" multiline required />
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
          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Terms & Condition
            </Typography>
            <RHFEditor name="terms_and_condition" />
            {/* <RHFTextField
              fullWidth
              rows={4}
              name="terms_and_condition"
              label="Terms & Condition"
              multiline
            /> */}
          </Grid>
          <Grid item xs={12} md={12} mb={2}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Amenity Gallery Images
            </Typography>
            <MDDropzone
              multiple
              maxSize={5 * 1024 * 1024}
              fileName={FileName}
              folder={FOLDER_NAME.AMENITIES_GALLERY}
              onHandleDrop={(fileName: any) => {
                setImage((prev: any) => [...prev, fileName]);
              }}
              onRemove={(fileName: any) => {
                setImage((prev: any) => prev.filter((img: any) => img?.name !== fileName));
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={statusOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>
          <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
            <RHFCheckbox
              name="is_verified"
              onValChange={(_, checked) => setValue('is_online_booking_available', checked ? 1 : 0)}
              checked={watch('is_online_booking_available') === 1}
              label="This amenity is available for online booking"
            />
          </Grid>
        </Grid>
        <Grid item xs={12} md={6} sx={{ p: 2 }}>
          <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
            <RHFCheckbox
              name="is_allowed_multi_slot_booking"
              onValChange={(_, checked) =>
                setValue('is_allowed_multi_slot_booking', checked ? 1 : 0)
              }
              checked={watch('is_allowed_multi_slot_booking') === 1}
              label="Multiple slot bookings are allowed for this amenity"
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
            {formType === 'add' ? 'Add Amenities' : 'Edit Amenities'}
          </Button>
          <Button variant="outlined" onClick={() => openAmenitiesForm.onFalse()}>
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

export default CreateAmenities;
