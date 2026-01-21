import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useCallback } from 'react';

import { addSkillApi, editSkillByIdApi, updateSkillByIdApi } from 'src/api/skill';

import { Grid, Stack, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchSkillList: any;
  openAddSkillForm: any;
  editJobSkillRowId?: string | number | any;
}
export const CreateSkill = ({
  formType,
  fetchSkillList,
  openAddSkillForm,
  editJobSkillRowId,
}: Type) => {
  const openNoteForm = useBoolean();

  const validationSchema = yup.object().shape({
    name: yup.string().required(FORM_VALIDATION?.REQUIRED?.NAME),
    is_active: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.STATUS),
  });
  const defaultValues = {
    name: '',
    is_active: { id: 1, label: 'Active', value: 'active' },
  };
  const editDefaultValues = {
    name: '',
    is_active: { id: 1, label: 'Active', value: 'active' },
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
    setValue,
  } = methods;

  useEffect(() => {
    if (editJobSkillRowId && formType === 'edit') {
      fetchSkillById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editJobSkillRowId, formType]);

  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const skill = {
      ...data,
      name: data.name,
      is_active: +data.is_active.id,
      ...(formType === 'edit' && editJobSkillRowId && { id: editJobSkillRowId }),
    };
    // API Call
    const response =
      formType === 'edit' ? await updateSkillByIdApi({ skill }) : await addSkillApi({ skill });

    if (response?.status === 200) {
      fetchSkillList();
      openAddSkillForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  const fetchSkillById = useCallback(async () => {
    const response = await editSkillByIdApi({ id: editJobSkillRowId });
    if (response?.status === 200) {
      setValue('name', response?.data?.data?.name);
      const status = STATUS.find(
        (option: any) => option.id === response?.data?.data?.is_active.toString()
      );
      setValue('is_active', status || STATUS[1]);
    }
  }, [editJobSkillRowId, setValue]);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="Name" required />
          </Grid>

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
            {formType === 'add' ? 'Add Job Skill' : 'Edit Job Skill'}
          </Button>
          <Button variant="outlined" onClick={() => openAddSkillForm.onFalse()}>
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
    </>
  );
};
