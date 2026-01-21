import type { AutocompleteProps } from '@mui/material/Autocomplete';

import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import Chip from '@mui/material/Chip';
import { Paper } from '@mui/material';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';

// ----------------------------------------------------------------------

interface MultiSelectProps<
  T,
  DisableClearable extends boolean | undefined,
  FreeSolo extends boolean | undefined,
> extends Omit<AutocompleteProps<T, true, DisableClearable, FreeSolo>, 'multiple' | 'renderInput'> {
  name: string;
  label?: string;
  placeholder?: string;
  helperText?: React.ReactNode;
  required?: boolean;
  renderOption?: (props: any, option: any) => React.ReactNode;
  chipProps?: any;
}

export function RHMultiSelect<
  T,
  DisableClearable extends boolean | undefined = undefined,
  FreeSolo extends boolean | undefined = undefined,
>({
  name,
  label,
  helperText,
  placeholder,
  required,
  renderOption = (props: any, option: any) => (
    <li {...props} key={option.id || option.value}>
      {option.label || option.value}
    </li>
  ),
  chipProps,
  ...other
}: MultiSelectProps<T, DisableClearable, FreeSolo>) {
  const { control, setValue, register } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Autocomplete
          {...field}
          {...register(name)}
          multiple
          id={`multiselect-${name}`}
          disableCloseOnSelect
          onChange={(event, newValue) => {
            setValue(name, newValue, { shouldValidate: true });
          }}
          PaperComponent={(props) => (
            <Paper
              {...props}
              sx={{
                boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px',
              }}
            />
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label={label}
              placeholder={placeholder}
              error={!!error}
              helperText={error ? error?.message : helperText}
              inputProps={{
                ...params.inputProps,
                autoComplete: 'off',
              }}
              required={!!required}
            />
          )}
          renderOption={renderOption}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => {
              const labelData = (option as any)?.label || (option as any)?.value || option;
              return (
                <Chip
                  {...getTagProps({ index })}
                  key={index}
                  label={labelData}
                  size="small"
                  variant="outlined"
                  sx={{
                    m: 0.5,
                  }}
                  {...chipProps}
                />
              );
            })
          }
          {...other}
          sx={{
            minWidth: '150px',
            '& .MuiOutlinedInput-root': {
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: error?.message ? '#FF5630' : '#255DA7',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: error?.message ? '#FF5630' : '#255DA7',
              },
            },
            ...other.sx,
          }}
        />
      )}
    />
  );
}
