import dayjs from 'dayjs';
import axios from 'axios';
import { enqueueSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  deleteEventBookingApi,
  fetchEventBookingListApi,
  updateEventBookingStatusApi,
} from 'src/api/event-booking';

import { Box, Avatar, Button, Tooltip, MenuItem, Typography, IconButton } from '@mui/material';
import {
  Download,
  ContentCopy,
  CancelOutlined,
  ConfirmationNumberOutlined,
} from '@mui/icons-material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import {
  MODULE_NAME,
  SEARCH_INPUT_TYPES,
  TRANSACTION_STATUS,
  EVENT_BOOKING_STATUS,
} from 'src/utils/constants';

// import Image from 'src/components/image';
import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import { useTable } from 'src/components/table/use-table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';
import ConfirmDialog from 'src/components/confirm-dialog/confirm-dialog';

import { QrTemplate } from './QrTemplate';
import CreateEventBooking from './createEventBooking';
import UpdatePaymentDetailsForm from './UpdatePaymentDetailsForm';

// QR Code Component with Share Functionality
const QRCodeDisplay = ({ qrCodeLink, qrScanUrl, size = 100 }: any) => {
  if (!qrCodeLink || qrCodeLink === '-') {
    return (
      <Typography variant="body2" fontWeight="medium" color="text.secondary">
        -
      </Typography>
    );
  }

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(qrCodeLink)}`;

  // const CLOUDFRONT_URL = 'https://d270hb9rabtrcg.cloudfront.net/';

  // const cleanQrCodeLink = qrCodeLink.replace(CLOUDFRONT_URL, '');
  // const imageUrl = `/s3-image/${cleanQrCodeLink}`;
  const imageUrl = qrCodeLink;

  // Copy QR Code Image to Clipboard
  const handleCopyImage = async () => {
    try {
      const response = await axios({
        method: 'get',
        url: imageUrl,
        responseType: 'blob',
        headers: {
          Accept: 'image/*',
        },
      });

      const blob = response.data;

      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
        }),
      ]);

      enqueueSnackbar('QR code image copied! Now paste it in WhatsApp or any other app.', {
        variant: 'success',
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
        position: 'relative',
      }}
    >
      <Box
        component="img"
        src={qrScanUrl || qrCodeUrl}
        alt="Event QR Code"
        sx={{
          width: size,
          height: size,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          cursor: 'pointer',
        }}
      />
      {/* Move copy button to bottom right corner */}
      <Tooltip title="Copy QR Code">
        <IconButton
          size="small"
          sx={{
            position: 'absolute',
            bottom: -8,
            right: -8,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            width: 24,
            height: 24,
            '&:hover': {
              bgcolor: 'action.hover',
            },
          }}
          onClick={handleCopyImage}
        >
          <ContentCopy sx={{ fontSize: 14 }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
};

export function EventBookingView() {
  const [formType, setFormType] = useState<string>('add');
  const { handleCallListApi } = useTreeDataStore();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const access = useModuleAccess(MODULE_NAME.EVENT_BOOKING);
  const { showImage } = useImagePreview();
  const statusUpdate = useBoolean();
  const { filters, page, rowsPerPage, order, orderBy } = useTable();
  const [statusType, setStatusType] = useState({
    type: '',
    status: 0,
    transaction_status: 0,
    id: null,
  });
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const paymentUpdateModal = useBoolean();
  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState<{
    id: number | null;
    transactionId: string;
  }>({
    id: null,
    transactionId: '',
  });

  // State for QR Template modal
  const [qrTemplateData, setQrTemplateData] = useState<any>(null);
  const qrTemplateModal = useBoolean();

  const openEventBookingForm = useBoolean();
  const fetchEventBookingList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: any) => {
    const response: any = await fetchEventBookingListApi({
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

  //   function to edit row
  const handleEditRow = () => {};

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteEventBookingApi({ id: row });
    if (response?.status === 200) {
      handleFetchListChange();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFetchListChange = () => {
    fetchEventBookingList({
      filters,
      sortBy: [{ id: orderBy, value: order }],
      currentPage: page + 1,
      itemsPerPage: rowsPerPage,
    });
  };

  const updateBookingStatus = async (data: any) => {
    const Booking = data;
    const response = await updateEventBookingStatusApi({ Booking });
    if (response?.status === 200) {
      handleCallListApi(fetchEventBookingList);
      enqueueSnackbar(response?.data?.message || 'Booking status changed successfully.', {
        variant: 'success',
      });
    } else {
      enqueueSnackbar(response?.data?.message || 'Failed to change booking status.', {
        variant: 'error',
      });
    }
  };

  // Handle download pass click
  const handleDownloadPass = (ticketData: any, eventData: any) => {
    const memberData = {
      member_id: eventData?.member_id || 'N/A',
      member_name:
        ticketData?.is_member_guest === 1
          ? `Guest`
          : `${ticketData?.member?.first_name?.trim() || ''} ${ticketData?.member?.surname?.trim() || ''}`.trim(),
      ticket_id:
        `2025-1${
          eventData?.start_date === '2025-09-26'
            ? eventData?.id === 1
              ? '-1'
              : '-2'
            : eventData?.id
              ? `-${eventData.id}`
              : ''
        }` || 'N/A',
    };

    const templateData = {
      ticketImage: ticketData?.ticket_img || '',
      memberData,
    };

    setQrTemplateData(templateData);
    qrTemplateModal.onTrue();
  };

  const columns: any[] = [
    {
      id: 'id',
      label: 'Event Booking Id',
      accessor: 'id',
      render: (value: any, rowData: any) => (
        <Box width={100} gap={2} display="flex" alignItems="center">
          #{rowData?.id}
        </Box>
      ),
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 200,
    },
    {
      id: 'title',
      label: 'Event Name',
      accessor: 'title',
      render: (value: any, rowData: any) => {
        const event = rowData?.event;

        const startDate = event?.start_date ? dayjs(event.start_date).format('DD MMM YYYY') : null;
        const endDate = event?.end_date ? dayjs(event.end_date).format('DD MMM YYYY') : null;
        let dateLine = startDate || '-';
        if (startDate && endDate && startDate !== endDate) {
          dateLine = `${startDate} to ${endDate}`;
        }
        return (
          <Box width={170} gap={2} display="flex" alignItems="center">
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 120, gap: 5 }}>
              <span>{rowData?.event?.title ?? '-'}</span>
              <span style={{ fontWeight: 500 }}>{`(${dateLine})`}</span>
            </div>
          </Box>
        );
      },
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 170,
      disableSort: true,
    },
    // {
    //   id: SEARCH_INPUT_TYPES.DATE,
    //   label: 'Event Date & Time',
    //   accessor: 'start_date',
    //   filter: false,
    //   disableSort: true,
    //   filterType: '',
    //   width: 170,
    //   render: (value: any, rowData: any) => {
    //     const formatTime = (timeStr?: string) => {
    //       if (!timeStr) return '-';
    //       const [hours, minutes] = timeStr.split(':');
    //       const date = new Date();
    //       date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    //       return date
    //         .toLocaleTimeString([], {
    //           hour: '2-digit',
    //           minute: '2-digit',
    //           hour12: true,
    //         })
    //         .toUpperCase();
    //     };

    //     const startDate = dayjs(rowData?.start_date).format('DD MMM YYYY');
    //     const endDate = dayjs(rowData?.end_date).format('DD MMM YYYY');
    //     const startTime = formatTime(rowData?.event?.start_time);
    //     const endTime = formatTime(rowData?.event?.end_time);

    //     return (
    //       <Box width={170} display="flex" flexDirection="column" gap={1}>
    //         <Box>
    //           {startDate}
    //           {startDate !== '-' && endDate !== '-' && startDate !== endDate
    //             ? ` to ${endDate}`
    //             : ''}
    //         </Box>
    //         <Box>
    //           {startTime} to {endTime}
    //         </Box>
    //       </Box>
    //     );
    //   },
    // },
    // {
    //   id: SEARCH_INPUT_TYPES.DATE,
    //   label: 'Event End Date & Time',
    //   accessor: 'end_date',
    //   filter: false,
    //   filterType: SEARCH_INPUT_TYPES.DATE,
    //   width: 150,
    //   render: (value: any, rowData: any) => (
    //     <Box gap={2} alignItems="center">
    //       <Box>
    //         {rowData?.event?.end_date ? `${new Date(rowData.event.end_date).toDateString()}` : '-'}
    //       </Box>
    //       <Box>
    //         {rowData?.event?.end_time
    //           ? (() => {
    //               const [hours, minutes] = rowData.event.end_time.split(':');
    //               const date = new Date();
    //               date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    //               return date.toLocaleTimeString([], {
    //                 hour: '2-digit',
    //                 minute: '2-digit',
    //                 hour12: true,
    //               });
    //             })()
    //           : ''}
    //       </Box>
    //     </Box>
    //   ),
    // },
    {
      id: 'transaction_id',
      label: 'Transaction ID',
      accessor: 'transaction_id',
      render: (_value: any, rowData: any) => {
        console.log('rowData: ', rowData);
        const transactionId = rowData?.order_transactions[0]?.transaction_id;

        return (
          <Box gap={2} display="flex" alignItems="center">
            {transactionId ? (
              <Box>{transactionId}</Box>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  width: '100%',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Box>-</Box>
              </Box>
            )}
          </Box>
        );
      },
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      disableSort: true,
    },
    {
      id: 'name',
      label: 'Head Member',
      accessor: 'name',
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          {rowData?.member ? (
            <>
              <Avatar
                alt="member Image"
                src={rowData?.member?.member_images?.member_image}
                onClick={() => showImage(rowData?.member?.member_images?.member_image, true)}
                style={{
                  cursor: 'pointer',
                }}
              />
              {rowData?.member?.first_name} {rowData?.member?.middle_name}{' '}
              {rowData?.member?.surname} ({rowData?.member?.member_number})
            </>
          ) : (
            <Box
              sx={{
                display: 'flex',
                width: '100%',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Box>-</Box>
            </Box>
          )}
        </Box>
      ),
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 350,
      disableSort: true,
    },
    {
      id: 'no_of_bookings',
      label: 'No of Bookings',
      accessor: 'no_of_bookings',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 200,
      render: (value: any) => (
        <Box width={150} sx={{ textAlign: 'center' }}>
          {value || '-'}
        </Box>
      ),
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
      disableSort: true,
      filterType: '',
      // filterType: SEARCH_INPUT_TYPES.TEXT,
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
      id: 'createdAt',
      label: 'Booking Date & Time',
      accessor: 'createdAt',
      disableSort: true,
      filter: false,
      filterType: '',
      width: 150,
      render: (value: any) => {
        const bookingDate = value ? dayjs(value).format('DD MMM YYYY hh:mm A') : null;
        return <Box width={150}>{bookingDate || '-'}</Box>;
      },
    },
    {
      id: 'updatedAt',
      label: 'Transaction Date & Time',
      disableSort: true,
      accessor: 'updatedAt',
      filter: false,
      filterType: '',
      width: 150,
      render: (value: any, rowData: any) => {
        const updatedDate = rowData?.order_transactions[0]?.updatedAt
          ? dayjs(rowData?.order_transactions[0]?.updatedAt).format('DD MMM YYYY hh:mm A')
          : null;
        return <Box width={150}>{updatedDate || '-'}</Box>;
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
        { id: String(EVENT_BOOKING_STATUS.PENDING), label: 'Pending' },
        { id: String(EVENT_BOOKING_STATUS.CONFIRMED), label: 'Confirmed' },
        { id: String(EVENT_BOOKING_STATUS.CANCELLED), label: 'Cancelled' },
      ],
      render: (value: any) => {
        const statusText =
          value === EVENT_BOOKING_STATUS.CONFIRMED
            ? 'Confirmed'
            : value === EVENT_BOOKING_STATUS.CANCELLED
              ? 'Cancelled'
              : value === EVENT_BOOKING_STATUS.PENDING
                ? 'Pending'
                : '-';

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
      filter: false,
      disableSort: true,
      filterType: '',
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
          {(rowData?.status === 0 || rowData?.status === 1) && (access?.delete_access ?? true) && (
            <MenuItem
              onClick={() => {
                handleClosePopover();
                statusUpdate.onTrue();
                setStatusType({
                  type: 'Cancel',
                  status: EVENT_BOOKING_STATUS.CANCELLED,
                  transaction_status: TRANSACTION_STATUS.CANCELLED,
                  id: rowData?.id,
                });
              }}
            >
              <CancelOutlined sx={{ width: 20, height: 20, color: 'red' }} />
              Cancel
            </MenuItem>
          )}
          {rowData?.status === 0 && (access?.write_access ?? true) && (
            <MenuItem
              onClick={() => {
                handleClosePopover();
                statusUpdate.onTrue();
                setStatusType({
                  type: 'Confirm',
                  status: EVENT_BOOKING_STATUS.CONFIRMED,
                  transaction_status: TRANSACTION_STATUS.SUCCESS,
                  id: rowData?.id,
                });
              }}
            >
              <ConfirmationNumberOutlined sx={{ width: 20, height: 20, color: 'green' }} />
              Confirm
            </MenuItem>
          )}
          {rowData?.status === 2 && (access?.write_access ?? true) && (
            <MenuItem
              onClick={() => {
                handleClosePopover();
                setSelectedBookingForPayment({
                  id: rowData?.id,
                  transactionId: rowData?.order_transactions?.[0]?.transaction_id || '',
                });
                paymentUpdateModal.onTrue();
              }}
            >
              <Iconify icon="eva:edit-fill" sx={{ width: 20, height: 20, color: 'blue' }} />
              Update Payment
            </MenuItem>
          )}
        </>
      ),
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
            <Avatar
              src={
                rowData?.is_member_guest !== 1 ? rowData?.member?.member_images?.image : undefined
              }
              alt={rowData?.member?.member_images?.type}
              variant="square"
              sx={{ width: 50, height: 50, borderRadius: 1, objectFit: 'cover' }}
            />

            <Box sx={{ minWidth: '300px', maxWidth: '300px' }}>
              <Typography variant="body1" fontWeight="medium">
                {rowData?.member_only === true && rowData?.is_member_guest !== 1
                  ? `${rowData?.member?.first_name?.trim() || ''} ${rowData?.member?.middle_name?.trim() || ''} ${rowData?.member?.surname?.trim() || ''}`.trim()
                  : `#${rowData?.ticket_id} ${rowData?.is_member_guest === 1 ? `( Guest )` : ''}`}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {rowData?.member_only === true && rowData?.member?.email
                  ? rowData?.member?.email
                  : // eslint-disable-next-line eqeqeq
                    rowData?.member?.mobile_number != 0 &&
                      rowData?.member_only === true &&
                      rowData?.is_member_guest !== 1 &&
                      rowData?.member?.mobile_number
                    ? rowData?.member?.mobile_number
                    : null}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {rowData?.status === 1 && (
              <QRCodeDisplay
                qrCodeLink={rowData?.qr_scan_url}
                qrScanUrl={rowData?.qr_scan_url}
                size={70}
              />
            )}

            {/* Download Pass Button */}
            {rowData?.status === 1 && rowData?.qr_scan_url && (
              <Tooltip title="Download Pass">
                <IconButton
                  size="small"
                  sx={{
                    bgcolor: 'white',
                    color: 'primary.main',
                    '&:hover': {
                      bgcolor: 'primary.main',
                      color: 'white',
                    },
                  }}
                  onClick={() => {
                    // Find the parent booking data from tableData
                    const parentBooking = tableData.find((booking) =>
                      booking.event_booked_by_members?.some(
                        (member: any) => member.ticket_id === rowData?.ticket_id
                      )
                    );
                    handleDownloadPass(rowData, parentBooking);
                  }}
                >
                  <Download fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ minWidth: '300px', maxWidth: '300px' }}>
              <Typography variant="body1" fontWeight="medium">
                Member Booking Id
              </Typography>
              <Typography variant="body2" color="text.secondary">
                #{rowData?.id}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', padding: '10px', marginRight: '40px' }}>
            <Typography variant="body1" fontWeight="medium">
              {rowData?.createdAt ? dayjs(rowData.createdAt).format('DD MMM YYYY hh:mm A') : '-'}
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
            Event Booking List
          </Typography>
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => {
              setFormType('add');
              openEventBookingForm.onTrue();
            }}
          >
            Add Event Booking
          </Button>
        </Box>
        <CommonTable
          access={access}
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onTableChange={fetchEventBookingList}
          count={totalData}
          isExtraCollapsable
          childrenKeyArray={['event_booked_by_members']}
          childColumns={childColumns}
          showEditButton={false}
          showDeleteButton={false}
          hideEditMenuCondition={{
            accessKey: 'status',
            values: [
              // Number(EVENT_BOOKING_STATUS?.CANCELLED),
              Number(EVENT_BOOKING_STATUS?.CONFIRMED),
            ],
          }}
          isMaxRow
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Event Booking' : 'Edit Event Booking'}
        dialogContent={
          <CreateEventBooking
            formType={formType}
            fetchEventBookingList={() => handleCallListApi(fetchEventBookingList)}
            openEventBookingForm={openEventBookingForm}
            setFormType={setFormType}
          />
        }
        open={openEventBookingForm.value}
        onClose={openEventBookingForm.onFalse}
        maxWidth="md"
      />

      {/* QR Template Modal */}
      <DialogModal
        dialogTitle="Download Event Pass"
        dialogContent={
          qrTemplateData && (
            <QrTemplate
              ticketImage={qrTemplateData.ticketImage}
              memberData={qrTemplateData.memberData}
            />
          )
        }
        open={qrTemplateModal.value}
        onClose={qrTemplateModal.onFalse}
        maxWidth="md"
      />

      <ConfirmDialog
        open={statusUpdate.value}
        onClose={statusUpdate.onFalse}
        title={`${statusType ? `${statusType?.type} event booking` : ''}`}
        content={`${statusType ? `Are you sure you want to ${statusType?.type} this event booking` : ''}`}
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
      {/* Payment Update Modal */}
      <DialogModal
        dialogTitle="Update Payment Details"
        dialogContent={
          <UpdatePaymentDetailsForm
            bookingId={selectedBookingForPayment.id}
            initialTransactionId={selectedBookingForPayment.transactionId}
            onClose={paymentUpdateModal.onFalse}
            onSuccess={handleFetchListChange}
          />
        }
        open={paymentUpdateModal.value}
        onClose={paymentUpdateModal.onFalse}
        maxWidth="sm"
      />
    </>
  );
}
