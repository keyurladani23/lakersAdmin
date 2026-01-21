import type { DatePickerProps } from '@mui/lab';
import type { DateValidationError, PickerChangeHandlerContext } from '@mui/x-date-pickers';

import dayjs from 'dayjs';
import { Controller, useFormContext } from 'react-hook-form';

import { Grid, FormHelperText } from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';

import { useBoolean } from 'src/hooks/use-boolean';

// ----------------------------------------------------------------------

type Props = DatePickerProps<any> & {
  name: string;
  label: string;
  clearable?: boolean;
  slotProps?: {
    [key: string]: any;
  };
  disabled?: boolean;
  required?: boolean;
  minDate?: any;
  maxDate?: any;
  onChange?:
    | ((value: any, context: PickerChangeHandlerContext<DateValidationError>) => void)
    | undefined;
};

export default function RHFDatePicker({
  name,
  label,
  minDate,
  maxDate,
  required,
  ...other
}: Props) {
  const { control, setValue, register } = useFormContext();

  const openInField = useBoolean();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              {...register(name)}
              name={name}
              label={label}
              format="DD-MM-YYYY"
              minDate={minDate}
              maxDate={maxDate}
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
              }}
              onChange={(event: any) => {
                field.onChange(event ? dayjs(event).format('YYYY-MM-DD') : null);
                setValue(name, event ? dayjs(event).format('YYYY-MM-DD') : null, {
                  shouldValidate: true,
                });
              }}
              // dayjs(field.value).date() ? dayjs(field.value) : undefined
              value={field?.value ? dayjs(field.value) : null}
              disabled={other.disabled ?? false}
              {...other}
            />
          </LocalizationProvider>
          {error && <FormHelperText error={!!error}>{error && error.message}</FormHelperText>}
        </Grid>
      )}
    />
  );
}
