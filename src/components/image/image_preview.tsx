import React, { useRef, useState, useEffect, useCallback } from 'react';

import { Box, Modal } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const ImagePreviewService = () => {
  let listener: ((imageUrl: string, shouldOpen: boolean) => void) | null = null;

  const subscribe = (callback: (imageUrl: string, shouldOpen: boolean) => void) => {
    listener = callback;
    return () => {
      listener = null;
    };
  };

  const showImage = (imageUrl: string, shouldOpen: boolean) => {
    if (imageUrl && listener) {
      listener(imageUrl, shouldOpen);
    }
  };

  return {
    subscribe,
    showImage,
  };
};

// Create singleton instance
export const imagePreviewService = ImagePreviewService();

// Custom hook for using the service
export const useImagePreview = () => ({
  showImage: (imageUrl: string, shouldOpen: boolean) =>
    imagePreviewService.showImage(imageUrl, shouldOpen),
});

interface ImagePreviewProps {
  onClose?: () => void;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ onClose }) => {
  const [open, setOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const isRegistered = useRef(false);

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    if (!isRegistered.current) {
      const unsubscribe = imagePreviewService.subscribe((url: string, shouldOpen: boolean) => {
        if (shouldOpen) {
          setImageUrl(url);
          setOpen(true);
        }
      });
      isRegistered.current = true;

      return () => {
        unsubscribe();
        isRegistered.current = false;
      };
    }
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setImageUrl('');
    onClose?.();
  }, [onClose]);

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby="image-modal-title"
      aria-describedby="image-modal-description"
    >
      <Box
        onClick={(e) => e.stopPropagation()}
        sx={{
          position: 'relative',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          maxWidth: '500px',
          height: '100%',
          maxHeight: '500px',
          width: '100%',
          borderRadius: '10px',
          background: 'white',
          '&:focus-visible': {
            outline: 'none',
          },
        }}
      >
        <CloseIcon
          onClick={handleClose}
          sx={{
            position: 'absolute',
            top: '-12px',
            right: '-12px',
            background: 'white',
            color: 'black',
            zIndex: 10,
            width: '30px',
            height: '30px',
            padding: '5px',
            borderRadius: '100%',
            cursor: 'pointer',
            '&:hover': {
              backgroundColor: '#255DA7',
              color: 'white',
            },
          }}
        />
        <img
          src={imageUrl}
          alt="Selected"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '10px',
          }}
        />
      </Box>
    </Modal>
  );
};

export default ImagePreview;
