import dayjs from 'dayjs';
import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteDistrictApi, fetchDistrictListApi } from 'src/api/location';

import Button from '@mui/material/Button';
import { Box, MenuItem } from '@mui/material';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';

import CreateSubRows from './CreateSubRows';
import CreateDistrict from './CreateDistrict';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function LocationView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);
  const { handleCallListApi } = useTreeDataStore();

  const [formType, setFormType] = useState<string>('add');
  const [editDistrictRowId, setEditDistrictRowId] = useState<any>('');

  const openDistrictForm = useBoolean();
  const openAddForm = useBoolean();

  const access = useModuleAccess(MODULE_NAME.LOCATION);

  // Fetch location List
  const fetchDistrictList = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-shadow
    async ({ filters, sortBy, itemsPerPage = 5, currentPage = 0 }: FetchAPIProps) => {
      const defaultSortBy = [{ id: 'name', value: 'asc' }];
      const response = await fetchDistrictListApi({
        data: {
          currentPage,
          itemsPerPage,
          sortBy: sortBy?.length ? sortBy : defaultSortBy,
          filters,
        },
      });
      if (response?.status === 200) {
        const formatCreatedAtRecursive = (data: any): any => {
          if (Array.isArray(data)) {
            return data.map((item) => formatCreatedAtRecursive(item));
          }
          if (data && typeof data === 'object') {
            const formatted: any = {};
            // eslint-disable-next-line no-restricted-syntax
            for (const key in data) {
              if (key === 'createdAt' && data[key]) {
                formatted[key] = dayjs(data[key]).format('DD MMM YYYY');
              } else {
                formatted[key] = formatCreatedAtRecursive(data[key]);
              }
            }
            return formatted;
          }
          return data;
        };

        const formattedRows = response?.data?.data?.rows?.map((row: any) =>
          formatCreatedAtRecursive(row)
        );

        setTableData(formattedRows);
        setTotalData(response?.data?.data?.count);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // function to edit row
  const handleAddRow = useCallback(
    (id: any | undefined) => {
      openAddForm.onTrue();
      setEditDistrictRowId(id);
      setFormType('add');
    },
    [openAddForm]
  );

  // function to edit row
  const handleEditRow = useCallback(
    (id: any | undefined) => {
      openAddForm.onTrue();
      setEditDistrictRowId(id);
      setFormType('edit');
    },
    [openAddForm]
  );

  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteDistrictApi({ id: row });

    if (response?.status === 200) {
      handleCallListApi(fetchDistrictList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // function to handle the toggle status
  const handleStatusToggle = async (row: any) => {
    try {
      const response = await toggleStatusApi({
        data: {
          tableName: TABLE_NAME.DISTRICTS,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });

      if (response?.status === 200) {
        handleCallListApi(fetchDistrictList);
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } catch (error) {
      enqueueSnackbar('Failed to update status', { variant: 'error' });
    }
  };

  const columns: any[] = [
    {
      id: 'name',
      label: 'Name',
      accessor: 'name',
      header: 'Name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 400,
    },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      header: 'Created At',
      filter: false,
      filterType: '',
      useDateFormat: true,
      width: 250,
    },
    {
      id: 'is_active',
      label: 'Status',
      accessor: 'is_active',
      header: 'Status',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 200,
      options: [
        { id: '1', label: 'Active' },
        { id: '0', label: 'Inactive' },
      ],
    },
    ...(access?.write_access || access?.delete_access
      ? [
          {
            id: 'action',
            label: 'Action',
            accessor: 'action',
            header: 'Action',
            filterType: '',
            width: 100,
            disableSort: true,
            render: ({ rowData, handleClosePopover, childKey }: any) =>
              childKey && (
                <MenuItem
                  onClick={() => {
                    handleClosePopover();
                    handleAddRow(rowData?.id);
                  }}
                >
                  <Iconify icon="solar:add-circle-bold" />
                  Add {childKey}
                </MenuItem>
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
            District List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openDistrictForm.onTrue();
              }}
            >
              Add District
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchDistrictList}
          count={totalData}
          access={access}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle="Add District"
        dialogContent={
          <CreateDistrict
            fetchDistrictList={fetchDistrictList}
            openDistrictForm={openDistrictForm}
          />
        }
        open={openDistrictForm.value}
        onClose={openDistrictForm.onFalse}
        maxWidth="md"
      />
      <DialogModal
        dialogTitle="Edit District"
        dialogContent={
          <CreateSubRows
            formType={formType}
            fetchDistrictList={() => handleCallListApi(fetchDistrictList)}
            editDistrictRowId={editDistrictRowId}
            openAddForm={openAddForm}
          />
        }
        open={openAddForm.value}
        onClose={openAddForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
