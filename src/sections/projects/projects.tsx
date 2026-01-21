import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';

import { DashboardContent } from 'src/layouts/dashboard';
import { getProjectApi, updateProjectApi } from 'src/api/project';

import { Box, Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME } from 'src/utils/constants';

import RHFEditor from 'src/components/hook-form/rhf-editor';
import FormProvider, { RHFTextField } from 'src/components/hook-form';

import ActionNote from '../note';

export const ProjectView = () => {
  const [projectId, setProjectId] = useState<number>(0);
  const openNoteForm = useBoolean();
  const access = useModuleAccess(MODULE_NAME.PROJECTS);

  // Validation Schema
  const validationSchema = yup.object().shape({
    title: yup.string(),
    content: yup.string(),
  });

  // Form default values
  const defaultValues = {
    title: '',
    content: '',
  };

  const methods = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = methods;

  // Submit Handler
  const onSubmit = handleSubmit(async (data) => {
    const payload = {
      id: projectId,
      title: data.title,
      content: data.content,
    };

    const response = await updateProjectApi({ payload });
    if (response?.status === 200) {
      enqueueSnackbar(response?.data?.message || 'Project updated successfully!', {
        variant: 'success',
      });
      openNoteForm.onFalse();
    }
  });

  // Fetch Project Data
  const fetchProjectData = async () => {
    const response = await getProjectApi();
    if (response?.status === 200) {
      const result = response?.data?.data;
      setProjectId(result?.id);
      setValue('title', result?.title || '');
      setValue('content', result?.content || '');
    }
  };

  useEffect(() => {
    fetchProjectData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Project
        </Typography>
      </Box>

      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={2}>
          {/* Title Field */}
          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="title" label="Project Title" />
          </Grid>

          {/* Content Editor */}
          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Content
            </Typography>
            <RHFEditor name="content" />
          </Grid>

          {/* Submit Button */}
          <Stack sx={{ textAlign: 'center', width: '100%', marginTop: '40px' }} alignItems="center">
            {access?.write_access && (
              <Button
                variant="contained"
                sx={{ bgcolor: '#255DA7' }}
                type="submit"
                disabled={isSubmitting}
              >
                Update
              </Button>
            )}
          </Stack>
        </Grid>
      </FormProvider>

      <ActionNote
        openNoteForm={openNoteForm}
        handleFormSubmit={handleSubmit}
        setNoteValue={setValue}
        onFormSubmit={onSubmit}
      />
    </DashboardContent>
  );
};

export default ProjectView;
