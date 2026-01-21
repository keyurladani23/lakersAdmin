import type { SxProps } from '@mui/material';
import type { Theme } from '@mui/material/styles';

import dayjs from 'dayjs';
import { useRef, useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';

import { TimePicker } from '@mui/x-date-pickers';
import Autocomplete from '@mui/material/Autocomplete';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import {
  Box,
  Paper,
  TableRow,
  TableCell,
  TableHead,
  TextField,
  IconButton,
  TableSortLabel,
  InputAdornment,
} from '@mui/material';

import useTreeDataStore from 'src/hooks/use-zustand';

import { SEARCH_INPUT_TYPES } from 'src/utils/constants';

import { visuallyHidden } from 'src/sections/admin/utils';

import { Iconify } from '../iconify';
import FormProvider, { RHFTextField } from '../hook-form';

import type { HeadType } from './types';

interface Props {
  sx?: SxProps<Theme>;
  columns: HeadType[];
  onFilterChange?: any;
  isMaxRow?: any;
  defaultSortBy?: any;
}

export function CustomTableHead({ columns, onFilterChange, isMaxRow, defaultSortBy }: Props) {
  const { tableFilterData, setTableFilterData, appSettings } = useTreeDataStore();
  const [inputFocused, setInputFocused] = useState('');
  const [openFields, setOpenFields] = useState<{
    [key: string]: boolean;
  } | null>(null);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(null);

  const methods = useForm();
  const hasInitialized = useRef(false);
  const { handleSubmit, setValue } = methods;
  const orderBy = tableFilterData?.sortBy[0]?.id;
  const order = tableFilterData?.sortBy[0]?.value;
  const filters = tableFilterData?.filters;
  const onSubmit = handleSubmit((e: any) => {
    e.preventDefault();
  });

  const handleToggle = (fieldId: string, isOpen: boolean) => {
    setOpenFields((prev) => ({ ...prev, [fieldId]: isOpen }));
  };

  const truncateLabel = (text: string) => {
    if (text.length > 12) {
      return `${text.substring(0, 10)}...`;
    }
    return text;
  };
  // function that updates the filters state based on the incoming id and value
  const updateFiltersState = (id: string, value: any, filterType?: string) => {
    const temp: any = { ...filters };
    temp[id] = value;

    setTableFilterData({
      ...tableFilterData,
      filters: temp,
      currentPage: 1,
    });

    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }

    if (filterType === SEARCH_INPUT_TYPES.TEXT || filterType === SEARCH_INPUT_TYPES.NUMBER) {
      const newTimeout = setTimeout(() => {
        onFilterChange({
          ...tableFilterData,
          filters: temp,
          currentPage: 1,
        });
      }, 1000);
      setDebounceTimeout(newTimeout);
    } else {
      onFilterChange({
        ...tableFilterData,
        filters: temp,
        currentPage: 1,
      });
    }
  };

  // if (!hasInitialized.current && onFilterChange) {
  //   setTableFilterData({
  //     filters: {},
  //     sortBy: [],
  //     currentPage: 1,
  //     itemsPerPage: 5,
  //   });
  //   onFilterChange({
  //     filters: {},
  //     sortBy: [],
  //     currentPage: 1,
  //     itemsPerPage: 5,
  //   });
  //   hasInitialized.current = true;
  // }

  useEffect(() => {
    if (!hasInitialized.current && onFilterChange) {
      setTableFilterData({
        filters: {},
        sortBy: defaultSortBy ?? [],
        currentPage: 1,
        itemsPerPage: isMaxRow ? 50 : (appSettings?.table_row_per_page ?? 5),
      });
      onFilterChange({
        filters: {},
        sortBy: defaultSortBy ?? [],
        currentPage: 1,
        itemsPerPage: isMaxRow ? 50 : (appSettings?.table_row_per_page ?? 5),
      });
      hasInitialized.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appSettings?.table_row_per_page, onFilterChange, setTableFilterData]);

  const handleSortField = async (id: string) => {
    const isAsc = orderBy === id && order === 'asc';
    setTableFilterData({
      ...tableFilterData,
      sortBy: [{ id, value: isAsc ? 'desc' : 'asc' }],
    });
    onFilterChange({
      ...tableFilterData,
      sortBy: [{ id, value: isAsc ? 'desc' : 'asc' }],
    });
  };
  function searchElement(
    cellType: string,
    id: string,
    value: any,
    label: string,
    options?: any,
    isPhone?: boolean,
    disableFuture?: boolean
  ) {
    let renderElement;
    switch (cellType) {
      case SEARCH_INPUT_TYPES.TEXT:
        renderElement = (
          <RHFTextField
            autoComplete="off"
            size="small"
            variant="outlined"
            placeholder={label}
            name={id}
            InputProps={{
              endAdornment:
                inputFocused === id ? (
                  <InputAdornment position="end">
                    <IconButton
                      onMouseDown={(_event) => {
                        updateFiltersState(id, '');
                      }}
                    >
                      <Iconify icon="ic:baseline-clear" />
                    </IconButton>
                  </InputAdornment>
                ) : (
                  ''
                ),
            }}
            onChange={(event: any) => {
              updateFiltersState(id, event?.target?.value ?? '', SEARCH_INPUT_TYPES.TEXT);
            }}
            value={filters[id] ?? ''}
            onFocus={() => setInputFocused(id)}
            onBlur={() => setInputFocused('')}
            sx={{
              minWidth: '150px',
            }}
          />
        );
        break;
      case SEARCH_INPUT_TYPES.DATE:
        renderElement = (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              name={id}
              sx={{
                width: '11.2rem',
                '& .MuiOutlinedInput-root': {
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#255DA7',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#255DA7',
                  },
                },
              }}
              open={openFields?.[id] || false}
              onClose={() => handleToggle(id, false)}
              format="DD-MM-YYYY"
              // disableFuture
              // value={getValues(id)}
              value={filters[id] ? dayjs(filters[id]) : null}
              onChange={(event) => {
                const formattedDate = event
                  ? dayjs(event.toDate()).format('YYYY-MM-DD')
                  : undefined;
                setValue(id, formattedDate);
                updateFiltersState(id, formattedDate);
              }}
              slotProps={{
                field: {
                  clearable: true,
                  onClear: () => {
                    updateFiltersState(id, undefined);
                  },
                },
                textField: {
                  size: 'small',
                  onClick: () => handleToggle(id, true),
                },
                openPickerIcon: {
                  onClick: () => handleToggle(id, true),
                },
              }}
              disableFuture={disableFuture}
            />
          </LocalizationProvider>
        );
        break;
      case SEARCH_INPUT_TYPES.NUMBER:
        renderElement = (
          <RHFTextField
            autoComplete="off"
            size="small"
            variant="outlined"
            placeholder={label}
            name={id}
            type="number"
            InputProps={{
              endAdornment:
                inputFocused === id ? (
                  <InputAdornment position="end">
                    <IconButton
                      onMouseDown={(event) => {
                        event.preventDefault(); // Prevent input from losing focus
                        updateFiltersState(id, '');
                      }}
                    >
                      <Iconify icon="ic:baseline-clear" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
            }}
            onKeyDown={(event) => {
              // eslint-disable-next-line @typescript-eslint/no-unused-expressions
              (event.key === 'e' || event.key === 'E') && event.preventDefault();
            }}
            onPaste={(event) => {
              // Prevent pasting values containing 'e' or 'E'
              const pastedText = event.clipboardData.getData('text');
              if (/[eE]/.test(pastedText)) {
                event.preventDefault();
              }
            }}
            onChange={(event) => {
              updateFiltersState(id, event?.target?.value ?? '', SEARCH_INPUT_TYPES.NUMBER);
            }}
            value={filters[id] ?? ''}
            onFocus={() => setInputFocused(id)}
            onBlur={() => setInputFocused('')}
            sx={{ minWidth: '120px' }}
          />
        );
        break;
      case SEARCH_INPUT_TYPES.AUTO_COMPLETE:
        renderElement = (
          <Controller
            name={id}
            control={methods.control}
            // defaultValue={ isDefaultFieldFilterAllowed && defaultFieldFilter[0]} // Add this line
            render={({ field }) => (
              <Autocomplete
                {...field}
                id={`autocomplete-${id}`}
                options={options}
                onChange={(_event: any, newValue: any) => {
                  if (newValue) {
                    const selectedOption = options.find(
                      (item: any) => item.label === newValue.label
                    ).id;
                    updateFiltersState(id, selectedOption ?? '');
                  } else {
                    updateFiltersState(id, '');
                  }
                }}
                PaperComponent={(props) => (
                  <Paper
                    {...props}
                    sx={{
                      boxShadow: 'rgba(149, 157, 165, 0.2) 0px 8px 24px',
                    }}
                  />
                )}
                renderInput={(params: any) => (
                  <TextField
                    {...params}
                    size="small"
                    placeholder={truncateLabel(label)}
                    inputProps={{
                      ...params.inputProps,
                      autoComplete: 'off',
                    }}
                    sx={{
                      minWidth: '150px',
                      '& .MuiOutlinedInput-root': {
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#255DA7',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#255DA7',
                        },
                      },
                    }}
                  />
                )}
                // value={
                //   (filters && Object.keys(filters).length && options?.find((item: any) => item?.id === filters[id])) ||
                //   (isDefaultFieldFilterAllowed && defaultFieldFilter[0]) ||
                //   ''
                // }
                value={
                  filters && Object.keys(filters).length
                    ? options?.find((item: any) => item?.id === filters[id])?.label
                    : ''
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {option.label}
                  </li>
                )}
              />
            )}
          />
        );
        break;
      case SEARCH_INPUT_TYPES.TIME:
        renderElement = (
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <TimePicker
              name={id}
              sx={{
                width: '11.2rem',
                '& .MuiOutlinedInput-root': {
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#255DA7',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#255DA7',
                  },
                },
              }}
              open={openFields?.[id] || false}
              onClose={() => handleToggle(id, false)}
              format="HH:mm:ss"
              value={filters[id] ? dayjs(filters[id], 'HH:mm:ss') : null}
              onChange={(event: any) => {
                const timeString = event ? dayjs(event).format('HH:mm:ss') : '';
                updateFiltersState(id, timeString);
              }}
              slotProps={{
                field: {
                  clearable: true,
                  onClear: () => {
                    updateFiltersState(id, null);
                  },
                },
                textField: {
                  size: 'small',
                  onClick: () => handleToggle(id, true),
                  placeholder: label,
                },
                openPickerIcon: {
                  onClick: () => handleToggle(id, true),
                },
              }}
            />
          </LocalizationProvider>
        );
        break;
        // renderElement = (
        //   <RHFTextField
        //     autoComplete="off"
        //     size="small"
        //     variant="outlined"
        //     placeholder={label}
        //     name={id}
        //     InputProps={{
        //       endAdornment:
        //         inputFocused === id ? (
        //           <InputAdornment position="end">
        //             <IconButton
        //               onMouseDown={(_event) => {
        //                 updateFiltersState(id, '');
        //               }}
        //             >
        //               <Iconify icon="ic:baseline-clear" />
        //             </IconButton>
        //           </InputAdornment>
        //         ) : (
        //           ''
        //         ),
        //     }}
        //     onChange={(event: any) => {
        //       updateFiltersState(id, event?.target?.value ?? '');
        //     }}
        //     value={filters[id] ?? ''}
        //     onFocus={() => setInputFocused(id)}
        //     onBlur={() => setInputFocused('')}
        //     sx={{
        //       minWidth: '150px',
        //     }}
        //   />
        // );
        break;
      default:
        renderElement = null;
        break;
    }
    return renderElement;
  }
  return (
    <TableHead>
      <TableRow sx={{ verticalAlign: 'top' }}>
        {columns.map((headCell: HeadType) => (
          <TableCell
            key={headCell.accessor}
            align={headCell.align || 'left'}
            sortDirection={orderBy === headCell.accessor ? order : false}
            sx={{
              width: headCell.width,
              minWidth: headCell.minWidth,
            }}
          >
            {!headCell?.disableSort ? (
              <TableSortLabel
                active={orderBy === headCell.accessor}
                direction={order}
                onClick={() => handleSortField(headCell.accessor)}
              >
                {headCell.label}
                {orderBy === headCell.accessor && (
                  <Box sx={{ ...visuallyHidden }}>
                    {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                  </Box>
                )}
              </TableSortLabel>
            ) : (
              headCell.label
            )}
            <Box sx={{ mt: '10px' }}>
              <FormProvider methods={methods} onSubmit={onSubmit}>
                {searchElement(
                  headCell.filterType ?? 'text',
                  headCell.accessor,
                  headCell.value ?? '',
                  headCell.label ?? '',
                  headCell.options ?? [],
                  headCell.isPhone ?? false
                )}
              </FormProvider>
            </Box>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}
