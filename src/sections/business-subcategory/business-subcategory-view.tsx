import { enqueueSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  toggleStatusApi,
  deleteBusinessSubcategoryApi,
  fetchBusinessSubcategoryListApi,
} from 'src/api/businessSubcategory';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateBusinessSubcategory from './createBusinessSubcategory';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function BusinessSubcategoryView() {
  const [formType, setFormType] = useState<string>('add');
  const openBusinessSubcategoryForm = useBoolean();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [editBusinessSubcategoryRowId, setEditBusinessSubcategoryRowId] = useState<any>('');

  const access = useModuleAccess(MODULE_NAME.BUSINESS_SUB_CATEGORIES);
  const { handleCallListApi } = useTreeDataStore();

  const fetchBusinessSubcategoryList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];
    const response: any = await fetchBusinessSubcategoryListApi({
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
      openBusinessSubcategoryForm.onTrue();
      setEditBusinessSubcategoryRowId(id);
      setFormType('edit');
    },
    [openBusinessSubcategoryForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteBusinessSubcategoryApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchBusinessSubcategoryList);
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
          tableName: TABLE_NAME.BUSINESS_SUB_CATEGORIES,
          is_active: row.is_active === 1 ? 0 : 1,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchBusinessSubcategoryList);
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
      label: 'Business Subcategory Name',
      accessor: 'name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 500,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'category',
      label: 'Business Category Name',
      accessor: 'category',
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          {rowData ? rowData?.business_category?.name : '-'}
        </Box>
      ),
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      disableSort: true,
      width: 500,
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
            Business Subcategory List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openBusinessSubcategoryForm.onTrue();
              }}
            >
              Add Business Subcategory
            </Button>
          )}
        </Box>
        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchBusinessSubcategoryList}
          count={totalData}
          access={access}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Business Subcategory' : 'Edit Business Subcategory'}
        dialogContent={
          <CreateBusinessSubcategory
            formType={formType}
            fetchBusinessSubcategoryList={() => handleCallListApi(fetchBusinessSubcategoryList)}
            editBusinessSubcategoryRowId={editBusinessSubcategoryRowId}
            openBusinessSubcategoryForm={openBusinessSubcategoryForm}
            setFormType={setFormType}
          />
        }
        open={openBusinessSubcategoryForm.value}
        onClose={openBusinessSubcategoryForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
