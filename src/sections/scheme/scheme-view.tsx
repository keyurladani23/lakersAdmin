import { enqueueSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteSchemeApi, fetchSchemeListApi } from 'src/api/scheme';

import { Box, Button, MenuItem, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import { AddScheme } from './add-scheme';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export const SchemeView = () => {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const openSchemeForm = useBoolean();
  const [editSchemeRowId, setEditSchemeRowId] = useState<any>('');
  const { handleCallListApi } = useTreeDataStore();

  const access = useModuleAccess(MODULE_NAME.SCHEMES);

  const handleDownload = (downloadDoc: any) => {
    const fileUrl = downloadDoc?.image;
    const fileName = fileUrl?.split('/').pop() || 'download.pdf';

    const link = document.createElement('a');
    link.href = fileUrl;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fetch Scheme List
  const fetchSchemeList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchSchemeListApi({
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
      openSchemeForm.onTrue();
      setEditSchemeRowId(id);
      setFormType('edit');
    },
    [openSchemeForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteSchemeApi({ id: row });
    if (response?.status === 200) {
      fetchSchemeList({});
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
          tableName: TABLE_NAME.SCHEMES,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchSchemeList);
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
      width: 500,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 500,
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
      render: ({ rowData, handleClosePopover }: any) => {
        const downloadDoc = rowData?.documents?.find((doc: any) => doc.type === 'Document');
        return (
          <>
            {downloadDoc && (
              <MenuItem
                onClick={() => {
                  handleClosePopover();
                  handleDownload(downloadDoc);
                }}
              >
                <Iconify icon="line-md:download-loop" />
                Download
              </MenuItem>
            )}
          </>
        );
      },
    },
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Scheme List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openSchemeForm.onTrue();
              }}
            >
              Add Scheme
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchSchemeList}
          access={access}
          count={totalData}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Scheme' : 'Edit Scheme'}
        dialogContent={
          <AddScheme
            formType={formType}
            fetchSchemeList={() => handleCallListApi(fetchSchemeList)}
            {...(formType === 'edit' && { editSchemeRowId })}
            openSchemeForm={openSchemeForm}
          />
        }
        open={openSchemeForm.value}
        onClose={openSchemeForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
