import type { OutlinedInputProps } from '@mui/material';

import { Controller, useFormContext } from 'react-hook-form';

import { InputLabel, FormControl, OutlinedInput, FormHelperText } from '@mui/material';

// ----------------------------------------------------------------------

type Props = OutlinedInputProps & {
  name: string;
  helperText?: string;
};

export default function RHFOutlinedInputField({ name, helperText, type, ...other }: Props) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormControl variant="outlined">
          <InputLabel error={!!error} htmlFor={other.id}>
            {other.label}
          </InputLabel>
          <OutlinedInput
            {...field}
            fullWidth
            type={type}
            value={type === 'number' && field.value === 0 ? '' : field.value}
            onChange={(event) => {
              if (type === 'number') {
                field.onChange(Number(event.target.value));
              } else {
                field.onChange(event.target.value);
              }
            }}
            error={!!error}
            required
            {...other}
          />
          {!!error && (
            <FormHelperText error id="accountId-error">
              {error ? error?.message : helperText}
            </FormHelperText>
          )}
        </FormControl>
      )}
    />
  );
}
