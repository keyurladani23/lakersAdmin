import * as Yup from 'yup';
import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { loginApi } from 'src/api/auth';
import { settingListApi } from 'src/api/setting';

import Box from '@mui/material/Box';
import { Grid, Link } from '@mui/material';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';
import InputAdornment from '@mui/material/InputAdornment';

import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import useTreeDataStore from 'src/hooks/use-zustand';

import { FORM_VALIDATION } from 'src/utils/constants';
import { setEncryptedItem } from 'src/utils/cryptography';

import { Iconify } from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

// ----------------------------------------------------------------------
const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
    .required(FORM_VALIDATION?.REQUIRED?.EMAIL),
  password: Yup.string()
    .required(FORM_VALIDATION?.REQUIRED?.PASSWORD)
    .min(6, FORM_VALIDATION?.REQUIRED?.RANGE?.PASSWORD),
});

export function SignInView() {
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const { setUserToken, setUserModulePermissions, setUserData, setAppSettingData } =
    useTreeDataStore();
  const method = useForm({
    resolver: yupResolver(validationSchema),
  });
  const {
    handleSubmit,
    formState: { isSubmitting },
  } = method;

  const handleGetSettingData = async () => {
    const response = await settingListApi();
    if (response.status === 200) {
      const table_row_per_page = response?.data?.data?.rows.find(
        (row: any) => row.name === 'table_row_per_page'
      );
      setAppSettingData({ table_row_per_page: table_row_per_page.value });
    }
  };

  const onSubmit = handleSubmit(async (data: any) => {
    const response = await loginApi({ data });
    if (response.status === 200) {
      // localStorage.setItem('token', response?.data?.data?.token);
      setEncryptedItem('token', response?.data?.data?.token);
      setUserToken(response?.data?.data?.token ?? '');
      setUserModulePermissions(response?.data?.data?.role?.modules ?? []);
      setUserData({
        first_name: response?.data?.data?.first_name,
        last_name: response?.data?.data?.last_name,
        email: response?.data?.data?.email,
        image:
          response?.data?.data?.admin_images.length > 0
            ? response?.data?.data?.admin_images[0]?.image
            : '',
      });
      handleGetSettingData();
      router.push('/dashboard');
      enqueueSnackbar(response.data?.message, {
        variant: 'success',
      });
    } else {
      enqueueSnackbar(response.data?.message, {
        variant: 'error',
      });
    }
  });
  const [showPassword, setShowPassword] = useState(false);

  const renderForm = (
    <>
      <Grid container spacing={3} mb={2}>
        <Grid item xs={12} md={12}>
          <RHFTextField fullWidth name="email" label="Email address" required />
        </Grid>
        <Grid item xs={12} md={12}>
          <RHFTextField
            fullWidth
            name="password"
            label="Password"
            required
            type={showPassword ? 'text' : 'password'}
            // required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                    <Iconify icon={showPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>
      </Grid>
      {/* <Link
        variant="subtitle2"
        color="inherit"
        href="/forgot-password"
        sx={{ mb: 2, textAlign: 'right', display: 'block' }} // Ensures text alignment
      >
        Forgot password?
      </Link> */}
      <Link
        component={RouterLink}
        variant="subtitle2"
        color="inherit"
        sx={{ mb: 2, textAlign: 'right', display: 'block' }}
        href="/forgot-password"
      >
        Forgot password?
      </Link>
      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        sx={{ bgcolor: '#255DA7' }}
        variant="contained"
        disabled={isSubmitting}
      >
        Sign in
      </LoadingButton>
    </>
  );

  return (
    <>
      <Box gap={1.5} display="flex" flexDirection="column" alignItems="center" sx={{ mb: 5 }}>
        <img src="/assets/images/logo.svg" alt="logo" width={200} height={150} />
        <Typography variant="h5">Sign in</Typography>
      </Box>
      <FormProvider methods={method} onSubmit={onSubmit}>
        {renderForm}
      </FormProvider>
    </>
  );
}
