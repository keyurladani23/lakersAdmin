import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { toggleStatusApi, deleteCommitteeApi, fetchCommitteeListApi } from 'src/api/committee';

import Box from '@mui/material/Box';
import { Avatar } from '@mui/material';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import CreateCommittee from './createCommittee';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function CommitteeView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const { showImage } = useImagePreview();

  const [formType, setFormType] = useState<string>('add');
  const [editCommitteeRowId, setEditCommitteeRowId] = useState<any>('');

  const openCommitteeForm = useBoolean();

  const access = useModuleAccess(MODULE_NAME.COMMITTEE);

  // Fetch Committee List

  const fetchCommitteeList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchCommitteeListApi({
      data: {
        currentPage,
        itemsPerPage,
        sortBy,
        filters,
      },
    });
    if (response?.status === 200) {
      setTableData(response?.data?.data?.rows);
      setTotalData(response?.data?.data?.count);
    }
  };

  //   function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openCommitteeForm.onTrue();
      setEditCommitteeRowId(id);
      setFormType('edit');
    },
    [openCommitteeForm]
  );

  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteCommitteeApi({ id: row });
    if (response?.status === 200) {
      fetchCommitteeList({});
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
          tableName: TABLE_NAME.COMMITTEES,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        fetchCommitteeList({});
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
      label: 'Head Member',
      accessor: 'name',
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          <Avatar
            alt="member Image"
            src="/assets/images/avatar/avatar-24.webp"
            onClick={() => showImage('/assets/images/avatar/avatar-24.webp', true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {rowData?.member?.first_name} {rowData?.member?.middle_name} {rowData?.member?.surname}
        </Box>
      ),
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      disableSort: true,
    },
    {
      id: 'tag',
      label: 'Tag',
      accessor: 'tag',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 400,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 300,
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
            Committee List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openCommitteeForm.onTrue();
              }}
            >
              Add Committee
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchCommitteeList}
          access={access}
          count={totalData}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Committee' : 'Edit Committee'}
        dialogContent={
          <CreateCommittee
            formType={formType}
            fetchCommitteeList={fetchCommitteeList}
            editCommitteeRowId={editCommitteeRowId}
            openCommitteeForm={openCommitteeForm}
            setFormType={setFormType}
          />
        }
        open={openCommitteeForm.value}
        onClose={openCommitteeForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
