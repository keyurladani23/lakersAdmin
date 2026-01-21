import { useState, useCallback } from 'react';

import { varAlpha } from 'src/theme/styles';
import { fetchFilteredMemberListApi } from 'src/api/dashboard';

import { Box, Button, Typography, LinearProgress, linearProgressClasses } from '@mui/material';

import { CommonTable } from 'src/components/table';

// eslint-disable-next-line react-hooks/rules-of-hooks
export function MemberListView() {
  const [memberData, setMemberData] = useState<any[]>([]);
  const [loader, setLoader] = useState<boolean>(false);

  const fetchMemberList = useCallback(async () => {
    setLoader(true);
    try {
      const response = await fetchFilteredMemberListApi({});
      if (response?.status === 200) {
        const data = response?.data?.data?.rows;
        setMemberData(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoader(false);
    }
  }, []);

  const exportToCSV = () => {
    if (!memberData.length) return;

    const headers = [
      'Member Number',
      'Surname',
      'First Name',
      'Middle Name',
      'Mobile No',
      'Native Village',
      'Total Members',
      'Total Business',
    ];

    const rows = memberData.map((member) => [
      member?.member_number || '-',
      member?.surname || '-',
      member?.first_name || '-',
      member?.middle_name || '-',
      member?.mobile_number || '-',
      member?.native_village || '-',
      member?.members || 0,
      member?.businesses || 0,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ssp_members.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns: any[] = [
    {
      id: 'member_number',
      label: 'Member Number',
      accessor: 'member_number',
      filter: false,
      align: 'center',
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {value || '-'}
        </Box>
      ),
    },
    {
      id: 'first_name',
      label: 'First Name',
      accessor: 'first_name',
      align: 'center',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {value || '-'}
        </Box>
      ),
    },
    {
      id: 'middle_name',
      label: 'Middle Name',
      accessor: 'middle_name',
      align: 'center',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {value || '-'}
        </Box>
      ),
    },
    {
      id: 'surname',
      label: 'Surname',
      accessor: 'surname',
      align: 'center',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {value || '-'}
        </Box>
      ),
    },
    {
      id: 'native_village',
      label: 'Native Village',
      accessor: 'native_village',
      align: 'center',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {value || '-'}
        </Box>
      ),
    },
    {
      id: 'mobile_number',
      label: 'Mobile Number',
      accessor: 'mobile_number',
      align: 'center',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {value || '-'}
        </Box>
      ),
    },
    {
      id: 'total_member',
      label: 'Total Member',
      accessor: 'total_member',
      align: 'center',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any, rowData: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {rowData?.members || '-'}
        </Box>
      ),
    },
    {
      id: 'total_business',
      label: 'Total Business',
      accessor: 'total_business',
      align: 'center',
      filter: false,
      filterType: '',
      disableSort: true,
      width: 400,
      render: (value: any, rowData: any) => (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          {rowData?.businesses || '-'}
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ p: 2 }}>
      {!loader ? (
        <>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={5}>
            <Typography variant="h4">Member List</Typography>
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              type="submit"
              onClick={exportToCSV}
            >
              Export to CSV
            </Button>
          </Box>

          <CommonTable
            columns={columns}
            row={memberData}
            onTableChange={fetchMemberList}
            count={memberData?.length}
            isPagination={false}
          />
        </>
      ) : (
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          flex="1 1 auto"
          height="calc(100vh - 100px)"
        >
          <LinearProgress
            sx={{
              width: 1,
              maxWidth: 320,
              bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),
              [`& .${linearProgressClasses.bar}`]: { bgcolor: 'text.primary' },
            }}
          />
        </Box>
      )}
    </Box>
  );
}
