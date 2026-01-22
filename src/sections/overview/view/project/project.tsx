import { enqueueSnackbar } from 'notistack';
import { useState, useCallback } from 'react';

import { updateVerificationApi } from 'src/api/util';
import {
  fetchMemberListApi,
  fetchBusinessListApi,
  fetchMatrimonialListApi,
} from 'src/api/dashboard';

import VerifiedIcon from '@mui/icons-material/Verified';
import { Box, Tab, Card, Tabs, Avatar, MenuItem } from '@mui/material';

import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { TABLE_NAME, MODULE_NAME, VERIFICATION_STATUS } from 'src/utils/constants';

import { Label } from 'src/components/label';
import { CommonTable } from 'src/components/table';
import { useImagePreview } from 'src/components/image/image_preview';

interface FetchAPIProps {
  filters?: any;
  sortBy?: any;
  itemsPerPage?: number;
  currentPage?: number;
}
const Project = () => {
  const [activeTab, setActiveTab] = useState('matrimonials');
  const [tableData, setTableData] = useState([]);
  const [totalData, setTotalData] = useState(0);
  const { showImage } = useImagePreview();

  const tabConfig: any = {
    matrimonials: {
      label: 'Matrimonials',
      // fetchApi: fetchMatrimonialListApi,
      tableName: TABLE_NAME.MATRIMONIALS,
      moduleName: MODULE_NAME.MATRIMONIALS,
      getColumns: (access: any) => [
        {
          id: 'full_name',
          label: 'Full Name',
          accessor: 'full_name',
          filter: false,
          filterType: '',
          disableSort: true,
          width: 250,
          render: (value: any, rowData: any) => {
            const imageObj = rowData?.matrimonial_documents?.find(
              (doc: any) => doc.type === 'Image'
            );
            const imageUrl = imageObj?.image || '';

            return (
              <Box gap={2} display="flex" alignItems="center" position="relative">
                <Avatar
                  alt={value}
                  src={imageUrl}
                  onClick={() => showImage(imageUrl, true)}
                  style={{
                    cursor: 'pointer',
                  }}
                />
                {value}
              </Box>
            );
          },
        },
        {
          id: 'marital_status',
          label: 'Marital Status',
          accessor: 'marital_status',
          filter: false,
          filterType: '',
          disableSort: true,
          width: 350,
          options: [
            { id: 'Unmarried', label: 'Unmarried' },
            { id: 'Divorced', label: 'Divorced' },
            { id: 'Separated', label: 'Separated' },
            { id: 'Widowed', label: 'Widowed' },
          ],
          render: (value: any) => <Box>{value || '-'}</Box>,
        },
        {
          id: 'gender',
          label: 'Gender',
          accessor: 'gender',
          filter: false,
          filterType: '',
          disableSort: true,
          width: 200,
          options: [
            { id: 'Male', label: 'Male' },
            { id: 'Female', label: 'Female' },
          ],
        },
        {
          id: 'is_verified',
          label: 'Verification Status',
          accessor: 'is_verified',
          filter: false,
          filterType: '',
          disableSort: true,
          width: 250,
          options: VERIFICATION_STATUS,
          render: (value: number) => (
            <Label
              sx={{
                cursor: 'pointer',
                bgcolor: value === 0 ? 'grey.600' : 'primary.main',
                color: value === 0 ? 'common.white' : 'primary.contrastText',
              }}
            >
              {value === 1 ? 'Verified' : 'Not Verified'}
            </Label>
          ),
        },
        ...(access?.write_access
          ? [
              {
                id: '',
                label: 'Action',
                accessor: 'action',
                filter: false,
                filterType: '',
                disableSort: true,
                width: 100,
                render: ({ rowData, handleClosePopover, verifyData }: any) => (
                  <>
                    {rowData?.is_verified === 0 && access?.write_access ? (
                      <MenuItem
                        onClick={() => {
                          handleClosePopover();
                          verifyData.onTrue();
                        }}
                      >
                        <VerifiedIcon sx={{ width: 20, height: 20, color: 'green' }} />
                        Verify Record
                      </MenuItem>
                    ) : null}
                  </>
                ),
              },
            ]
          : []),
      ],
    },

    businesses: {
      label: 'Businesses',
      fetchApi: fetchBusinessListApi,
      tableName: TABLE_NAME.BUSINESS,
      moduleName: MODULE_NAME.BUSINESS,
      getColumns: (access: any) => [
        {
          id: 'name',
          label: 'Name',
          accessor: 'name',
          disableSort: true,
          render: (value: any, rowData: any) => {
            const imageObj = rowData?.business_images?.find((doc: any) => doc.type === 'Logo');
            const imageUrl = imageObj?.image || '';

            return (
              <Box gap={2} display="flex" alignItems="center" position="relative">
                <Avatar
                  alt={value}
                  src={imageUrl}
                  onClick={() => showImage(imageUrl, true)}
                  style={{
                    cursor: 'pointer',
                  }}
                />
                {value}
              </Box>
            );
          },
          filter: false,
          filterType: '',
          width: 200,
        },
        {
          id: 'owner_name',
          label: 'Owner Name',
          accessor: 'owner_name',
          filter: false,
          disableSort: true,
          filterType: '',
          width: 350,
          render: (value: any) => <Box>{value || '-'}</Box>,
        },
        {
          id: 'phone_number',
          label: 'Mobile No',
          accessor: 'phone_number',
          filterType: '',
          filter: false,
          disableSort: true,
          width: 200,
          render: (value: any) => <Box>{value || '-'}</Box>,
        },
        {
          id: 'email',
          label: 'Email',
          accessor: 'email',
          filter: false,
          disableSort: true,
          filterType: '',
          width: 300,
          render: (value: any) => <Box>{value || '-'}</Box>,
        },
        {
          id: 'is_verified',
          label: 'Verification Status',
          accessor: 'is_verified',
          filterType: '',
          filter: false,
          disableSort: true,
          render: (value: number) => (
            <Label
              sx={{
                cursor: 'pointer',
                bgcolor: value === 0 ? 'grey.600' : 'primary.main',
                color: value === 0 ? 'common.white' : 'primary.contrastText',
              }}
            >
              {value === 1 ? 'Verified' : 'Not Verified'}
            </Label>
          ),
        },
        ...(access?.write_access
          ? [
              {
                id: '',
                label: 'Action',
                accessor: 'action',
                filter: false,
                filterType: '',
                disableSort: true,
                width: 100,
                render: ({ rowData, handleClosePopover, verifyData }: any) => (
                  <>
                    {rowData?.is_verified === 0 && access?.write_access ? (
                      <MenuItem
                        onClick={() => {
                          handleClosePopover();
                          verifyData.onTrue();
                        }}
                      >
                        <VerifiedIcon sx={{ width: 20, height: 20, color: 'green' }} />
                        Verify Record
                      </MenuItem>
                    ) : null}
                  </>
                ),
              },
            ]
          : []),
      ],
    },

    members: {
      label: 'Members',
      fetchApi: fetchMemberListApi,
      tableName: TABLE_NAME.MEMBER,
      moduleName: MODULE_NAME.MEMBER,
      getColumns: (access: any) => [
        {
          id: 'first_name',
          label: 'First Name',
          accessor: 'first_name',
          filter: false,
          filterType: '',
          disableSort: true,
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
          disableSort: true,
          filterType: '',
          minWidth: 230,
          render: (value: any) => <Box>{value || '-'}</Box>,
        },
        {
          id: 'surname',
          label: 'Surname',
          accessor: 'surname',
          filter: true,
          disableSort: true,
          filterType: '',
          minWidth: 230,
          render: (value: any) => <Box>{value || '-'}</Box>,
        },
        {
          id: 'member_number',
          label: 'Member Number',
          accessor: 'member_number',
          disableSort: true,
          filterType: '',
          minWidth: 230,
          render: (value: any) => <Box>{value || '-'}</Box>,
        },
        // {
        //   id: 'email',
        //   label: 'Email',
        //   accessor: 'email',
        //   filterType: '',
        //   minWidth: 230,
        // },

        // {
        //   id: 'gender',
        //   label: 'Gender',
        //   accessor: 'gender',
        //   filterType: '',
        //   minWidth: 200,
        //   options: GENDER,
        //   render: (value: any) => <Box>{value || '-'}</Box>,
        // },

        {
          id: 'is_verified',
          label: 'Verification Status',
          accessor: 'is_verified',
          disableSort: true,
          filterType: '',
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
        ...(access?.write_access
          ? [
              {
                id: '',
                label: 'Action',
                accessor: 'action',
                filter: false,
                filterType: '',
                disableSort: true,
                width: 100,
                render: ({ rowData, handleClosePopover, verifyData }: any) => (
                  <>
                    {rowData?.is_verified === 0 && access?.write_access ? (
                      <MenuItem
                        onClick={() => {
                          handleClosePopover();
                          verifyData.onTrue();
                        }}
                      >
                        <VerifiedIcon sx={{ width: 20, height: 20, color: 'green' }} />
                        Verify Record
                      </MenuItem>
                    ) : null}
                  </>
                ),
              },
            ]
          : []),
      ],
    },
  };

  const currentTabConfig: any = tabConfig[activeTab];
  const access = useModuleAccess(currentTabConfig.moduleName);
  const { handleCallListApi } = useTreeDataStore();
  const fetchList = useCallback(
    async (
      { filters, sortBy, itemsPerPage, currentPage = 0 }: FetchAPIProps,
      currentTab: string
    ) => {
      try {
        const response = await tabConfig[currentTab].fetchApi({
          data: {
            currentPage,
            itemsPerPage,
            sortBy,
            filters: {
              is_verified: '0',
              ...filters,
            },
          },
        });

        setTableData(response?.data?.data?.rows);

        setTotalData(response?.data?.data?.count);
      } catch (error) {
        enqueueSnackbar('Failed to fetch data', { variant: 'error' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleTabChange = (_: any, newValue: string) => {
    setActiveTab(newValue);
    handleCallListApi((data) => fetchList(data, newValue));
  };

  const handleVerify = async (id: string | number) => {
    try {
      const response = await updateVerificationApi({
        data: {
          tableName: currentTabConfig.tableName,
          is_verified: 1,
          id,
        },
      });

      if (response?.status === 200) {
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
        handleCallListApi((data) => fetchList(data, activeTab));
      } else {
        enqueueSnackbar('Verification failed', { variant: 'error' });
      }
    } catch (error) {
      enqueueSnackbar('Verification failed', { variant: 'error' });
    }
  };

  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ paddingBottom: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="fullWidth"
          textColor="primary"
          TabIndicatorProps={{ style: { display: 'none' } }}
          sx={{
            bgcolor: '#f7f8fa',
            borderRadius: '12px',
            minHeight: '40px',
            p: '4px',
          }}
        >
          {Object.entries(tabConfig)?.map(([key, { label }]: any) => (
            <Tab
              key={key}
              value={key}
              label={label}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                borderRadius: '10px',
                minHeight: '32px',
                bgcolor: activeTab === key ? 'common.white' : 'transparent',
                color: activeTab === key ? 'primary.main' : 'text.secondary',
                boxShadow: activeTab === key ? 2 : 0,
                // margin:activeTab===key ? 1 :'none',
                transition: '0.5s',
                padding: 2,
                margin: 0.5,
              }}
            />
          ))}
        </Tabs>
      </Box>

      <CommonTable
        columns={currentTabConfig.getColumns(access)}
        row={tableData}
        onTableChange={(data: any) => fetchList(data, activeTab)}
        access={access}
        count={totalData}
        onVerifiedRow={handleVerify}
      />
    </Card>
  );
};

export default Project;
