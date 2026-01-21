import { enqueueSnackbar } from 'notistack';
import React, { useState, useEffect, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteTalukaApi, fetchTalukaListApi, fetchDistrictListApi } from 'src/api/location';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateTaluka from './CreateTaluka';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}
export const TalukaView = () => {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const openTalukaForm = useBoolean();
  const [editTalukaRowId, setEditTalukaRowId] = useState<any>('');
  const [districtList, setDistrictList] = useState([]);
  const { handleCallListApi } = useTreeDataStore();

  const access = useModuleAccess(MODULE_NAME.LOCATION);

  // Fetch Matrimonial List
  const fetchTalukaList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];

    const response: any = await fetchTalukaListApi({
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
      openTalukaForm.onTrue();
      setEditTalukaRowId(id);
      setFormType('edit');
    },
    [openTalukaForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteTalukaApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchTalukaList);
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
          tableName: TABLE_NAME.TALUKAS,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchTalukaList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enqueueSnackbar]
  );

  const fetchAllDistrictList = useCallback(async () => {
    const response: any = await fetchDistrictListApi({});

    if (response?.status === 200) {
      const transformedData = await response?.data?.data?.rows?.map((item: any) => ({
        id: item.id,
        label: item.name,
      }));
      setDistrictList(transformedData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchAllDistrictList();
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
      id: 'district_name',
      label: 'District Name',
      accessor: 'district_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 500,
      disableSort: true,
      render: (value: any, rowData: any) => <Box>{rowData?.district?.name || '-'}</Box>,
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
            Taluka List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openTalukaForm.onTrue();
              }}
            >
              Add Taluka
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchTalukaList}
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Taluka' : 'Edit Taluka'}
        dialogContent={
          <CreateTaluka
            formType={formType}
            fetchTalukaList={() => handleCallListApi(fetchTalukaList)}
            editTalukaRowId={editTalukaRowId}
            openTalukaForm={openTalukaForm}
            setFormType={setFormType}
            districtList={districtList}
          />
        }
        open={openTalukaForm.value}
        onClose={openTalukaForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
