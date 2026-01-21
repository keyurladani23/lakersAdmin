import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import {
  addCommitteeApi,
  editCommitteeApi,
  updateCommitteeApi,
  fetchMemberListApi,
} from 'src/api/committee';

import { Grid, Stack, Button } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchCommitteeList: any;
  openCommitteeForm: any;
  editCommitteeRowId: string | number | any;
  setFormType: any;
}

const CreateCommittee = ({
  formType,
  setFormType,
  fetchCommitteeList,
  openCommitteeForm,
  editCommitteeRowId,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [committeeMemberList, setCommitteeMemberList] = useState<any>([]);
  const openNoteForm = useBoolean();

  //  Validation Schema
  const validationSchema = yup.object().shape({
    member_id: yup.object().required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER),
    tag: yup.string().required(FORM_VALIDATION?.REQUIRED?.TAG),
    is_active: yup.object().required(FORM_VALIDATION?.REQUIRED?.STATUS),
  });

  // Form defaultValues
  const defaultValues = {
    member_id: null,
    tag: '',
    is_active: { id: 1, label: 'Active' },
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues,
    context: { formType },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
  } = methods;

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const committeeData = {
      ...data,
      member_id: data?.member_id?.id,
      tag: data?.tag,
      is_active: +data.is_active.id,
    };

    if (formType !== 'edit') {
      const response = await addCommitteeApi({ committeeData });
      if (response?.status === 200) {
        fetchCommitteeList({});
        openCommitteeForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const committeeDataUpdate = {
        ...data,
        member_id: data?.member_id?.id,
        tag: data?.tag,
        is_active: +data.is_active.id,
        id: editCommitteeRowId,
      };
      const response = await updateCommitteeApi({ committeeDataUpdate });
      if (response?.status === 200) {
        fetchCommitteeList({});
        openCommitteeForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // fetch Member List
  const fetchMemberListData = useCallback(async () => {
    const response = await fetchMemberListApi({
      data: {
        filters: {
          is_active: '1',
        },
        sortBy: [{ id: 'first_name', value: 'asc' }],
      },
    });
    if (response.status === 200) {
      setCommitteeMemberList(response?.data?.data?.rows);
    }
  }, []);

  // Committee get by id
  const fetchCommitteeDetailsById = useCallback(async () => {
    const response = await editCommitteeApi({ id: editCommitteeRowId });
    if (response?.status === 200) {
      setValue('member_id', response?.data?.data?.member?.first_name);
      setValue('tag', response?.data?.data?.tag);

      const findMember = committeeMemberList?.find(
        (role: any) => role.id === response?.data?.data?.member_id
      );

      setValue('member_id', findMember);
      const status: any = STATUS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
    }
  }, [editCommitteeRowId, setValue, committeeMemberList]);

  useEffect(() => {
    if (editCommitteeRowId && formType === 'edit') {
      fetchCommitteeDetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editCommitteeRowId, formType, committeeMemberList]);

  useEffect(() => {
    fetchMemberListData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="member_id"
              label="Head Member"
              options={committeeMemberList}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) =>
                `${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`
              }
              onChange={(_event, newValue: any) =>
                setValue('member_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {`${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`}
                </li>
              )}
              required
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="tag" label="Tag" required />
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
            // onClick={() => openAdddmin.onTrue()}
          >
            {formType === 'add' ? 'Add Committee' : 'Edit Committee'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openCommitteeForm.onFalse();
              setFormType('');
            }}
          >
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

export default CreateCommittee;
