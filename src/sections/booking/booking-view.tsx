import dayjs from 'dayjs';
import moment from 'moment';
import { enqueueSnackbar } from 'notistack';
import { useState, useEffect, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { deleteBookingApi, fetchBookingListApi, updateBookingStatusApi } from 'src/api/booking';

import { Box, Avatar, Button, Tooltip, Typography, IconButton } from '@mui/material';
// import { CancelOutlined, ConfirmationNumberOutlined } from '@mui/icons-material';

import { fetchMemberListApi } from 'src/api/dashboard';
import { fetchAmenitiesListApi } from 'src/api/amenities';

import { ContentCopy } from '@mui/icons-material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import {
  MODULE_NAME,
  SEARCH_INPUT_TYPES,
  TRANSACTION_STATUS,
  BOOKING_ORDER_STATUS,
} from 'src/utils/constants';

import Image from 'src/components/image';
import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';
import ConfirmDialog from 'src/components/confirm-dialog/confirm-dialog';

import { AddBooking } from './add-bookings';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export const Bookings = () => {
  const openBookingForm = useBoolean();
  const [memberList, setMemberList] = useState([]);
  const [amenityList, setAmenityList] = useState([]);
  const { handleCallListApi } = useTreeDataStore();
  const [editBookingId, setEditBookingId] = useState<any>('');
  const [formType, setFormType] = useState<string>('add');
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const statusUpdate = useBoolean();
  const access = useModuleAccess(MODULE_NAME.BOOKING);
  const [statusType] = useState({
    type: '',
    status: 0,
    transaction_status: 0,
    id: null,
  });
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const { showImage } = useImagePreview();

  const [selectedDate, setSelectedDate] = useState<{
    date_from: string | null;
    date_to: string | null;
  }>({ date_from: null, date_to: null });

  const handleAddBooking = () => {
    setFormType('add');
    openBookingForm.onTrue();
    setSelectedDate({
      date_from: null,
      date_to: null,
    });
  };

  // function to handle the delete booking row
  const handleDeleteBookingRow = useCallback(
    async (row: any) => {
      try {
        const response = await deleteBookingApi({ id: row });
        if (response?.status === 200) {
          handleCallListApi(fetchBookingList);
          enqueueSnackbar(response?.data?.message || 'Member deleted successfully.', {
            variant: 'success',
          });
        } else {
          enqueueSnackbar(response?.data?.message || 'Failed to delete member.', {
            variant: 'error',
          });
        }
      } catch (error: any) {
        enqueueSnackbar(error?.response?.data?.message || 'Something went wrong.', {
          variant: 'error',
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const fetchMemberMainList = async () => {
    const response = await fetchMemberListApi({
      data: {
        filters: {
          is_head_person: '1',
          is_active: '1',
        },
        sortBy: [{ id: 'first_name', value: 'asc' }],
      },
    });
    if (response?.status === 200) {
      const members = response?.data?.data?.rows?.map((data: any) => ({
        label: `${data?.first_name} ${data?.middle_name} ${data?.surname} (${data.member_number})`,
        first_name: data?.first_name,
        last_name: data?.surname,
        phone_no: data?.mobile_number,
        email: data?.email,
        id: data?.id,
      }));
      setMemberList(members);
    }
  };

  const fetchAmenityList = useCallback(async () => {
    const data = {
      filters: {
        is_online_booking_available: 1,
      },
      sortBy: [{ id: 'name', value: 'asc' }],
    };
    const response = await fetchAmenitiesListApi({ data });
    if (response?.status === 200) {
      const amenities = response.data.data.rows
        .filter((ad: any) => ad.is_active === 1)
        .map((ad: any) => ({
          id: ad.id,
          label: ad.name,
        }));
      setAmenityList(amenities);
      return amenities;
    }
    return [];
  }, []);

  useEffect(() => {
    fetchMemberMainList();
    fetchAmenityList();
  }, [fetchAmenityList]);

  //   function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openBookingForm.onTrue();
      setEditBookingId(id);
      setFormType('edit');
    },
    [openBookingForm]
  );

  const fetchBookingList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchBookingListApi({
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
  const updateBookingStatus = async (data: any) => {
    const Booking = data;
    const response = await updateBookingStatusApi({ Booking });
    if (response?.status === 200) {
      handleCallListApi(fetchBookingList);
      enqueueSnackbar(response?.data?.message || 'Booking status changed successfully.', {
        variant: 'success',
      });
    } else {
      enqueueSnackbar(response?.data?.message || 'Failed to change booking status.', {
        variant: 'error',
      });
    }
  };

  const columns: any[] = [
    {
      id: 'id',
      label: 'Booking Id',
      accessor: 'id',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 150,
      render: (value: any) => (
        <Box
          width={80}
          sx={{ '&:hover': { textDecoration: 'underline', cursor: 'pointer' } }}
        >{`# ${value || '-'}`}</Box>
      ),
    },
    {
      id: 'name',
      label: 'Head Member',
      accessor: 'name',
      render: (value: any, rowData: any) => (
        <Box width={130} gap={2} display="flex" alignItems="center" position="relative">
          {rowData?.member?.member_images && (
            <Avatar
              alt={rowData?.member?.member_images?.member_image}
              src={rowData?.member?.member_images?.member_image}
              onClick={() => showImage(rowData?.member?.member_images?.member_image, true)}
              style={{
                cursor: 'pointer',
              }}
            />
          )}
          {rowData?.member?.first_name
            ? `${rowData?.member?.first_name ? rowData?.member?.first_name : ''} ${rowData?.member?.surname ? rowData?.member?.surname : ''} (${rowData?.member?.member_number})`
            : `${rowData?.full_name ? rowData?.full_name : ''}`}
        </Box>
      ),
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Booking Date',
      accessor: 'createdAt',
      filter: false,
      filterType: SEARCH_INPUT_TYPES.DATE,
      width: 150,
    },
    {
      id: 'total_slots',
      label: 'Total Slots',
      accessor: 'total_slots',
      filter: false,
      filterType: '',
      width: 200,
      render: (value: any, rowData: any) => <Box>{rowData?.order_items?.length || '-'}</Box>,
    },
    {
      id: 'total_amount',
      label: 'Total Amount',
      accessor: 'total_amount',
      filter: false,
      // filterType: SEARCH_INPUT_TYPES.TEXT,
      filterType: '',
      width: 200,
      render: (value: any) => <Box>{value ? `₹${Number(value).toFixed(2)}` : '-'}</Box>,
    },
    {
      id: 'payment_link',
      label: 'Payment Link',
      accessor: 'payment_link',
      filter: false,
      // filterType: SEARCH_INPUT_TYPES.TEXT,
      filterType: '',
      width: 200,
      render: (value: any, rowData: any) => {
        const paymentLink = rowData?.order_transactions?.[0]?.payment_link;
        const rowId = rowData?.id;
        const isCopied = copiedStates[rowId] || false;

        const handleCopy = async () => {
          if (paymentLink) {
            try {
              await navigator.clipboard.writeText(paymentLink);

              setCopiedStates((prev) => ({ ...prev, [rowId]: true }));
              setTimeout(() => {
                setCopiedStates((prev) => ({ ...prev, [rowId]: false }));
              }, 1500);
            } catch (error) {
              console.error('Failed to copy:', error);
            }
          }
        };

        return (
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              sx={{
                maxWidth: 150,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: 'flex',
                justifyContent: paymentLink ? 'flex-start' : 'center',
                width: '100%',
              }}
            >
              {paymentLink ?? '-'}
            </Box>
            {paymentLink && (
              <Tooltip title={isCopied ? 'Copied!' : 'Copy'}>
                <IconButton size="small" onClick={handleCopy}>
                  <ContentCopy fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        );
      },
    },
    {
      id: 'status',
      label: 'Booking Status',
      accessor: 'status',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 200,
      options: [
        { id: BOOKING_ORDER_STATUS.PENDING, label: 'Pending' },
        { id: BOOKING_ORDER_STATUS.CONFIRMED, label: 'Confirmed' },
        { id: BOOKING_ORDER_STATUS.CANCELLED, label: 'Cancelled' },
      ],
      render: (value: any) => {
        const statusText =
          value === 1 ? 'Confirmed' : value === 2 ? 'Cancelled' : value === 0 ? 'Pending' : '-';

        const color =
          (statusText === 'Pending' && 'warning') ||
          (statusText === 'Cancelled' && 'error') ||
          (statusText === 'Confirmed' && 'success') ||
          'default';

        return <Label color={color}>{statusText}</Label>;
      },
    },
    {
      id: 'transaction_status',
      label: 'Transaction Status',
      accessor: 'transaction_status',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 200,
      options: [
        { id: String(TRANSACTION_STATUS.PENDING), label: 'Pending' },
        { id: String(TRANSACTION_STATUS.SUCCESS), label: 'Success' },
        { id: String(TRANSACTION_STATUS.FAILED), label: 'Failed' },
        { id: String(TRANSACTION_STATUS.REFUNDED), label: 'Refunded' },
        { id: String(TRANSACTION_STATUS.CANCELLED), label: 'Cancelled' },
      ],
      render: (value: any, rowData: any) => {
        const val = rowData?.order_transactions[0]?.transaction_status;
        const statusText =
          val === TRANSACTION_STATUS.SUCCESS
            ? 'Success'
            : val === TRANSACTION_STATUS.FAILED
              ? 'Failed'
              : val === TRANSACTION_STATUS.PENDING
                ? 'Pending'
                : val === TRANSACTION_STATUS.REFUNDED
                  ? 'Refunded'
                  : val === TRANSACTION_STATUS.CANCELLED
                    ? 'Cancelled'
                    : '-';

        const color =
          (statusText === 'Pending' && 'warning') ||
          (statusText === 'Cancelled' && 'error') ||
          (statusText === 'Success' && 'success') ||
          (statusText === 'Refunded' && 'info') ||
          (statusText === 'Failed' && 'error') ||
          'default';

        return <Label color={color}>{statusText}</Label>;
      },
    },
    // {
    //   id: '',
    //   label: 'Action',
    //   accessor: 'action',
    //   filter: false,
    //   filterType: '',
    //   disableSort: true,
    //   width: 100,
    //   // render: ({ rowData, handleClosePopover }: any) => (
    //   //   <>
    //   //     {(rowData?.status === 0 || rowData?.status === 1) && (access?.delete_access ?? true) && (
    //   //       <MenuItem
    //   //         onClick={() => {
    //   //           handleClosePopover();
    //   //           statusUpdate.onTrue();
    //   //           setStatusType({
    //   //             type: 'Cancel',
    //   //             status: 2,
    //   //             transaction_status: TRANSACTION_STATUS.REFUNDED,
    //   //             id: rowData?.id,
    //   //           });
    //   //         }}
    //   //       >
    //   //         <CancelOutlined sx={{ width: 20, height: 20, color: 'red' }} />
    //   //         Cancel
    //   //       </MenuItem>
    //   //     )}
    //   //     {rowData?.status === 0 && (access?.write_access ?? true) && (
    //   //       <MenuItem
    //   //         onClick={() => {
    //   //           handleClosePopover();
    //   //           statusUpdate.onTrue();
    //   //           setStatusType({
    //   //             type: 'Confirm',
    //   //             status: 1,
    //   //             transaction_status: TRANSACTION_STATUS.SUCCESS,
    //   //             id: rowData?.id,
    //   //           });
    //   //         }}
    //   //       >
    //   //         <ConfirmationNumberOutlined sx={{ width: 20, height: 20, color: 'green' }} />
    //   //         Confirm
    //   //       </MenuItem>
    //   //     )}
    //   //   </>
    //   // ),
    // },
    {
      id: '',
      label: 'Action',
      accessor: 'action',
      filter: false,
      filterType: '',
      disableSort: true,
      // render: ({ handleClosePopover, rowData }: any) => {
      //   if (rowData?.order_transactions?.[0]?.transaction_status === TRANSACTION_STATUS?.SUCCESS) {
      //     return (
      //       <MenuItem
      //         onClick={() => {
      //           handleClosePopover();
      //         }}
      //       >
      //         <Iconify icon="line-md:download-loop" />
      //         Download Invoice
      //       </MenuItem>
      //     );
      //   }
      //   return null;
      // },
    },
  ];

  const childColumns: any[] = [
    {
      id: 'id',
      label: 'id',
      accessor: 'id',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 200,
      render: (value: any, rowData: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            p: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {rowData?.amenities_slot?.amenity?.amenities_images?.image && (
              <Image
                src={rowData?.amenities_slot?.amenity?.amenities_images?.image}
                alt={rowData?.amenities_slot?.amenity?.amenities_images?.type}
                width={50}
                height={50}
                style={{ borderRadius: 4, objectFit: 'cover' }}
              />
            )}

            <Box sx={{ minWidth: '300px', maxWidth: '300px' }}>
              <Typography variant="body1" fontWeight="medium">
                {rowData?.amenities_slot?.amenity?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {rowData?.amenities_slot?.slot_name}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Typography variant="body2">
              {rowData?.amenities_slot?.date
                ? dayjs(rowData.amenities_slot.date).format('DD MMM YYYY')
                : 'No date available'}
            </Typography>
            <Typography variant="body2" marginLeft={2}>
              {moment(rowData?.amenities_slot?.start_time, 'HH:mm:ss').format('h:mm A')} to&nbsp;
              {moment(rowData?.amenities_slot?.end_time, 'HH:mm:ss').format('h:mm A')}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            {/* <Typography variant="body1" fontWeight="medium">
              {rowData?.amenities_slot ? 1 : ''}
            </Typography> */}
            <Typography variant="body1" fontWeight="medium">
              ₹{Number(rowData?.price).toFixed(2)}
            </Typography>
          </Box>
        </Box>
      ),
    },
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Booking List
          </Typography>

          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={handleAddBooking}
          >
            Add Booking
          </Button>
        </Box>
        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteBookingRow}
          onEditRow={handleEditRow}
          onStatusChange={null}
          onTableChange={fetchBookingList}
          count={totalData}
          isExtraCollapsable
          childrenKeyArray={['order_items']}
          childColumns={childColumns}
          showEditButton
          showDeleteButton={false}
          access={access}
          // hideEditMenuCondition={{
          //   accessKey: 'status',
          //   value: Number(BOOKING_ORDER_STATUS?.CANCELLED),
          // }}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Booking' : 'Edit Booking'}
        dialogContent={
          <AddBooking
            amenityList={amenityList}
            memberList={memberList}
            formType={formType}
            // editBookingId={editBookingId}
            editBookingId={editBookingId}
            startDate={selectedDate.date_from}
            endDate={selectedDate.date_to}
            openBookingForm={openBookingForm}
            // fetchBookingList={fetchBookingList}
            fetchBookingList={() => handleCallListApi(fetchBookingList)}
          />
        }
        open={openBookingForm.value}
        onClose={openBookingForm.onFalse}
        maxWidth="md"
      />
      <ConfirmDialog
        open={statusUpdate.value}
        onClose={statusUpdate.onFalse}
        title={`${statusType ? `${statusType?.type} booking` : ''}`}
        content={`${statusType ? `Are you sure you want to ${statusType?.type} this booking order` : ''}`}
        action={
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            onClick={() => {
              updateBookingStatus(statusType);
              statusUpdate.onFalse();
            }}
          >
            Yes
          </Button>
        }
      />
    </>
  );
};
