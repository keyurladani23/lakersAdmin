import { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';

import { uploadImageApi } from 'src/api/admin';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { alpha } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import FormHelperText from '@mui/material/FormHelperText';

import { fData } from 'src/utils/format-number';

import { Iconify } from '../iconify';

import type { MDDropzoneProps } from './type';

interface EnhancedMDDropzoneProps extends MDDropzoneProps {
  error?: boolean;
  helperText?: string;
  name?: string;
  multiple?: boolean;
  fileName?: any;
}

export default function MDDropzone({
  folder,
  fileName,
  onHandleDrop,
  onRemove,
  error,
  helperText,
  disabled = false,
  maxSize = 5 * 1024 * 1024,
  multiple = false,
  sx,
}: EnhancedMDDropzoneProps) {
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

  const handleDrop = async (acceptedFiles: File[]) => {
    if (!acceptedFiles.length) return;

    const filesToUpload = multiple ? acceptedFiles : [acceptedFiles[0]];

    const uploadPromises = filesToUpload.map(async (file) => {
      const newFile = Object.assign(file, {
        preview: URL.createObjectURL(file),
      });

      const formData = new FormData();
      formData.append('folderName', folder);
      formData.append('file', newFile);

      try {
        const response = await uploadImageApi({ data: formData });
        if (response.status === 200) {
          const uploadedData = response.data.data[0];

          if (multiple) {
            setUploadedFiles((prev) => [...prev, uploadedData]);
            onHandleDrop?.(uploadedData, { shouldValidate: true });
          } else {
            setUploadedFiles([uploadedData.name]);
            onHandleDrop?.(uploadedData.name, { shouldValidate: true });
          }
        }
      } catch (uploadError) {
        console.error('Upload failed:', uploadError);
      }
    });

    await Promise.all(uploadPromises);
  };

  const handleRemove = (fileToRemove: string) => {
    setUploadedFiles((prev) =>
      prev.filter((file) => file.name !== fileToRemove && file.url !== fileToRemove)
    );
    onRemove?.(fileToRemove);
  };

  // useEffect(() => {
  //   if (fileName) {
  //     if (multiple && Array.isArray(fileName)) {
  //       setUploadedFiles(fileName.map((url) => ({ url })));
  //     } else if (!multiple && typeof fileName === 'string') {
  //       setUploadedFiles([{ url: fileName }]);
  //     }
  //   }
  // }, [fileName, multiple]);
  useEffect(() => {
    if (fileName) {
      if (multiple && Array.isArray(fileName)) {
        setUploadedFiles(
          fileName.map((file: any) => ({
            name: file.name,
            url: file.url,
          }))
        );
      } else if (!multiple && typeof fileName === 'string') {
        const url = fileName;
        const name = url.split('/').pop();
        setUploadedFiles([{ name, url }]);
      }
    }
  }, [fileName, multiple]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    multiple,
    disabled,
    accept: { 'application/pdf': [], 'image/*': [], 'video/*': [] },
    maxSize,
    onDrop: handleDrop,
  });

  return (
    <>
      <Box
        {...getRootProps()}
        sx={{
          p: 4,
          width: '100%',
          borderRadius: 2,
          textAlign: 'center',
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
          border: (theme) => `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          ...(isDragActive && {
            borderColor: 'primary.main',
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
          }),
          ...(disabled && { opacity: 0.6, pointerEvents: 'none' }),
          ...(isDragReject && { borderColor: 'error.main' }),
          ...(sx || {}),
        }}
      >
        <input {...getInputProps()} style={{ ...getInputProps().style, position: 'relative' }} />
        <Stack spacing={1} alignItems="center" justifyContent="center">
          {uploadedFiles.length > 0 && !multiple && (
            <Stack
              alignItems="center"
              justifyContent="center"
              spacing={1}
              sx={{ width: 1, height: 1 }}
            >
              <Iconify icon="mdi:file" width={40} />
              <Typography variant="body2" noWrap sx={{ maxWidth: 500 }}>
                {uploadedFiles[0]?.name || uploadedFiles[0]?.url || uploadedFiles[0]}
              </Typography>
            </Stack>
          )}
          {uploadedFiles.length > 0 && !multiple ? null : (
            <>
              <Iconify icon="solar:cloud-upload-bold" width={44} color="primary.main" />
              <Typography variant="subtitle2">Drag & drop or click to upload</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Max file size: {fData(maxSize)}
              </Typography>
            </>
          )}
        </Stack>
      </Box>

      {/* Uploaded preview */}
      {uploadedFiles.length > 0 && multiple ? (
        <Box
          mt={2}
          sx={{
            display: 'flex',
            gap: 2,
            overflowX: 'auto',
            p: 1,
          }}
        >
          {uploadedFiles.map((file, index) => {
            const fileUrl = file.url || file;
            const isVideo = /\.(mp4|webm|ogg|mov|avi|mkv|flv|wmv|m4v)$/i.test(fileUrl);

            return (
              <Box
                key={index}
                sx={{
                  position: 'relative',
                  minWidth: 80,
                  width: 80,
                  height: 80,
                  borderRadius: 2,
                  overflow: 'hidden',
                  bgcolor: 'grey.100',
                }}
              >
                {isVideo ? (
                  <video
                    src={fileUrl}
                    width="100%"
                    height="100%"
                    muted
                    loop
                    autoPlay
                    playsInline
                    style={{ objectFit: 'cover', borderRadius: '8px' }}
                  />
                ) : (
                  <img
                    src={fileUrl}
                    alt="uploaded"
                    width="100%"
                    height="100%"
                    style={{
                      objectFit: 'cover',
                      borderRadius: '8px',
                      display: 'block',
                    }}
                  />
                )}

                <IconButton
                  size="small"
                  onClick={() => handleRemove(file.name || fileUrl)}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    backgroundColor: 'primary.main',
                    color: 'common.white',
                    width: 24,
                    height: 24,
                    border: '2px solid white',
                    zIndex: 2,
                    '&:hover': {
                      backgroundColor: 'primary.main',
                    },
                    boxShadow: 1,
                  }}
                >
                  <Iconify icon="eva:close-fill" width={14} height={14} />
                </IconButton>
              </Box>
            );
          })}
        </Box>
      ) : null}

      {error && (
        <FormHelperText error sx={{ ml: 1 }}>
          {helperText}
        </FormHelperText>
      )}
    </>
  );
}
