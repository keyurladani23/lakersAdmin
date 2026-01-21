import type { FileError } from 'react-dropzone/.';

import { useState } from 'react';
import { useWatch, Controller, useFormContext } from 'react-hook-form';

import FormHelperText from '@mui/material/FormHelperText';

import { UploadAvatar } from '../upload';

import type { UploadProps } from '../upload';

// ----------------------------------------------------------------------

interface Props extends Omit<UploadProps, 'file'> {
  name: string;
  rectangle?: boolean;
}

// ----------------------------------------------------------------------

export function RHFUploadAvatar({ name, rectangle, ...other }: Props) {
  const { control } = useFormContext();
  const preview = useWatch({ control, name });
  const [rejectionErrors, setRejectionErrors] = useState<FileError[]>([]);
  return (
    <Controller
      name={name}
      control={control}
      render={({ fieldState: { error } }) => (
        <div>
          <UploadAvatar
            error={!!error}
            rectangle={rectangle}
            file={preview}
            {...other}
            onFileReject={(errors) => setRejectionErrors(errors)}
          />
          {rejectionErrors?.length !== 0 ? (
            <FormHelperText error sx={{ px: 2, textAlign: 'center' }}>
              {rejectionErrors[0].message}
            </FormHelperText>
          ) : (
            <FormHelperText error sx={{ px: 2, textAlign: 'center' }}>
              {error?.message}
            </FormHelperText>
          )}
        </div>
      )}
    />
  );
}
