import { useState, useEffect, useCallback } from 'react';

import Collapse from '@mui/material/Collapse';

import { useRouter, usePathname } from 'src/routes/hooks';

import { useActiveLink } from 'src/hooks/use-active-link';

import NavItem from './nav-item';

import type { NavListProps, NavSubListProps } from '../types';

// ----------------------------------------------------------------------

export default function NavList({ data, depth, slotProps }: NavListProps) {
  const router = useRouter();
  const pathname = usePathname();

  const active = useActiveLink(data?.path, !!data?.children);

  const [openMenu, setOpenMenu] = useState(active);
  const isChildActive = useCallback(() => {
    if (!data.children) return false;

    return data.children.some((child: any) => {
      if (child.path === pathname) return true;
      if (child.children) {
        // Recursive check for deeper levels
        return child.children.some((subChild: any) => pathname.includes(subChild.path));
      }
      return pathname.includes(child.path);
    });
  }, [data.children, pathname]);

  useEffect(() => {
    if (active || isChildActive()) {
      setOpenMenu(true);
    } else {
      setOpenMenu(false);
    }
  }, [pathname, active, isChildActive]);

  const handleToggleMenu = useCallback(() => {
    if (!data?.children && data?.path) {
      router.push(data.path);
    }
    if (data?.children) {
      setOpenMenu((prev: any) => !prev);
    }
  }, [data?.path, data?.children, router]);

  // const handleCloseMenu = useCallback(() => {
  //   setOpenMenu(false);
  // }, []);

  return (
    <>
      <NavItem
        open={openMenu}
        onClick={handleToggleMenu}
        //
        title={data.title}
        path={data.path}
        icon={data.icon}
        info={data.info}
        roles={data.roles}
        caption={data.caption}
        disabled={data.disabled}
        //
        depth={depth}
        hasChild={!!data.children}
        externalLink={data.path.includes('http')}
        currentRole={slotProps?.currentRole}
        //
        active={active}
        className={active ? 'active' : ''}
        sx={{
          mb: `${slotProps?.gap}px`,
          ...(depth === 1 ? slotProps?.rootItem : slotProps?.subItem),
        }}
      />

      {!!data.children && (
        <Collapse in={openMenu} unmountOnExit>
          <NavSubList data={data.children} depth={depth} slotProps={slotProps} />
        </Collapse>
      )}
    </>
  );
}

// ----------------------------------------------------------------------

function NavSubList({ data, depth, slotProps }: NavSubListProps) {
  return (
    <>
      {data.map((list) => (
        <NavList key={list.title} data={list} depth={depth + 1} slotProps={slotProps} />
      ))}
    </>
  );
}
