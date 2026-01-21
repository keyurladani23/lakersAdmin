import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { decryptData, encryptValue } from 'src/utils/cryptography';
import { convertPermissionsIntToBoolean } from 'src/utils/permission';

export interface TreeNode {
  label: string;
  children?: TreeNode[];
  root?: boolean;
  status?: number;
  id?: string;
}

export interface TableFilterData {
  filters: Record<string, any>;
  sortBy: any[];
  currentPage: number;
  itemsPerPage: number;
}

export interface TreeDataStore {
  token: string;
  userOtp: string;
  resetToken: string;
  subMemberId: string;
  mainMember: boolean;
  subMemberData: any;
  modulePermissions: any[];
  appSettings: any;
  userData: any;
  tableFilterData: TableFilterData;
  setTableFilterData: (data: TableFilterData) => void;
  setUserToken: (data: string) => void;
  setUserModulePermissions: (data: any[]) => void;
  setUserOtp: (data: string) => void;
  setResetToken: (data: string) => void;
  setSubMemberData: (status: string) => void;
  setMainMember: (value: boolean) => void;
  setUserData: (data: any) => void;
  setAppSettingData: (data: any) => void;
  handleCallListApi: (callback: (data: TableFilterData) => void) => void;
}

const useTreeDataStore = create<TreeDataStore>()(
  persist(
    (set, get) => ({
      token: '',
      userOtp: '',
      resetToken: '',
      subMemberId: '',
      mainMember: false,
      subMemberData: {},
      modulePermissions: [],
      appSettings: {
        table_row_per_page: 5,
      },
      userData: '',
      tableFilterData: {
        filters: {},
        sortBy: [],
        currentPage: 1,
        itemsPerPage: 5,
      },
      setTableFilterData: (data) => set({ tableFilterData: data }),
      setUserToken: (data) => set({ token: data }),
      setUserModulePermissions: (data: any[]) =>
        set({ modulePermissions: convertPermissionsIntToBoolean(data) }),
      setUserOtp: (data: string) => set({ userOtp: data }),
      setResetToken: (data: string) => set({ resetToken: data }),
      setSubMemberData: (status: any) => set({ subMemberData: status }),
      setMainMember: (value: boolean) => set({ mainMember: value }),
      setUserData: (data) => set({ userData: data }),
      setAppSettingData: (data) => set({ appSettings: data }),
      handleCallListApi: (callback) => callback(get().tableFilterData),
    }),
    {
      // name: 'tree-data-store',
      // storage: createJSONStorage(() => localStorage),
      // partialize: (state) => ({
      //   token: state.token,
      //   modulePermissions: state.modulePermissions,
      //   userOtp: state.userOtp,
      //   resetToken: state.resetToken,
      //   userData: state.userData,
      //   appSettings: state.appSettings,
      // }),
      name: 'tree-data-store',
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const encrypted = localStorage.getItem(name);
          if (!encrypted) return null;
          try {
            const decrypted = decryptData(encrypted);
            return JSON.stringify(decrypted);
          } catch (error) {
            console.error('Decryption fail', error);
            return null;
          }
        },
        setItem: (name, value) => {
          try {
            const json = JSON.parse(value);
            const encrypted = encryptValue(json).security_text;
            localStorage.setItem(name, encrypted);
          } catch (error) {
            console.error('Encryption fail', error);
          }
        },
        removeItem: (name) => localStorage.removeItem(name),
      })),
    }
  )
);

export default useTreeDataStore;
