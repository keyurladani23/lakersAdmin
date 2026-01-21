import moment from 'moment';
import React, { useState, useCallback } from 'react';

import Popover from '@mui/material/Popover';
import TableRow from '@mui/material/TableRow';
import MenuList from '@mui/material/MenuList';
import TableCell from '@mui/material/TableCell';
import IconButton from '@mui/material/IconButton';
import MenuItem, { menuItemClasses } from '@mui/material/MenuItem';
import { Box, Table, Button, Collapse, TableBody } from '@mui/material';
import { KeyboardArrowUp, KeyboardArrowDown } from '@mui/icons-material';

import { useBoolean } from 'src/hooks/use-boolean';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME } from 'src/utils/constants';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import ConfirmDialog from 'src/components/confirm-dialog/confirm-dialog';

// ----------------------------------------------------------------------

interface Village {
  id: string;
  name: string;
  is_active: number;
  createdAt: string;
}

interface Taluka {
  id: string;
  name: string;
  is_active: number;
  createdAt: string;
  district_id: string;
  villages: Village[];
}

interface LocationData {
  id: string;
  name: string;
  is_active: number;
  createdAt: string;
  talukas: Taluka[];
}

export type LocationProps = {
  id: string;
  createdAt: string;
  name: string;
  is_active: number;
};

type LocationTableRowProps = {
  row: LocationProps;
  selected: boolean;
  onAddRow: (
    id: string | undefined,
    type: 'districts' | 'talukas' | 'villages' | undefined
  ) => void;
  onEditRow: (
    id: string | undefined,
    type: 'districts' | 'talukas' | 'villages' | undefined
  ) => void;
  onDeleteRow: (id: string, type: 'districts' | 'talukas' | 'villages') => void;
  onStatusChange: (
    id: string,
    type: 'districts' | 'talukas' | 'villages',
    is_active: number
  ) => void;
  data: LocationData[];
};

