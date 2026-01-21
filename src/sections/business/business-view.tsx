import { enqueueSnackbar } from 'notistack';
import { useState, useEffect, useCallback } from 'react';

import { fetchMemberListApi } from 'src/api/dashboard';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  toggleStatusApi,
  deleteBusinessApi,
  fetchBusinessListApi,
  toggleVerificationStatusApi,
  fetchBusinessCategoriesListApi,
} from 'src/api/business';

import VerifiedIcon from '@mui/icons-material/Verified';
import { Box, Avatar, Button, MenuItem, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import CreateBusiness from './createBusiness';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function BusinessView() {
  const [businessCategories, setBusinessCategoriesList] = useState<any>([]);
  const [businessMemberList, setBusinessMemberList] = useState<any>([]);
  const [formType, setFormType] = useState<string>('add');
  const openBusinessForm = useBoolean();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [editBusinessRowId, setEditBusinessRowId] = useState<any>('');
  const { showImage } = useImagePreview();

  const access = useModuleAccess(MODULE_NAME.BUSINESS);
  const { handleCallListApi } = useTreeDataStore();

  const fetchBusinessList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];
    const response: any = await fetchBusinessListApi({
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
      openBusinessForm.onTrue();
      setEditBusinessRowId(id);
      setFormType('edit');
    },
    [openBusinessForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteBusinessApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchBusinessList);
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
          tableName: TABLE_NAME.BUSINESS,
          is_active: row.is_active === 1 ? 0 : 1,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchBusinessList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enqueueSnackbar]
  );

  const handelVerificationStatusToggle = useCallback(
    async (row: any) => {
      const response = await toggleVerificationStatusApi({
        data: {
          tableName: TABLE_NAME.BUSINESS,
          is_verified: 1,
          id: row,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchBusinessList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enqueueSnackbar]
  );

  // fetch Categories  List
  const fetchCategoryListData = useCallback(async () => {
    const response = await fetchBusinessCategoriesListApi({
      sortBy: [{ id: 'name', value: 'asc' }],
    });
    if (response.status === 200) {
      setBusinessCategoriesList(response?.data?.data?.rows);
    }
  }, []);

  // fetch sub Categories  List
  // const fetchSubCategoryListData = useCallback(async () => {
  //   const response = await fetchBusinessSubCategoriesListApi({
  //     sortBy: [{ id: 'name', value: 'asc' }],
  //   });
  //   if (response.status === 200) {
  //     setBusinessSubCategoriesList(response?.data?.data?.rows);
  //   }
  // }, []);

  // fetch Member List
  const fetchMemberListData = useCallback(async () => {
    const response = await fetchMemberListApi({
      data: {
        filters: {
          is_active: '1',
        },
        sortBy: [{ id: 'first_name', value: 'asc' }],
      },
    });
    if (response.status === 200) {
      setBusinessMemberList(response?.data?.data?.rows);
    }
  }, []);
  useEffect(() => {
    fetchCategoryListData();
    fetchMemberListData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const columns: any[] = [
    {
      id: 'name',
      label: 'Business Name',
      accessor: 'name',
      render: (value: any, rowData: any) => (
        <Box width={100} gap={2} display="flex" alignItems="center" position="relative">
          <Avatar
            alt={rowData?.business_images[0]?.image}
            src={rowData?.business_images[0]?.image}
            onClick={() => showImage(rowData?.business_images[0]?.image, true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {rowData?.name}
          {rowData?.is_verified === 1 && (
            <VerifiedIcon
              sx={{
                width: '15px',
                height: '15px',
                color: 'green',
                position: 'absolute',
                top: '25px',
                left: '30px',
              }}
            />
          )}
        </Box>
      ),
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 200,
    },
    {
      id: 'category',
      label: 'Category',
      accessor: 'category',
      render: (value: any, rowData: any) => (
        <Box width={100} gap={2} display="flex" alignItems="center">
          {rowData ? rowData?.business_category?.name : '-'}
        </Box>
      ),
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      disableSort: true,
      width: 200,
    },

    {
      id: 'owner_name',
      label: 'Owner Name',
      accessor: 'owner_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },

    {
      id: 'phone_number',
      label: 'Mobile No',
      accessor: 'phone_number',
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 200,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
    {
      id: 'email',
      label: 'Email',
      accessor: 'email',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 300,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_verified',
      label: 'Verification Status',
      accessor: 'is_verified',
      filter: true,
      render: (value: any) => (
        <Label
          sx={{
            cursor: 'pointer',
            bgcolor: value === 0 ? 'grey.600' : 'primary.main',
            color: value === 0 ? 'common.white' : 'primary.contrastText',
          }}
        >
          {value === 1 ? 'Verified' : 'Not Verified'}
        </Label>
      ),

      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 200,
      options: [
        { id: '1', label: 'Verified' },
        { id: '0', label: 'Not Verified' },
      ],
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      // filterType: SEARCH_INPUT_TYPES.DATE,
      width: 200,
      // render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filter: true,

      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 200,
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
            width: 100,
            render: ({ rowData, handleClosePopover, verifyData }: any) =>
              rowData?.is_verified === 0 && access?.write_access ? (
                <MenuItem
                  onClick={() => {
                    handleClosePopover();
                    verifyData.onTrue();
                  }}
                >
                  <VerifiedIcon sx={{ width: 20, height: 20, color: 'green' }} />
                  Verify Record
                </MenuItem>
              ) : null,
          },
        ]
      : []),
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Business List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openBusinessForm.onTrue();
              }}
            >
              Add Business
            </Button>
          )}
        </Box>
        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchBusinessList}
          count={totalData}
          access={access}
          onVerifiedRow={handelVerificationStatusToggle}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Business' : 'Edit Business'}
        dialogContent={
          <CreateBusiness
            formType={formType}
            fetchBusinessList={() => handleCallListApi(fetchBusinessList)}
            editBusinessRowId={editBusinessRowId}
            openBusinessForm={openBusinessForm}
            setFormType={setFormType}
            businessCategories={businessCategories}
            businessMemberList={businessMemberList}
          />
        }
        open={openBusinessForm.value}
        onClose={openBusinessForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
