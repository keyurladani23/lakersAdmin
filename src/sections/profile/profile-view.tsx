import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { AdminProfile, UpdateAdminProfile } from 'src/api/changePassword';

import { Box, Card, Grid, Stack, Button, Typography } from '@mui/material';

import { countries } from 'src/utils/countries';
import { FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import { ChangePassword } from './component/changePassword/changePassword';

export function ProfileView() {
  const { enqueueSnackbar } = useSnackbar();
  const [adminProfile, setAdminProfile] = useState<any>([]);

  //  Validation Schema
  const validationSchema = yup.object().shape({
    first_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.FIRST_NAME),
    last_name: yup.string().required(FORM_VALIDATION?.REQUIRED?.LAST_NAME),
    email: yup
      .string()
      .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .required(FORM_VALIDATION?.REQUIRED?.EMAIL),
    country_code: yup.object().required(FORM_VALIDATION?.REQUIRED?.COUNTRY_CODE),
    mobile_number: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.MOBILE_NUMBER)
      .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.MOBILE_NUMBER),
    // image: yup.string().nullable().required('Profile Image is required!'),
    admin_images: yup.string().nullable().required(FORM_VALIDATION?.REQUIRED?.IMAGE),
  });

  // Form editDefaultValues
  const editDefaultValues = {
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
    admin_images: null,
    image: null,
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues: editDefaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
  } = methods;

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    try {
      const admindata = {
        ...data,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        image: data.image?.split('/')?.pop(),
        mobile_number: Number(data.mobile_number),
        country_code: `+${data.country_code.phone}`,
      };

      const response = await UpdateAdminProfile({ admindata });

      if (response?.status === 200) {
        fetchLoginAdmin();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } catch (error) {
      enqueueSnackbar(error?.response?.data?.message, { variant: 'error' });
    }
  });

  const fetchLoginAdmin = useCallback(async () => {
    const response = await AdminProfile();
    if (response?.status === 200) {
      setAdminProfile(response?.data);
      setValue('admin_images', response?.data?.data?.admin_images[0]?.image);
      setValue('image', response?.data?.data?.admin_images[0]?.name);
      setValue('first_name', response?.data?.data?.first_name);
      setValue('last_name', response?.data?.data?.last_name);
      setValue('email', response?.data?.data?.email);
      setValue('mobile_number', response?.data?.data?.mobile_number);
      const countryCode: any = countries?.find(
        (country: any) => `+${country.phone}` === response?.data?.data?.country_code
      );
      setValue('country_code', countryCode);
    }
  }, [setValue]);

  useEffect(() => {
    fetchLoginAdmin();
  }, [fetchLoginAdmin]);

  return (
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Profile
        </Typography>
      </Box>

      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Box
          component="div"
          sx={{
            display: { xs: '', md: 'flex' },
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: '20px',
            width: '100%',
            height: '100%',
          }}
        >
          <Stack
            justifyContent="start"
            // mb="20px"
            sx={{
              width: {
                xs: '100%',
                md: '30%',
                lg: '25%',
              },
            }}
          >
            <Card
              sx={{
                padding: 4.6,
                paddingTop: 5,
                paddingBottom: 5,
                height: 'auto',
              }}
            >
              <Stack
                sx={{
                  height: '100%',
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Stack>
                  <RHFUploadAvatar
                    name="admin_images"
                    maxSize={3145728}
                    folder={FOLDER_NAME.ADMIN}
                    onHandleDrop={(fileName: any, options) => {
                      setValue('admin_images', fileName, options);
                      setValue('image', fileName, options);
                    }}
                    helperText
                  />
                </Stack>

                <Stack mt="5px">
                  <Box>
                    <Typography variant="h6" style={{ textAlign: 'center' }}>
                      {adminProfile?.data?.first_name} {adminProfile?.data?.last_name}
                    </Typography>
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      style={{ textAlign: 'center' }}
                    >
                      {adminProfile?.data?.role?.name}
                    </Typography>
                  </Box>
                </Stack>
              </Stack>
            </Card>
          </Stack>

          <Stack
            sx={{
              width: {
                xs: '100%',
                md: '70%',
                lg: '75%',
              },

              height: 'auto',
            }}
          >
            {/* Profile Information Card */}
            <Card>
              <Typography variant="h6" pl={3} pt={4} pb={2} gutterBottom>
                Profile Info
              </Typography>

              <Grid container spacing={2} p={2} pl={0} sx={{ marginLeft: '0px', width: 'auto' }}>
                <Grid item xs={12} md={6}>
                  <RHFTextField fullWidth name="first_name" label="First Name" required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFTextField fullWidth name="last_name" label="Last Name" required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFTextField fullWidth name="email" label="Email" required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    alignItems="flex-start"
                  >
                    <RHFAutocomplete
                      type="country"
                      options={countries}
                      name="country_code"
                      label="Code"
                      required
                      sx={{ width: { xs: '100%', sm: '30%' } }}
                      getOptionLabel={(option: any) => `+${option.phone}`}
                      isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                      onChange={(_event, newValue: any) =>
                        setValue('country_code', newValue || null)
                      }
                    />
                    <RHFTextField
                      fullWidth
                      name="mobile_number"
                      label="Mobile No"
                      required
                      inputProps={{
                        maxLength: 10,
                        inputMode: 'numeric',
                        pattern: '[0-9]*',
                      }}
                    />
                  </Stack>
                </Grid>
              </Grid>

              <Box textAlign="right" m={4} mr={2}>
                <Button
                  disabled={isSubmitting}
                  variant="contained"
                  sx={{ bgcolor: '#255DA7' }}
                  type="submit"
                >
                  Update
                </Button>
              </Box>
            </Card>
          </Stack>
        </Box>
      </FormProvider>

      {/* Change Password */}
      <Box
        component="div"
        sx={{
          display: { xs: '', md: 'flex' },
          flexDirection: 'row',
          justifyContent: 'end',
          gap: '20px',
          width: '100%',
          height: '100%',
        }}
      >
        <Stack
          mb="20px"
          sx={{
            width: {
              xs: '100%',
              md: '70%',
              lg: '73.5%',
            },
          }}
        >
          {/* Change Password */}
          <ChangePassword />
        </Stack>
      </Box>
    </DashboardContent>
  );
}
