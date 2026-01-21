import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import React, { useState, useEffect } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';

import { forgetPasswordApi } from 'src/api/auth';

import { Box, Button, Typography } from '@mui/material';

import { useRouter } from 'src/routes/hooks';

import useTreeDataStore from 'src/hooks/use-zustand';

import { FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFCode } from 'src/components/hook-form';

const otpSchema = yup.object().shape({
  otp: yup
    .string()
    .required(FORM_VALIDATION?.REQUIRED?.OTP)
    .matches(/^\d{6}$/, FORM_VALIDATION?.REQUIRED?.MATCH?.OTP_MATCH),
});

const OtpVerification = () => {
  const router = useRouter();
  const { setUserOtp, userOtp } = useTreeDataStore();
  const { enqueueSnackbar } = useSnackbar();
  const method = useForm({
    resolver: yupResolver(otpSchema), // Add Yup validation
  });
  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
  } = method;

  const onSubmit = handleSubmit(async (data: any) => {
    if (data?.otp === userOtp) {
      router.push('/reset-password');
    } else {
      enqueueSnackbar('Invalid Otp', {
        variant: 'error',
      });
    }
  });

  const [timer, setTimer] = useState(0);
  // const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const resendOTP = async () => {
    setValue('otp', '');
    setTimer(60);
    const response = await forgetPasswordApi({
      data: {
        email: localStorage.getItem('email'),
      },
    });
    if (response?.status === 200) {
      setUserOtp(response?.data?.data?.otp ?? '');
      enqueueSnackbar(response.data?.message, {
        variant: 'success',
      });
    } else {
      enqueueSnackbar(response.data?.message, {
        variant: 'error',
      });
    }
  };

  const renderForm = (
    <Box display="flex" flexDirection="column" alignItems="flex-end">
      <RHFCode name="otp" sx={{ mb: 1.5 }} />

      <Typography sx={{ my: '15px' }}>
        Didn&lsquo;t receive an OTP?{' '}
        <button
          type="button"
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            margin: 0,
            font: 'inherit',
            fontWeight: 'bold',
            cursor: timer === 0 ? 'pointer' : 'not-allowed',
            color: timer === 0 ? '#255DA7' : 'gray',
          }}
          onClick={resendOTP}
          disabled={timer !== 0}
        >
          Resend OTP
        </button>
      </Typography>
      <Typography sx={{ mb: 3 }}>{timer > 0 && `Resend OTP in ${timer}s`}</Typography>

      <Button
        fullWidth
        size="large"
        type="submit"
        sx={{ bgcolor: '#255DA7' }}
        variant="contained"
        disabled={isSubmitting}
      >
        Submit
      </Button>
    </Box>
  );

  return (
    <>
      <Box gap={1.5} display="flex" flexDirection="column" alignItems="center" sx={{ mb: 5 }}>
        <img src="/assets/images/logo.svg" alt="logo" width={200} height={150} />
        <Typography variant="h5">OTP Verification</Typography>
      </Box>
      <FormProvider methods={method} onSubmit={onSubmit}>
        {renderForm}
      </FormProvider>
    </>
  );
};

export default OtpVerification;
