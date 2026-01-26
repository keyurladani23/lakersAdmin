import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { toggleStatusApi } from 'src/api/admin';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { deleteProductCategoryApi, fetchProductCategoryListApi } from 'src/api/product-category';
import CreateProductCategory from './create-product-category';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function ProductCategoryView() {
  const { enqueueSnackbar } = useSnackbar();
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editProductCategoryRowId, setEditProductCategoryRowId] = useState<any>('');

  const openProductCategoryForm = useBoolean();
  const { handleCallListApi } = useTreeDataStore();
  const fetchProductCategoryList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];
    const response: any = await fetchProductCategoryListApi({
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
      openProductCategoryForm.onTrue();
      setEditProductCategoryRowId(id);
      setFormType('edit');
    },
    [openProductCategoryForm]
  );
  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteProductCategoryApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchProductCategoryList);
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
          tableName: "categories",
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchProductCategoryList);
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
      label: 'Product Name',
      accessor: 'name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      minWidth: 450,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
     {
      id: 'materials',
      label: 'Product Materials',
      accessor: 'materials',
      filter: false,
      filterType: "",
      minWidth: 250,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
    {
      id: 'finish',
      label: 'Product Finish',
      accessor: 'finish',
      filter: false,
      filterType: "",
      minWidth: 200,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },{
      id: 'size',
      label: 'Product Size',
      accessor: 'size',
      filter: false,
      filterType: "",
      minWidth: 200,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
    {
      id: 'thickness',
      label: 'Thickness',
      accessor: 'thickness',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'status',
      label: 'Status',
      accessor: 'status',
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
            Product Category List
          </Typography>
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => {
              setFormType('add');
              openProductCategoryForm.onTrue();
            }}
          >
            Add Product Category
          </Button>
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchProductCategoryList}
          count={totalData}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Product Category' : 'Edit Product Category'}
        dialogContent={
          <CreateProductCategory
            formType={formType}
            fetchProductCategoryList={() => handleCallListApi(fetchProductCategoryList)}
            editProductCategoryRowId={editProductCategoryRowId}
            openProductCategoryForm={openProductCategoryForm}
          />
        }
        open={openProductCategoryForm.value}
        onClose={openProductCategoryForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
