import React from 'react';
import moment from 'moment';

import { TableRow, TableCell, IconButton } from '@mui/material';
import { KeyboardArrowUp, KeyboardArrowDown } from '@mui/icons-material';

import { SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { Label } from '../label';
import { Iconify } from '../iconify';
import { TableNoData } from './table-no-data';

type Column<T> = {
  header: string;
  accessor: keyof T;
  render?: (value: any, row: T) => React.ReactNode; // Add render function for custom content
};

type CommonTableProps<T> = {
  data: any[];
  columns: Column<T>[];
  handleOpenPopover: (
    event: React.MouseEvent<HTMLButtonElement>,
    row: any,
    childKey: string
  ) => void;
  handleStatusChangeClick: (row: T) => void;
};

type StatusCellProps = {
  value: any;
  row: any;
  onStatusClick: (row: any) => void;
};

const StatusCell = ({ value, row, onStatusClick }: StatusCellProps) => {
  const statusText =
    value === 1
      ? 'Active'
      : value === 'pending'
        ? 'pending'
        : value === 'banned'
          ? 'banned'
          : 'Inactive';

  const color =
    (statusText === 'Active' && 'success') ||
    (statusText === 'Inactive' && 'error') ||
    (statusText === 'pending' && 'warning') ||
    (statusText === 'banned' && 'error') ||
    'default';

  return (
    <Label onClick={() => onStatusClick(row)} color={color} sx={{ cursor: 'pointer' }}>
      {statusText}
    </Label>
  );
};

const StatusOpenClosedCell = ({ value }: { value: any }) => {
  const statusText =
    value === 1
      ? 'Open'
      : value === 'pending'
        ? 'pending'
        : value === 'banned'
          ? 'banned'
          : 'Closed';

  const color =
    (statusText === 'Open' && 'success') ||
    (statusText === 'Closed' && 'error') ||
    (statusText === 'pending' && 'warning') ||
    (statusText === 'banned' && 'error') ||
    'default';

  return <Label color={color}>{statusText}</Label>;
};

const StatusInOutCell = ({ value }: { value: any }) => {
  const statusText =
    value === 1 ? 'In' : value === 'pending' ? 'pending' : value === 'banned' ? 'banned' : 'Out';

  const color =
    (statusText === 'In' && 'success') ||
    (statusText === 'Out' && 'error') ||
    (statusText === 'pending' && 'warning') ||
    (statusText === 'banned' && 'error') ||
    'default';

  return <Label color={color}>{statusText}</Label>;
};
const ActionCell = ({ rowData, handleOpenPopover, childKey }: any) => (
  <IconButton onClick={(event: any) => handleOpenPopover(event, rowData, childKey)}>
    <Iconify icon="eva:more-vertical-fill" />
  </IconButton>
);

export function TableRows<T>({
  data,
  columns,
  handleOpenPopover,
  handleStatusChangeClick,
}: CommonTableProps<T>) {
  const renderCell = (column: any, row: any) => {
    if (column.accessor === 'action') {
      return <ActionCell rowData={row} handleOpenPopover={handleOpenPopover} />;
    }

    if (column.render && column.accessor !== 'action') {
      return column.render(row[column.accessor], row);
    }

    if (column.accessor === 'is_active') {
      return StatusCell({
        value: row[column.accessor],
        row,
        onStatusClick: handleStatusChangeClick,
      });
    }

    if (column.filterType === SEARCH_INPUT_TYPES.DATE) {
      return moment(row[column.accessor]).format('DD-MM-YYYY') || '';
    }

    return String(row[column.accessor] ?? '');
  };

  return data?.length > 0 ? (
    data.map((row, rowIndex) => (
      <TableRow
        key={rowIndex}
        hover
        tabIndex={-1}
        role="checkbox"
        sx={{
          '& .MuiTableCell-root': {
            p: '16px',
          },
        }}
      >
        {columns.map((column, colIndex) => (
          <TableCell key={colIndex}>{renderCell(column, row) || '-'}</TableCell>
        ))}
      </TableRow>
    ))
  ) : (
    <TableNoData totalColumns={columns?.length} />
  );
}

type RecursiveTableProps<T> = {
  rows: T[];
  columns: any[];
  level?: number;
  openMap: Set<string>;
  toggleOpen: (key: string) => void;
  childrenKeyArray: string[];
  childColumns?: any[];
  handleOpenPopover: (
    event: React.MouseEvent<HTMLButtonElement>,
    row: any,
    childKey: string
  ) => void;
  hideEditMenuCondition?: any;
  handleStatusChangeClick: (row: T) => void;
  isExtraCollapsable?: boolean;
};

type ExtraTableProps<T> = {
  rows: T[];
  columns?: any[];
  spanLength: number;
  handleOpenPopover: (
    event: React.MouseEvent<HTMLButtonElement>,
    row: any,
    childKey: string
  ) => void;
  handleStatusChangeClick: (row: T) => void;
};

export function RecursiveRows<T>({
  rows,
  columns,
  childColumns,
  isExtraCollapsable,
  level = 0,
  openMap,
  toggleOpen,
  childrenKeyArray,
  handleOpenPopover,
  hideEditMenuCondition,
  handleStatusChangeClick,
}: RecursiveTableProps<T>) {
  return (
    <>
      {rows.length > 0 ? (
        rows.map((row: any) => {
          const currentChildrenKey = childrenKeyArray ? childrenKeyArray[level] : null;
          const rowKey = `row-${currentChildrenKey}-${row.id}`;
          const children = currentChildrenKey ? row[currentChildrenKey] : null;
          const hasChildren = Array.isArray(children) && children.length > 0;
          const isOpen = openMap.has(rowKey);

          const renderCell = (column: any, colIndex: number, childKey: string | null) => {
            if (colIndex === 0) {
              return (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    paddingLeft: level * 56,
                  }}
                >
                  {level === 0 && childrenKeyArray && (
                    <IconButton
                      size="small"
                      onClick={() => toggleOpen(rowKey)}
                      disabled={!hasChildren}
                    >
                      {isOpen && hasChildren ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                    </IconButton>
                  )}
                  {level === 1 && hasChildren && (
                    <IconButton
                      size="small"
                      onClick={() => toggleOpen(rowKey)}
                      disabled={!hasChildren}
                    >
                      {isOpen && hasChildren ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                    </IconButton>
                  )}
                  {column.render
                    ? column.render(row[column?.accessor], row)
                    : row[column?.accessor]}
                </div>
              );
            }

            const shouldHideAction =
              hideEditMenuCondition &&
              hideEditMenuCondition.values.includes(row[hideEditMenuCondition.accessKey]);

            if (column.accessor === 'action' && !shouldHideAction) {
              return (
                <ActionCell
                  rowData={row}
                  handleOpenPopover={handleOpenPopover}
                  childKey={childKey}
                />
              );
            }

            if (column.accessor === 'is_active') {
              return StatusCell({
                value: row[column.accessor],
                row,
                onStatusClick: handleStatusChangeClick,
              });
            }

            if (column.accessor === 'status' && column.openClose) {
              return <StatusOpenClosedCell value={row[column.accessor]} />;
            }
            if (column.accessor === 'status' && column.inOut) {
              return <StatusInOutCell value={row[column.accessor]} />;
            }

            if (column?.render && column.accessor !== 'action') {
              return column.render(row[column.accessor], row);
            }

            if (column?.id === SEARCH_INPUT_TYPES.DATE) {
              return moment(row[column.accessor]).format('DD MMM YYYY hh:mm A') || '';
            }

            return String(row[column.accessor] ?? '');
          };

          return (
            <React.Fragment key={rowKey}>
              <TableRow hover sx={{ background: level % 2 === 0 ? '#fff' : '#f9f9f9' }}>
                {columns.map((col, i) => (
                  <TableCell key={i}>{renderCell(col, i, currentChildrenKey)}</TableCell>
                ))}
              </TableRow>

              {/* Recursive call for children */}
              {hasChildren &&
                isOpen &&
                (isExtraCollapsable ? (
                  <ExtraRows
                    rows={children}
                    columns={childColumns}
                    spanLength={columns.length}
                    handleOpenPopover={handleOpenPopover}
                    handleStatusChangeClick={handleStatusChangeClick}
                  />
                ) : (
                  <RecursiveRows
                    rows={children}
                    columns={columns}
                    level={level + 1}
                    openMap={openMap}
                    toggleOpen={toggleOpen}
                    childrenKeyArray={childrenKeyArray}
                    handleOpenPopover={handleOpenPopover}
                    handleStatusChangeClick={handleStatusChangeClick}
                  />
                ))}
            </React.Fragment>
          );
        })
      ) : (
        <TableNoData totalColumns={columns?.length} />
      )}
    </>
  );
}

export function ExtraRows<T>({
  rows,
  columns,
  spanLength,
  handleOpenPopover,
  handleStatusChangeClick,
}: ExtraTableProps<T>) {
  return (
    <>
      {rows.length > 0 ? (
        rows.map((row: any) => {
          const renderCell = (column: any, colIndex: number) => {
            if (colIndex === 0) {
              return (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    paddingLeft: 8,
                    paddingRight: 8,
                  }}
                >
                  {column.render
                    ? column.render(row[column?.accessor], row)
                    : row[column?.accessor]}
                </div>
              );
            }
            if (colIndex === 0) {
              return (
                <div>
                  {column.render
                    ? column.render(row[column?.accessor], row)
                    : row[column?.accessor]}
                </div>
              );
            }

            if (column.accessor === 'action') {
              return <ActionCell rowData={row} handleOpenPopover={handleOpenPopover} />;
            }

            if (column.accessor === 'is_active') {
              return StatusCell({
                value: row[column.accessor],
                row,
                onStatusClick: handleStatusChangeClick,
              });
            }

            if (column.render && column.accessor !== 'action') {
              return column.render(row[column.accessor], row);
            }

            if (column.filterType === SEARCH_INPUT_TYPES.DATE) {
              return moment(row[column.accessor]).format('DD-MM-YYYY') || '';
            }

            return String(row[column.accessor] ?? '');
          };
          // eslint-disable-next-line arrow-body-style

          return (
            <React.Fragment key={row}>
              <TableRow hover>
                {columns?.map((col, i) => (
                  <TableCell colSpan={spanLength} key={i}>
                    {renderCell(col, i)}
                  </TableCell>
                ))}
              </TableRow>
            </React.Fragment>
          );
        })
      ) : (
        <TableNoData totalColumns={columns?.length} />
      )}
    </>
  );
}
