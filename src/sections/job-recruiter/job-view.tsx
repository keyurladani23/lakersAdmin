import { enqueueSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteJobtApi, fetchJobRecruiterListApi } from 'src/api/job';

import { Box, Avatar, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import { CreateJob } from './createJob';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}
export function JobRecruiter() {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const [editJobRowId, setEditJobRowId] = useState<any>('');
  const openJobRecruiterForm = useBoolean();
  const access = useModuleAccess(MODULE_NAME.JOB_RECRUITER);
  const { handleCallListApi } = useTreeDataStore();

  const fetchJobRecruiterList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchJobRecruiterListApi({
      data: {
        currentPage,
        itemsPerPage,
        sortBy,
        filters,
      },
    });
    if (response?.status === 200) {
      const formattedRows = response?.data?.data?.rows.map((row: any) => ({
        ...row,
      }));
      setTableData(formattedRows);
      setTotalData(response?.data?.data?.count);
    }
  };
  const handleEditRow = useCallback(
    (id: string) => {
      openJobRecruiterForm.onTrue();
      setEditJobRowId(id);
      setFormType('edit');
    },
    [openJobRecruiterForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteJobtApi({ id: row });
    if (response?.status === 200) {
      fetchJobRecruiterList({});
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatusToggle = useCallback(
    async (row: any) => {
      const response = await toggleStatusApi({
        data: {
          tableName: TABLE_NAME.JOB,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchJobRecruiterList);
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
      id: 'title',
      label: 'Title',
      accessor: 'title',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          <Avatar alt={rowData?.job_images[0]?.image} src={rowData?.job_images[0]?.image} />
          {value}
        </Box>
      ),
    },
    {
      id: 'company_name',
      label: 'Company Name',
      accessor: 'company_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'phone_no',
      label: 'Contact No',
      accessor: 'phone_no',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 300,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'email',
      label: 'Contact Email',
      accessor: 'email',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 300,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'job_nature',
      label: 'Job Nature',
      accessor: 'job_nature',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 300,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 250,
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
            Job Recruiter List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openJobRecruiterForm.onTrue();
              }}
            >
              Add Job
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchJobRecruiterList}
          access={access}
          count={totalData}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Job' : 'Edit Job'}
        dialogContent={
          <CreateJob
            formType={formType}
            fetchJobList={() => handleCallListApi(fetchJobRecruiterList)}
            editJobRowId={editJobRowId}
            openAddJobForm={openJobRecruiterForm}
          />
        }
        open={openJobRecruiterForm.value}
        onClose={openJobRecruiterForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
