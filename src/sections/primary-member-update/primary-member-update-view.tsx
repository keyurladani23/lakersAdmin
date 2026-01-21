import { useState, useEffect, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { fetchMemberListApi, fetchSurnameListApi } from 'src/api/member';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateMemberRequest from './CreateMemberRequest';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function PrimaryMemberUpdateView() {
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const { handleCallListApi } = useTreeDataStore();

  const [formType, setFormType] = useState<string>('add');
  const [editMemberRequestRowId, seteditMemberRequestRowId] = useState<any>('');
  const [surnameList, setSurnameList] = useState([]);
  const openPrimaryMemberForm = useBoolean();
  const access = useModuleAccess(MODULE_NAME.MEMBER_REQUEST);

  // Fetch Primary Member Details List

  const fetchMemberRequestList = async ({
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'member_number', value: 'asc' }];
    const response: any = await fetchMemberListApi({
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

  //   function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openPrimaryMemberForm.onTrue();
      seteditMemberRequestRowId(id);
      setFormType('edit');
    },
    [openPrimaryMemberForm]
  );

  const fetchInitialData = async () => {
    try {
      const [surnameRes] = await Promise.all([fetchSurnameListApi()]);

      if (surnameRes?.status === 200) {
        setSurnameList(surnameRes?.data?.data?.rows || []);
      }
    } catch (error) {
      console.error('Error while fetching initial data:', error);
    }
  };
  useEffect(() => {
    fetchInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      id: 'first_name',
      label: 'First Name',
      accessor: 'first_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'middle_name',
      label: 'Last Name',
      accessor: 'middle_name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'surname',
      label: 'Surname',
      accessor: 'surname',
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
            Primary Members List
          </Typography>
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onEditRow={handleEditRow}
          onTableChange={fetchMemberRequestList}
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'member_number', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle="Edit Primary Member Detail"
        dialogContent={
          <CreateMemberRequest
            formType={formType}
            fetchMemberRequestList={() => handleCallListApi(fetchMemberRequestList)}
            editMemberRequestRowId={editMemberRequestRowId}
            openPrimaryMemberForm={openPrimaryMemberForm}
            surnameList={surnameList}
            setFormType={setFormType}
          />
        }
        open={openPrimaryMemberForm.value}
        onClose={openPrimaryMemberForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
