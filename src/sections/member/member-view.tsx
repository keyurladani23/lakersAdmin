import { useSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  deleteMemberApi,
  fetchMemberListApi,
  memberVerificationApi,
  memberResetPhoneViewLimitApi,
} from 'src/api/member';

import VerifiedIcon from '@mui/icons-material/Verified';
import { AddCircle, Autorenew, ContentCopy } from '@mui/icons-material';
import { Box, Button, Avatar, Tooltip, MenuItem, IconButton, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import {
  STATUS,
  TABLE_NAME,
  MODULE_NAME,
  ADMIN_MEMBER,
  SEARCH_INPUT_TYPES,
  TRANSACTION_STATUS,
  VERIFICATION_STATUS,
} from 'src/utils/constants';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import MemberForm from './CreateMember';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

const MemberView = () => {
  const { enqueueSnackbar } = useSnackbar();
  const openMemberForm = useBoolean();
  const [tableData, setTableData] = useState<any[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [formType, setFormType] = useState<string>('add');
  const [editMemberRowId, setEditMemberRowId] = useState<any>('');
  const [headMemberId, setHeadMemberId] = useState('');
  const { subMemberData, mainMember, setMainMember, handleCallListApi } = useTreeDataStore();
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});
  const access = useModuleAccess(MODULE_NAME.MEMBER);
  const { showImage } = useImagePreview();

  // Fetch Member list API Function
  const fetchMemberList = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-shadow
    async ({ filters, sortBy, itemsPerPage, currentPage = 0 }: FetchAPIProps) => {
      const defaultSortBy = [{ id: 'member_number', value: 'asc' }];
      const response = await fetchMemberListApi({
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
    },
    []
  );

  // function to handle the delete member row
  const handleDeleteMemberRow = useCallback(
    async (row: any) => {
      try {
        const response = await deleteMemberApi({ id: row });
        // Optional: Check response and show success message
        if (response?.status === 200) {
          handleCallListApi(fetchMemberList);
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
    [mainMember, subMemberData?.id]
  );

  // function to edit row
  const handleEditMemberRow = useCallback(
    (id: number) => {
      openMemberForm.onTrue();
      setEditMemberRowId(id);
      setFormType('edit');
    },
    [openMemberForm]
  );

  const handleOpenSubMemberForm = useCallback(
    (id: any) => {
      setMainMember(false);
      setFormType('addSubMember');
      setHeadMemberId(id);
      openMemberForm.onTrue();
    },
    [setMainMember, openMemberForm]
  );

  // function to handle member verification
  const handleMemberVerification = useCallback(
    async (row: any) => {
      try {
        const response = await memberVerificationApi({
          data: {
            tableName: TABLE_NAME.MEMBER,
            is_verified: 1,
            id: row,
          },
        });
        if (response?.status === 200) {
          handleCallListApi(fetchMemberList);
          enqueueSnackbar(response?.data?.message, {
            variant: 'success',
          });
        } else {
          enqueueSnackbar(response?.data?.message, {
            variant: 'error',
          });
        }
      } catch (error) {
        enqueueSnackbar(error?.response?.data?.message || 'Something went wrong.', {
          variant: 'error',
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mainMember, subMemberData?.id]
  );

  // function to handle member reset phone limit
  const handleMemberResetPhoneLimit = useCallback(
    async (row: any) => {
      try {
        const response = await memberResetPhoneViewLimitApi({
          id: row,
        });
        if (response?.status === 200) {
          handleCallListApi(fetchMemberList);
          enqueueSnackbar(response?.data?.message, {
            variant: 'success',
          });
        } else {
          enqueueSnackbar(response?.data?.message, {
            variant: 'error',
          });
        }
      } catch (error) {
        enqueueSnackbar(error?.response?.data?.message || 'Something went wrong.', {
          variant: 'error',
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mainMember, subMemberData?.id]
  );

  // function to handle the toogle status
  const handleStatusToggle = useCallback(
    async (row: any) => {
      const response = await toggleStatusApi({
        data: {
          tableName: TABLE_NAME.MEMBER,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchMemberList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enqueueSnackbar, mainMember, subMemberData]
  );

  const columns: any[] = [
    {
      id: 'member_number',
      label: 'Member Number',
      accessor: 'member_number',
      filterType: SEARCH_INPUT_TYPES.NUMBER,
      minWidth: 230,
      render: (value: any, rowData: any) => (
        <Box sx={{ cursor: 'pointer' }} onClick={() => handleEditMemberRow(rowData?.id)}>
          {value || '-'}
        </Box>
      ),
    },

    {
      id: 'first_name',
      label: 'First Name',
      accessor: 'first_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      minWidth: 230,
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center" position="relative">
          <Avatar
            alt={rowData?.member_images?.image}
            src={rowData?.member_images?.image}
            onClick={() => showImage(rowData?.member_images?.image, true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {value || ''}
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
      ),
    },
    {
      id: 'middle_name',
      label: 'Middle Name',
      accessor: 'middle_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      minWidth: 230,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'surname',
      label: 'Surname',
      accessor: 'surname',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      minWidth: 230,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'mobile_number',
      label: 'Mobile Number',
      accessor: 'mobile_number',
      filterType: SEARCH_INPUT_TYPES.NUMBER,
      minWidth: 230,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_head_person',
      label: 'Head Member',
      accessor: 'is_head_person',
      minWidth: 200,
      options: ADMIN_MEMBER,
      filter: false,
      filterType: '',
      disableSort: true,
      render: (value: any, rowData: any) => (
        <Box>
          {rowData?.relation ? (
            rowData?.relation
          ) : (
            <Label
              sx={{
                cursor: 'pointer',
                bgcolor: value === 0 ? 'grey.600' : 'primary.main',
                color: value === 0 ? 'white' : 'primary.contrastText',
              }}
            >
              {value === 1 ? 'Head' : 'Not Head'}
            </Label>
          )}
        </Box>
      ),
    },
    {
      id: 'is_verified',
      label: 'Verification Status',
      accessor: 'is_verified',
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      minWidth: 200,
      options: VERIFICATION_STATUS,
      render: (value: any) => (
        <Box>
          <Label
            sx={{
              cursor: 'pointer',
              bgcolor: value === 0 ? 'grey.600' : 'primary.main',
              color: value === 0 ? 'common.white' : 'primary.contrastText',
            }}
          >
            {value === 1 ? 'Verified' : 'Not Verified'}
          </Label>
        </Box>
      ),
    },
    {
      id: 'payment_link',
      label: 'Payment Link',
      accessor: 'payment_link',
      filter: false,
      filterType: '',
      disableSort: true,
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
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      disableSort: true,
      minWidth: 150,
      // render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      minWidth: 120,
      options: STATUS,
      render: (value: any) => <Box>{value || '-'}</Box>,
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
        const val = rowData?.order_transactions?.[0]?.transaction_status;

        if (!val) return '-';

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
                    : null;

        if (!statusText) return null;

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
    ...(access?.write_access || access?.delete_access
      ? [
          {
            id: '',
            label: 'Action',
            accessor: 'action',
            filter: false,
            filterType: '',
            disableSort: true,
            render: ({ rowData, handleClosePopover, verifyData, resetData }: any) => (
              <>
                {rowData?.is_verified === 0 && (
                  <MenuItem
                    onClick={() => {
                      handleClosePopover();
                      verifyData.onTrue();
                    }}
                  >
                    <VerifiedIcon sx={{ width: 20, height: 20, color: 'green' }} />
                    Verify Record
                  </MenuItem>
                )}

                {rowData?.is_head_person === 1 && (
                  <MenuItem
                    onClick={() => {
                      handleClosePopover();
                      handleOpenSubMemberForm(rowData.id);
                    }}
                  >
                    <AddCircle sx={{ width: 20, height: 20, color: 'purple' }} />
                    Add Sub Member
                  </MenuItem>
                )}

                <MenuItem
                  onClick={() => {
                    handleClosePopover();
                    resetData.onTrue();
                  }}
                >
                  <Autorenew sx={{ width: 20, height: 20, color: 'gray' }} />
                  Reset Phone Limit
                </MenuItem>
              </>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Member List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setMainMember(true);
                setFormType('add');
                openMemberForm.onTrue();
              }}
            >
              Add Head Member
            </Button>
          )}
        </Box>
        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteMemberRow}
          onEditRow={handleEditMemberRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchMemberList}
          onVerifiedRow={handleMemberVerification}
          onResetPhoneLimitRow={handleMemberResetPhoneLimit}
          count={totalData}
          access={access}
          childrenKeyArray={['members']}
          defaultSortBy={[{ id: 'member_number', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={
          formType === 'add' || formType === 'addSubMember' ? 'Add Member' : 'Edit Member'
        }
        dialogContent={
          <MemberForm
            parentId={headMemberId}
            formType={formType}
            fetchMemberList={() => handleCallListApi(fetchMemberList)}
            editMemberRowId={editMemberRowId}
            openMemberForm={openMemberForm}
          />
        }
        open={openMemberForm.value}
        onClose={openMemberForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};

export default MemberView;
