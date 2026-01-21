import 'src/global.css';

import React from 'react';
import { SnackbarProvider } from 'notistack';

import { ThemeProvider } from 'src/theme/theme-provider';

import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';

import { Router } from 'src/routes/sections';

import { useScrollToTop } from 'src/hooks/use-scroll-to-top';

import ImagePreview from './components/image/image_preview';

const notistackRef = React.createRef<SnackbarProvider>();

const onClose = (key: any) => () => {
  notistackRef.current?.closeSnackbar(key);
};
export default function App() {
  useScrollToTop();
  return (
    <SnackbarProvider
      ref={notistackRef}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      action={(key: any) => (
        <IconButton aria-label="close" color="inherit" onClick={onClose(key)}>
          <CloseIcon />
        </IconButton>
      )}
    >
      <ThemeProvider>
        <Router />
        <ImagePreview />
      </ThemeProvider>
    </SnackbarProvider>
  );
}
