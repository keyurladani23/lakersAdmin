import { enqueueSnackbar } from 'notistack';
import React, { useState, useEffect, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  deleteVillageApi,
  fetchTalukaListApi,
  fetchAllVillageListWithCountApi,
} from 'src/api/location';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateVillage from './CreateVillage';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}
export const VillageView = () => {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const openVillageForm = useBoolean();
  const [editVillageRowId, setEditVillageRowId] = useState<any>('');
  const [talukaList, setTalukaList] = useState([]);
  const { handleCallListApi } = useTreeDataStore();

  const access = useModuleAccess(MODULE_NAME.LOCATION);

  // Fetch Matrimonial List
  const fetchVillageList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];

    const response: any = await fetchAllVillageListWithCountApi({
      currentPage,
      itemsPerPage,
      sortBy: sortBy?.length ? sortBy : defaultSortBy,
      filters,
    });
    if (response?.status === 200) {
      setTableData(response?.data?.data?.rows);
      setTotalData(response?.data?.data?.count);
    }
  };

  // function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openVillageForm.onTrue();
      setEditVillageRowId(id);
      setFormType('edit');
    },
    [openVillageForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteVillageApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchVillageList);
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
          tableName: TABLE_NAME.VILLAGES,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchVillageList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enqueueSnackbar]
  );

  const fetchAllTaluka = useCallback(async () => {
    const response: any = await fetchTalukaListApi({
      data: {
        sortBy: [{ id: 'name', value: 'asc' }],
      },
    });

    if (response?.status === 200) {
      const transformedData = await response?.data?.data?.rows?.map((item: any) => ({
        id: item.id,
        label: item.name,
      }));
      setTalukaList(transformedData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchAllTaluka();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns: any[] = [
    {
      id: 'name',
      label: 'Name',
      accessor: 'name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 500,
      render: (value: any, rowData: any) => <Box>{rowData?.name || '-'}</Box>,
    },
    {
      id: 'taluka_id',
      label: 'Taluka Name',
      accessor: 'taluka_id',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 500,
      disableSort: true,
      render: (value: any, rowData: any) => <Box>{rowData?.taluka?.name || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 350,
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
    {
      id: '',
      label: 'Action',
      accessor: 'action',
      filter: false,
      filterType: '',
      disableSort: true,
    },
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Village List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openVillageForm.onTrue();
              }}
            >
              Add Village
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchVillageList}
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Village' : 'Edit Village'}
        dialogContent={
          <CreateVillage
            formType={formType}
            fetchVillageList={() => handleCallListApi(fetchVillageList)}
            editVillageRowId={editVillageRowId}
            openVillageForm={openVillageForm}
            setFormType={setFormType}
            talukaList={talukaList}
          />
        }
        open={openVillageForm.value}
        onClose={openVillageForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
