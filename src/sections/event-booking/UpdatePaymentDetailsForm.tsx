import * as yup from 'yup';
import { useState } from 'react';
import { enqueueSnackbar } from 'notistack';

import { callbackApi } from 'src/api/event-booking';

import { Box, Button, TextField } from '@mui/material';

interface UpdatePaymentDetailsFormProps {
  bookingId: number | null;
  initialTransactionId?: string;
  onClose: () => void;
  onSuccess: () => void;
}

// Yup validation schema
const validationSchema = yup.object().shape({
  transaction_id: yup.string().required('Transaction ID is required').trim(),
  payment_id: yup.string().required('Payment ID is required').trim(),
});

export default function UpdatePaymentDetailsForm({
  bookingId,
  initialTransactionId = '',
  onClose,
  onSuccess,
}: UpdatePaymentDetailsFormProps) {
  const [formData, setFormData] = useState({
    transaction_id: initialTransactionId,
    razorpay_signature: '',
    payment_id: '',
    note: 'The order has been confirmed manually.',
  });

  const [errors, setErrors] = useState({
    transaction_id: '',
    payment_id: '',
  });

  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = async () => {
    try {
      await validationSchema.validate(formData, { abortEarly: false });
      setErrors({
        transaction_id: '',
        payment_id: '',
      });
      return true;
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        const newErrors = {
          transaction_id: '',
          payment_id: '',
        };

        err.inner.forEach((error) => {
          if (error.path && error.path in newErrors) {
            newErrors[error.path as keyof typeof newErrors] = error.message;
          }
        });

        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async () => {
    const isValid = await validateForm();

    if (!isValid) {
      return;
    }

    setLoading(true);
    try {
      const data = {
        id: bookingId,
        transaction_id: formData.transaction_id,
        razorpay_signature: formData.razorpay_signature,
        payment_id: formData.payment_id,
        note: formData.note,
        transaction_status: 'success',
      };
      const response = await callbackApi({ data });

      if (response?.status === 200) {
        enqueueSnackbar(response?.data?.message || 'Payment details updated successfully.', {
          variant: 'success',
        });
        onSuccess();
        onClose();
      } else {
        enqueueSnackbar(response?.data?.message || 'Failed to update payment details.', {
          variant: 'error',
        });
      }
    } catch (error) {
      console.error('Error updating payment details:', error);
      enqueueSnackbar('An error occurred while updating payment details.', {
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, p: 2, minWidth: 400 }}>
      <TextField
        label="Transaction ID"
        fullWidth
        value={formData.transaction_id}
        onChange={(e) => handleInputChange('transaction_id', e.target.value)}
        error={!!errors.transaction_id}
        helperText={errors.transaction_id}
        required
        disabled={loading}
      />

      <TextField
        label="Razorpay Signature"
        fullWidth
        value={formData.razorpay_signature}
        onChange={(e) => handleInputChange('razorpay_signature', e.target.value)}
        disabled={loading}
      />

      <TextField
        label="Payment ID"
        fullWidth
        value={formData.payment_id}
        onChange={(e) => handleInputChange('payment_id', e.target.value)}
        error={!!errors.payment_id}
        helperText={errors.payment_id}
        required
        disabled={loading}
      />

      <TextField
        label="Note (Optional)"
        fullWidth
        multiline
        rows={3}
        value={formData.note}
        onChange={(e) => handleInputChange('note', e.target.value)}
        placeholder="Add any additional notes here..."
        disabled={loading}
      />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 1 }}>
        <Button variant="outlined" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          sx={{ bgcolor: '#255DA7' }}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Updating...' : 'Update'}
        </Button>
      </Box>
    </Box>
  );
}
