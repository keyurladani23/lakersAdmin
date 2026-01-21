import { enqueueSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { deleteJobV2Api, fetchJobListApi } from 'src/api/job';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateJob from './createJob';

export const JobView = () => {
  const [tableData, setTableData] = useState<any[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [editJobRowId, setEditNewRowId] = useState<any>('');
  const [formType, setFormType] = useState<string>('add');
  const openJobForm = useBoolean();
  const access = useModuleAccess(MODULE_NAME.JOBS);

  const { handleCallListApi } = useTreeDataStore();
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const fetchJobList = async ({ filters, sortBy, itemsPerPage, currentPage = 0 }: any) => {
    const response: any = await fetchJobListApi({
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

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteJobV2Api(row);
    if (response?.status === 200) {
      handleCallListApi(fetchJobList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEditRow = useCallback(
    (id: string) => {
      openJobForm.onTrue();
      setEditNewRowId(id);
      setFormType('edit');
    },
    [openJobForm]
  );

  const columns: any[] = [
    {
      id: 'title',
      label: 'Title',
      accessor: 'title',
      filter: true,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },

    {
      id: 'location',
      label: 'Location',
      accessor: 'location',
      filter: true,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'email',
      label: 'Email',
      accessor: 'email',
      filter: true,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      // id: 'status',
      label: 'Status',
      accessor: 'status',
      openClose: true,
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 250,
      options: [
        { id: '1', label: 'Open' },
        { id: '0', label: 'Closed' },
      ],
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
            Job List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openJobForm.onTrue();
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
          onTableChange={fetchJobList}
          access={access}
          count={totalData}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Job' : 'Edit Job'}
        dialogContent={
          <CreateJob
            formType={formType}
            fetchJobList={() => handleCallListApi(fetchJobList)}
            editJobRowId={editJobRowId}
            openJobForm={openJobForm}
            setFormType={setFormType}
          />
        }
        open={openJobForm.value}
        onClose={openJobForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
