import { useEffect } from 'react';

import { getPageNumbers, getPageButtonStyles } from 'src/helpers/CustomTablePagination';

import { Box, IconButton } from '@mui/material';
import { KeyboardArrowLeft, KeyboardArrowRight } from '@mui/icons-material';

interface PaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => void;
}

export function TablePaginationAction({
  count,
  page,
  rowsPerPage,
  onPageChange,
}: PaginationActionsProps) {
  const totalPages = Math.ceil(count / rowsPerPage); // Calculate total pages
  const pageNumbers = getPageNumbers(totalPages, page); // Get array of page numbers to display

  const handlePageClick = (event: React.MouseEvent<HTMLDivElement>, newPage: number) => {
    onPageChange(event as unknown as React.MouseEvent<HTMLButtonElement>, newPage);
    // Handle page click and convert to zero-based index
  };

  useEffect(() => {
    if (pageNumbers?.length > 0 && !pageNumbers?.includes(page)) {
      onPageChange(null, page - 1);
    }
  }, [onPageChange, page, pageNumbers]);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {/* Previous page button */}
      <IconButton onClick={(e) => onPageChange(e, page - 1)} disabled={page === 1} size="small">
        <KeyboardArrowLeft />
      </IconButton>

      {/* Page numbers */}
      <Box sx={{ display: 'flex', gap: 1 }}>
        {pageNumbers.map((pageNum, index) => {
          const isDots = pageNum === '...';
          const handleClick = isDots
            ? undefined
            : (e: React.MouseEvent<HTMLDivElement>) => handlePageClick(e, pageNum as number);

          return (
            <Box key={index} onClick={handleClick} sx={getPageButtonStyles(pageNum, page)}>
              {pageNum}
            </Box>
          );
        })}
      </Box>

      {/* Next page button */}
      <IconButton
        onClick={(e) => onPageChange(e, page + 1)}
        disabled={page >= Math.ceil(count / rowsPerPage)}
        size="small"
      >
        <KeyboardArrowRight />
      </IconButton>
    </Box>
  );
}
