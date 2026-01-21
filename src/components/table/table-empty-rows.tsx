import type { TableRowProps } from '@mui/material/TableRow';

import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

import useTreeDataStore from 'src/hooks/use-zustand';

import { emptyRows } from 'src/sections/admin/utils';

// ----------------------------------------------------------------------

type TableEmptyRowsProps = TableRowProps & {
  data: any[];
  height?: number;
};

export function TableEmptyRows({ data, height, sx, ...other }: TableEmptyRowsProps) {
  const { tableFilterData } = useTreeDataStore();
  const isEmpty = emptyRows(
    tableFilterData?.currentPage,
    tableFilterData?.itemsPerPage,
    data?.length
  );
  if (!isEmpty) {
    return null;
  }

  return (
    <TableRow
      sx={{
        ...(height && {
          height: height * isEmpty,
        }),
        ...sx,
      }}
      {...other}
    >
      <TableCell colSpan={9} />
    </TableRow>
  );
}
