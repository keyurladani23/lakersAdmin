export function convertPermissionsIntToBoolean(modules: any[]) {
  return modules.map(
    (module: { permissions: { read_access: any; write_access: any; delete_access: any } }) => ({
      ...module,
      permissions: {
        ...module.permissions,
        read_access: Boolean(module.permissions.read_access),
        write_access: Boolean(module.permissions.write_access),
        delete_access: Boolean(module.permissions.delete_access),
      },
    })
  );
}
