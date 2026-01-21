import dayjs from 'dayjs';
import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

// import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { fetchAttendanceListApi, deleteEventAttendanceApi } from 'src/api/event-attendance';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import { MenuItem } from '@mui/material';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateEventAttendance from './createEventAttendance';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function EventAttendanceView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editEventAttendanceRowId, setEditEventAttendanceRowId] = useState<any>('');
  const access = useModuleAccess(MODULE_NAME.EVENTS);
  const { handleCallListApi } = useTreeDataStore();

  const openEventForm = useBoolean();
  const deleteAdmin = useBoolean();

  // Fetch Event Attendance List
  const fetchEventAttendanceList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchAttendanceListApi({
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
      setEditEventAttendanceRowId(id);
      setFormType('edit');
    },
    [openEventForm]
  );

  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteEventAttendanceApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchEventAttendanceList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Helper function to format full name
  const formatFullName = (member: any) => {
    if (!member) return '-';
    const { first_name = '', middle_name = '', surname = '' } = member;
    return `${first_name} ${middle_name} ${surname}`.trim();
  };

  const columns: any[] = [
    {
      id: 'event_id',
      label: 'Event Name',
      accessor: 'event_id',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any, rowData: any) => (
        <Box width={150} gap={2} display="flex" alignItems="center">
          {rowData?.event?.title}
        </Box>
      ),
    },
    {
      id: 'member_id',
      label: 'Head Member',
      accessor: 'member_id',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      render: (value: any, rowData: any) => (
        <Box width={150} gap={2} display="flex" alignItems="center">
          {`${formatFullName(rowData?.member)} ${rowData?.member?.member_number ? `(${rowData?.member?.member_number})` : ''}`}
        </Box>
      ),
    },
    {
      id: 'submember_id',
      label: 'Total Attendant Members',
      accessor: 'submember_id',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 300,
      render: (value: any, rowData: any) => (
        <Box gap={1} display="flex" flexDirection="column" alignItems="flex-start">
          {rowData?.submembers && rowData.submembers.length > 0 ? (
            rowData.submembers.map((sub: any, index: number) => (
              <Chip
                key={sub.id || index}
                label={formatFullName(sub)}
                variant="outlined"
                size="small"
              />
            ))
          ) : (
            <Typography>-</Typography>
          )}
        </Box>
      ),
    },
    {
      id: 'total_guest_count',
      label: 'Total Member Guest',
      accessor: 'total_guest_count',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 150,
      render: (value: any) => <Box width={150}>{value || '-'}</Box>,
    },
    {
      id: 'is_guest',
      label: 'Total Guest',
      accessor: 'is_guest',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.NUMBER,
      width: 150,
      render: (value: any) => <Box width={150}>{value || '-'}</Box>,
    },
    {
      id: 'last_in',
      label: 'Last in',
      accessor: 'last_in',
      filterType: SEARCH_INPUT_TYPES.DATE,
      width: 200,
      render: (value: any) => <Box>{value ? dayjs(value).format('DD MMM YYYY hh:mm A') : '-'}</Box>,
    },
    {
      id: 'last_out',
      label: 'Last Out',
      accessor: 'last_out',
      filterType: SEARCH_INPUT_TYPES.DATE,
      width: 200,
      render: (value: any) => <Box>{value ? dayjs(value).format('DD MMM YYYY hh:mm A') : '-'}</Box>,
    },
    {
      id: 'status',
      label: 'Status',
      accessor: 'status',
      filter: true,
      inOut: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 100,
      options: [
        { id: '1', label: 'In' },
        { id: '0', label: 'Out' },
      ],
    },
    {
      id: '',
      label: 'Action',
      accessor: 'action',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 100,
      render: ({ rowData, handleClosePopover }: any) => (
        <>
          {rowData?.is_guest === null && (access?.write_access ?? true) && (
            <MenuItem
              onClick={() => {
                handleEditRow(rowData?.id);
                handleClosePopover();
              }}
            >
              <Iconify icon="solar:pen-bold" />
              Edit
            </MenuItem>
          )}

          {(access?.delete_access ?? true) && (
            <MenuItem
              onClick={() => {
                handleDeleteRow(rowData?.id);
                deleteAdmin.onTrue();
                handleClosePopover();
              }}
              sx={{ color: 'error.main' }}
            >
              <Iconify icon="solar:trash-bin-trash-bold" />
              Delete
            </MenuItem>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Event Attendance List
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
              Add Event Attendance
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onTableChange={fetchEventAttendanceList}
          access={access}
          showEditButton={false}
          showDeleteButton={false}
          count={totalData}
          isMaxRow
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Event Attendance' : 'Edit Event Attendance'}
        dialogContent={
          <CreateEventAttendance
            formType={formType}
            fetchEventAttendanceList={() => handleCallListApi(fetchEventAttendanceList)}
            openEventAttendanceForm={openEventForm}
            setFormType={setFormType}
            editEventAttendanceRowId={editEventAttendanceRowId}
          />
        }
        open={openEventForm.value}
        onClose={openEventForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
