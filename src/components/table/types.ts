export type FilterObject = {
  id: string;
  value: any;
};

export type TableProps = {
  dense: boolean;
  page: number;
  rowsPerPage: number;
  order: 'asc' | 'desc';
  orderBy: string;
  //
  selected: string[];
  onSelectRow: (id: string) => void;
  onSelectAllRows: (checked: boolean, newSelecteds: string[]) => void;
  //
  onResetPage: VoidFunction;
  onSort: (id: string) => void;
  onChangePage: (event: unknown, newPage: number) => void;
  onChangeRowsPerPage: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeDense: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onUpdatePageDeleteRow: (totalRowsInPage: number) => void;
  onUpdatePageDeleteRows: ({
    totalRowsInPage,
    totalRowsFiltered,
  }: {
    totalRowsInPage: number;
    totalRowsFiltered: number;
  }) => void;
  //
  setPage: React.Dispatch<React.SetStateAction<number>>;
  setDense: React.Dispatch<React.SetStateAction<boolean>>;
  setOrder: React.Dispatch<React.SetStateAction<'desc' | 'asc'>>;
  setOrderBy: React.Dispatch<React.SetStateAction<string>>;
  setSelected: React.Dispatch<React.SetStateAction<string[]>>;
  setRowsPerPage: React.Dispatch<React.SetStateAction<number>>;
};

export type AdditionalHeadType = Partial<{
  type: string;
  value: string[];
  disableFilter: boolean;
  disableSort: boolean;
  width: number;
  align: 'left' | 'right' | 'center' | 'inherit' | 'justify' | undefined;
  minWidth: number;
  options: any[];
  isPhone: boolean;
  index: number;
  disableFuture: boolean;
  show: true | false;
  isPrefixAllowed: boolean;
  isDefaultFieldFilterAllowed: boolean;
  filterType: any;
}>;

export interface HeadType extends AdditionalHeadType {
  header: string;
  accessor: string;
  filterType?: any;
  filter?: any;
  id: string;
  label: string;
}
