import * as Yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { forgetPasswordApi } from 'src/api/auth';

import { LoadingButton } from '@mui/lab';
import { Box, Grid, Link, Typography } from '@mui/material';

import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import useTreeDataStore from 'src/hooks/use-zustand';

import { FORM_VALIDATION } from 'src/utils/constants';
import { setEncryptedItem } from 'src/utils/cryptography';

import { Iconify } from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
    .required(FORM_VALIDATION?.REQUIRED?.EMAIL),
});

const ForgotPassword = () => {
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const { setUserOtp } = useTreeDataStore();
  // const { setUserOtp, setResetToken } = useTreeDataStore();
  const method = useForm({
    resolver: yupResolver(validationSchema),
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = method;

  const onSubmit = handleSubmit(async (data: any) => {
    const response = await forgetPasswordApi({ data });
    if (response.status === 200) {
      setUserOtp(response?.data?.data?.otp ?? '');
      // setResetToken(response?.data?.data?.token ?? '');
      // localStorage.setItem('resetToken', response?.data?.data?.token);
      // localStorage.setItem('email', data?.email);

      setEncryptedItem('email', data?.email);
      setEncryptedItem('resetToken', response?.data?.data?.token);

      router.push('/otp-verification');
      enqueueSnackbar(response.data?.message, {
        variant: 'success',
      });
    } else {
      enqueueSnackbar(response.data?.message, {
        variant: 'error',
      });
    }
  });

  const renderForm = (
    <>
      <Grid container spacing={3} mb={2}>
        <Grid item xs={12} md={12}>
          <RHFTextField fullWidth name="email" label="Email address" sx={{ mb: 1.5 }} />
        </Grid>
      </Grid>

      <Box width="100%" display="flex" justifyContent="flex-end">
        <Link
          component={RouterLink}
          variant="subtitle2"
          color="inherit"
          href="/sign-in"
          sx={{
            mb: 1.5,
            alignItems: 'center',
            display: 'inline-flex',
          }}
        >
          <Iconify icon="eva:arrow-ios-back-fill" width={16} />
          Return to sign in
        </Link>
      </Box>
      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        sx={{ bgcolor: '#255DA7' }}
        variant="contained"
        disabled={isSubmitting}
      >
        Submit
      </LoadingButton>
    </>
  );

  return (
    <>
      <Box gap={1.5} display="flex" flexDirection="column" alignItems="center" sx={{ mb: 5 }}>
        <img src="/assets/images/logo.svg" alt="logo" width={200} height={150} />
        <Typography variant="h5">Forgot your password?</Typography>
        <Typography>
          Enter your email and we&lsquo;ll send you a otp to reset your password.
        </Typography>
      </Box>
      <FormProvider methods={method} onSubmit={onSubmit}>
        {renderForm}
      </FormProvider>
    </>
  );
};

export default ForgotPassword;
