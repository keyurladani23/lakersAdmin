import type { Theme, SxProps } from '@mui/material/styles';

import Box from '@mui/material/Box';
import TablePagination from '@mui/material/TablePagination';

import useTreeDataStore from 'src/hooks/use-zustand';

import { TablePaginationAction } from './table-pagination-action';

type Props = {
  sx?: SxProps<Theme>;
  rowsPerPageOptions?: any[]; // Options for rows per page
  count: number; // Total number of rows
  onChange: any; // Total number of rows
};

export default function TablePaginationCustom({
  rowsPerPageOptions = [5, 10, 25, 50], // Default options for rows per page
  count,
  onChange,
  ...other // Spread remaining props
}: Props) {
  const { tableFilterData, setTableFilterData, appSettings } = useTreeDataStore();

  const handlePageChange = (event: unknown, newPage: number) => {
    setTableFilterData({
      ...tableFilterData,
      currentPage: newPage,
    });
    onChange({
      ...tableFilterData,
      currentPage: newPage,
    });
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTableFilterData({
      ...tableFilterData,
      currentPage: 1,
      itemsPerPage: parseInt(event.target.value, 10),
    });
    onChange({
      ...tableFilterData,
      currentPage: 1,
      itemsPerPage: parseInt(event.target.value, 10),
    });
  };
  return (
    <Box
      sx={{
        position: 'relative',
        ...other.sx, // Apply custom styles
        display: 'flex',
        justifyContent: 'end',
        alignItems: 'center',
      }}
    >
      <TablePagination
        rowsPerPageOptions={rowsPerPageOptions}
        component="div"
        ActionsComponent={(props) => (
          <TablePaginationAction
            {...props}
            count={count}
            page={tableFilterData?.currentPage ?? 0}
            // rowsPerPage={tableFilterData?.itemsPerPage ?? 5}
            rowsPerPage={tableFilterData?.itemsPerPage ?? appSettings?.table_row_per_page ?? 5}
            onPageChange={handlePageChange}
          />
        )}
        {...other}
        count={count}
        onRowsPerPageChange={handleRowsPerPageChange}
        page={tableFilterData?.currentPage != null ? tableFilterData.currentPage - 1 : 0}
        // rowsPerPage={tableFilterData?.itemsPerPage ?? 5}
        rowsPerPage={tableFilterData?.itemsPerPage ?? appSettings?.table_row_per_page ?? 5}
        onPageChange={handlePageChange}
        sx={{
          borderTopColor: 'transparent',
        }}
      />
    </Box>
  );
}
