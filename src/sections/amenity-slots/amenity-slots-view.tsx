import dayjs from 'dayjs';
import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteAmenitySlotApi, fetchAmenitySlotListApi } from 'src/api/amenity-slot';

import Box from '@mui/material/Box';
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

import CreateAmenitySlots from './CreateAmenitySlots';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function AmenitySlotsView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editAmenitySlotsRowId, setEditAmenitySlotsRowId] = useState<any>('');

  const access = useModuleAccess(MODULE_NAME.AMENITY_SLOTS);
  const { handleCallListApi } = useTreeDataStore();

  const openAmenitySlotForm = useBoolean();
  // Fetch Amenities List
  const fetchAmenitySlotsList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchAmenitySlotListApi({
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
      openAmenitySlotForm.onTrue();
      setEditAmenitySlotsRowId(id);
      setFormType('edit');
    },
    [openAmenitySlotForm, setEditAmenitySlotsRowId]
  );
  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteAmenitySlotApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchAmenitySlotsList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // function to handle the toggle status
  const handleStatusToggle = useCallback(
    async (row: any) => {
      const response = await toggleStatusApi({
        data: {
          tableName: TABLE_NAME.AMENITIY_SLOTS,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchAmenitySlotsList);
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
      id: 'amenity.name',
      label: 'Amenity Name',
      accessor: 'amenity.name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      render: (value: any, rowData: any) => <Box>{rowData?.amenity?.name || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Amenity Slot Date',
      accessor: 'date',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.DATE,
      width: 250,
      render: (value: any, rowData: any) => {
        const formattedDate = rowData?.date ? dayjs(rowData.date).format('DD MMM YYYY') : '-';

        const formattedStart = rowData?.start_time
          ? dayjs(`${rowData.date} ${rowData.start_time}`).format('hh:mm A')
          : '';

        const formattedEnd = rowData?.end_time
          ? dayjs(`${rowData.date} ${rowData.end_time}`).format('hh:mm A')
          : '';

        return (
          <Box display="flex" flexDirection="column">
            <Box>{formattedDate}</Box>
            {(formattedStart || formattedEnd) && (
              <Box>
                {formattedStart}
                {formattedStart && formattedEnd ? ' to ' : ''}
                {formattedEnd}
              </Box>
            )}
          </Box>
        );
      },
    },
    // {
    //   id: 'description',
    //   label: 'Description',
    //   accessor: 'description',
    //   filterType: SEARCH_INPUT_TYPES.TEXT,
    //   width: 350,
    //   options: [
    //     { id: 'Full Day', label: 'Full Day' },
    //     { id: 'Half Day', label: 'Half Day' },
    //   ],
    // },
    {
      id: 'slot_name',
      label: 'Slot Name',
      accessor: 'slot_name',
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
    },
    {
      id: 'price',
      label: 'Price',
      accessor: 'price',
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      render: (value: any) => <Box width={100}>{value || '-'}</Box>,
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
      id: 'status',
      label: 'Slot Status',
      accessor: 'status',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 250,
      options: [
        { id: '0', label: 'Available' },
        { id: '1', label: 'Booked' },
        { id: '2', label: 'Not Available' },
      ],
      render: (value: any) => {
        const statusText =
          value === 1 ? 'Booked' : value === 2 ? 'Not Available' : value === 0 ? 'Available' : '-';

        const color =
          (statusText === 'Booked' && 'error') ||
          (statusText === 'Not Available' && '') ||
          (statusText === 'Available' && 'success') ||
          'default';

        return <Label color={color}>{statusText}</Label>;
      },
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
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Amenity Slots
        </Typography>
        {access?.write_access && (
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => {
              setFormType('add');
              openAmenitySlotForm.onTrue();
            }}
          >
            Add Amenity Slot
          </Button>
        )}
      </Box>

      <CommonTable
        columns={columns}
        row={tableData}
        onDeleteRow={handleDeleteRow}
        onEditRow={handleEditRow}
        onStatusChange={handleStatusToggle}
        onTableChange={fetchAmenitySlotsList}
        access={access}
        count={totalData}
      />
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Amenity Slot' : 'Edit Amenity Slot'}
        dialogContent={
          <CreateAmenitySlots
            formType={formType}
            fetchAmenitySlotsList={() => handleCallListApi(fetchAmenitySlotsList)}
            editAmenitySlotsRowId={editAmenitySlotsRowId}
            openAmenitySlotForm={openAmenitySlotForm}
          />
        }
        open={openAmenitySlotForm.value}
        onClose={openAmenitySlotForm.onFalse}
        maxWidth="md"
      />
    </DashboardContent>
  );
}
