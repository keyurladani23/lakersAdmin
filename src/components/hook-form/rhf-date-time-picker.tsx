import type {
  DateTimePickerProps,
  DateValidationError,
  PickerChangeHandlerContext,
} from '@mui/x-date-pickers';

import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { Controller, useFormContext } from 'react-hook-form';

import { Box, Grid, Chip, FormHelperText } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker, LocalizationProvider } from '@mui/x-date-pickers';

import { useBoolean } from 'src/hooks/use-boolean';

dayjs.extend(isBetween);

// ----------------------------------------------------------------------

type Props = DateTimePickerProps<any> & {
  name: string;
  label: string;
  clearable?: boolean;
  slotProps?: {
    [key: string]: any;
  };
  disabled?: boolean;
  required?: boolean;
  minDateTime?: any;
  maxDateTime?: any;
  onChange?:
    | ((value: any, context: PickerChangeHandlerContext<DateValidationError>) => void)
    | undefined;
  dateTimeFormat?: string; // Custom format for storing the value
  displayFormat?: string; // Custom format for displaying
  showTimeZone?: boolean; // Show timezone info
  restrictToBusinessHours?: boolean; // Restrict time selection to business hours
  businessHours?: { start: string; end: string }; // Custom business hours
  quickTimePresets?: boolean; // Show quick time selection chips
};

export default function RHFDateTimePickerEnhanced({
  name,
  label,
  minDateTime,
  maxDateTime,
  required,
  dateTimeFormat = 'YYYY-MM-DD HH:mm:ss', // Default storage format
  displayFormat = 'DD-MM-YYYY hh:mm A', // Default display format
  showTimeZone = false,
  restrictToBusinessHours = false,
  businessHours = { start: '09:00', end: '18:00' },
  quickTimePresets = false,
  ...other
}: Props) {
  const { control, setValue, register, watch } = useFormContext();
  const openInField = useBoolean();
  const currentValue = watch(name);

  const quickPresets = [
    { label: 'Now', value: dayjs() },
    { label: 'Tomorrow 9 AM', value: dayjs().add(1, 'day').hour(9).minute(0).second(0) },
    { label: 'Next Week', value: dayjs().add(1, 'week').hour(9).minute(0).second(0) },
    { label: 'End of Month', value: dayjs().endOf('month').hour(17).minute(0).second(0) },
  ];

  const handleQuickPreset = (presetValue: dayjs.Dayjs) => {
    const formattedValue = presetValue.format(dateTimeFormat);
    setValue(name, formattedValue, { shouldValidate: true });
  };

  const validateBusinessHours = (value: any) => {
    if (!restrictToBusinessHours || !value) return true;

    const selectedTime = dayjs(value);
    const startTime = selectedTime
      .clone()
      .hour(parseInt(businessHours.start.split(':')[0], 10))
      .minute(parseInt(businessHours.start.split(':')[1], 10));
    const endTime = selectedTime
      .clone()
      .hour(parseInt(businessHours.end.split(':')[0], 10))
      .minute(parseInt(businessHours.end.split(':')[1], 10));

    return selectedTime.isBetween(startTime, endTime, 'minute', '[]');
  };

  return (
    <Controller
      name={name}
      control={control}
      rules={{
        validate: {
          businessHours: (value) => {
            if (!validateBusinessHours(value)) {
              return `Time must be between ${businessHours.start} and ${businessHours.end}`;
            }
            return true;
          },
        },
      }}
      render={({ field, fieldState: { error } }) => (
        <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
          {quickTimePresets && (
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {quickPresets.map((preset) => (
                  <Chip
                    key={preset.label}
                    label={preset.label}
                    variant="outlined"
                    size="small"
                    onClick={() => handleQuickPreset(preset.value)}
                    sx={{
                      '&:hover': {
                        backgroundColor: '#255DA7',
                        color: 'white',
                      },
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
              {...register(name)}
              name={name}
              label={label}
              format={displayFormat}
              minDateTime={minDateTime}
              maxDateTime={maxDateTime}
              open={openInField.value}
              onClose={() => openInField.onFalse()}
              slotProps={{
                field: { clearable: other.clearable ?? true },
                textField: {
                  required,
                  error: !!error,
                  onClick: () => {
                    // Only open if not disabled
                    if (!other.disabled) {
                      openInField.onTrue();
                    }
                  },
                  sx: {
                    '& .MuiOutlinedInput-root': {
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: error?.message ? '#FF5630' : '#255DA7',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: error?.message ? '#FF5630' : '#255DA7',
                      },
                    },
                  },
                },
                openPickerIcon: {
                  onClick: () => {
                    // Only open if not disabled
                    if (!other.disabled) {
                      openInField.onTrue();
                    }
                  },
                },
                actionBar: {
                  actions: ['clear', 'cancel', 'accept'],
                },
                digitalClockSectionItem: {
                  sx: restrictToBusinessHours
                    ? {
                        '&[aria-disabled="true"]': {
                          opacity: 0.3,
                          pointerEvents: 'none',
                        },
                      }
                    : undefined,
                },
              }}
              onChange={(event: any) => {
                // Use .toISOString() for a standardized, timezone-aware format
                const formattedValue = event ? dayjs(event).toISOString() : null;
                field.onChange(formattedValue);
                setValue(name, formattedValue, {
                  shouldValidate: true,
                });
              }}
              value={field?.value ? dayjs(field.value) : null}
              disabled={other.disabled ?? false}
              shouldDisableTime={
                restrictToBusinessHours
                  ? (timeValue, clockType) => {
                      if (clockType === 'hours') {
                        const hour = timeValue.hour();
                        const startHour = parseInt(businessHours.start.split(':')[0], 10);
                        const endHour = parseInt(businessHours.end.split(':')[0], 10);
                        return hour < startHour || hour > endHour;
                      }
                      return false;
                    }
                  : undefined
              }
              {...other}
            />
          </LocalizationProvider>

          {showTimeZone && currentValue && (
            <Box sx={{ mt: 1 }}>
              <Chip
                label={`Timezone: ${dayjs(currentValue).format('Z')}`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.75rem' }}
              />
            </Box>
          )}

          {error && <FormHelperText error={!!error}>{error && error.message}</FormHelperText>}
        </Grid>
      )}
    />
  );
}
