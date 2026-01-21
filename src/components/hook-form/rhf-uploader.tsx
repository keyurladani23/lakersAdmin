import { useState } from 'react';
import { useWatch, Controller, useFormContext } from 'react-hook-form';

import { uploadImageApi } from 'src/api/admin';

import { Box, Typography } from '@mui/material';

import { Iconify } from '../iconify';

interface ImageUploaderProps {
  onUpload?: (file: File | any) => void;
  name: string;
  required?: boolean;
  folderName: string;
}

const RHFUploader = ({ onUpload, name, folderName, required = false }: ImageUploaderProps) => {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext();
  const [preview, setPreview] = useState<any>(null);
  const imageValue = useWatch({ control, name });

  // image upload handler
  const handleImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('folderName', folderName);
    formData.append('file', file);

    try {
      const response = await uploadImageApi({ data: formData });
      if (response.status === 200) {
        setValue(name, response.data.data[0].name, { shouldValidate: true });
      }
      // Optionally update field value with response URL
      if (onUpload) onUpload(response);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  return (
    <>
      <Controller
        name={name}
        control={control}
        rules={required ? { required: 'Image is required' } : {}}
        // eslint-disable-next-line no-empty-pattern
        render={({}) => (
          <Box
            sx={{
              position: 'relative',
              width: 120,
              height: 120,
              borderRadius: '50%',
              overflow: 'hidden',
              cursor: 'pointer',
              border: `1px dashed ${errors[name]?.message ? '#FF5630' : '#141a2152'} `,
              '&:hover .overlay': { opacity: 1 },
            }}
          >
            {preview || imageValue ? (
              <img
                src={preview || imageValue}
                alt="Preview"
                width="100%"
                height="100%"
                style={{ objectFit: 'cover', borderRadius: '50%' }}
              />
            ) : (
              <Box
                sx={{
                  position: 'absolute',
                  top: '54%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <Iconify
                  icon="eva:cloud-upload-outline"
                  sx={{ ml: '16px', color: errors[name]?.message ? '#FF5630' : '#141a2152' }}
                />
                <Typography
                  sx={{ fontSize: '9px', color: errors[name]?.message ? '#FF5630' : '#141a2152' }}
                >
                  Upload Photo
                </Typography>
              </Box>
            )}
            <Box
              className="overlay"
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: '#141a2152',
                color: 'white',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                opacity: 0,
                transition: 'opacity 0.3s',
              }}
            >
              <Typography variant="caption">Upload Photo</Typography>
            </Box>
            <input
              type="file"
              accept="image/*"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'pointer',
              }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                // File validations
                const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
                const maxSize = 2 * 1024 * 1024;

                if (!allowedTypes.includes(file.type)) {
                  console.error('Invalid file type');
                  return;
                }
                if (file.size > maxSize) {
                  console.error('File too large');
                  return;
                }

                setPreview(URL.createObjectURL(file));
                await handleImageUpload(file);
              }}
            />
          </Box>
        )}
      />
      {errors[name] && (
        <Typography color="error" sx={{ fontSize: '12px', mt: '2px' }}>
          {errors[name]?.message as string}
        </Typography>
      )}
    </>
  );
};

export default RHFUploader;
