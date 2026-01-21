/**
In this component I have converted a passive event listener to a non-passive event listener. Done this to disable the scroll on the input field of the form.
 */
import type { TextFieldProps } from '@mui/material/TextField';

import { useId, useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import TextField from '@mui/material/TextField';

// ----------------------------------------------------------------------

type Props = TextFieldProps & {
  name: string;
  disableTrim?: boolean;
};

export default function RHFTextField({
  name,
  helperText,
  type,
  disableTrim = false,
  ...other
}: Props) {
  const { control, register } = useFormContext();

  const uniqueId = useId(); // react's hook for generating unique id

  const handleWheel = (event: any) => {
    event.preventDefault();
  };

  useEffect(() => {
    if (type === 'number') {
      const input = document.getElementById(uniqueId);
      if (input) {
        input.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
          input.removeEventListener('wheel', handleWheel);
        };
      }
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          id={uniqueId}
          {...field}
          {...register(name)}
          fullWidth
          type={type}
          value={field.value || ''}
          onChange={(event) => {
            if (type === 'number') {
              field.onChange(Number(event.target.value));
            } else {
              field.onChange(event.target.value);
            }
          }}
          onBlur={(event) => {
            if (!disableTrim && type !== 'number' && typeof event.target.value === 'string') {
              const trimmedValue = event.target.value.trim();
              field.onChange(trimmedValue);
            }
            if (field.onBlur) {
              field.onBlur();
            }
          }}
          error={!!error}
          helperText={error ? error?.message : helperText}
          {...other}
          autoComplete="off"
          sx={{
            '& .MuiOutlinedInput-root': {
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: error?.message ? '#FF5630' : '#255DA7',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: error?.message ? '#FF5630' : '#255DA7',
              },
            },
          }}
        />
      )}
    />
  );
}
