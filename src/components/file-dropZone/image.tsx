import { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

import { uploadImageApi } from 'src/api/admin';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import FormHelperText from '@mui/material/FormHelperText';

import { fData } from 'src/utils/format-number';

import { Iconify } from '../iconify';
import RejectionFiles from './errors-rejection-files';

import type { MDDropzoneProps } from './type';

interface EnhancedMDDropzoneProps extends MDDropzoneProps {
  error?: boolean;
  helperText?: string;
  name: string;
}

export default function MDDropzone({
  folder,
  fileName,
  onHandleDrop,
  name,
  error,
  helperText,
  disabled = false,
  maxSize = 5 * 1024 * 1024,
  sx,
}: EnhancedMDDropzoneProps) {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const handleDrop = async (acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    const newFile = Object.assign(selectedFile, {
      preview: URL.createObjectURL(selectedFile),
    });

    if (selectedFile) {
      const formData = new FormData();
      formData.append('folderName', folder);
      formData.append('file', newFile);

      try {
        const response = await uploadImageApi({ data: formData });
        if (response.status === 200) {
          const uploadedName = response.data.data[0]?.name;
          onHandleDrop(uploadedName, { shouldValidate: true });
          setUploadedFileName(uploadedName);
        }
      } catch (uploadError) {
        console.error('Upload failed:', uploadError);
      }
    }
  };

  useEffect(() => {
    if (fileName) {
      const file = fileName.split('/').pop() || null;
      setUploadedFileName(file);
    }
  }, [fileName]);

  const { getRootProps, getInputProps, isDragActive, isDragReject, fileRejections } = useDropzone({
    multiple: false,
    disabled,
    accept: { 'application/pdf': [], 'image/*': [] },
    maxSize,
    onDrop: handleDrop,
  });

  return (
    <>
      <Box
        {...getRootProps()}
        sx={{
          p: 3,
          m: 'auto',
          width: '100%',
          height: 200,
          cursor: 'pointer',
          overflow: 'hidden',
          borderRadius: 2,
          border: (theme) =>
            `2px dashed ${error ? theme.palette.error.main : alpha(theme.palette.grey[500], 0.32)}`,
          bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
          textAlign: 'center',
          position: 'relative',
          ...(isDragActive && { opacity: 0.72 }),
          ...(disabled && { opacity: 0.48, pointerEvents: 'none' }),
          ...(isDragReject && { borderColor: 'error.main' }),
          ...(sx || {}),
        }}
      >
        <input {...getInputProps()} name={name} />

        {uploadedFileName ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1}
            sx={{ width: 1, height: 1 }}
          >
            <Iconify icon="mdi:file" width={40} />
            <Typography variant="body2" noWrap sx={{ maxWidth: 500 }}>
              {uploadedFileName}
            </Typography>
          </Stack>
        ) : (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1}
            sx={{ width: 1, height: 1 }}
          >
            <Iconify icon="solar:cloud-upload-bold" width={40} />
            <Typography variant="body2">
              Drag and drop file here, or click to select file
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              File size must be under {fData(maxSize)}
            </Typography>
          </Stack>
        )}
      </Box>

      <RejectionFiles fileRejections={[...fileRejections]} />

      {error && (
        <FormHelperText error sx={{ ml: 1 }}>
          {helperText}
        </FormHelperText>
      )}
    </>
  );
}
