import { useSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { toggleStatusApi } from 'src/api/admin';
import { DashboardContent } from 'src/layouts/dashboard';
import { deleteAmenitiesApi, fetchAmenitiesListApi } from 'src/api/amenities';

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

import CreateAmenities from './CreateAmenities';

// ----------------------------------------------------------------------

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}

export function AmenitiesView() {
  const { enqueueSnackbar } = useSnackbar();
  // total table data count for pagination
  const [totalData, setTotalData] = useState(0);
  const [tableData, setTableData] = useState<any[]>([]);

  const [formType, setFormType] = useState<string>('add');
  const [editAmenitiesRowId, setEditAmenitiesRowId] = useState<any>('');
  const { showImage } = useImagePreview();

  const access = useModuleAccess(MODULE_NAME.AMENITIES);

  const openAmenitiesForm = useBoolean();
  const { handleCallListApi } = useTreeDataStore();
  // Fetch Amenities List
  const fetchAmenitiesList = async ({
    // eslint-disable-next-line @typescript-eslint/no-shadow
    filters,
    sortBy,
    itemsPerPage,
    currentPage = 0,
  }: FetchAPIProps) => {
    const defaultSortBy = [{ id: 'name', value: 'asc' }];
    const response: any = await fetchAmenitiesListApi({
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

  // function to edit row
  const handleEditRow = useCallback(
    (id: string) => {
      openAmenitiesForm.onTrue();
      setEditAmenitiesRowId(id);
      setFormType('edit');
    },
    [openAmenitiesForm]
  );
  // function to delete row
  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteAmenitiesApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchAmenitiesList);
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
          tableName: TABLE_NAME.AMENITIES,
          is_active: row.is_active === 1 ? 0 : 1,
          id: row.id,
        },
      });
      if (response?.status === 200) {
        handleCallListApi(fetchAmenitiesList);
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
      id: 'name',
      label: 'Name',
      accessor: 'name',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any, rowData: any) => (
        <Box gap={2} display="flex" alignItems="center">
          <Avatar
            alt={rowData?.amenities_images?.image}
            src={rowData?.amenities_images?.image}
            onClick={() => showImage(rowData?.amenities_images?.image, true)}
            style={{
              cursor: 'pointer',
            }}
          />
          {value}
        </Box>
      ),
    },
    // {
    //   id: 'description',
    //   label: 'Description',
    //   accessor: 'description',
    //   filter: true,
    //   filterType: SEARCH_INPUT_TYPES.TEXT,
    //   width: 250,
    //   render: (value: any) => <Box>{value || '-'}</Box>,
    // },
    {
      id: 'location',
      label: 'Location',
      accessor: 'location',
      filter: true,
      filterType: SEARCH_INPUT_TYPES.TEXT,
      width: 250,
      render: (value: any) => <Box>{value || '-'}</Box>,
    },
    {
      id: 'duration_type',
      label: 'Duration Type',
      accessor: 'duration_type',
      filterType: SEARCH_INPUT_TYPES.AUTO_COMPLETE,
      width: 250,
      options: [
        { id: 'Full Day', label: 'Full Day' },
        { id: 'Half Day', label: 'Half Day' },
      ],
    },
    // {
    //   id: 'terms_and_condition',
    //   label: 'Terms & Condition',
    //   accessor: 'terms_and_condition',
    //   filterType: SEARCH_INPUT_TYPES.TEXT,
    //   width: 250,
    //   render: (value: any) => <Box>{value || '-'}</Box>,
    // },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 250,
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
            Amenities
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openAmenitiesForm.onTrue();
              }}
            >
              Add Amenity
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          onStatusChange={handleStatusToggle}
          onTableChange={fetchAmenitiesList}
          access={access}
          count={totalData}
          defaultSortBy={[{ id: 'name', value: 'asc' }]}
        />
      </DashboardContent>
      <DialogModal
        dialogTitle={formType === 'add' ? 'Add Amenity' : 'Edit Amenity'}
        dialogContent={
          <CreateAmenities
            formType={formType}
            fetchAmenitiesList={() => handleCallListApi(fetchAmenitiesList)}
            editAmenitiesRowId={editAmenitiesRowId}
            openAmenitiesForm={openAmenitiesForm}
          />
        }
        open={openAmenitiesForm.value}
        onClose={openAmenitiesForm.onFalse}
        maxWidth="md"
      />
    </>
  );
}
