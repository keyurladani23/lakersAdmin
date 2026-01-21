import React from 'react';
import { Helmet } from 'react-helmet-async';

import { RolePermissionView } from 'src/sections/role-permission/role-permission-view';

export default function Page() {
  return (
    <>
      <Helmet>
        <title>Role</title>
      </Helmet>

      <RolePermissionView />
    </>
  );
}
