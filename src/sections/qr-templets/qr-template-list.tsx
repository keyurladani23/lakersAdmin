import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';
// import { options } from '@fullcalendar/core/preact';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteQrTemplateApi, fetchQrTemplateListApi } from 'src/api/qr-template';

import Box from '@mui/material/Box';
import { Avatar } from '@mui/material';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import CreateQrTemplate from './create-qr-template';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function QrTemplateView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editQrTemplateRowId, setEditQrTemplateRowId] = useState<any>('');
  const { showImage } = useImagePreview();
  const access = useModuleAccess(MODULE_NAME.QR_TEMPLATE);
  const { handleCallListApi } = useTreeDataStore();

  const openQrTemplateForm = useBoolean();
  const fetchQrTemplateList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchQrTemplateListApi({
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
      openQrTemplateForm.onTrue();
      setEditQrTemplateRowId(id);
      setFormType('edit');
    },
    [openQrTemplateForm]
  );
  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteQrTemplateApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchQrTemplateList);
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
          tableName: TABLE_NAME.QR_TEMPLATE,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchQrTemplateList);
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
      id: 'image',
      label: 'Template Image',
      accessor: 'image',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 250,
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center" justifyContent="center">
          <Avatar
            variant="square"
            alt={rowData?.qr_templates_images?.image || 'Image'}
            src={rowData?.qr_templates_images?.image}
            sx={{ width: 60, height: 60, borderRadius: 1 }}
            onClick={() => showImage(rowData?.qr_templates_images?.image, true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {value}
        </Box>
      ),
    },
    {
      id: 'title',
      label: 'Title',
      accessor: 'title',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_show_member_id',
      label: 'Show Member Number',
      accessor: 'is_show_member_id',
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 250,
      options: [
        { id: '0', label: 'No' },
        { id: '1', label: 'Yes' },
      ],
      render: (value: any) => {
        const label = value === 1 ? 'yes' : value === 0 ? 'No' : '-';

        const color =
          value === 1
            ? 'success'
            : value === 0
              ? 'error'
              : value === 'Pending'
                ? 'warning'
                : 'default';

        return <Label color={color}>{label}</Label>;
      },
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 250,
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
            Qr Template List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openQrTemplateForm.onTrue();
              }}
            >
              Add Qr Template
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchQrTemplateList}
          access={access}
          count={totalData}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Qr Template' : 'Edit Qr Template'}
        dialogContent={
          <CreateQrTemplate
            formType={formType}
            fetchQrTemplateList={() => handleCallListApi(fetchQrTemplateList)}
            editQrTemplateRowId={editQrTemplateRowId}
            openQrTemplateForm={openQrTemplateForm}
          />
        }
        open={openQrTemplateForm.value}
        onClose={openQrTemplateForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
