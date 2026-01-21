import moment from 'moment';
import { useSnackbar } from 'notistack';
import { useState, useEffect, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteEventApi, fetchEventListApi } from 'src/api/event';
import { fetchAdvertisementListApi } from 'src/api/advertisement';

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

import CreateEvent from './CreateEvent';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function EventView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editEventRowId, setEditEventRowId] = useState<any>('');
  const [advertisements, setAdvertisements] = useState<any>([]);
  const access = useModuleAccess(MODULE_NAME.EVENTS);
  const { showImage } = useImagePreview();
  const { handleCallListApi } = useTreeDataStore();

  const fetchAdvertisements = async () => {
    const response = await fetchAdvertisementListApi({});
    if (response?.status === 200) {
      setAdvertisements(
        response.data.data.rows.map((ad: any) => ({
          id: ad.id,
          label: ad.title,
        }))
      );
    }
  };

  useEffect(() => {
    fetchAdvertisements();
  }, []);

  const openEventForm = useBoolean();
  // Fetch Event List
  const fetchEventList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchEventListApi({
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
      openEventForm.onTrue();
      setEditEventRowId(id);
      setFormType('edit');
    },
    [openEventForm]
  );
  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteEventApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchEventList);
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
          tableName: TABLE_NAME.EVENT,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchEventList);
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
      width: 250,
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          <Avatar
            alt={rowData?.events_images[0]?.image}
            src={rowData?.events_images[0]?.image}
            onClick={() => showImage(rowData?.events_images[0]?.image, true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {value}
        </Box>
      ),
    },
    {
      id: 'start_date',
      label: 'Event Start Date',
      accessor: 'start_date',
      filterType: SEARCH_INPUT_TYPES.DATE,
      width: 250,
      render: (value: any) => (
        <Box>{value ? moment(value, 'YYYY-MM-DD').format('DD-MM-YYYY') : '-'}</Box>
      ),
    },
    {
      id: 'end_date',
      label: 'Event End Date',
      accessor: 'end_date',
      filterType: SEARCH_INPUT_TYPES.DATE,
      width: 250,
      render: (value: any) => (
        <Box>{value ? moment(value, 'YYYY-MM-DD').format('DD-MM-YYYY') : '-'}</Box>
      ),
    },
    {
      id: 'start_time',
      label: 'Event Start Time',
      accessor: 'start_time',
      filterType: SEARCH_INPUT_TYPES.TIME,
      width: 250,
      render: (value: any) => <Box>{value ? moment(value, 'HH:mm:ss').format('h:mm A') : '-'}</Box>,
    },
    {
      id: 'end_time',
      label: 'Event End Time',
      accessor: 'end_time',
      filterType: SEARCH_INPUT_TYPES.TIME,
      width: 250,
      render: (value: any) => <Box>{value ? moment(value, 'HH:mm:ss').format('h:mm A') : '-'}</Box>,
    },
    {
      id: 'totalBookings',
      label: 'Total Bookings',
      accessor: 'bookings_details',
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any, rowData: any) => {
        const {
          total_members_bookings,
          total_member_guests_bookings,
          total_guest_bookings,
          total_bookings,
        } = rowData?.bookings_details || {};

        const displayValue = (val: any) => (val !== null && val !== undefined ? val : 0);

        return (
          <Box sx={{ textAlign: 'left', width: '190px' }}>
            <div>Total Members: {displayValue(total_members_bookings)}</div>
            <div>Total Member Guests: {displayValue(total_member_guests_bookings)}</div>
            <div>Total Guests: {displayValue(total_guest_bookings)}</div>
            <div
              style={{
                fontWeight: 'bold',
                marginTop: '4px',
                borderTop: '1px solid #ddd',
                paddingTop: '4px',
              }}
            >
              Total: {displayValue(total_bookings)}
            </div>
          </Box>
        );
      },
    },
    {
      id: 'total_members_attendances',
      label: 'Total Attendances',
      accessor: 'total_members_attendances',
      filterType: '',
      disableSort: true,
      width: 250,
      render: (value: any, rowData: any) => {
        const {
          total_members_attendances,
          total_member_guests_attendances,
          total_guests_attendances,
          total_attendances,
        } = rowData?.attendances_details || {};

        const displayValue = (val: any) => (val !== null && val !== undefined ? val : 0);

        return (
          <Box sx={{ textAlign: 'left', width: '190px' }}>
            <div>Total Members: {displayValue(total_members_attendances)}</div>
            <div>Total Member Guests: {displayValue(total_member_guests_attendances)}</div>
            <div>Total Guests: {displayValue(total_guests_attendances)}</div>
            <div
              style={{
                fontWeight: 'bold',
                marginTop: '4px',
                borderTop: '1px solid #ddd',
                paddingTop: '4px',
              }}
            >
              Total: {displayValue(total_attendances)}
            </div>
          </Box>
        );
      },
    },

    {
      id: 'added_by',
      label: 'Added By',
      accessor: 'added_by',
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any, rowData: any) => (
        <Box width={130} gap={2} display="flex" alignItems="center">
          {rowData?.added_by_admin?.first_name} {rowData?.added_by_admin?.last_name}
        </Box>
      ),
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
            Event List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openEventForm.onTrue();
              }}
            >
              Add Event
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchEventList}
          access={access}
          count={totalData}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Event' : 'Edit Event'}
        dialogContent={
          <CreateEvent
            formType={formType}
            fetchEventList={() => handleCallListApi(fetchEventList)}
            editEventRowId={editEventRowId}
            openEventForm={openEventForm}
            advertisementsData={advertisements}
          />
        }
        open={openEventForm.value}
        onClose={openEventForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
