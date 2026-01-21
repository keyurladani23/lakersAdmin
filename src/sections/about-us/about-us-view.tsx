import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';

import { DashboardContent } from 'src/layouts/dashboard';
import { editInformationApi, updateInformationApi } from 'src/api/about-us';

import { Box, Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { countries } from 'src/utils/countries';
import { MODULE_NAME, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';
import GoogleMapData from './googleMap/googleMap';

export const AboutUsView = () => {
  const [informationId, setInformationId] = useState(0);
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    country_code: yup.object().required(FORM_VALIDATION?.REQUIRED?.COUNTRY_CODE),
    information_images: yup.string().nullable().required(FORM_VALIDATION?.REQUIRED?.IMAGE),
  });

  const access = useModuleAccess(MODULE_NAME.INFORMATIONS);

  // Form defaultValues
  const defaultValues = {
    name: '',
    email: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
    mobile_number: '',
    address: '',
    longitude: 0,
    latitide: 0,
    description: '',
    // privacy_policy: '',
    // terms_and_condition: '',
    instagram_link: '',
    facebook_link: '',
    twitter_link: '',
    youtube_link: '',

    information_images: null,

    logo: null,
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues,
    // context: { formType },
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
    const aboutUsData = {
      ...data,
      logo: data?.logo,

      name: data?.name,
      email: data?.email,
      country_code: `+${data.country_code.phone}`,
      mobile_number: +data.mobile_number,
      address: data?.address,
      description: data?.description,
      // privacy_policy: data?.privacy_policy,
      // terms_and_condition: data?.terms_and_condition,
      instagram_link: data?.instagram_link,
      facebook_link: data?.facebook_link,
      twitter_link: data?.twitter_link,
      youtube_link: data?.youtube_link,
      longitude: data?.longitude,
      latitide: data?.latitide,
      id: informationId,
    };

    const response = await updateInformationApi({ aboutUsData });

    if (response?.status === 200) {
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    }
  });

  // get about Information
  const getAboutUsData = async () => {
    const response = await editInformationApi();
    if (response?.status === 200) {
      setValue('name', response?.data?.data?.result?.name);
      setValue('email', response?.data?.data?.result?.email);
      const countryCode: any = countries?.find(
        (country: any) => `+${country.phone}` === response?.data?.data?.result?.country_code
      );
      setValue('country_code', countryCode);
      setValue('mobile_number', response?.data?.data?.result?.mobile_number);
      setValue('address', response?.data?.data?.result?.address);
      setValue('description', response?.data?.data?.result?.description);
      // setValue('privacy_policy', response?.data?.data?.result?.privacy_policy);
      // setValue('terms_and_condition', response?.data?.data?.result?.terms_and_condition);
      setValue('instagram_link', response?.data?.data?.result?.instagram_link);
      setValue('facebook_link', response?.data?.data?.result?.facebook_link);
      setValue('twitter_link', response?.data?.data?.result?.twitter_link);
      setValue('youtube_link', response?.data?.data?.result?.youtube_link);
      setValue('longitude', response?.data?.data?.result?.longitude);
      setValue('latitide', response?.data?.data?.result?.latitide);
      setValue('information_images', response?.data?.data?.result?.information_images[0]?.image);

      setInformationId(response?.data?.data?.result?.id);
    }
  };

  useEffect(() => {
    getAboutUsData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          About Us
        </Typography>
      </Box>

      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={2} rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
          <Grid container spacing={3} sx={{ p: 1, marginLeft: '0px' }}>
            <Grid
              item
              xs={12}
              md={12}
              sx={{
                paddingTop: '20px !important',
                display: 'flex',
                justifyContent: 'center', // centers horizontally
                alignItems: 'center', // centers vertically (optional if needed)
              }}
            >
              <RHFUploadAvatar
                name="information_images"
                maxSize={3145728}
                folder={FOLDER_NAME.INFORMATIONS}
                onHandleDrop={(fileName: any, options) => {
                  setValue('information_images', fileName, options);
                  setValue('logo', fileName, options);
                }}
                helperText
              />
            </Grid>

            {/* <Grid container spacing={3} sx={{ p: 1 }}> */}
            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="name" label="Name " required />
            </Grid>

            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="email" label="Email" required />
            </Grid>
            <Grid item xs={12} md={6}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
                <RHFAutocomplete
                  type="country"
                  options={countries}
                  name="country_code"
                  label="Country Code"
                  required
                  getOptionLabel={(option: any) => `+${option.phone}`}
                  isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                  // value={countries.find(c => c.phone === (watch('country_code') as unknown as string)) || null}
                  onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
                />
                <RHFTextField
                  name="mobile_number"
                  label="Mobile No"
                  required
                  fullWidth
                  sx={{ width: { xs: '100%', sm: '70%' } }}
                />
              </Stack>
            </Grid>
            <Grid item xs={12} md={12}>
              <RHFTextField fullWidth name="address" label="Address" rows={4} multiline required />
            </Grid>

            {/* Map */}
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
                  setValue('latitide', loc?.lat);
                }}
              />
            </Grid>

            <Grid item xs={12} md={12}>
              <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
                Description
              </Typography>
              <RHFEditor name="description" />
            </Grid>
            {/* <Grid item xs={12} md={12}>
              <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
                Privacy Policy
              </Typography>
              <RHFEditor name="privacy_policy" />
            </Grid>
            <Grid item xs={12} md={12}>
              <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
                Terms & Condition
              </Typography>
              <RHFEditor name="terms_and_condition" />
            </Grid> */}
            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="instagram_link" label="Instagram Link" />
            </Grid>
            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="facebook_link" label="Facebook Link" />
            </Grid>
            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="twitter_link" label="Twitter Link" />
            </Grid>
            <Grid item xs={12} md={6}>
              <RHFTextField fullWidth name="youtube_link" label="Youtube Link" />
            </Grid>
            <Stack
              sx={{ textAlign: 'center', width: '100%', marginTop: '40px' }}
              alignItems="center"
            >
              {access?.write_access && (
                <Button
                  variant="contained"
                  sx={{ bgcolor: '#255DA7' }}
                  type="submit"
                  disabled={isSubmitting}
                >
                  Update
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      </FormProvider>
      <ActionNote
        openNoteForm={openNoteForm}
        handleFormSubmit={handleSubmit}
        setNoteValue={setValue}
        onFormSubmit={onSubmit}
      />
    </DashboardContent>
  );
};
