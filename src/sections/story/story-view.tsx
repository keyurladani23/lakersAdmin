import { enqueueSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { deleteStoryApi, toggleStatusApi, fetchStoryListApi } from 'src/api/story/inde';

import { Box, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import { AddStory } from './add-story';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}
export const StoryView = () => {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const openStoryForm = useBoolean();
  const [editStoryRowId, setEditStoryRowId] = useState<any>('');
  const { handleCallListApi } = useTreeDataStore();

  const access = useModuleAccess(MODULE_NAME.STORIES);

  // Fetch Story List
  const fetchStoryList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchStoryListApi({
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

  // function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openStoryForm.onTrue();
      setEditStoryRowId(id);
      setFormType('edit');
    },
    [openStoryForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteStoryApi({ id: row });
    if (response?.status === 200) {
      fetchStoryList({});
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
          tableName: TABLE_NAME.STORY,
          is_active: row.is_active === 1 ? 0 : 1,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchStoryList);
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
      width: 450,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'caption',
      label: 'Caption',
      accessor: 'caption',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 450,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'expire_at',
      label: 'Expired',
      accessor: 'expire_at',
      filter: true,
      filterType: '',
      disableSort: true,
      width: 450,
      render: (value: any) => {
        if (!value) {
          return <Box>-</Box>;
        }

        const expirationDate = new Date(value);
        const now = new Date();
        if (expirationDate < now) {
          return (
            <Label
              color="error"
              sx={{
                cursor: 'pointer',
              }}
              fontWeight="bold"
            >
              Expired
            </Label>
          );
        }
        return <Box>-</Box>;
      },
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 450,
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
            Story List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openStoryForm.onTrue();
              }}
            >
              Add Story
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchStoryList}
          access={access}
          count={totalData}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Story' : 'Edit Story'}
        dialogContent={
          <AddStory
            formType={formType}
            fetchStoryList={() => handleCallListApi(fetchStoryList)}
            editStoryRowId={editStoryRowId}
            openAddStoryForm={openStoryForm}
          />
        }
        open={openStoryForm.value}
        onClose={openStoryForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
