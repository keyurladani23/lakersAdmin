import { useSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteRolePermissionApi, fetchRolePermissionListApi } from 'src/api/role-permission';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import AddRolePermission from './add-permission';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export const RolePermissionView = () => {
  const [tableData, setTableData] = useState<any[]>([]);
  const [totalData, setTotalData] = useState(0);
  const { enqueueSnackbar } = useSnackbar();
  const [editRoleRowId, setEditRoleRowId] = useState<any>('');
  const [formType, setFormType] = useState<string>('add');
  const openRoleForm = useBoolean();
  const { handleCallListApi } = useTreeDataStore();

  const access = useModuleAccess(MODULE_NAME.ROLE);

  const fetchRolePermissionList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];
    const response: any = await fetchRolePermissionListApi({
      data: {
        currentPage,
        itemsPerPage,
        sortBy: sortBy?.length ? sortBy : defaultSortBy,
        filters,
      },
    });
    if (response?.status === 200) {
      setTableData(response?.data?.data?.rows);
      setTotalData(response?.data?.data?.count);
    }
  };

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteRolePermissionApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchRolePermissionList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEditRow = useCallback(
    (id: string) => {
      openRoleForm.onTrue();
      setEditRoleRowId(id);
      setFormType('edit');
    },
    [openRoleForm]
  );
  const handleStatusToggle = useCallback(
    async (row: any) => {
      const response = await toggleStatusApi({
        data: {
          tableName: TABLE_NAME.ROLE,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchRolePermissionList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enqueueSnackbar]
  );

  const columns: any[] = [
    {
      id: 'name',
      label: 'Name',
      accessor: 'name',
      filter: true,
      width: 350,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      // render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      options: [
        { id: '1', label: 'Active' },
        { id: '0', label: 'InActive' },
      ],
    },
    ...(access?.write_access || access?.delete_access
      ? [
          {
            id: '',
            label: 'Action',
            accessor: 'action',
            filter: false,
            filterType: '',
            disableSort: true,
          },
        ]
      : []),
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Role & Permission List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openRoleForm.onTrue();
              }}
            >
              Add Role
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchRolePermissionList}
          access={access}
          count={totalData}
          hideDeleteButtonCondition={{
            accessKey: 'isDefault',
            value: 1,
          }}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Role' : 'Edit Role'}
        dialogContent={
          <AddRolePermission
            formType={formType}
            fetchRolePermissionList={() => handleCallListApi(fetchRolePermissionList)}
            editRoleById={editRoleRowId}
            openRoleForm={openRoleForm}
          />
        }
        open={openRoleForm.value}
        onClose={openRoleForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
