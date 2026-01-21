import * as Yup from 'yup';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';

import { ChanegPasswordAPI } from 'src/api/changePassword';

import {
  Box,
  Grid,
  List,
  Card,
  Stack,
  Button,
  ListItem,
  IconButton,
  Typography,
  ListItemText,
  InputAdornment,
} from '@mui/material';

import { FORM_VALIDATION } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

export function ChangePassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  //  Validation Schema
  const validationSchema = Yup.object().shape({
    old_password: Yup.string()
      .required(FORM_VALIDATION?.REQUIRED?.OLD_PASSWORD)
      .min(6, FORM_VALIDATION?.REQUIRED?.RANGE?.PASSWORD),
    new_password: Yup.string()
      .required(FORM_VALIDATION?.REQUIRED?.NEW_PASSWORD)
      .min(6, FORM_VALIDATION?.REQUIRED?.RANGE?.PASSWORD)
      .matches(/[0-9]/, FORM_VALIDATION?.REQUIRED?.MATCH?.NEW_PASSWORD_NUMERIC)
      .matches(/[a-z]/, FORM_VALIDATION?.REQUIRED?.MATCH?.NEW_PASSWORD_LOWER_CASE)
      .matches(/[A-Z]/, FORM_VALIDATION?.REQUIRED?.MATCH?.NEW_PASSWORD_UPPER_CASE)
      .matches(/[^\w]/, FORM_VALIDATION?.REQUIRED?.MATCH?.NEW_PASSWORD_SPECIAL_CHAR),
    confirm_new_password: Yup.string()
      .oneOf([Yup.ref('new_password')], FORM_VALIDATION?.REQUIRED?.MATCH?.PASSWORD)
      .required(FORM_VALIDATION?.REQUIRED?.CONFIRM_PASSWORD),
  });

  const defaultValues = {
    old_password: '',
    new_password: '',
    confirm_new_password: '',
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    const response = await ChanegPasswordAPI({ data });
    if (response?.status === 200) {
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  const renderForm = (
    <Stack mt="20px">
      <Card sx={{ padding: 3 }}>
        <Typography variant="h6" gutterBottom>
          Change Password
        </Typography>
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={12}>
            <RHFTextField
              name="old_password"
              label="Old Password"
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
              name="new_password"
              label="New Password"
              type={showNewPassword ? 'text' : 'password'}
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                      <Iconify
                        icon={showNewPassword ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                      />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          <Grid item xs={12} md={12}>
            <RHFTextField
              name="confirm_new_password"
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

        <Box mt={4}>
          <Typography variant="subtitle1" fontWeight="bold">
            Password requirements
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={1}>
            Please follow this guide for a strong password
          </Typography>

          <List dense sx={{ pl: 0 }}>
            <ListItem sx={{ pl: 0 }}>
              <ListItemText primary="• Min six characters" />
            </ListItem>
            <ListItem sx={{ pl: 0 }}>
              <ListItemText primary="• At least one digit" />
            </ListItem>
            <ListItem sx={{ pl: 0 }}>
              <ListItemText primary="• At least one lowercase letter" />
            </ListItem>
            <ListItem sx={{ pl: 0 }}>
              <ListItemText primary="• At least one uppercase letter" />
            </ListItem>
            <ListItem sx={{ pl: 0 }}>
              <ListItemText primary="• At least one special character" />
            </ListItem>
          </List>
        </Box>

        <Box textAlign="right" mt={4}>
          <Button
            disabled={isSubmitting}
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
          >
            Update Password
          </Button>
        </Box>
      </Card>
    </Stack>
  );

  return (
    <FormProvider methods={methods} onSubmit={onSubmit}>
      {renderForm}
    </FormProvider>
  );
}
