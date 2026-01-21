import { memo } from 'react';

import Stack from '@mui/material/Stack';

import NavList from './nav-list';

import type { NavProps, NavItemBaseProps } from '../types';

// ----------------------------------------------------------------------

function NavSectionVertical({ data, ...other }: NavProps) {
  return (
    <Stack component="nav" id="nav-section-vertical" {...other}>
      {data.map((item: NavItemBaseProps[], index: any) => (
        <Stack sx={{ px: 2 }}>
          <NavList key={index} data={item} depth={1} />
        </Stack>
      ))}
    </Stack>
  );
}

export default memo(NavSectionVertical);
