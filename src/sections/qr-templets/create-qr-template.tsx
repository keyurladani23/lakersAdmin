import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { addQrTemplateApi, updateQrTemplateApi, getQrTemplateByIdApi } from 'src/api/qr-template';

import CloseIcon from '@mui/icons-material/Close';
import { Box, Grid, Stack, Modal, Button, Typography, CircularProgress } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import FormProvider, { RHFCheckbox, RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';
// eslint-disable-next-line perfectionist/sort-imports, import/no-absolute-path
import imageQr from '/assets/images/default/demo_qr.png';

interface Type {
  formType: string;
  fetchQrTemplateList: any;
  openQrTemplateForm: any;
  editQrTemplateRowId: string | number | any;
}

const statusOptions = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];

const CreateQrTemplate = ({
  formType,
  fetchQrTemplateList,
  openQrTemplateForm,
  editQrTemplateRowId,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const openNoteForm = useBoolean();
  const [isTempView, setIsTempView] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const validationSchema = yup.object().shape({
    qr_base_string: yup.string().optional(),
    is_active: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.STATUS),
    image: yup.string().nullable().required(FORM_VALIDATION.REQUIRED.QR_IMAGE),
    title: yup.string().nullable().required(FORM_VALIDATION.REQUIRED.TITLE),
    qr_size: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === 0 ? null : value
      )
      .required(FORM_VALIDATION.REQUIRED.QR_SIZE),
    qr_x: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === 0 ? null : value
      )
      .required(FORM_VALIDATION.REQUIRED.QR_X),
    qr_y: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === 0 ? null : value
      )
      .required(FORM_VALIDATION.REQUIRED.QR_Y),
    text_x: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === 0 ? null : value
      )
      .when('is_show_member_id', {
        is: 1,
        then: (schema) => schema.required(FORM_VALIDATION.REQUIRED.TEXT_X),
        otherwise: (schema) => schema.notRequired(),
      }),

    text_y: yup
      .number()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === '' || originalValue === 0 ? null : value
      )
      .when('is_show_member_id', {
        is: 1,
        then: (schema) => schema.required(FORM_VALIDATION.REQUIRED.TEXT_Y),
        otherwise: (schema) => schema.notRequired(),
      })
      .required(FORM_VALIDATION.REQUIRED.TEXT_Y),
  });
  const defaultValues = {
    qr_base_string: '',
    title: '',
    is_show_member_id: 0,
    preview_with_draw_no: 0,
    is_active: { id: 1, label: 'Active', value: 'active' },
    image: null as string | null,
    qr_size: null,
    qr_x: null,
    qr_y: null,
    text_x: null,
    text_y: null,
  };

  const editDefaultValues = {
    qr_base_string: '',
    title: '',
    member_only: 0,
    is_active: { id: 1, label: 'Active', value: 'active' },
    image: null,
    qr_size: null,
    qr_x: null,
    qr_y: null,
    text_x: null,
    text_y: null,
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues: formType === 'add' ? defaultValues : editDefaultValues,
    context: { formType },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    watch,
    setValue,
  } = methods;

  const onSubmit = handleSubmit(async (data: any) => {
    const qrTemplateData = {
      ...data,
      is_active: +data.is_active.id,
      qr_size: data?.qr_size,
      qr_x: data?.qr_x,
      qr_y: data?.qr_y,
      text_x: data?.is_show_member_id ? data?.text_x : null,
      text_y: data?.is_show_member_id ? data?.text_y : null,
      ...(formType === 'edit' && { id: editQrTemplateRowId }),
      ...(formType === 'edit' && { image: data.image.split('/').pop() }),
    };

    if (formType !== 'edit') {
      const response = await addQrTemplateApi({ qrTemplateData });
      if (response?.status === 200) {
        fetchQrTemplateList();
        openQrTemplateForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const response = await updateQrTemplateApi({ qrTemplateData });
      if (response?.status === 200) {
        fetchQrTemplateList();
        openQrTemplateForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  const fetchQrTemplateDetailsById = useCallback(async () => {
    const response = await getQrTemplateByIdApi({ id: editQrTemplateRowId });
    if (response?.status === 200) {
      const qrTemplateData = response.data.data;

      setProfileImage(qrTemplateData.qr_templates_images?.image || null);
      setValue('image', qrTemplateData.qr_templates_images?.image || null);
      setValue('qr_base_string', qrTemplateData.qr_base_string || '');
      setValue('title', qrTemplateData.title || '');
      setValue('is_show_member_id', qrTemplateData.is_show_member_id || 0);
      setValue('qr_size', qrTemplateData.qr_size || null);
      setValue('qr_x', qrTemplateData.qr_x || null);
      setValue('qr_y', qrTemplateData.qr_y || null);
      setValue('text_x', qrTemplateData.text_x || null);
      setValue('text_y', qrTemplateData.text_y || null);

      const status: any = statusOptions?.find(
        (statusId: any) => +statusId.id === qrTemplateData?.is_active
      );
      setValue('is_active', status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editQrTemplateRowId, setValue]);

  useEffect(() => {
    if (editQrTemplateRowId && formType === 'edit') {
      fetchQrTemplateDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editQrTemplateRowId, formType]);

  const generateQRPreview = async () => {
    if (!profileImage) {
      enqueueSnackbar('Please upload a template image first', { variant: 'error' });
      return;
    }

    const qrSize = watch('qr_size') || 400;
    const qrX = watch('qr_x') || 0;
    const qrY = watch('qr_y') || 0;
    const textX = watch('text_x') || 0;
    const textY = watch('text_y') || 0;

    setIsGenerating(true);
    setIsTempView(true);

    try {
      // Load template image
      const templateImg = new Image();
      templateImg.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        templateImg.onload = resolve;
        templateImg.onerror = reject;
        templateImg.src = profileImage;
      });

      // Create canvas
      const canvas = document.createElement('canvas');
      canvas.width = templateImg.width;
      canvas.height = templateImg.height;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Failed to get 2D context from canvas');
      }

      // Draw template image
      ctx.drawImage(templateImg, 0, 0);

      // Load static QR code image
      const qrImg = new Image();
      qrImg.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        qrImg.onload = resolve;
        qrImg.onerror = reject;
        qrImg.src = imageQr;
      });

      // Calculate QR position using EXACT backend logic
      // Backend uses center-based positioning:
      // qrX = (canvas.width / 2) - (qrSize / 2) + qr_position?.qrX;
      // qrY = (canvas.height / 2) - (qrSize / 2) - qr_position?.qrY; (NOTE: minus for Y!)
      const finalQrX = canvas.width / 2 - qrSize / 2 + qrX;
      const finalQrY = canvas.height / 2 - qrSize / 2 - qrY;

      console.log('Preview QR Position:', {
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
        qrSize,
        inputQrX: qrX,
        inputQrY: qrY,
        finalQrX,
        finalQrY,
      });

      // Draw QR code at calculated position
      ctx.drawImage(qrImg, finalQrX, finalQrY, qrSize, qrSize);

      // Draw text if Display Qr Text is enabled
      if (watch('is_show_member_id') === 1) {
        // Sample member data matching backend
        const memberData = {
          memberId: '12345',
          memberName: 'John Doe',
          ticketId: '2025-1-100',
        };

        // Text styling matching backend
        ctx.fillStyle = '#000';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(255,255,255,0.8)';
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        // Calculate text position using EXACT backend logic
        // Backend: textX = canvas.width / 2 + qr_position?.textX;
        // Backend: textStartY = qrY + qrSize + qr_position?.textY;
        const finalTextX = canvas.width / 2 + textX;
        const textStartY = finalQrY + qrSize + textY;

        // Draw text lines
        ctx.fillText(`Member ID: #${memberData.memberId}`, finalTextX, textStartY);
        ctx.fillText(`Name: ${memberData.memberName}`, finalTextX, textStartY + 15);
        ctx.fillText(`Ticket ID: #${memberData.ticketId}`, finalTextX, textStartY + 30);

        if (watch('preview_with_draw_no') === 1) {
          ctx.font = 'bold 25px Arial';
          ctx.fillText(`Sr No: 1001`, finalTextX, textStartY + 60);
        }
      }

      // Convert canvas to image
      const previewDataUrl = canvas.toDataURL('image/png');
      setPreviewImage(previewDataUrl);
    } catch (error) {
      console.error('Error generating preview:', error);
      enqueueSnackbar('Failed to generate preview', { variant: 'error' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClosePreview = () => {
    setIsTempView(false);
    setPreviewImage(null);
  };

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Qr Template Image *
          </Typography>

          <RHFUploadAvatar
            name="image"
            rectangle
            maxSize={3145728}
            folder={FOLDER_NAME.QR_TEMPLATE}
            onHandleDrop={(fileName: any, options, url: any) => {
              setValue('image', fileName, options);
              setProfileImage(url);
            }}
            helperText
          />
        </Stack>

        <Grid item xs={12} md={12} sx={{ paddingTop: '10px !important' }}>
          <Button
            variant="outlined"
            size="medium"
            onClick={generateQRPreview}
            disabled={!profileImage || isGenerating}
            startIcon={isGenerating ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{
              gap: '10px',
              margin: '20px 10px',
              minWidth: '129px',
            }}
          >
            {isGenerating ? 'Generating Preview...' : 'Preview with QR Code'}
          </Button>
        </Grid>

        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            {/* <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Description *
            </Typography> */}
            <RHFCheckbox
              name="is_show_member_id"
              onValChange={(_, checked) => setValue('is_show_member_id', checked ? 1 : 0)}
              checked={watch('is_show_member_id') === 1}
              label="Display Qr Text"
              // @ts-ignore
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFCheckbox
              name="preview_with_draw_no"
              onValChange={(_, checked) => setValue('preview_with_draw_no', checked ? 1 : 0)}
              checked={watch('preview_with_draw_no') === 1}
              label="Preview With Lucky Draw Number"
              // @ts-ignore
            />
          </Grid>

          <Grid item xs={12} md={12}>
            <RHFTextField type="text" name="title" label="Title" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField name="qr_base_string" label="Qr Base String" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField
              type="number"
              required
              defaultValue={0}
              fullWidth
              name="qr_size"
              label="Qr Size"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField
              type="number"
              required
              fullWidth
              name="qr_x"
              label="Qr Position X (Left To Right)"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField
              type="number"
              required
              fullWidth
              name="qr_y"
              label="Qr Position Y (Top To Bottom)"
            />
          </Grid>
          {watch('is_show_member_id') === 1 && (
            <>
              <Grid item xs={12} md={6}>
                <RHFTextField
                  type="number"
                  required
                  fullWidth
                  name="text_x"
                  label="Text Position X (Left To Right)"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <RHFTextField
                  type="number"
                  required
                  fullWidth
                  name="text_y"
                  label="Text Position Y (Top To Bottom)"
                />
              </Grid>
            </>
          )}
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={STATUS}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(_event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>
        </Grid>
        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Qr Template' : 'Edit Qr Template'}
          </Button>
          <Button variant="outlined" onClick={() => openQrTemplateForm.onFalse()}>
            Cancel
          </Button>
        </Stack>
      </FormProvider>
      <ActionNote
        openNoteForm={openNoteForm}
        handleFormSubmit={handleSubmit}
        setNoteValue={setValue}
        onFormSubmit={onSubmit}
      />
      {/* QR Preview Modal */}
      <Modal
        open={isTempView}
        onClose={handleClosePreview}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
            maxWidth: '95vw',
            maxHeight: '95vh',
            overflow: 'auto',
            outline: 'none',
          }}
        >
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}
          >
            <Typography style={{ margin: 0 }}>QR Template Preview</Typography>
            <CloseIcon
              onClick={handleClosePreview}
              sx={{
                cursor: 'pointer',
                padding: '6px',
                width: '35px',
                height: '35px',
                borderRadius: '50px',
                transition: 'all 0.2s ease-in-out',
                color: `primary`,
              }}
            />
          </Box>

          {isGenerating ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '300px',
              }}
            >
              <CircularProgress />
            </Box>
          ) : previewImage ? (
            <Box>
              <img
                src={previewImage}
                alt="QR Template Preview"
                style={{
                  maxWidth: '100%',
                  maxHeight: '75vh',
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto',
                  border: '1px solid #ddd',
                }}
              />
            </Box>
          ) : null}
        </Box>
      </Modal>
    </>
  );
};

export default CreateQrTemplate;
