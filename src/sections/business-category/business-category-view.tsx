import { enqueueSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  toggleStatusApi,
  deleteBusinessCategoryApi,
  fetchBusinessCategoryListApi,
} from 'src/api/businessCategory';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateBusinessCategory from './createBusinessCategory';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function BusinessCategoryView() {
  const [formType, setFormType] = useState<string>('add');
  const openBusinessCategoryForm = useBoolean();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [editBusinessCategoryRowId, setEditBusinessCategoryRowId] = useState<any>('');

  const access = useModuleAccess(MODULE_NAME.BUSINESS_CATEGORIES);
  const { handleCallListApi } = useTreeDataStore();

  const fetchBusinessCategoryList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];
    const response: any = await fetchBusinessCategoryListApi({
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

  //   function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openBusinessCategoryForm.onTrue();
      setEditBusinessCategoryRowId(id);
      setFormType('edit');
    },
    [openBusinessCategoryForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteBusinessCategoryApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchBusinessCategoryList);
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
          id: row?.id,
          tableName: TABLE_NAME.BUSINESS_CATEGORIES,
          is_active: row.is_active === 1 ? 0 : 1,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchBusinessCategoryList);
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
      label: 'Business Category Name',
      accessor: 'name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 1400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filter: true,

      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 600,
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
            Business Category List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openBusinessCategoryForm.onTrue();
              }}
            >
              Add Business Category
            </Button>
          )}
        </Box>
        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchBusinessCategoryList}
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Business Category' : 'Edit Business Category'}
        dialogContent={
          <CreateBusinessCategory
            formType={formType}
            fetchBusinessCategoryList={() => handleCallListApi(fetchBusinessCategoryList)}
            editBusinessCategoryRowId={editBusinessCategoryRowId}
            openBusinessCategoryForm={openBusinessCategoryForm}
            setFormType={setFormType}
          />
        }
        open={openBusinessCategoryForm.value}
        onClose={openBusinessCategoryForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
