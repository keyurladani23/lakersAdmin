import { enqueueSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { updateVerificationApi } from 'src/api/util';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteMatrimonialApi, fetchMatrimonialListApi } from 'src/api/matrimonial';

import VerifiedIcon from '@mui/icons-material/Verified';
import { Box, Avatar, Button, MenuItem, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import {
  TABLE_NAME,
  MODULE_NAME,
  SEARCH_INPUT_TYPES,
  VERIFICATION_STATUS,
} from 'src/utils/constants';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import { AddMatrimonial } from './add-matrimonial';

// const columns: any[] = [
//   {
//     id: 'full_name',
//     label: 'Full Name',
//     accessor: 'full_name',
//     filter: true,
//     filterType: SEARCH_INPUT_TYPES.TEXT,
//     width: 250,
//     render: (value: any, rowData: any) => {
//       const imageObj = rowData?.matrimonial_documents?.find((doc: any) => doc.type === 'Image');
//       const imageUrl = imageObj?.image || '';

//       return (
//         <Box gap={2} display="flex" alignItems="center" position="relative">
//           <Avatar alt={value} src={imageUrl} />
//           {value}
//           {rowData.is_verified === 1 && (
//             <VerifiedIcon
//               sx={{
//                 width: '15px',
//                 height: '15px',
//                 color: 'green',
//                 position: 'absolute',
//                 top: '25px',
//                 left: '30px',
//               }}
//             />
//           )}
//         </Box>
//       );
//     },
//   },
//   {
//     id: 'marital_status',
//     label: 'Marital Status',
//     accessor: 'marital_status',
//     filter: true,
//     filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
//     width: 350,
//     options: [
//       { id: 'Unmarried', label: 'Unmarried' },
//       { id: 'Divorced', label: 'Divorced' },
//       { id: 'Separated', label: 'Separated' },
//       { id: 'Widowed', label: 'Widowed' },
//     ],
//     render: (value: any) => <Box>{value || '-'}</Box>,
//   },
//   {
//     id: 'gender',
//     label: 'Gender',
//     accessor: 'gender',
//     filter: true,
//     filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
//     width: 200,
//     options: [
//       { id: 'Male', label: 'Male' },
//       { id: 'Fe-Male', label: 'FeMale' },
//     ],
//   },
//   {
//     id: 'is_verified',
//     label: 'Verification Status',
//     accessor: 'is_verified',
//     filter: true,
//     filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
//     width: 250,
//     options: VERIFICATION_STATUS,
//     render: (value: number) => (
//       <Label
//         sx={{
//           cursor: 'pointer',
//           bgcolor: value === 0 ? 'grey.600' : 'primary.main',
//           color: value === 0 ? 'common.white' : 'primary.contrastText',
//         }}
//       >
//         {value === 1 ? 'Verified' : 'Not Verified'}
//       </Label>
//     ),
//   },
//   {
//     id: 'createdAt',
//     label: 'Created At',
//     accessor: 'createdAt',
//     filter: false,
//     filterType: '',
//     width: 250,
//     render: (value: any) => <Box>{value || '-'}</Box>,
//   },
//   {
//     id: 'is_active',
//     label: 'Status',
//     accessor: 'is_active',
//     filter: true,
//     filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
//     width: 250,
//     options: [
//       { id: '1', label: 'Active' },
//       { id: '0', label: 'InActive' },
//     ],
//   },
//   { id: '', label: 'Action', accessor: 'action', filter: false, filterType: '', disableSort: true },
// ];
interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}
export const MatrimonialView = () => {
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [formType, setFormType] = useState<string>('add');
  const openMatrimonialForm = useBoolean();
  const [editMatrimonialRowId, setEditMatrimonialRowId] = useState<any>('');
  const { showImage } = useImagePreview();
  const { handleCallListApi } = useTreeDataStore();

  const access = useModuleAccess(MODULE_NAME.MATRIMONIALS);

  const handleDownload = (downloadDoc: any) => {
    const fileUrl = downloadDoc.image;
    const fileName = fileUrl.split('/').pop() || 'download.jpeg';

    const link = document.createElement('a');
    link.href = fileUrl;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Fetch Matrimonial List
  const fetchMatrimonialList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'full_name', value: 'asc' }];
    const response: any = await fetchMatrimonialListApi({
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
      openMatrimonialForm.onTrue();
      setEditMatrimonialRowId(id);
      setFormType('edit');
    },
    [openMatrimonialForm]
  );

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteMatrimonialApi({ id: row });
    if (response?.status === 200) {
      // fetchMatrimonialList({});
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
          tableName: TABLE_NAME.MATRIMONIALS,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchMatrimonialList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enqueueSnackbar]
  );
  const handleVerifyMatrimonial = useCallback(
    async (row: any) => {
      const response = await updateVerificationApi({
        data: {
          tableName: TABLE_NAME.MATRIMONIALS,
          is_verified: 1,
          id: row,
        },
      });

      if (response?.status === 200) {
        handleCallListApi(fetchMatrimonialList);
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
      id: 'full_name',
      label: 'Full Name',
      accessor: 'full_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any, rowData: any) => {
        const imageObj = rowData?.matrimonial_documents?.find((doc: any) => doc.type === 'Image');
        const imageUrl = imageObj?.image || '';

        return (
          <Box gap={2} display="flex" alignItems="center" position="relative">
            <Avatar
              alt={value}
              src={imageUrl}
              onClick={() => showImage(imageUrl, true)}
              style={{
                cursor: 'pointer',
              }}
            />
            {value}
            {rowData.is_verified === 1 && (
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
        );
      },
    },
    {
      id: 'marital_status',
      label: 'Marital Status',
      accessor: 'marital_status',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 350,
      options: [
        { id: 'Unmarried', label: 'Unmarried' },
        { id: 'Divorced', label: 'Divorced' },
        { id: 'Separated', label: 'Separated' },
        { id: 'Widowed', label: 'Widowed' },
      ],
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'gender',
      label: 'Gender',
      accessor: 'gender',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 200,
      options: [
        { id: 'Male', label: 'Male' },
        { id: 'Female', label: 'Female' },
      ],
    },
    {
      id: 'is_verified',
      label: 'Verification Status',
      accessor: 'is_verified',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 250,
      options: VERIFICATION_STATUS,
      render: (value: number) => (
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
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 250,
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
      render: ({ rowData, handleClosePopover, verifyData }: any) => {
        const downloadDoc: any = rowData?.matrimonial_documents?.find(
          (doc: any) => doc.type?.toLowerCase() === 'document'
        );
        return (
          <>
            {rowData?.is_verified === 0 && access?.write_access ? (
              <MenuItem
                onClick={() => {
                  handleClosePopover();
                  verifyData.onTrue();
                }}
              >
                <VerifiedIcon sx={{ width: 20, height: 20, color: 'green' }} />
                Verify Record
              </MenuItem>
            ) : null}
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
            Matrimonial List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openMatrimonialForm.onTrue();
              }}
            >
              Add Matrimonial
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onVerifiedRow={handleVerifyMatrimonial}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchMatrimonialList}
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'full_name', value: 'asc' }]}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Matrimonial' : 'Edit Matrimonial'}
        dialogContent={
          <AddMatrimonial
            formType={formType}
            fetchMatrimonialList={() => handleCallListApi(fetchMatrimonialList)}
            {...(formType === 'edit' && { editMatrimonialRowId })}
            openMatrimonialForm={openMatrimonialForm}
          />
        }
        open={openMatrimonialForm.value}
        onClose={openMatrimonialForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
