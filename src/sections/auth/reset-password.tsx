import * as Yup from 'yup';
import React, { useState } from 'react';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { resetPasswordApi } from 'src/api/auth';

import { LoadingButton } from '@mui/lab';
import IconButton from '@mui/material/IconButton';
import { Box, Grid, Typography } from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';

import { useRouter } from 'src/routes/hooks';

import useTreeDataStore from 'src/hooks/use-zustand';

import { FORM_VALIDATION } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

const validationSchema = Yup.object().shape({
  new_password: Yup.string()
    .required(FORM_VALIDATION?.REQUIRED?.NEW_PASSWORD)
    .min(6, FORM_VALIDATION?.REQUIRED?.RANGE?.PASSWORD),
  confirm_password: Yup.string()
    .oneOf([Yup.ref('new_password')], FORM_VALIDATION?.REQUIRED?.MATCH?.PASSWORD)
    .required(FORM_VALIDATION?.REQUIRED?.CONFIRM_PASSWORD),
});

const defaultValues = {
  new_password: '',
  confirm_password: '',
};

export const ResetPassword = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { setResetToken } = useTreeDataStore();
  // const { resetToken, setResetToken } = useTreeDataStore();
  const router = useRouter();

  const method = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = method;

  const onSubmit = handleSubmit(async (data: any) => {
    const resetData = {
      ...data,
    };
    const response = await resetPasswordApi({ resetData });
    if (response.status === 200) {
      router.push('/sign-in');
      localStorage.removeItem('email');
      localStorage.removeItem('resetToken');
      setResetToken('');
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
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={12}>
          <RHFTextField
            fullWidth
            name="new_password"
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            required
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

        <Grid item xs={12} md={12}>
          <RHFTextField
            fullWidth
            name="confirm_password"
            label="Confirm Password"
            type={showConfirmPassword ? 'text' : 'password'}
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    edge="end"
                  >
                    <Iconify
                      icon={showConfirmPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                    />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>
      </Grid>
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
        <Typography variant="h5">Reset Password</Typography>
      </Box>

      <FormProvider methods={method} onSubmit={onSubmit}>
        {renderForm}
      </FormProvider>
    </>
  );
};
