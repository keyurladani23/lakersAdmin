import { useSnackbar } from 'notistack';
import { useState, useEffect, useCallback } from 'react';

import { fetchVillageListApi } from 'src/api/location';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteMemberRequestApi, fetchMemberRequestListApi } from 'src/api/member-request';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateMemberRequest from './CreateMemberRequest';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function MemberRequestView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const [villageList, setVillageList] = useState<any[]>([]);
  const { handleCallListApi } = useTreeDataStore();

  const [formType, setFormType] = useState<string>('add');
  const [editMemberRequestRowId, seteditMemberRequestRowId] = useState<any>('');
  const openMemberRequestForm = useBoolean();
  const access = useModuleAccess(MODULE_NAME.MEMBER_REQUEST);

  // Fetch Member request List

  const fetchMemberRequestList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const response: any = await fetchMemberRequestListApi({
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
  const handleEditRow = useCallback(
    (id: string) => {
      openMemberRequestForm.onTrue();
      seteditMemberRequestRowId(id);
      setFormType('edit');
    },
    [openMemberRequestForm]
  );

  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteMemberRequestApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchMemberRequestList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // function to handle the toogle status

  const handleGetNativeVillageList = async () => {
    const villageRes = await fetchVillageListApi({
      sortBy: [{ id: 'name', value: 'asc' }],
    });

    if (villageRes?.status === 200) {
      const allVillages = villageRes.data.data.map((data: any) => ({
        name: data?.name,
        id: data?.id,
        taluka: {
          id: data?.taluka?.id,
          name: data?.taluka?.name,
        },
        district: {
          id: data?.taluka?.district?.id,
          name: data?.taluka?.district?.name,
        },
      }));

      setVillageList(allVillages);
    }
  };

  useEffect(() => {
    handleGetNativeVillageList();
  }, []);

  const columns: any[] = [
    {
      id: 'member_number',
      label: 'Member Number',
      accessor: 'member_number',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.NUMBER,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'full_name',
      label: 'Full Name',
      accessor: 'full_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'native_village',
      label: 'Native Village',
      accessor: 'native_village',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'mobile_number',
      label: 'Mobile Number',
      accessor: 'mobile_number',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 400,
    },
    {
      id: 'status',
      label: 'Status',
      accessor: 'status',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 300,
      options: [
        { id: '1', label: 'Completed' },
        { id: '0', label: 'Pending' },
      ],
      render: (value: any) => (
        <Box>
          {value === 0 || value === '0'
            ? 'Pending'
            : value === 1 || value === '1'
              ? 'Completed'
              : '-'}
        </Box>
      ),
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
            Member Request List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openMemberRequestForm.onTrue();
              }}
            >
              Add Member Request
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onTableChange={fetchMemberRequestList}
          access={access}
          count={totalData}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Member Request' : 'Edit Member Request'}
        dialogContent={
          <CreateMemberRequest
            formType={formType}
            fetchMemberRequestList={() => handleCallListApi(fetchMemberRequestList)}
            editMemberRequestRowId={editMemberRequestRowId}
            openMemberRequestForm={openMemberRequestForm}
            setFormType={setFormType}
            villageList={villageList}
          />
        }
        open={openMemberRequestForm.value}
        onClose={openMemberRequestForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
