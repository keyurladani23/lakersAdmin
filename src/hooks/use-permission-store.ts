// import { enqueueSnackbar } from 'notistack';

import useTreeDataStore from './use-zustand';

function getAccessByModuleName(modules: any[], moduleName: any) {
  return modules.find((module: { name: any }) => module.name === moduleName);
}

export function useModuleAccess(moduleName: any) {
  const { modulePermissions } = useTreeDataStore();
  const access = getAccessByModuleName(modulePermissions, moduleName);
  if (access && !access.permissions.read_access) {
    // enqueueSnackbar('You are not authorized to access.', { variant: 'error' });
    window.location.href = '/401';
    return null;
  }
  return access?.permissions;
}
