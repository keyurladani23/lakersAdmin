import { enqueueSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteAdvertisementApi, fetchAdvertisementListApi } from 'src/api/advertisement';

import { Box, Avatar, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import { AddAdvertisement } from './add-advertisement';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export const AdvertisementView = () => {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const [editAdvertisementRowId, setEditAdvertisementRowId] = useState<any>('');
  const { showImage } = useImagePreview();

  const { handleCallListApi } = useTreeDataStore();

  const access = useModuleAccess(MODULE_NAME.ADVERTISEMENTS);

  const openAdvertisementorm = useBoolean();

  const fetchAdvertisementList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchAdvertisementListApi({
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

  const handleEditRow = useCallback(
    (id: string) => {
      openAdvertisementorm.onTrue();
      setEditAdvertisementRowId(id);
      setFormType('edit');
    },
    [openAdvertisementorm]
  );
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteAdvertisementApi({ id: row });
    if (response?.status === 200) {
      fetchAdvertisementList({});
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
          tableName: TABLE_NAME.ADVERTISEMENTS,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchAdvertisementList);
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
      width: 400,
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          <Avatar
            alt={rowData?.advertisement_images?.[0]?.image}
            src={rowData?.advertisement_images?.[0]?.image}
            onClick={() => showImage(rowData?.advertisement_images?.[0]?.image, true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {value}
        </Box>
      ),
    },
    // {
    //   id: 'description',
    //   label: 'Description',
    //   accessor: 'description',
    //   filter: true,
    //   filterType: SEARCH_INPUT_TYPES.TEXT,
    //   width: 400,
    //   render: (value: any) => (
    //     <Box
    //       dangerouslySetInnerHTML={{
    //         __html: value || '-'
    //       }}
    //     />
    //   ),
    // },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 400,
      // render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 400,
      options: [
        { id: '1', label: 'Active' },
        { id: '0', label: 'Inactive' },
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
            Advertisement List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openAdvertisementorm.onTrue();
              }}
            >
              Add Advertisement
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchAdvertisementList}
          access={access}
          count={totalData}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Advertisement' : 'Edit Advertisement'}
        dialogContent={
          <AddAdvertisement
            formType={formType}
            fetchAdvertisementList={() => handleCallListApi(fetchAdvertisementList)}
            editAdvertisementRowId={editAdvertisementRowId}
            openAddAdvertisementForm={openAdvertisementorm}
          />
        }
        open={openAdvertisementorm.value}
        onClose={openAdvertisementorm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
