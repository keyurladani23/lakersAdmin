// eslint-disable-next-line import/no-extraneous-dependencies
import { useState } from 'react';
import { enqueueSnackbar } from 'notistack';

import { Download, ContentCopy } from '@mui/icons-material';
import { Box, Button, Typography, CircularProgress } from '@mui/material';

// eslint-disable-next-line react/prop-types
export const QrTemplate = ({ ticketImage, memberData }: any) => {
  const memberId = memberData.member_id;
  const memberName = memberData.member_name;
  const ticketId = memberData.ticket_id;

  const [isProcessing, setIsProcessing] = useState(false);
  const [isProcessingCopy, setIsProcessingCopy] = useState(false);

  const handleDownload = async () => {
    try {
      setIsProcessing(true);

      const response = await fetch(ticketImage, { mode: 'cors' });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = `ticket-${ticketId}.png`;
      link.click();

      window.URL.revokeObjectURL(url);

      enqueueSnackbar('Ticket downloaded successfully!', { variant: 'success' });
    } catch (error) {
      console.error('Download failed:', error);
      enqueueSnackbar('Failed to download ticket', { variant: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopy = async () => {
    try {
      setIsProcessingCopy(true);
      const response = await fetch(ticketImage);
      const blob = await response.blob();

      const item = new ClipboardItem({ [blob.type]: blob });
      await navigator.clipboard.write([item]);

      enqueueSnackbar('Ticket copied to clipboard!', { variant: 'success' });
    } catch (error) {
      console.error('Copy failed:', error);
      enqueueSnackbar('Failed to copy ticket', { variant: 'error' });
    } finally {
      setIsProcessingCopy(false);
    }
  };

  return (
    <Box sx={{ textAlign: 'center', p: 2 }}>
      {/* Ticket Image */}
      <Box
        sx={{
          position: 'relative',
          width: '600px',
          margin: '0 auto',
          mb: 3,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          overflow: 'hidden',
        }}
      >
        <img
          src={ticketImage}
          alt="Ticket"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
      </Box>

      {/* Action Buttons */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
        <Button
          variant="contained"
          startIcon={isProcessing ? <CircularProgress size={16} /> : <Download />}
          onClick={handleDownload}
          disabled={isProcessing}
          sx={{ minWidth: 140 }}
        >
          {isProcessing ? 'Processing...' : 'Download'}
        </Button>

        <Button
          variant="outlined"
          startIcon={isProcessingCopy ? <CircularProgress size={16} /> : <ContentCopy />}
          onClick={handleCopy}
          disabled={isProcessingCopy}
          sx={{ minWidth: 140 }}
        >
          {isProcessingCopy ? 'Processing...' : 'Copy to Clipboard'}
        </Button>
      </Box>

      {/* Member Info */}
      <Box sx={{ mt: 3, textAlign: 'left' }}>
        <Typography variant="h6" gutterBottom>
          Ticket Information
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: 1 }}>
          <Typography variant="body2" fontWeight="medium">
            Member ID:
          </Typography>
          <Typography variant="body2">#{memberId}</Typography>

          <Typography variant="body2" fontWeight="medium">
            Name:
          </Typography>
          <Typography variant="body2">{memberName}</Typography>

          <Typography variant="body2" fontWeight="medium">
            Ticket ID:
          </Typography>
          <Typography variant="body2">#{ticketId}</Typography>
        </Box>
      </Box>
    </Box>
  );
};
