import * as yup from 'yup';
import { enqueueSnackbar } from 'notistack';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { AdminProfile } from 'src/api/changePassword';
import { DashboardContent } from 'src/layouts/dashboard';
import { updateSetting, settingListApi } from 'src/api/setting';

import {
  Box,
  Table,
  Paper,
  Switch,
  Button,
  Select,
  TableRow,
  MenuItem,
  TableBody,
  TableCell,
  Typography,
  FormControl,
  TableContainer,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME, FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField } from 'src/components/hook-form';

import ActionNote from '../note';

interface Setting {
  id: number;
  name: string;
  unit: string;
  value?: number;
  value2?: string;
  is_active?: number;
}

export const Settings = () => {
  const [settings, setSettings] = useState<Setting[]>([]);

  const [businessDuration, setBusinessDuration] = useState<number>(1);
  const [matrimonialDuration, setMatrimonialDuration] = useState<number>(1);
  const [memberMobileNoDuration, setMemberMobileNoDuration] = useState<number>(1);
  const openNoteForm = useBoolean();
  const { appSettings, setAppSettingData } = useTreeDataStore();
  const [role, setRole] = useState('');
  const access = useModuleAccess(MODULE_NAME.SETTING);

  const validationSchema = yup.object().shape({
    settings: yup.array().of(
      yup.object().shape({
        value: yup.number().when('id', {
          is: (id: number) => id !== 9 && id !== 10,
          then: (schema) =>
            schema
              .required(FORM_VALIDATION?.REQUIRED?.SETTINGS?.SETTING_VALUE)
              .typeError(FORM_VALIDATION?.REQUIRED?.SETTINGS?.SETTING_TYPE),
          otherwise: (schema) => schema.notRequired(),
        }),
        value2: yup.string().when('id', {
          is: (id: number) => id === 9 || id === 10,
          then: (schema) => schema.required(FORM_VALIDATION?.REQUIRED?.SETTINGS?.SETTING_VALUE),
          otherwise: (schema) => schema.notRequired(),
        }),
        is_active: yup.boolean(),
      })
    ),
  });

  const defaultValues = {
    settings: [],
  };

  const methods = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
  } = methods;

  const getProfile = async () => {
    const response = await AdminProfile();
    if (response?.status === 200) {
      setRole(response?.data?.data?.role?.name);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  const fetchSettingList = useCallback(async () => {
    try {
      const response = await settingListApi();
      const apiData: Setting[] = response?.data?.data?.rows;
      const table_row_per_page: any = response?.data?.data?.rows.find(
        (row: any) => row.name === 'table_row_per_page'
      );
      setAppSettingData({ table_row_per_page: table_row_per_page?.value ?? 5 });

      const baseSettings = [
        {
          id: 1,
          name: 'Business Record Limit Duration (બિઝનેસ રેકોર્ડ સમયમર્યાદા કેટલા મહિના માટે રાખવી છે)',
          unit: 'Months',
        },
        {
          id: 2,
          name: 'Business Month Record Limit (બિઝનેસ રેકોર્ડ સમયમર્યાદા મુજબ મહિના માં કેટલા બિઝનેસ નાખી શકે છે)',
          unit: 'Records',
        },
        {
          id: 3,
          name: 'Matrimonial Record Limit Duration (મેટ્રિમોનિયલ રેકોર્ડ સમયમર્યાદા કેટલા મહિના માટે રાખવી છે)',
          unit: 'Months',
        },
        {
          id: 4,
          name: 'Matrimonial Month Record Limit (મેટ્રિમોનિયલ રેકોર્ડ સમયમર્યાદા મુજબ મહિના માં કેટલા મેટ્રિમોનિયલ નાખી શકે છે)',
          unit: 'Records',
        },
        {
          id: 5,
          name: 'Add Sub Member Limit (સબ સદસ્ય નાખવાની મર્યાદા ઉમેરો)',
          unit: 'Records',
        },
        {
          id: 6,
          name: 'Member See Mobile Number Duration (મુખ્ય મેમ્બર મોબાઈલ નંબર જોવા માટેની સમયમર્યાદા કેટલા મહિના માટે રાખવી છે)',
          unit: 'Months',
        },
        {
          id: 7,
          name: 'Member See Mobile Number In Month Limit (મુખ્ય મેમ્બર મોબાઈલ નંબર જોવાની સમયમર્યાદા મુજબ મહિના માં કેટલા મોબાઈલ નંબર જોઈ શકે છે)',
          unit: 'Records',
        },
        {
          id: 8,
          name: 'Select Table Row Par Page (કોષ્ટક પંક્તિ પૃષ્ઠ પસંદ કરો)',
          unit: 'Records',
          select: true,
          options: [5, 10, 25, 50],
        },
      ];

      // Only add version + force update if superAdmin
      let extraSettings: any[] = [];
      if (role === 'Super Admin') {
        extraSettings = [
          { id: 9, name: 'Android Version (એન્ડ્રોઇડ વર્ઝન)', unit: 'Version' },
          { id: 10, name: 'IOS Version (આઇઓએસ સંસ્કરણ)', unit: 'Version' },
          {
            id: 11,
            name: 'Force Update (ફોર્સ અપડેટ)',
            unit: 'Update',
            select: true,
            options: [
              { label: 'True', value: 1 },
              { label: 'False', value: 0 },
            ],
          },
          {
            id: 12,
            name: 'Debug Mode (ડીબગ મોડ)',
            unit: 'Update',
            select: true,
            options: [
              { label: 'True', value: 1 },
              { label: 'False', value: 0 },
            ],
          },
        ];
      }

      const initialSettings = [...baseSettings, ...extraSettings];

      const updatedSettings = initialSettings.map((setting) => {
        const matched = apiData.find((item) => item.id === setting.id);

        if (matched) {
          return {
            ...setting,
            value:
              matched.id === 9 || matched.id === 10
                ? matched.value2 && matched?.value
                : (matched.value ?? matched.value2),
            value2: matched.value2,
            is_active: matched.is_active === 1 ? 1 : 0,
          };
        }

        return { ...setting, value: 0, is_active: 1 };
      });

      setSettings(updatedSettings);

      setValue(
        'settings',
        updatedSettings.map((setting) => ({
          ...setting,
          value: setting.value,
          value2: setting.value2,
          is_active: setting.is_active === 1,
        }))
      );
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  }, [setAppSettingData, setValue, role]);

  useEffect(() => {
    fetchSettingList();
  }, [fetchSettingList]);

  useEffect(() => {
    const business_duration = settings.find((s) => s.id === 1)?.value;
    if (business_duration !== undefined) setBusinessDuration(business_duration);

    const matrimonial_duration = settings.find((s) => s.id === 3)?.value;
    if (matrimonial_duration !== undefined) setMatrimonialDuration(matrimonial_duration);

    const member_mobile_no_duration = settings.find((s) => s.id === 6)?.value;
    if (member_mobile_no_duration !== undefined)
      setMemberMobileNoDuration(member_mobile_no_duration);
  }, [settings]);

  const getSettingName = (setting: Setting) => {
    if (setting.id === 2) {
      return `Business ${businessDuration} Month Record Limit (બિઝનેસ રેકોર્ડ સમયમર્યાદા મુજબ ${businessDuration} મહિના માં કેટલા બિઝનેસ નાખી શકે છે)`;
    }
    if (setting.id === 4) {
      return `Matrimonial ${matrimonialDuration} Month Record Limit (મેટ્રિમોનિયલ રેકોર્ડ સમયમર્યાદા મુજબ ${matrimonialDuration} મહિના માં કેટલા મેટ્રિમોનિયલ નાખી શકે છે)`;
    }
    if (setting.id === 7) {
      return `Member See Mobile Number In ${memberMobileNoDuration} Month Limit (મુખ્ય મેમ્બર મોબાઈલ નંબર જોવાની સમયમર્યાદા મુજબ ${memberMobileNoDuration} મહિના માં કેટલા મોબાઈલ નંબર જોઈ શકે છે)`;
    }
    return setting.name;
  };

  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    try {
      const settingData = data.settings.map((setting: any, index: number) => ({
        id: settings[index]?.id,
        value: setting.id === 9 || setting.id === 10 ? null : setting.value,
        value2: setting.id === 9 || setting.id === 10 ? setting.value2 : setting.value2,
        is_active: setting?.is_active ? 1 : 0,
      }));

      const payload = {
        note: data.note,
        settingData,
      };

      const response = await updateSetting({ payload });

      if (response?.status === 200) {
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
        fetchSettingList();
        openNoteForm.onFalse();
      }
    } catch (error) {
      console.error('Error updating settings:', error);
    }
  });

  return (
    <DashboardContent>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Paper elevation={3} sx={{ p: 3, borderRadius: 2, backgroundColor: '#ffffff' }}>
          <TableContainer>
            <Box sx={{ padding: '20px' }}>
              <Box display="flex" alignItems="center" mb={5}>
                <Typography variant="h4" flexGrow={1}>
                  Application Setting Page
                </Typography>
              </Box>

              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Setting Name</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Setting Value</TableCell>
                    <TableCell sx={{ fontWeight: 700, pl: 10 }}>Setting Status</TableCell>
                  </TableRow>

                  {settings.map((setting: any, index) => (
                    <TableRow key={setting.id}>
                      <TableCell>{getSettingName(setting)}</TableCell>

                      <TableCell>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            minHeight: 40,
                          }}
                        >
                          {/* <RHFTextField
                            name={`settings.${index}.value`}
                            size="small"
                            inputProps={{
                              style: {
                                textAlign: 'center',
                                height: '30px',
                                width: '50px',
                              },
                            }}
                          /> */}
                          {setting?.select ? (
                            <Controller
                              name={`settings.${index}.value`}
                              control={methods.control}
                              render={({ field }) => (
                                <FormControl
                                  variant="outlined"
                                  size="small"
                                  style={{ width: '100%' }}
                                >
                                  <Select
                                    {...field}
                                    value={field.value ?? appSettings?.table_row_per_page}
                                    onChange={(e) => {
                                      const selectedValue =
                                        typeof e.target.value === 'string'
                                          ? e.target.value
                                          : Number(e.target.value);
                                      field.onChange(selectedValue);
                                    }}
                                  >
                                    {setting?.options?.map((opt: any, idx: number) => {
                                      const optionValue = typeof opt === 'object' ? opt.value : opt;
                                      const optionLabel = typeof opt === 'object' ? opt.label : opt;

                                      return (
                                        <MenuItem key={idx} value={optionValue}>
                                          {optionLabel}
                                        </MenuItem>
                                      );
                                    })}
                                  </Select>
                                </FormControl>
                              )}
                            />
                          ) : (
                            <RHFTextField
                              name={`settings.${index}.${setting.id === 9 || setting.id === 10 ? 'value2' : 'value'}`}
                              size="small"
                              inputProps={{
                                style: {
                                  textAlign: 'center',
                                  height: '30px',
                                  width: '50px',
                                },
                              }}
                            />
                          )}

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ minWidth: '60px', textAlign: 'left' }}
                          >
                            {setting.unit}
                          </Typography>
                        </Box>
                      </TableCell>

                      <TableCell sx={{ pl: 10 }}>
                        <Controller
                          name={`settings.${index}.is_active`}
                          control={methods.control}
                          render={({ field }) => (
                            <Switch
                              checked={field.value || false}
                              onChange={(e) => field.onChange(e.target.checked)}
                            />
                          )}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Box mt={4} textAlign="center">
                {access?.write_access && (
                  <Button
                    variant="contained"
                    type="submit"
                    sx={{ bgcolor: '#255DA7' }}
                    disabled={isSubmitting}
                  >
                    Update
                  </Button>
                )}
              </Box>
            </Box>
          </TableContainer>
        </Paper>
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
