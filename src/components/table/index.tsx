import { useState, useCallback } from 'react';

import {
  Card,
  Table,
  Button,
  Popover,
  MenuList,
  MenuItem,
  TableBody,
  TableContainer,
  menuItemClasses,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { Iconify } from 'src/components/iconify';
import { RecursiveRows } from 'src/components/table/table-row';
import ConfirmDialog from 'src/components/confirm-dialog/confirm-dialog';

import { Scrollbar } from '../scrollbar';
import { CustomTableHead } from './table-head';
import TablePaginationCustom from './table-pagination';

// ----------------------------------------------------------------------

interface Props {
  columns: any;
  row: RowData[];
  onEditRow?: any;
  onDeleteRow?: any;
  onStatusChange?: any;
  onTableChange?: any;
  onVerifiedRow?: any;
  onResetPhoneLimitRow?: any;
  count: number;
  access?: any;
  isPagination?: boolean;
  isExtraCollapsable?: boolean;
  childrenKeyArray?: any;
  childColumns?: any;
  showEditButton?: boolean;
  showDeleteButton?: boolean;
  hideEditMenuCondition?: any;
  hideDeleteButtonCondition?: any;
  isMaxRow?: boolean;
  defaultSortBy?: any;
}
interface RowData {
  id: string;
  name: string;
  is_verified: any;
  // Add other fields as needed
}

export function CommonTable({
  columns,
  row,
  onEditRow,
  onDeleteRow,
  onStatusChange,
  onVerifiedRow,
  onResetPhoneLimitRow,
  onTableChange,
  access,
  isPagination = true,
  count,
  isExtraCollapsable,
  childrenKeyArray,
  childColumns,
  showEditButton = true,
  showDeleteButton = true,
  hideEditMenuCondition,
  hideDeleteButtonCondition,
  isMaxRow,
  defaultSortBy,
}: Props) {
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [selectedRowData, setSelectedRowData] = useState<any | null>(null);
  const [selectedChildKey, setSelectedChildKey] = useState<string | null>(null);

  const deleteAdmin = useBoolean();

  const updateStatusConfirm = useBoolean();
  const verifyData = useBoolean();
  const resetData = useBoolean();
  const [openMap, setOpenMap] = useState<Set<string>>(new Set());

  const toggleOpen = (key: string) => {
    setOpenMap((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };
  const handleOpenPopover = (
    event: React.MouseEvent<HTMLButtonElement>,
    rowData: any,
    childKey: string
  ) => {
    setOpenPopover(event.currentTarget);
    setSelectedRowId(rowData?.id);
    setSelectedRowData(rowData);
    setSelectedChildKey(childKey);
  };

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  const handleStatusChangeClick = (rowData: any) => {
    setSelectedRowId(rowData);
    updateStatusConfirm.onTrue();
  };

  return (
    <>
      <Card>
        <Scrollbar>
          <TableContainer sx={{ overflow: 'unset' }}>
            <Table sx={{ minWidth: 800 }}>
              <CustomTableHead
                isMaxRow={isMaxRow}
                columns={columns}
                onFilterChange={onTableChange}
                defaultSortBy={defaultSortBy}
              />
              <TableBody>
                <RecursiveRows
                  isExtraCollapsable={isExtraCollapsable}
                  childColumns={childColumns}
                  rows={row}
                  columns={columns}
                  openMap={openMap}
                  toggleOpen={toggleOpen}
                  childrenKeyArray={childrenKeyArray}
                  handleOpenPopover={handleOpenPopover}
                  handleStatusChangeClick={handleStatusChangeClick}
                  hideEditMenuCondition={hideEditMenuCondition}
                />
                {/* <TableRows
                    data={row}
                    columns={columns}
                    handleOpenPopover={handleOpenPopover}
                    handleStatusChangeClick={handleStatusChangeClick}
                  /> */}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>
        {isPagination && <TablePaginationCustom count={count} onChange={onTableChange} />}
      </Card>

      <Popover
        open={!!openPopover}
        anchorEl={openPopover}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuList
          disablePadding
          sx={{
            p: 0.5,
            gap: 0.5,
            width: 180,
            display: 'flex',
            flexDirection: 'column',
            [`& .${menuItemClasses.root}`]: {
              px: 1,
              gap: 2,
              borderRadius: 0.75,
              [`&.${menuItemClasses.selected}`]: { bgcolor: 'action.selected' },
            },
          }}
        >
          {showEditButton && (access?.write_access ?? true) && onEditRow && (
            <MenuItem
              onClick={() => {
                onEditRow(selectedRowId, selectedChildKey);
                handleClosePopover();
              }}
            >
              <Iconify icon="solar:pen-bold" />
              Edit
            </MenuItem>
          )}
          {showDeleteButton &&
            (access?.delete_access ?? true) &&
            (hideDeleteButtonCondition
              ? selectedRowData?.[hideDeleteButtonCondition?.accessKey] !==
                hideDeleteButtonCondition?.value
              : true) && // If hideDeleteButtonCondition is undefined, this will always pass
            onDeleteRow && (
              <MenuItem
                onClick={() => {
                  deleteAdmin.onTrue();
                  handleClosePopover();
                }}
                sx={{ color: 'error.main' }}
              >
                <Iconify icon="solar:trash-bin-trash-bold" />
                Delete
              </MenuItem>
            )}

          {columns.some((col: any) => col.accessor === 'action' && col?.render) &&
            columns
              .find((col: any) => col.accessor === 'action')
              ?.render?.({
                handleClosePopover: () => handleClosePopover(),
                rowData: selectedRowData,
                verifyData,
                resetData,
                childKey: selectedChildKey,
              })}
        </MenuList>
      </Popover>

      <ConfirmDialog
        open={verifyData.value}
        onClose={verifyData.onFalse}
        title="Verification"
        content="Are you sure you want to verify this record"
        action={
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            onClick={() => {
              onVerifiedRow(selectedRowId);
              verifyData.onFalse();
            }}
          >
            Yes
          </Button>
        }
      />

      <ConfirmDialog
        open={resetData.value}
        onClose={resetData.onFalse}
        title="Reset Phone Number View Limit"
        content="Are you sure you want to reset this member's phone number view limit?"
        action={
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            onClick={() => {
              onResetPhoneLimitRow(selectedRowId);
              resetData.onFalse();
            }}
          >
            Yes
          </Button>
        }
      />

      {onStatusChange && (access?.write_access ?? true) && (
        <ConfirmDialog
          open={updateStatusConfirm.value}
          onClose={updateStatusConfirm.onFalse}
          title="Status"
          content="Are you sure you want to change status?"
          action={
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              onClick={() => {
                onStatusChange(selectedRowId);
                updateStatusConfirm.onFalse();
              }}
            >
              Yes
            </Button>
          }
        />
      )}

      <ConfirmDialog
        open={deleteAdmin.value}
        onClose={deleteAdmin.onFalse}
        title="Delete"
        content="Are you sure you want to delete this record?"
        action={
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            onClick={() => {
              onDeleteRow(selectedRowId, selectedChildKey);
              deleteAdmin.onFalse();
            }}
          >
            Yes
          </Button>
        }
      />
    </>
  );
}
