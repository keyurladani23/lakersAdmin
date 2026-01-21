import type { Key } from 'react';

import dayjs from 'dayjs';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import {
  addBookingApi,
  getBookingApi,
  updateBookingStatusApi,
  fetchAmenitySlotListApi,
} from 'src/api/booking';

import { Box, Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import {
  FORM_VALIDATION,
  TRANSACTION_STATUS_OPTIONS,
  BOOKING_ORDER_STATUS_OPTIONS,
} from 'src/utils/constants';

import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import FormProvider, {
  RHFTextField,
  RHFRadioGroup,
  RHFAutocomplete,
  RHFMultiCheckbox,
} from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  formType: string;
  memberList: any;
  amenityList: any;
  fetchBookingList: any;
  openBookingForm: any;
  startDate: any;
  endDate: any;
  editBookingId?: string | number | any;
}
export const AddBooking = ({
  formType,
  memberList,
  amenityList,
  fetchBookingList,
  openBookingForm,
  editBookingId,
  startDate,
  endDate,
}: Type) => {
  const [amenitySlotList, setAmenitySlotList] = useState<
    {
      price: any;
      id: number;
      label: string;
    }[]
  >([]);
  const [slotsData, setSlotsData] = useState<Array<{ price: any; amenities_slot: any }> | null>(
    null
  );
  const openNoteForm = useBoolean();

  const validationSchema = yup.object().shape({
    member_id: yup
      .object()
      .nullable()
      .when('$formType', {
        is: 'add',
        then: () =>
          yup
            .object()
            .nullable()
            .when('member_only', {
              is: 1,
              then: (s) => s.required('Head Member is required!'),
              otherwise: (s) => s.nullable(),
            }),
        otherwise: (schema) => schema.nullable(),
      }),
    amenities_id: yup
      .object()
      .nullable()
      .when('$formType', {
        is: 'add',
        then: (schema) => schema.required('Amenity is required!'),
        otherwise: (schema) => schema.nullable(),
      }),
    slot_id: yup.array().when('$formType', {
      is: 'add',
      then: (schema) =>
        schema
          .of(yup.number().required())
          .min(1, 'Select at least one slot!')
          .required('Slot is required!'),
      otherwise: (schema) => schema.nullable(),
    }),
    is_active: yup
      .object()
      .nullable()
      .when('$formType', {
        is: 'add',
        then: (schema) => schema.required('Status is required!'),
        otherwise: (schema) => schema.nullable(),
      }),
    date_from: yup.date().when('$formType', {
      is: 'add',
      then: (schema) => schema.required('Date From is required!'),
      otherwise: (schema) => schema.nullable(),
    }),
    date_to: yup.date().when('$formType', {
      is: 'add',
      then: (schema) => schema.required('Date To is required!'),
      otherwise: (schema) => schema.nullable(),
    }),
    member_only: yup.number().nullable(),
    total_amount: yup.string().nullable(),
    notes: yup.string().nullable(),
    full_name: yup.string().when(['$formType', 'member_only'], {
      // eslint-disable-next-line @typescript-eslint/no-shadow
      is: (formType: string, member_only: number) => formType === 'add' && member_only !== 1,
      then: (schema) => schema.required('Full Name is required!'),
      otherwise: (schema) => schema.nullable(),
    }),

    mobile_number: yup.string().when(['$formType', 'member_only'], {
      // eslint-disable-next-line @typescript-eslint/no-shadow
      is: (formType: string, member_only: number) => formType === 'add' && member_only !== 1,
      then: (schema) =>
        schema
          .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
          .min(10, FORM_VALIDATION?.REQUIRED?.TEN_DIGIT_MOBILE_NUMBER),
      otherwise: (schema) => schema.nullable(),
    }),
    status: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required('Booking status is required'),
    transaction_status: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required('Transaction status is required'),
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const today = new Date();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const defaultValues = {
    member_id: null,
    amenities_id: null,
    slot_id: [],
    is_active: { id: 1, label: 'Active', value: 'active' },
    date_from: today,
    date_to: today,
    member_only: 1,
    total_amount: 0,
    full_name: '',
    mobile_number: '',
    notes: '',
    status: { id: '0', label: 'Pending' },
    transaction_status: { id: '0', label: 'Pending' },
  };
  const editDefaultValues = {
    member_id: null,
    amenities_id: null,
    slot_id: [],
    is_active: { id: 1, label: 'Active', value: 'active' },
    date_from: startDate || today,
    date_to: endDate || today,
    member_only: 1,
    total_amount: 0,
    full_name: '',
    mobile_number: '',
    notes: '',
    status: { id: '0', label: 'Pending' },
    transaction_status: { id: '0', label: 'Pending' },
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues: formType === 'add' ? defaultValues : editDefaultValues,
    context: { formType },
  });

  const {
    watch,
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    reset,
  } = methods;

  const amenities_id = watch('amenities_id') as { id: number } | null;
  const date_from = watch('date_from');
  const date_to = watch('date_to');

  // const fetchAmenityList = async () => {
  //   const response = await fetchAmenitiesListApi({});
  //   if (response?.status === 200) {
  //     const amenity = response?.data?.data?.rows?.map((data: any) => ({
  //       label: data.name,
  //       id: data?.id,
  //     }));
  //     setAmenityList(amenity);
  //     return amenity;
  //   }
  //   return [];
  // };

  const fetchAmenitySlotList = async (
    amenityId: number | null,
    dateFrom: string | null,
    dateTo: string | null
  ) => {
    const response = await fetchAmenitySlotListApi({
      data: {
        filters: {
          amenities_id: amenityId,
          date_from: dateFrom,
          date_to: dateTo,
          status: formType === 'add' ? '0' : undefined,
          is_active: '1',
        },
      },
    });
    if (response?.status === 200) {
      const amenitySlot = response?.data?.data?.rows?.map((data: any) => {
        const dateFormatted = new Date(data?.date).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });

        return {
          label: `${data?.slot_name} ( ${dateFormatted} - ${dayjs(data?.start_time, 'HH:mm:ss').format('hh:mm A')} - ${dayjs(data?.end_time, 'HH:mm:ss').format('hh:mm A')} ) - ${data?.price} ₹`,
          value: data?.id,
          id: data?.id,
          price: data?.price,
        };
      });
      setAmenitySlotList(amenitySlot);
    }
  };

  // Business get by id
  const fetchBusinessDetailsById = useCallback(async () => {
    const response = await getBookingApi({ id: editBookingId });
    if (response?.status === 200) {
      setValue('member_only', response?.data?.data?.member_only);
      setValue('full_name', response?.data?.data?.full_name);
      setValue('mobile_number', response?.data?.data?.mobile_number);
      setValue('total_amount', response?.data?.data?.total_amount);
      setValue('notes', response?.data?.data?.notes);
      setValue('mobile_number', response?.data?.data?.mobile_number);
      setValue('mobile_number', response?.data?.data?.mobile_number);
      setValue('slot_id', response?.data?.data?.slot_id);
      const amenity: any = amenityList?.find(
        (amenityId: any) =>
          amenityId.id === response?.data?.data?.order_items[0]?.amenities_slot?.amenities_id
      );
      setValue('amenities_id', amenity);
      setSlotsData(response?.data?.data?.order_items);
      const headMember: any = memberList?.find(
        (member: any) => member.id === response?.data?.data?.member_id
      );
      setValue('member_id', headMember);
      const status: any = BOOKING_ORDER_STATUS_OPTIONS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.status
      );
      setValue('status', status);
      const transaction_status: any = TRANSACTION_STATUS_OPTIONS?.find(
        (statusId: any) =>
          +statusId.id === response?.data?.data?.order_transactions[0]?.transaction_status
      );
      setValue('transaction_status', transaction_status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editBookingId, setValue, memberList, amenityList]);

  useEffect(() => {
    if (editBookingId && formType === 'edit') {
      fetchBusinessDetailsById();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editBookingId, formType, setValue]);

  useEffect(() => {
    const initializeForm = async () => {
      if (formType === 'add' && amenityList?.length > 0) {
        reset({
          ...defaultValues,
          amenities_id: amenityList[0],
          date_from: today,
          date_to: today,
        });
      }
    };

    initializeForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = handleSubmit(async (data: any) => {
    const slotPricesData = data.slot_id_prices || {};

    const slot_prices =
      data?.slot_id?.map((slotId: any) => ({
        slot_id: slotId,
        price: slotPricesData[slotId] || 0,
      })) || [];

    const Booking = {
      member_id: data.member_id?.id || null,
      slot_id: data?.slot_id,
      slot_prices,
      notes: data?.notes,
      total_amount: data?.total_amount,
      full_name: data?.full_name,
      mobile_number: data?.mobile_number,
      member_only: Number(data?.member_only),
      status: data.status.id ? +data.status.id : null,
      transaction_status: data.transaction_status.id ? +data.transaction_status.id : null,
      order_transactions: {
        first_name: data.member_id?.first_name ? data.member_id?.first_name : data?.full_name,
        last_name: data.member_id?.last_name,
        phone_no: data.member_id?.phone_no ? data.member_id?.phone_no : data?.mobile_number,
        email: data.member_id?.email,
      },
      ...(editBookingId && { id: editBookingId }),
    };

    const updatedData = {
      id: editBookingId,
      status: data.status.id ? +data.status.id : null,
      transaction_status: data.transaction_status.id ? +data.transaction_status.id : null,
    };
    // API Call
    const response =
      formType === 'edit'
        ? await updateBookingStatusApi({ updatedData })
        : await addBookingApi({ Booking });

    if (response?.status === 200) {
      fetchBookingList();
      openBookingForm.onFalse();
      openNoteForm.onFalse();
      enqueueSnackbar(response?.data?.message, { variant: 'success' });
    } else {
      enqueueSnackbar(response?.data?.message, { variant: 'error' });
    }
  });

  useEffect(() => {
    if (amenities_id?.id && date_from && date_to) {
      fetchAmenitySlotList(amenities_id?.id, date_from, date_to);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amenities_id, date_from, date_to]);

  const isSlotDisabled = !(amenities_id?.id && date_from && date_to);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={12}>
            <RHFAutocomplete
              options={amenityList}
              fullWidth
              name="amenities_id"
              label="Select Amenity"
              disabled={formType === 'edit'}
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) =>
                setValue('amenities_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>

          <Grid item xs={12} md={12}>
            <Grid ml={1} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box>
                <Typography sx={{ opacity: formType === 'edit' ? 0.5 : 1 }}>For :</Typography>
              </Box>
              <RHFRadioGroup
                row
                disabled={formType === 'edit'}
                name="member_only"
                // label="Member Only Or Non Member"
                spacing={2}
                options={[
                  {
                    label: 'Member Only',
                    value: '1',
                  },
                  {
                    label: 'Non Member',
                    value: '0',
                  },
                ]}
              />
            </Grid>
          </Grid>

          {String(watch('member_only')) === '1' ? (
            <Grid item xs={12} md={12}>
              <RHFAutocomplete
                disabled={formType === 'edit'}
                options={memberList}
                fullWidth
                name="member_id"
                label="Head Member"
                required
                isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                getOptionLabel={(option: any) => option?.label || ''}
                onChange={(_event, newValue: any) =>
                  setValue('member_id', newValue || null, { shouldValidate: true })
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {option.label}
                  </li>
                )}
              />
            </Grid>
          ) : (
            <>
              <Grid item xs={12} md={6}>
                <RHFTextField
                  fullWidth
                  disabled={formType === 'edit'}
                  name="full_name"
                  label="Full Name"
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <RHFTextField
                  fullWidth
                  disabled={formType === 'edit'}
                  name="mobile_number"
                  label="Mobile Number"
                  required
                />
              </Grid>
            </>
          )}

          <Grid item xs={12} md={6}>
            <RHFDatePicker
              fullWidth
              disabled={formType === 'edit'}
              name="date_from"
              label="Date From"
              minDate={dayjs().add(1, 'day')}
              required
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFDatePicker
              fullWidth
              disabled={formType === 'edit'}
              name="date_to"
              minDate={dayjs().add(1, 'day')}
              label="Date To"
              required
            />
          </Grid>

          <Grid item xs={12} md={12}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              {formType === 'add'
                ? 'Select an Amenity and Date Range to see available Slots.'
                : 'Slots'}
            </Typography>
            {/* <RHMultiSelect
              options={amenitySlotList}
              fullWidth
              name="slot_id"
              label="Slot"
              required
              disabled={isSlotDisabled}
              isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
              getOptionLabel={(option: any) => option?.label || ''}
              onChange={(_event, newValue: any) =>
                setValue('slot_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
              noOptionsText="No Slots Available For Selected Dates"
            /> */}
            {formType === 'add' ? (
              <RHFMultiCheckbox
                options={amenitySlotList.map((slot) => ({
                  value: slot?.id,
                  label: slot?.label,
                  price: slot?.price,
                }))}
                name="slot_id"
                label="Slots"
                required
                disabled={isSlotDisabled}
                priceFieldName="total_amount"
                noOptionData="No Slots Available For Selected Dates"
                calculateTotalPrice
                allowIndividualPriceEdit
              />
            ) : (
              <Box sx={{ opacity: 0.5 }}>
                {slotsData?.map(
                  (
                    item: {
                      price: any;
                      amenities_slot: any;
                    },
                    index: Key | null | undefined
                  ) => {
                    const slot = item.amenities_slot;
                    if (!slot) return null;

                    const slotName = slot.slot_name || '-';
                    const date = dayjs(slot.date).format('DD MMM YYYY');
                    const startTime = dayjs(`2025-08-28 ${slot.start_time}`).format('hh:mm A');
                    const endTime = dayjs(`2025-08-28 ${slot.end_time}`).format('hh:mm A');

                    return (
                      <Typography key={index} sx={{ mb: 0.5 }}>
                        {`${slotName} (${date} – ${startTime} – ${endTime}) - ${item?.price} ₹`}
                      </Typography>
                    );
                  }
                )}
              </Box>
            )}
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="total_amount" disabled label="Total Amount" required />
          </Grid>

          <Grid item xs={12} md={12}>
            <RHFTextField
              fullWidth
              disabled={formType === 'edit'}
              name="notes"
              label="Note"
              rows={4}
              multiline
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={BOOKING_ORDER_STATUS_OPTIONS}
              fullWidth
              name="status"
              label="Booking Status"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label}
              onChange={(_event, newValue: any) =>
                setValue('status', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={TRANSACTION_STATUS_OPTIONS}
              fullWidth
              name="transaction_status"
              label="Payment Status"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label}
              onChange={(_event, newValue: any) =>
                setValue('transaction_status', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
        </Grid>
        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Booking' : 'Edit Booking'}
          </Button>
          <Button variant="outlined" onClick={() => openBookingForm.onFalse()}>
            Cancel
          </Button>
        </Stack>
      </FormProvider>
      <ActionNote
        openNoteForm={openNoteForm}
        handleFormSubmit={handleSubmit}
        setNoteValue={setValue}
        onFormSubmit={onSubmit}
      />
    </>
  );
};
