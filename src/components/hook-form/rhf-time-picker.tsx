import type { TimePickerProps } from '@mui/lab';
import type { TimeValidationError, PickerChangeHandlerContext } from '@mui/x-date-pickers';

import dayjs from 'dayjs';
import { Controller, useFormContext } from 'react-hook-form';

import { Grid, FormHelperText } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { TimePicker, LocalizationProvider } from '@mui/x-date-pickers';

import { useBoolean } from 'src/hooks/use-boolean';

// ----------------------------------------------------------------------

type Props = TimePickerProps<any> & {
  name: string;
  label: string;
  minTime?: any;
  maxTime?: any;
  clearable?: boolean;
  slotProps?: {
    [key: string]: any;
  };
  disabled?: boolean;
  required?: boolean;
  onChange?:
    | ((value: any, context: PickerChangeHandlerContext<TimeValidationError>) => void)
    | undefined;
  value?: any;
};

export default function RHFTimePicker({
  name,
  minTime,
  maxTime,
  label,
  required,
  ...other
}: Props) {
  const { control, setValue, register } = useFormContext();

  const openField = useBoolean();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimePicker
              {...register(name)}
              name={name}
              minTime={dayjs(minTime, 'HH:mm:ss')}
              maxTime={dayjs(maxTime, 'HH:mm:ss')}
              label={label}
              open={openField.value}
              onClose={() => openField.onFalse()}
              slotProps={{
                field: { clearable: other.clearable ?? true },
                textField: {
                  required,
                  error: !!error,
                  onClick: () => {
                    if (!other.disabled) {
                      openField.onTrue();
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
                    if (!other.disabled) {
                      openField.onTrue();
                    }
                  },
                },
              }}
              onChange={(event: any) => {
                field.onChange(event ? event.$d : null);
                setValue(name, event?.$d, { shouldValidate: true });
              }}
              value={dayjs(field.value).isValid() ? dayjs(field.value) : null}
              disabled={other.disabled ?? false}
              {...other}
            />
          </LocalizationProvider>
          {error && <FormHelperText error={!!error}>{error.message}</FormHelperText>}
        </Grid>
      )}
    />
  );
}
