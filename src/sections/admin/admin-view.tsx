import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { deleteAdminApi, toggleStatusApi, fetchAdminListApi } from 'src/api/admin';

import Box from '@mui/material/Box';
import { Avatar } from '@mui/material';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import CreateAdmin from './CreateAdmin';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function AdminView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editAdminRowId, setEditAdminRowId] = useState<any>('');
  const access = useModuleAccess(MODULE_NAME.ADMIN);
  const { showImage } = useImagePreview();

  const openAdminForm = useBoolean();
  const { handleCallListApi } = useTreeDataStore();
  // Fetch Admin List
  const fetchAdminList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'first_name', value: 'asc' }];
    const response: any = await fetchAdminListApi({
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

  // function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openAdminForm.onTrue();
      setEditAdminRowId(id);
      setFormType('edit');
    },
    [openAdminForm]
  );
  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteAdminApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchAdminList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // function to handle the toogle status
  const handleStatusToggle = useCallback(
    async (row: any) => {
      const response = await toggleStatusApi({
        data: {
          tableName: TABLE_NAME.ADMIN,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchAdminList);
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
      id: 'first_name',
      label: 'First Name',
      accessor: 'first_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          <Avatar
            alt={rowData?.admin_images[0]?.image}
            src={rowData?.admin_images[0]?.image}
            onClick={() => showImage(rowData?.admin_images[0]?.image, true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {value || '-'}
        </Box>
      ),
    },
    {
      id: 'last_name',
      label: 'Last Name',
      accessor: 'last_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
    {
      id: 'email',
      label: 'Email',
      accessor: 'email',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'mobile_number',
      label: 'Mobile Number',
      accessor: 'mobile_number',
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 250,
      // render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 250,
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
            Admin List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openAdminForm.onTrue();
              }}
            >
              Add Admin
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchAdminList}
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'first_name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Admin' : 'Edit Admin'}
        dialogContent={
          <CreateAdmin
            formType={formType}
            fetchAdminList={() => handleCallListApi(fetchAdminList)}
            editAdminRowId={editAdminRowId}
            openAdminForm={openAdminForm}
          />
        }
        open={openAdminForm.value}
        onClose={openAdminForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