export function LocationTableRow({
  row,
  selected,
  onAddRow,
  onEditRow,
  onDeleteRow,
  onStatusChange,
  data,
}: LocationTableRowProps) {
  const { id, createdAt, name, is_active } = row;
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
  const deleteLocation = useBoolean();
  const [open, setOpen] = useState(false);
  const [expandedTalukas, setExpandedTalukas] = useState<Record<string, boolean>>({});
  const updateStatusConfirm = useBoolean();

  const access = useModuleAccess(MODULE_NAME.LOCATION);
  const [currentStatusUpdate, setCurrentStatusUpdate] = useState<{
    id: string;
    type: 'districts' | 'talukas' | 'villages';
    is_active: number;
  } | null>(null);

  const [currentDeleteItem, setCurrentDeleteItem] = useState<{
    id: string;
    type: 'districts' | 'talukas' | 'villages';
  } | null>(null);
  const handleOpenPopover = useCallback(
    (
      event: React.MouseEvent<HTMLButtonElement>,
      deleteId: any,
      tblName: 'districts' | 'talukas' | 'villages'
    ) => {
      setCurrentDeleteItem({ id: deleteId, type: tblName });
      setOpenPopover(event.currentTarget);
    },
    []
  );

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  const locationData = data.find((item) => item.id === id);
  const currentSubTaluk = (locationData?.talukas || []).filter(
    (taluka) => taluka.district_id === id
  );

  const toggleTaluka = useCallback((talukaId: string) => {
    setExpandedTalukas((prev) => ({
      ...prev,
      [talukaId]: !prev[talukaId],
    }));
  }, []);

  const statusText = is_active === 1 ? 'Active' : 'Inactive';

  // Status click handlers
  const handleDistrictStatusClick = useCallback(() => {
    setCurrentStatusUpdate({ id: row.id, type: 'districts', is_active: row?.is_active });
    updateStatusConfirm.onTrue();
  }, [row.id, updateStatusConfirm, row?.is_active]);

  const handleTalukaStatusClick = useCallback(
    (talukaId: string, talukaStatus: number) => {
      setCurrentStatusUpdate({ id: talukaId, type: 'talukas', is_active: talukaStatus });
      updateStatusConfirm.onTrue();
    },
    [updateStatusConfirm]
  );

  const handleVillageStatusClick = useCallback(
    (villageId: string, villageStatus: number) => {
      setCurrentStatusUpdate({ id: villageId, type: 'villages', is_active: villageStatus });
      updateStatusConfirm.onTrue();
    },
    [updateStatusConfirm]
  );
  // Status Update handler
  const handleConfirmStatusChange = useCallback(() => {
    if (currentStatusUpdate) {
      onStatusChange(
        currentStatusUpdate.id,
        currentStatusUpdate.type,
        currentStatusUpdate.is_active
      );
    }
    updateStatusConfirm.onFalse();
    setCurrentStatusUpdate(null);
  }, [currentStatusUpdate, onStatusChange, updateStatusConfirm]);

  const handleConfirmDelete = useCallback(() => {
    if (currentDeleteItem) {
      onDeleteRow(currentDeleteItem.id, currentDeleteItem.type);
    }
    deleteLocation.onFalse();
    setCurrentDeleteItem(null);
  }, [currentDeleteItem, onDeleteRow, deleteLocation]);

  return (
    <>
      {/* District Row */}
      <TableRow
        hover
        tabIndex={-1}
        role="checkbox"
        selected={selected}
        sx={{ '& .MuiTableCell-root': { p: '13px' } }}
      >
        <TableCell
          component="th"
          scope="row"
          sx={{
            display: 'flex',
            gap: '10px',
            pl: currentSubTaluk.length > 0 ? '13px' : '13px',
          }}
        >
          {currentSubTaluk.length > 0 && (
            <IconButton size="small" onClick={() => setOpen(!open)}>
              {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
            </IconButton>
          )}
          <Box>{name}</Box>
        </TableCell>

        <TableCell>{moment(createdAt).format('DD-MM-YYYY')}</TableCell>

        <TableCell>
          <Label
            onClick={handleDistrictStatusClick}
            color={statusText === 'Active' ? 'success' : 'error'}
            sx={{ cursor: 'pointer' }}
          >
            {statusText}
          </Label>
        </TableCell>

        <TableCell align="justify">
          <IconButton onClick={(e) => handleOpenPopover(e, row?.id, 'districts')}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>

      {/* Talukas Section */}
      <TableRow>
        <TableCell colSpan={11} sx={{ paddingBottom: 0, paddingTop: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box margin={2}>
              <Table>
                <TableBody>
                  {currentSubTaluk.map((sub) => {
                    const subStatusText = sub.is_active === 1 ? 'Active' : 'Inactive';
                    const isTalukaExpanded = expandedTalukas[sub.id] || false;

                    return (
                      <React.Fragment key={sub.id}>
                        {/* Taluka Row */}
                        <TableRow>
                          <TableCell
                            component="th"
                            scope="row"
                            sx={{
                              display: 'flex',
                              gap: '10px',
                              pl: '13px',
                            }}
                          >
                            {sub.villages.length > 0 && (
                              <IconButton size="small" onClick={() => toggleTaluka(sub.id)}>
                                {isTalukaExpanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                              </IconButton>
                            )}
                            {sub.name}
                          </TableCell>
                          <TableCell>{moment(sub.createdAt).format('DD-MM-YYYY')}</TableCell>
                          <TableCell>
                            <Label
                              onClick={() => handleTalukaStatusClick(sub.id, sub.is_active)}
                              color={subStatusText === 'Active' ? 'success' : 'error'}
                              sx={{ cursor: 'pointer' }}
                            >
                              {subStatusText}
                            </Label>
                          </TableCell>
                          <TableCell align="justify">
                            <IconButton onClick={(e) => handleOpenPopover(e, sub?.id, 'talukas')}>
                              <Iconify icon="eva:more-vertical-fill" />
                            </IconButton>
                          </TableCell>
                        </TableRow>

                        {/* Villages Section */}
                        {sub.villages.length > 0 && (
                          <TableRow>
                            <TableCell colSpan={11} sx={{ paddingBottom: 0, paddingTop: 0 }}>
                              <Collapse in={isTalukaExpanded} timeout="auto" unmountOnExit>
                                <Box margin={2}>
                                  <Table>
                                    <TableBody>
                                      {sub.villages.map((village) => {
                                        const villageStatusText =
                                          village.is_active === 1 ? 'Active' : 'Inactive';

                                        return (
                                          <TableRow key={village.id}>
                                            <TableCell
                                              component="th"
                                              scope="row"
                                              sx={{
                                                display: 'flex',
                                                gap: '10px',
                                                pl: '70px',
                                              }}
                                            >
                                              {village.name}
                                            </TableCell>
                                            <TableCell>
                                              {moment(village.createdAt).format('DD-MM-YYYY')}
                                            </TableCell>
                                            <TableCell>
                                              <Label
                                                onClick={() =>
                                                  handleVillageStatusClick(
                                                    village.id,
                                                    village.is_active
                                                  )
                                                }
                                                color={
                                                  villageStatusText === 'Active'
                                                    ? 'success'
                                                    : 'error'
                                                }
                                                sx={{ cursor: 'pointer' }}
                                              >
                                                {villageStatusText}
                                              </Label>
                                            </TableCell>
                                            <TableCell align="justify">
                                              <IconButton
                                                onClick={(e) =>
                                                  handleOpenPopover(e, village?.id, 'villages')
                                                }
                                              >
                                                <Iconify icon="eva:more-vertical-fill" />
                                              </IconButton>
                                            </TableCell>
                                          </TableRow>
                                        );
                                      })}
                                    </TableBody>
                                  </Table>
                                </Box>
                              </Collapse>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>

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
            width: 140,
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
          {currentDeleteItem?.type !== 'villages' && access?.write_access && (
            <MenuItem
              onClick={() => {
                onAddRow(currentDeleteItem?.id, currentDeleteItem?.type);
                handleClosePopover();
              }}
            >
              <Iconify icon="solar:add-circle-bold" />
              Add
            </MenuItem>
          )}

          {access?.write_access && (
            <MenuItem
              onClick={() => {
                onEditRow(currentDeleteItem?.id, currentDeleteItem?.type);
                handleClosePopover();
              }}
            >
              <Iconify icon="solar:pen-bold" />
              Edit
            </MenuItem>
          )}

          {access?.delete_access && (
            <MenuItem
              onClick={() => {
                deleteLocation.onTrue();
                handleClosePopover();
              }}
              sx={{ color: 'error.main' }}
            >
              <Iconify icon="solar:trash-bin-trash-bold" />
              Delete
            </MenuItem>
          )}
        </MenuList>
      </Popover>

      {access?.write_access && (
        <ConfirmDialog
          open={updateStatusConfirm.value}
          onClose={() => {
            updateStatusConfirm.onFalse();
            setCurrentStatusUpdate(null);
          }}
          title="Status"
          content="Are you sure you want to change the status?"
          action={
            <Button
              variant="contained"
              sx={{ bgcolor: '#255DA7' }}
              onClick={handleConfirmStatusChange}
            >
              Yes
            </Button>
          }
        />
      )}

      <ConfirmDialog
        open={deleteLocation.value}
        onClose={deleteLocation.onFalse}
        title="Delete"
        content="Are you sure you want to delete this item?"
        action={
          <Button variant="contained" sx={{ bgcolor: '#255DA7' }} onClick={handleConfirmDelete}>
            Yes
          </Button>
        }
      />
    </>
  );
}
