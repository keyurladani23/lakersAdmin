import { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

import { uploadImageApi } from 'src/api/admin';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { IconButton } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ClearIcon } from '@mui/x-date-pickers';
import Typography from '@mui/material/Typography';

import { fData } from 'src/utils/format-number';

import Image from '../image';
import { Iconify } from '../iconify';

import type { UploadProps } from './types';

// ----------------------------------------------------------------------

export default function UploadAvatar({
  error,
  file,
  disabled,
  helperText,
  sx,
  rectangle,
  folder,
  onFileReject,
  onHandleDrop,
  ...other
}: UploadProps) {
  const maxFileSize = other?.maxSize || 3145728;
  const [preview, setPreview] = useState<any>(null);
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
          onHandleDrop(
            response.data.data[0]?.name,
            {
              shouldValidate: true,
            },
            response.data.data[0]?.url
          );
          setPreview(response.data.data[0]?.url);
        }
        // Optionally update field value with response URL
      } catch (uploadError) {
        console.error('Upload failed:', uploadError);
      }
    }
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject, fileRejections } = useDropzone({
    multiple: false,
    disabled,
    accept: {
      'image/*': [],
    },
    onDrop: handleDrop,
    ...other,
  });

  const hasFile = !!preview || !!file;

  const hasError = isDragReject || !!error;

  const renderPreview = hasFile && (
    <Image
      alt="avatar"
      src={preview || file}
      sx={{
        width: 1,
        height: 1,
        borderRadius: rectangle ? '0%' : '50%',
      }}
    />
  );

  const renderPlaceholder = (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={1}
      className="upload-placeholder"
      sx={{
        top: 0,
        left: 0,
        width: 1,
        height: 1,
        zIndex: 9,
        borderRadius: rectangle ? '0%' : '50%',
        position: 'absolute',
        color: 'text.disabled',
        bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
        transition: (theme) =>
          theme.transitions.create(['opacity'], {
            duration: theme.transitions.duration.shorter,
          }),
        '&:hover': {
          opacity: 0.72,
        },
        ...(hasError && {
          color: 'error.main',
          bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
        }),
        ...(hasFile && {
          zIndex: 9,
          opacity: 0,
          color: 'common.white',
          bgcolor: (theme) => alpha(theme.palette.grey[900], 0.64),
        }),
      }}
    >
      <Iconify icon="solar:camera-add-bold" width={32} />

      <Typography variant="caption">{file ? 'Update photo' : 'Upload photo'}</Typography>
    </Stack>
  );

  const renderContent = (
    <Box
      sx={{
        width: 1,
        height: 1,
        overflow: 'hidden',
        borderRadius: rectangle ? '0%' : '50%',
        position: 'relative',
      }}
    >
      {renderPreview}
      {renderPlaceholder}
    </Box>
  );
  const onClear = () => {
    setPreview(null);
    onHandleDrop('', {
      shouldValidate: true,
    });
  };

  useEffect(() => {
    if (fileRejections.length) {
      const allErrors = fileRejections.flatMap((rej) =>
        rej?.errors?.map((err) => {
          if (err?.code === 'file-too-large') {
            return {
              ...err,
              message: `File is larger than ${Math.round(maxFileSize / (1024 * 1024))} MB`,
            };
          }
          return err;
        })
      );
      if (onFileReject) {
        onFileReject(allErrors);
      }
    } else if (onFileReject) {
      onFileReject([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileRejections, maxFileSize]);

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          width: rectangle ? 744 : 144,
          height: rectangle ? 244 : 144,
          m: 'auto',
        }}
      >
        {/* Clear button */}
        {hasFile && (
          <IconButton
            size="small"
            onClick={onClear}
            sx={{
              position: 'absolute',
              top: rectangle ? -8 : 4,
              right: rectangle ? -8 : 4,
              bgcolor: 'rgba(255, 255, 255, 0.8)',
              zIndex: 1,
              color: 'grey.700',
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: '#255DA7',
                color: 'common.white', // Icon color
              },
            }}
          >
            <ClearIcon fontSize="small" />
          </IconButton>
        )}

        {/* Upload box */}
        <Box
          {...getRootProps()}
          sx={{
            p: 1,
            width: '100%',
            height: '100%',
            cursor: 'pointer',
            overflow: 'hidden',
            borderRadius: rectangle ? '0%' : '50%',
            border: (theme) => `1px dashed ${alpha(theme.palette.grey[500], 0.2)}`,
            ...(isDragActive && {
              opacity: 0.72,
            }),
            ...(disabled && {
              opacity: 0.48,
              pointerEvents: 'none',
            }),
            ...(hasError && {
              borderColor: 'error.main',
            }),
            ...(hasFile && {
              ...(hasError && {
                bgcolor: (theme) => alpha(theme.palette.error.main, 0.08),
              }),
              '&:hover .upload-placeholder': {
                opacity: 1,
              },
            }),
            ...sx,
          }}
        >
          <input {...getInputProps()} />
          {renderContent}
        </Box>
      </Box>

      {helperText && (
        <Typography
          variant="caption"
          sx={{
            mt: 3,
            mx: 'auto',
            display: 'block',
            textAlign: 'center',
            color: 'text.disabled',
          }}
        >
          Allowed *.jpeg, *.jpg, *.png, *.gif
          <br /> max size of {fData(maxFileSize)}
        </Typography>
      )}
    </>
  );
}
