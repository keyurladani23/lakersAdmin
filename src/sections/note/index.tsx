import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { Grid, Stack, Button } from '@mui/material';

import { FORM_VALIDATION } from 'src/utils/constants';

import DialogModal from 'src/components/dialog-modal/dialog-modal';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

const ActionNote = ({ openNoteForm, setNoteValue, handleFormSubmit, onFormSubmit }: any) => {
  const validationSchema = yup.object().shape({
    note: yup.string().required(FORM_VALIDATION?.REQUIRED?.NOTE),
  });

  const methods = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      note: '',
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
  } = methods;

  const onSubmit = async (data: any) => {
    try {
      setNoteValue('note', data.note);
      handleFormSubmit(onFormSubmit)();
      openNoteForm.onFalse();
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const handleClose = () => {
    setValue('note', ''); // reset note
    openNoteForm.onFalse();
  };

  return (
    <DialogModal
      dialogTitle="Add Note"
      dialogContent={
        <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
          <Grid item xs={12} md={12} py={3}>
            <RHFTextField fullWidth name="note" label="Note" rows={4} multiline required />
          </Grid>
          <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              type="submit"
              disabled={isSubmitting}
            >
              Add Note
            </Button>
            <Button variant="outlined" onClick={handleClose}>
              Cancel
            </Button>
          </Stack>
        </FormProvider>
      }
      open={openNoteForm.value}
      onClose={handleClose}
      maxWidth="md"
    />
  );
};

export default ActionNote;
