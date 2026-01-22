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
import { fetchProductCategoryListApi } from 'src/api/product-category';
import CreateProductCategory from './create-product-category';

// import CreateAdmin from './CreateAdmin';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function ProductCategoryView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editAdminRowId, setEditAdminRowId] = useState<any>('');
  const access = useModuleAccess(MODULE_NAME.ADMIN);

  const openAdminForm = useBoolean();
  const { handleCallListApi } = useTreeDataStore();
  // Fetch Admin List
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
    console.log('response', response)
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
          tableName: TABLE_NAME.ADMIN,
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
      width: 250,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
     {
      id: 'materials',
      label: 'Product Materials',
      accessor: 'materials',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
    {
      id: 'finish',
      label: 'Product Finish',
      accessor: 'finish',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },{
      id: 'size',
      label: 'Product Size',
      accessor: 'size',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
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
              openAdminForm.onTrue();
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
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Product Category' : 'Edit Product Category'}
        dialogContent={
          <CreateProductCategory
            formType={formType}
            fetchAdminList={() => handleCallListApi(fetchProductCategoryList)}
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
