import type { FormControlLabelProps } from '@mui/material/FormControlLabel';

import { Controller, useFormContext } from 'react-hook-form';

import Checkbox from '@mui/material/Checkbox';
import FormGroup from '@mui/material/FormGroup';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import { Box, TextField, Typography } from '@mui/material';
import FormControlLabel from '@mui/material/FormControlLabel';

// ----------------------------------------------------------------------

interface RHFCheckboxProps extends Omit<FormControlLabelProps, 'control'> {
  name: string;
  helperText?: React.ReactNode;
  handleValueChange?: any; // brought the function here for master setting configuration
  onValChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
}

export function RHFCheckbox({
  name,
  helperText,
  handleValueChange,
  onValChange,
  ...other
}: RHFCheckboxProps) {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <div>
          <FormControlLabel
            control={
              <Checkbox
                {...field}
                // {...register(name)}
                checked={field.value}
                onChange={(e, checked) => {
                  field.onChange(e); // Update React Hook Form's internal state
                  handleValueChange?.(field.name); // Call the external onChange function
                  onValChange?.(e, checked); // Call the external onChange function
                }}
              />
            }
            {...other}
          />

          {(!!error || helperText) && (
            <FormHelperText error={!!error}>{error ? error?.message : helperText}</FormHelperText>
          )}
        </div>
      )}
    />
  );
}

// ----------------------------------------------------------------------

interface RHFMultiCheckboxProps extends Omit<FormControlLabelProps, 'control' | 'label'> {
  name: string;
  options: { label: string; value: any; price?: number }[];
  row?: boolean;
  label?: string;
  spacing?: number;
  helperText?: React.ReactNode;
  required?: boolean;
  noOptionData?: string;
  onValChange?: (selectedValues: any[]) => void;
  showPriceField?: boolean;
  priceFieldName?: string;
  priceFieldLabel?: string;
  calculateTotalPrice?: boolean;
  allowIndividualPriceEdit?: boolean;
}

export function RHFMultiCheckbox({
  row,
  name,
  label,
  options,
  spacing,
  helperText,
  noOptionData,
  required,
  sx,
  onValChange,
  priceFieldName,
  calculateTotalPrice = false,
  allowIndividualPriceEdit = false,
  ...other
}: RHFMultiCheckboxProps) {
  const { control, setValue, watch } = useFormContext();

  const selectedSlots = watch(name) || [];
  const slotPricesFieldName = `${name}_prices`;
  const slotPrices = watch(slotPricesFieldName) || {};

  const getSelected = (selectedItems: string[], item: string) => {
    if (!selectedItems || selectedItems.length === 0) {
      return [item];
    }

    return selectedItems.includes(item)
      ? selectedItems.filter((value) => value !== item)
      : [...selectedItems, item];
  };

  // Calculate total price from individual slot prices (only selected slots)
  const recalculateTotal = (currentSlotPrices: any, selectedSlotIds: any[] = selectedSlots) => {
    if (!calculateTotalPrice || !priceFieldName) return;

    const total = selectedSlotIds.reduce((sum: number, slotId: any) => {
      const price = currentSlotPrices[slotId] || 0;
      return sum + (Number(price) || 0);
    }, 0);

    setValue(priceFieldName, total);
  };

  // Handle individual slot price change
  const handleSlotPriceChange = (slotId: any, newPrice: string) => {
    const updatedPrices = {
      ...slotPrices,
      [slotId]: Number(newPrice) || 0,
    };

    setValue(slotPricesFieldName, updatedPrices);
    recalculateTotal(updatedPrices);
  };

  return (
    <Box>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormControl component="fieldset" fullWidth>
            {label && options.length > 0 && (
              <FormLabel component="legend" sx={{ typography: 'body2' }}>
                {label} {required && <span>*</span>}
              </FormLabel>
            )}
            <FormGroup
              sx={{
                ...(row && {
                  flexDirection: 'row',
                }),
                [`& .MuiFormControlLabel-root`]: {
                  '&:not(:last-of-type)': {
                    mb: spacing || 0,
                  },
                  ...(row && {
                    mr: 0,
                    '&:not(:last-of-type)': {
                      mr: spacing || 2,
                    },
                  }),
                },
                ...sx,
              }}
            >
              {options.length > 0 ? (
                options.map((option) => {
                  const isSelected = field?.value?.includes(option.value);

                  return (
                    <Box key={option.value} sx={{ gap: 2, mb: 2 }}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={isSelected}
                            onChange={() => {
                              const newValues = getSelected(field.value, option.value);
                              field.onChange(newValues);

                              if (calculateTotalPrice) {
                                const currentPrices = { ...slotPrices };
                                if (!currentPrices[option.value]) {
                                  currentPrices[option.value] = option.price || 0;
                                  setValue(slotPricesFieldName, currentPrices);
                                }
                                recalculateTotal(currentPrices, newValues);
                              }

                              if (onValChange) {
                                onValChange(newValues);
                              }
                            }}
                          />
                        }
                        label={
                          allowIndividualPriceEdit
                            ? option.label.replace(/ - \d+ ₹$/, '')
                            : option.label
                        }
                        sx={{ flex: 1 }}
                        {...other}
                      />

                      {/* Individual Price Field - Always show if allowIndividualPriceEdit is true */}
                      {allowIndividualPriceEdit && (
                        <TextField
                          size="small"
                          label="Price"
                          type="number"
                          value={slotPrices[option.value] ?? option.price ?? 0}
                          onChange={(e) => {
                            handleSlotPriceChange(option.value, e.target.value);
                            const updatedPrices = {
                              ...slotPrices,
                              [option.value]: Number(e.target.value) || 0,
                            };
                            recalculateTotal(updatedPrices, selectedSlots);
                          }}
                          InputProps={{
                            startAdornment: '₹',
                          }}
                          sx={{
                            width: 120,
                            minWidth: 120,
                            opacity: isSelected ? 1 : 0.6,
                          }}
                          disabled={!isSelected}
                        />
                      )}
                    </Box>
                  );
                })
              ) : (
                <Typography variant="body1" color="text.secondary" sx={{ p: 1 }}>
                  {noOptionData || 'No options available'}
                </Typography>
              )}
            </FormGroup>
            {(!!error || helperText) && (
              <FormHelperText error={!!error} sx={{ mx: 0 }}>
                {error ? error?.message : helperText}
              </FormHelperText>
            )}
          </FormControl>
        )}
      />
    </Box>
  );
}
