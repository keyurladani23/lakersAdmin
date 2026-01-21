import { enqueueSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { fetchJobSectorListApi } from 'src/api/job';
import { deleteJobSectorApi } from 'src/api/job-sector';
import { DashboardContent } from 'src/layouts/dashboard';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import { CreateSector } from './createSector';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}
export function JobSector() {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const [editJobSectorRowId, setEditJobSectorRowId] = useState<any>('');
  const openJobSectorForm = useBoolean();
  const access = useModuleAccess(MODULE_NAME.JOB_SECTOR);
  const { handleCallListApi } = useTreeDataStore();

  const fetchJobTypeList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];

    const response: any = await fetchJobSectorListApi({
      currentPage,
      itemsPerPage,
      sortBy: sortBy?.length ? sortBy : defaultSortBy,
      filters,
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
      openJobSectorForm.onTrue();
      setEditJobSectorRowId(id);
      setFormType('edit');
    },
    [openJobSectorForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteJobSectorApi({ id: row });
    if (response?.status === 200) {
      fetchJobTypeList({});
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
          tableName: TABLE_NAME.JOB_SECTOR,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchJobTypeList);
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
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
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
            Job Sector List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openJobSectorForm.onTrue();
              }}
            >
              Add Job Sector
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchJobTypeList}
          access={access}
          count={totalData}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Job Sector' : 'Edit Job Sector'}
        dialogContent={
          <CreateSector
            formType={formType}
            fetchSectorList={() => handleCallListApi(fetchJobTypeList)}
            editJobSectorRowId={editJobSectorRowId}
            openAddSectorForm={openJobSectorForm}
          />
        }
        open={openJobSectorForm.value}
        onClose={openJobSectorForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
