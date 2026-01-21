import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useState, useEffect, useCallback } from 'react';

import { getRole, addRoleApi, updateRolesApi, getModuleListApi } from 'src/api/role-permission';

import { Box, Grid, Stack, Switch, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { STATUS, FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFCheckbox, RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  fetchRolePermissionList: any;
  openRoleForm: any;
  editRoleById: string | number | any;
}

const statusOptions = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];

const AddRolePermission = ({
  formType,
  fetchRolePermissionList,
  openRoleForm,
  editRoleById,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [moduleList, setModuleList] = useState<any>([]);
  const [permissions, setPermissions] = useState<any[]>([]);
  const openNoteForm = useBoolean();

  const validationSchema = yup.object().shape({
    name: yup.string().required(FORM_VALIDATION?.REQUIRED?.ROLE),
    is_active: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION?.REQUIRED?.STATUS),
    isDefault: yup.number().oneOf([0, 1]).required(),
  });

  const defaultValues = {
    name: '',
    isDefault: 0,
    is_active: { id: 1, label: 'Active' },
  };

  const methods = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    watch,
    reset,
  } = methods;

  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const roleData = {
      ...data,
      is_active: +data.is_active.id,
      isDefault: watch('isDefault') ? 1 : 0,
      permissions,
    };

    try {
      let response;
      if (formType === 'add') {
        response = await addRoleApi({ roleData });
      } else {
        roleData.id = editRoleById;
        response = await updateRolesApi({ roleData });
      }

      if (response?.status === 200) {
        fetchRolePermissionList();
        openRoleForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } catch (error) {
      console.error(error);
      enqueueSnackbar('Something went wrong!', { variant: 'error' });
    }
  });

  const fetchModuleList = useCallback(async () => {
    const response = await getModuleListApi();
    if (response.status === 200) {
      setModuleList(response?.data?.data);
    }
  }, []);

  const fetchRoleDetailsById = useCallback(async () => {
    const response = await getRole({ id: editRoleById });
    if (response?.status === 200) {
      const roleData = response?.data?.data;
      const status: any = STATUS?.find((statusId: any) => +statusId.id === roleData?.is_active);

      reset({
        name: roleData?.name,
        is_active: status,
        isDefault: roleData?.isDefault ? 1 : 0,
      });

      // Merge existing permissions with modules
      const mergedPermissions = moduleList.map((module: any) => {
        const existingPerm = roleData?.permissions.find(
          (perm: any) => perm.module_id === module.id
        );
        return {
          module_id: module.id,
          read_access: existingPerm?.read_access || 0,
          write_access: existingPerm?.write_access || 0,
          delete_access: existingPerm?.delete_access || 0,
        };
      });

      setPermissions(mergedPermissions);
    }
  }, [editRoleById, moduleList, reset]);

  useEffect(() => {
    fetchModuleList();
  }, [fetchModuleList]);

  useEffect(() => {
    if (editRoleById && formType === 'edit') {
      fetchRoleDetailsById();
    } else if (formType === 'add') {
      const initialPermissions = moduleList.map((module: any) => ({
        module_id: module.id,
        read_access: 0,
        write_access: 0,
        delete_access: 0,
      }));
      setPermissions(initialPermissions);
    }
  }, [formType, editRoleById, moduleList, fetchRoleDetailsById]);

  const handlePermissionChange = (
    moduleId: number,
    type: 'read_access' | 'write_access' | 'delete_access'
  ) => {
    setPermissions((prevPermissions) =>
      prevPermissions.map((perm) => {
        if (perm.module_id !== moduleId) return perm;

        const newValue = perm[type] === 1 ? 0 : 1;
        const updated = { ...perm, [type]: newValue };

        // If toggling read_access to false, also disable write & delete
        if (type === 'read_access' && newValue === 0) {
          updated.write_access = 0;
          updated.delete_access = 0;
        }

        // If toggling write/delete to true, ensure read_access is true
        if (
          (type === 'write_access' || type === 'delete_access') &&
          newValue === 1 &&
          updated.read_access === 0
        ) {
          updated.read_access = 1;
        }

        return updated;
      })
    );
  };

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="Role Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={statusOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFCheckbox
              name="isDefault"
              onValChange={(_, checked) => setValue('isDefault', checked ? 1 : 0)}
              checked={watch('isDefault') === 1}
              label="Default Role"
            />
          </Grid>

          {/* Permissions Section */}
          <Grid item xs={12}>
            <Box mt={4}>
              <Grid
                container
                spacing={2}
                sx={{ position: 'sticky', top: 0, bgcolor: 'white', zIndex: 1, py: 1 }}
              >
                <Grid item xs={6}>
                  <Typography fontWeight="bold">Module</Typography>
                </Grid>
                <Grid item xs={2}>
                  <Typography fontWeight="bold" textAlign="center">
                    Read
                  </Typography>
                </Grid>
                <Grid item xs={2}>
                  <Typography fontWeight="bold" textAlign="center">
                    Write
                  </Typography>
                </Grid>
                <Grid item xs={2}>
                  <Typography fontWeight="bold" textAlign="center">
                    Delete
                  </Typography>
                </Grid>
              </Grid>

              {moduleList.map((module: any) => {
                const currentPermission =
                  permissions.find((perm) => perm.module_id === module.id) || {};

                return (
                  <Grid container spacing={2} key={module.id} alignItems="center" sx={{ py: 1 }}>
                    <Grid item xs={6}>
                      <Typography>{module.name}</Typography>
                    </Grid>
                    <Grid item xs={2} textAlign="center">
                      <Switch
                        checked={!!currentPermission.read_access}
                        onChange={() => handlePermissionChange(module.id, 'read_access')}
                      />
                    </Grid>
                    <Grid item xs={2} textAlign="center">
                      <Switch
                        checked={!!currentPermission.write_access}
                        onChange={() => handlePermissionChange(module.id, 'write_access')}
                      />
                    </Grid>
                    <Grid item xs={2} textAlign="center">
                      <Switch
                        checked={!!currentPermission.delete_access}
                        onChange={() => handlePermissionChange(module.id, 'delete_access')}
                      />
                    </Grid>
                  </Grid>
                );
              })}
            </Box>
          </Grid>
        </Grid>

        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Role' : 'Edit Role'}
          </Button>
          <Button variant="outlined" onClick={() => openRoleForm.onFalse()}>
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

export default AddRolePermission;
