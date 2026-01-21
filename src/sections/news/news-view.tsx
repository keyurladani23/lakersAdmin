import { enqueueSnackbar } from 'notistack';
import React, { useState, useCallback } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { deleteNewsApi, fetcNewsListApi } from 'src/api/news';

import { Box, Avatar, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME, DEFAULTIMAGE, SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { CommonTable } from 'src/components/table';
import DialogModal from 'src/components/dialog-modal/dialog-modal';
import { useImagePreview } from 'src/components/image/image_preview';

import CreateNews from './createNews';

export const NewsView = () => {
  const [tableData, setTableData] = useState<any[]>([]);
  const [totalData, setTotalData] = useState(0);
  const [editNewRowId, setEditNewRowId] = useState<any>('');
  const [formType, setFormType] = useState<string>('add');
  const { showImage } = useImagePreview();
  const openNewsForm = useBoolean();
  const access = useModuleAccess(MODULE_NAME.NEWS);

  const { handleCallListApi } = useTreeDataStore();
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const fetchNewsList = async ({ filters, sortBy, itemsPerPage, currentPage = 0 }: any) => {
    const response: any = await fetcNewsListApi({
      data: {
        currentPage,
        itemsPerPage,
        sortBy,
        filters,
      },
    });
    if (response?.status === 200) {
      // const formattedRows = .map((row: any) => ({
      //   ...row,
      //   // Replace 'createdAt' with the actual date field name(s)
      //   createdAt: row.createdAt ? dayjs(row.createdAt).format('YYYY-MM-DD') : null,
      // }));
      setTableData(response?.data?.data?.rows);
      setTotalData(response?.data?.data?.count);
    }
  };

  const handleDeleteRow = useCallback(async (row: any) => {
    const response = await deleteNewsApi({ id: row });
    if (response?.status === 200) {
      handleCallListApi(fetchNewsList);
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEditRow = useCallback(
    (id: string) => {
      openNewsForm.onTrue();
      setEditNewRowId(id);
      setFormType('edit');
    },
    [openNewsForm]
  );

  const columns: any[] = [
    {
      id: 'title',
      label: 'Title',
      accessor: 'title',
      filter: true,
      width: 850,
      render: (value: any, rowData: any) => {
        const imageObj = rowData?.news_images?.find((doc: any) => doc.type === 'Image');
        const imageUrl = imageObj?.image || '';
        const content = rowData?.content || '';
        const isLong = content.length > 100;
        const displayContent = content.slice(0, 80);

        return (
          <Box display="flex" alignItems="flex-start" gap={2}>
            <Avatar
              alt={value}
              src={imageUrl || DEFAULTIMAGE}
              sx={{ width: 48, height: 48, borderRadius: 1 }}
              variant="square"
              onClick={() => showImage(imageUrl || DEFAULTIMAGE, true)}
              style={{
                cursor: 'pointer',
              }}
            />
            <Box sx={{ maxWidth: 800 }}>
              <Typography fontWeight={600}>{value}</Typography>
              <Typography
                variant="body2"
                sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                dangerouslySetInnerHTML={{
                  __html: displayContent + (isLong ? '... ' : ''),
                }}
              />
            </Box>
          </Box>
        );
      },
    },

    // {
    //   id: 'title',
    //   label: 'Title',
    //   accessor: 'title',
    //   filter: true,
    //   // filterType: SEARCH_INPUT_TYPES.TEXT,
    //   minWidth: 200,
    //     render: (value: any, rowData: any) => {
    //         const imageObj = rowData?.matrimonial_documents?.find((doc: any) => doc.type === 'Image');
    //         const imageUrl = imageObj?.image || '';

    //         return (
    //           <Box gap={2} display="flex" alignItems="center">
    //             <Avatar alt={value} src={imageUrl} />
    //             {value}
    //           </Box>
    //         );
    //       },
    // },

    // {
    //   id: 'news_images',
    //   label: 'News Images',
    //   accessor: 'news_images',
    //   render: (value: any, rowData: any) => (
    //     <Box gap={2} display="flex" alignItems="center">
    //       <Avatar
    //         alt="member Image"
    //         src={`${rowData?.news_images[0]?.image}`}
    //         sx={{ width: 48, height: 48, borderRadius: 1 }}
    //         variant="square"
    //       />
    //       {rowData?.news_images?.name}
    //     </Box>
    //   ),
    //   filter: false,
    //   filterType: '',
    //   width: 350,
    //   disableSort: true,
    // },
    {
      id: SEARCH_INPUT_TYPES.DATE,
      label: 'Created At',
      accessor: 'createdAt',
      filter: false,
      filterType: '',
      width: 400,
      // render: (value: any) => <Box>{value || '-'}</Box>,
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
            News List
          </Typography>
          {access?.write_access && (
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              startIcon={<Iconify icon="mingcute:add-line" />}
              onClick={() => {
                setFormType('add');
                openNewsForm.onTrue();
              }}
            >
              Add News
            </Button>
          )}
        </Box>

        <CommonTable
          columns={columns}
          row={tableData}
          onDeleteRow={handleDeleteRow}
          onEditRow={handleEditRow}
          // onStatusChange={handleStatusToggle}
          onTableChange={fetchNewsList}
          access={access}
          count={totalData}
        />
      </DashboardContent>

      <DialogModal
        dialogTitle={formType === 'add' ? 'Add News' : 'Edit News'}
        dialogContent={
          <CreateNews
            formType={formType}
            fetchNewsList={() => handleCallListApi(fetchNewsList)}
            editNewRowId={editNewRowId}
            openNewsForm={openNewsForm}
            setFormType={setFormType}
          />
        }
        open={openNewsForm.value}
        onClose={openNewsForm.onFalse}
        maxWidth="md"
      />
    </>
  );
};
