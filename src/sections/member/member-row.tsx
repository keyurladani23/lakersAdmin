import moment from 'moment';
import React, { useState, useCallback } from 'react';

import VerifiedIcon from '@mui/icons-material/Verified';
import { KeyboardArrowUp, KeyboardArrowDown } from '@mui/icons-material';
import {
  Box,
  Table,
  Avatar,
  Button,
  Popover,
  MenuList,
  TableRow,
  MenuItem,
  Collapse,
  TableBody,
  TableCell,
  IconButton,
  menuItemClasses,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';
import { useModuleAccess } from 'src/hooks/use-permission-store';

import { MODULE_NAME } from 'src/utils/constants';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import ConfirmDialog from 'src/components/confirm-dialog/confirm-dialog';

export type MemberProps = {
  id: string;
  createdAt: string;
  first_name: string;
  last_name: string | number | any;
  mobile_number: string;
  is_active: string | number;
  email: string;
  member_images: any;
  middle_name: string;
  surname: string;
  member_number: string;
  gender: string | any;
  is_head_person: string | any;
  is_verified: string | any;
  members: any;
};

type MemberTableRowProps = {
  row: MemberProps;
  selected: boolean;
  // onSelectRow: () => void;
  onEditRow: VoidFunction;
  onDeleteRow: VoidFunction;
  onStatusChange: VoidFunction;
  onAddSubMember: VoidFunction;
  onMemberVerification: VoidFunction;
};

export function MemberRow({
  row,
  selected,
  // onSelectRow,
  onEditRow,
  onDeleteRow,
  onStatusChange,
  onAddSubMember,
  onMemberVerification,
}: MemberTableRowProps) {
  const {
    createdAt,
    first_name,
    member_number,
    mobile_number,
    is_active,
    middle_name,
    is_verified,
    member_images,
    is_head_person,
    surname,
    gender,
    members,
  } = row;

  const updateStatusConfirm = useBoolean();
  const { setSubMemberData, setMainMember, mainMember } = useTreeDataStore();
  const deleteMember = useBoolean();
  const verificatonMember = useBoolean();
  const [open, setOpen] = useState(false);
  const [openPopover, setOpenPopover] = useState<HTMLButtonElement | null>(null);
  const [shouldShowVerifyButton, setShouldShowVerifyButton] = useState(false);
  const access = useModuleAccess(MODULE_NAME.MEMBER);

  const handleOpenPopover = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>, isMainMember: boolean, rowData: any) => {
      const isUnverified = rowData?.is_verified === 0;
      setShouldShowVerifyButton(isUnverified);
      setMainMember(isMainMember);
      setOpenPopover(event.currentTarget);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleClosePopover = useCallback(() => {
    setOpenPopover(null);
  }, []);

  let statusText = '';
  if (is_active === 1) {
    statusText = 'Active';
  } else {
    statusText = 'Inactive';
  }
  return (
    <>
      <TableRow
        hover
        tabIndex={-1}
        role="checkbox"
        selected={selected}
        sx={{
          '& .MuiTableCell-root': {
            p: '13px',
          },
        }}
      >
        <TableCell
          component="th"
          scope="row"
          sx={{
            display: 'flex',
            gap: '10px',
            pl: members?.length > 0 ? '13px' : '58px !important',
          }}
        >
          {members?.length > 0 && (
            <IconButton size="small" onClick={() => setOpen(!open)}>
              {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
            </IconButton>
          )}

          <Box gap={2} display="flex" alignItems="center" position="relative">
            <Avatar alt={member_images?.image} src={member_images?.image} />
            {first_name}
            {is_verified === 1 && (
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
        </TableCell>
        <TableCell>{middle_name}</TableCell>
        <TableCell>{surname}</TableCell>
        <TableCell>{member_number}</TableCell>
        <TableCell>{mobile_number}</TableCell>
        <TableCell>{gender}</TableCell>
        <TableCell>
          <Label
            sx={{
              cursor: 'pointer',
              bgcolor: is_head_person === 0 ? 'grey.600' : 'primary.main',
              color: is_head_person === 0 ? 'white' : 'primary.contrastText',
            }}
          >
            {is_head_person === 1 ? 'Head' : 'Not Head'}
          </Label>
        </TableCell>
        <TableCell>
          <Label
            sx={{
              cursor: 'pointer',
              bgcolor: is_verified === 0 ? 'grey.600' : 'primary.main',
              color: is_verified === 0 ? 'common.white' : 'primary.contrastText',
            }}
          >
            {is_verified === 1 ? 'Verified' : 'Not Verified'}
          </Label>
        </TableCell>
        <TableCell>{moment(createdAt).format('DD-MM-YYYY hh:mm')}</TableCell>
        <TableCell>
          <Label
            onClick={() => {
              setMainMember(true);
              updateStatusConfirm.onTrue();
            }}
            color={
              (statusText === 'Active' && 'success') ||
              (statusText === 'Inactive' && 'error') ||
              (statusText === 'pending' && 'warning') ||
              (statusText === 'banned' && 'error') ||
              'default'
            }
            sx={{ cursor: 'pointer' }}
          >
            {statusText}
          </Label>
        </TableCell>
        <TableCell align="justify">
          <IconButton onClick={(event) => handleOpenPopover(event, true, row)}>
            <Iconify icon="eva:more-vertical-fill" />
          </IconButton>
        </TableCell>
      </TableRow>
      <TableRow hover selected={selected}>
        <TableCell colSpan={12} sx={{ paddingBottom: 0, paddingTop: 0 }} component="th" scope="row">
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box margin={1}>
              <Table size="small">
                <TableBody>
                  {members?.map((sub: any) => {
                    const status = sub?.is_active === 1 ? 'Active' : 'Inactive';

                    return (
                      <TableRow key={sub.id}>
                        <TableCell
                          sx={{ display: 'flex', alignItems: 'center', gap: 2, pl: '58px' }}
                        >
                          <Box display="flex" gap={2} alignItems="center" position="relative">
                            <Avatar alt="image" src={sub?.member_images?.image} />
                            {sub?.first_name}
                            {sub?.is_verified === 1 && (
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
                        </TableCell>
                        <TableCell sx={{ minWidth: '150px' }}>{sub.middle_name}</TableCell>
                        <TableCell sx={{ minWidth: '150px' }}>{sub.surname}</TableCell>
                        <TableCell sx={{ minWidth: '150px' }} align="right">
                          {sub.member_number}
                        </TableCell>
                        <TableCell sx={{ minWidth: '150px' }} align="right">
                          {sub.mobile_number}
                        </TableCell>
                        <TableCell sx={{ minWidth: '150px' }} align="right">
                          {sub.gender}
                        </TableCell>
                        <TableCell sx={{ minWidth: '150px' }} align="right">
                          <Label
                            sx={{
                              cursor: 'pointer',
                              bgcolor: sub?.is_head_person === 0 ? 'grey.600' : 'primary.main',
                              color: sub?.is_head_person === 0 ? 'white' : 'primary.contrastText',
                            }}
                          >
                            {sub?.is_head_person === 1 ? 'Head' : 'Not Head'}
                          </Label>
                        </TableCell>
                        <TableCell sx={{ minWidth: '150px' }} align="right">
                          <Label
                            sx={{
                              cursor: 'pointer',
                              bgcolor: sub?.is_verified === 0 ? 'grey.600' : 'primary.main',
                              color:
                                sub?.is_verified === 0 ? 'common.white' : 'primary.contrastText',
                            }}
                          >
                            {sub?.is_verified === 1 ? 'Verified' : 'Not Verified'}
                          </Label>
                        </TableCell>
                        <TableCell sx={{ minWidth: '150px' }} align="right">
                          {moment(sub?.createdAt).format('DD-MM-YYYY hh:mm')}
                        </TableCell>
                        <TableCell sx={{ minWidth: '120px' }} align="right">
                          <Label
                            onClick={() => {
                              setSubMemberData(sub);
                              setMainMember(false);
                              updateStatusConfirm.onTrue();
                            }}
                            color={
                              (status === 'Active' && 'success') ||
                              (status === 'Inactive' && 'error') ||
                              'default'
                            }
                            sx={{ cursor: 'pointer' }}
                          >
                            {status}
                          </Label>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton
                            onClick={(event) => {
                              handleOpenPopover(event, false, sub);
                              setSubMemberData(sub);
                            }}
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
            width: 'auto',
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
          {access?.write_access && (
            <MenuItem
              onClick={() => {
                onEditRow();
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
                deleteMember.onTrue();
                handleClosePopover();
              }}
              sx={{ color: 'error.main' }}
            >
              <Iconify icon="solar:trash-bin-trash-bold" />
              Delete
            </MenuItem>
          )}
          {access?.write_access && mainMember && (
            <MenuItem
              onClick={() => {
                onAddSubMember();
                handleClosePopover();
              }}
            >
              <Iconify icon="qlementine-icons:plus-16" />
              Add SubMember
            </MenuItem>
          )}
          {access?.write_access && shouldShowVerifyButton && (
            <MenuItem
              onClick={() => {
                verificatonMember.onTrue();
                handleClosePopover();
              }}
            >
              <VerifiedIcon sx={{ width: 20, height: 20, color: 'green' }} />
              Verify Member
            </MenuItem>
          )}
        </MenuList>
      </Popover>
      <ConfirmDialog
        open={deleteMember.value}
        onClose={deleteMember.onFalse}
        title="Delete"
        content="Are you sure you want to delete this member?"
        action={
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            onClick={() => {
              onDeleteRow();
              deleteMember.onFalse();
            }}
          >
            Yes
          </Button>
        }
      />
      {access?.write_access && (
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
                onStatusChange();
                updateStatusConfirm.onFalse();
              }}
            >
              Yes
            </Button>
          }
        />
      )}
      <ConfirmDialog
        open={verificatonMember.value}
        onClose={verificatonMember.onFalse}
        title="Status"
        content="Are you sure you want to verified this member"
        action={
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            onClick={() => {
              onMemberVerification();
              verificatonMember.onFalse();
            }}
          >
            Yes
          </Button>
        }
      />
    </>
  );
}
