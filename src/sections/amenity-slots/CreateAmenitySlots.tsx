import dayjs from 'dayjs';
import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';

import { fetchAmenitiesListApi } from 'src/api/amenities';
import { addAmenitySlotApi, editAmenitySlotApi, updateAmenitySlotApi } from 'src/api/amenity-slot';

import { KeyboardArrowUp, AddCircleOutline, KeyboardArrowDown } from '@mui/icons-material';
import {
  Box,
  Grid,
  Stack,
  Alert,
  Button,
  Switch,
  Collapse,
  IconButton,
  Typography,
  DialogTitle,
  InputAdornment,
  FormControlLabel,
} from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { FORM_VALIDATION } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import RHFTimePicker from 'src/components/hook-form/rhf-time-picker';
import RHFDateTimePickerEnhanced from 'src/components/hook-form/rhf-date-time-picker';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

const slotStatusOptions = [
  { id: 0, label: 'Available' },
  { id: 1, label: 'Booked' },
  { id: 2, label: 'Not Available' },
];

const statusOptions = [
  { id: 1, label: 'Active' },
  { id: 0, label: 'Inactive' },
];

interface Type {
  formType: string;
  fetchAmenitySlotsList: any;
  openAmenitySlotForm: any;
  editAmenitySlotsRowId: string | number | any;
}

type FormValues = {
  amenities_id: any;
  slots: any[];
};

const CreateAmenitySlots = ({
  formType,
  fetchAmenitySlotsList,
  openAmenitySlotForm,
  editAmenitySlotsRowId,
}: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const [amenitiesList, setAmenitiesList] = useState([]);
  const [expandedSlots, setExpandedSlots] = useState<{ [key: number]: boolean }>({});
  const [backendErrors, setBackendErrors] = useState<{ [key: number]: string }>({});
  const openNoteForm = useBoolean();

  const validationSchema = yup.object().shape({
    amenities_id: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.AMENITY.NAME),
    slots: yup
      .array()
      .of(
        yup.object().shape({
          date: yup.string().required(FORM_VALIDATION.REQUIRED.DATE),
          booking_start_date_time: yup.string().required(FORM_VALIDATION.REQUIRED.DATE),
          booking_end_date_time: yup.string().nullable(),
          start_time: yup.date().required(FORM_VALIDATION.REQUIRED.START_TIME),
          end_time: yup
            .date()
            .required(FORM_VALIDATION.REQUIRED.END_TIME)
            .test(
              'is-after-start-time',
              FORM_VALIDATION.REQUIRED.END_TIME_BEFORE_START_TIME,
              function validate(value) {
                // eslint-disable-next-line react/no-this-in-sfc
                const { start_time } = this.parent;
                return value && start_time ? dayjs(value).isAfter(dayjs(start_time)) : true;
              }
            ),
          slot_name: yup.string().required(FORM_VALIDATION.REQUIRED.AMENITY.SLOT_NAME),
          price: yup.string().required(FORM_VALIDATION.REQUIRED.PRICE),
          status: yup
            .object()
            .transform((value) => (value === '' ? null : value))
            .required(FORM_VALIDATION.REQUIRED.AMENITY.STATUS),
          is_active: yup
            .object()
            .transform((value) => (value === '' ? null : value))
            .required(FORM_VALIDATION.REQUIRED.STATUS),
        })
      )
      // eslint-disable-next-line func-names
      .test('no-overlap', 'Slots cannot have overlapping times on the same day', function (slots) {
        if (!slots || slots.length < 2) {
          return true; // No need to check for overlaps if there's 0 or 1 slot
        }

        const errors: any[] = [];

        // Nested loop to compare each slot with every other slot
        for (let i = 0; i < slots.length; i++) {
          for (let j = i + 1; j < slots.length; j++) {
            const slotA = slots[i];
            const slotB = slots[j];

            // Ensure all date/time values exist before comparing
            if (
              !slotA.date ||
              !slotB.date ||
              !slotA.start_time ||
              !slotA.end_time ||
              !slotB.start_time ||
              !slotB.end_time
            ) {
              // eslint-disable-next-line no-continue
              continue; // Skip if any slot is incomplete
            }

            // Check if the dates are the same
            const isSameDay = dayjs(slotA.date).isSame(dayjs(slotB.date), 'day');

            if (isSameDay) {
              const startTimeA = dayjs(slotA.start_time);
              const endTimeA = dayjs(slotA.end_time);
              const startTimeB = dayjs(slotB.start_time);
              const endTimeB = dayjs(slotB.end_time);

              // Check for time overlap using the formula: (StartA < EndB) and (StartB < EndA)
              const isOverlapping = startTimeA.isBefore(endTimeB) && startTimeB.isBefore(endTimeA);

              if (isOverlapping) {
                const errorMessage = `This slot date and time overlaps with slot #${j + 1}`;
                // Create an error for both conflicting slots
                errors.push(
                  // eslint-disable-next-line react/no-this-in-sfc
                  this.createError({
                    path: `slots[${i}].start_time`,
                    message: errorMessage,
                  })
                );
                errors.push(
                  // eslint-disable-next-line react/no-this-in-sfc
                  this.createError({
                    path: `slots[${j}].start_time`,
                    message: `This slot date and time overlaps with slot #${i + 1}`,
                  })
                );
              }
            }
          }
        }

        if (errors.length > 0) {
          // If there are errors, return a ValidationError object containing all of them
          return new yup.ValidationError(errors);
        }

        return true; // No errors found
      }),
  });

  const editValidationSchema = yup.object().shape({
    amenities_id: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.AMENITY.NAME),
    date: yup.string().required(FORM_VALIDATION.REQUIRED.DATE),
    booking_start_date_time: yup.string().required(FORM_VALIDATION.REQUIRED.DATE),
    booking_end_date_time: yup.string().nullable(),
    slot_name: yup.string().required(FORM_VALIDATION.REQUIRED.AMENITY.SLOT_NAME),
    start_time: yup.date().required(FORM_VALIDATION.REQUIRED.START_TIME),
    end_time: yup
      .date()
      .required(FORM_VALIDATION.REQUIRED.END_TIME)
      .test(
        'is-after-start-time',
        FORM_VALIDATION.REQUIRED.END_TIME_BEFORE_START_TIME,
        function validate(value) {
          // eslint-disable-next-line react/no-this-in-sfc
          const { start_time } = this.parent;
          return value && start_time ? dayjs(value).isAfter(dayjs(start_time)) : true;
        }
      ),
    price: yup.string().required(FORM_VALIDATION.REQUIRED.PRICE),
    status: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.AMENITY.STATUS),
    is_active: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION.REQUIRED.STATUS),
  });

  const defaultSlot = {
    date: '',
    booking_start_date_time: null,
    booking_end_date_time: null,
    start_time: null,
    end_time: null,
    description: '',
    slot_name: '',
    price: 0,
    special_price: 0,
    status: { id: 0, label: 'Available' },
    is_active: { id: 1, label: 'Active' },
  };

  const defaultValues: FormValues = {
    amenities_id: null,
    slots: [defaultSlot],
  };

  const editDefaultValues = {
    amenities_id: null,
    date: '',
    booking_start_date_time: null,
    booking_end_date_time: null,
    start_time: null,
    end_time: null,
    description: '',
    slot_name: '',
    price: 0,
    special_price: 0,
    status: null,
    is_active: null,
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(formType === 'add' ? validationSchema : editValidationSchema),
    defaultValues: formType === 'add' ? defaultValues : editDefaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    control,
    setValue,
    reset,
    watch,
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'slots',
  });

  const watchedSlots = watch('slots');
  useEffect(() => {
    if (Object.keys(backendErrors).length > 0) {
      setBackendErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedSlots]);

  const onInvalid = (errors: any) => {
    if (errors.slots) {
      const firstErrorIndex = Object.keys(errors.slots)[0];

      if (firstErrorIndex) {
        const indexToExpand = parseInt(firstErrorIndex, 10);

        setExpandedSlots((prev) => ({
          ...prev,
          [indexToExpand]: true,
        }));
      }
    }
  };

  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    setBackendErrors({});
    try {
      let amenitySlotData;

      if (formType === 'add') {
        amenitySlotData = {
          amenities_id: data.amenities_id?.id,
          note: data?.note,
          slots: data.slots.map((slot: any) => ({
            date: slot.date,
            booking_start_date_time: slot.booking_start_date_time,
            booking_end_date_time: slot.booking_end_date_time ?? null,
            start_time: dayjs(slot.start_time).format('HH:mm:ss'),
            end_time: dayjs(slot.end_time).format('HH:mm:ss'),
            description: slot.description,
            slot_name: slot.slot_name,
            price: slot.price,
            special_price: slot.special_price,
            status: slot.status?.id,
            is_active: slot.is_active?.id,
          })),
        };
      } else {
        amenitySlotData = {
          id: editAmenitySlotsRowId,
          note: data?.note,
          amenities_id: data.amenities_id?.id,
          date: data.date,
          booking_start_date_time: data.booking_start_date_time,
          booking_end_date_time: data.booking_end_date_time ?? null,
          start_time: dayjs(data.start_time).format('HH:mm:ss'),
          end_time: dayjs(data.end_time).format('HH:mm:ss'),
          description: data.description,
          slot_name: data.slot_name,
          price: data.price,
          special_price: data.special_price,
          status: data.status?.id,
          is_active: data.is_active?.id,
        };
      }

      const response =
        formType === 'edit'
          ? await updateAmenitySlotApi({ amenitySlotData })
          : await addAmenitySlotApi({ amenitySlotData });

      if (response?.status === 200) {
        fetchAmenitySlotsList();
        openAmenitySlotForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        const conflictData = response?.data?.data;
        if (formType === 'add') {
          if (Array.isArray(conflictData) && conflictData.length > 0) {
            const newErrors: { [key: number]: string } = {};
            conflictData.forEach((conflict) => {
              const { date, start_time, end_time, reason, slot_name } = conflict;
              const startDateTime = dayjs(`${date}T${start_time}`);
              const endDateTime = dayjs(`${date}T${end_time}`);
              const formattedTimeRange = `(${startDateTime.format('DD MMM YYYY h:mm A')} to ${endDateTime.format('h:mm A')})`;
              const finalMessage = `${reason} : ${slot_name} ${formattedTimeRange}.`;
              newErrors[conflict.index] = finalMessage;
            });
            enqueueSnackbar(response?.data?.message, { variant: 'error' });
            setBackendErrors(newErrors);
          } else {
            enqueueSnackbar(response?.data?.message, { variant: 'error' });
          }
        }
        if (formType === 'edit') {
          if (conflictData?.date && conflictData?.start_time) {
            const { date, start_time, end_time, slot_name } = conflictData;

            const startDateTime = dayjs(`${date}T${start_time}`);
            const endDateTime = dayjs(`${date}T${end_time}`);

            const formattedTimeRange = `(${startDateTime.format('DD MMM YYYY h:mm A')} to ${endDateTime.format('h:mm A')})`;
            const finalMessage = `${response?.data?.message} : ${slot_name} ${formattedTimeRange}.`;
            enqueueSnackbar(finalMessage, { variant: 'error' });
          } else {
            enqueueSnackbar(response?.data?.message, { variant: 'error' });
          }
        }
      }
    } catch (error) {
      enqueueSnackbar('An error occurred while saving', { variant: 'error' });
    }
  }, onInvalid);

  const handleAddSlot = () => {
    const newIndex = fields.length;
    append({ ...defaultSlot });
    setExpandedSlots((prev) => ({ ...prev, [newIndex]: true }));
  };

  const handleRemoveSlot = (index: number) => {
    if (fields.length <= 1) {
      enqueueSnackbar('At least one slot is required', { variant: 'warning' });
      return;
    }
    remove(index);

    const newExpandedSlots = { ...expandedSlots };
    delete newExpandedSlots[index];
    setExpandedSlots(newExpandedSlots);
  };

  const toggleSlotExpansion = (index: number) => {
    setExpandedSlots((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const fetchAmenitySlotDetailsById = useCallback(async () => {
    const response = await editAmenitySlotApi({ id: editAmenitySlotsRowId });
    if (response?.status === 200) {
      const responseData = response.data.data;

      reset({
        amenities_id: {
          id: responseData.amenity.id,
          label: responseData.amenity.name,
        },
        // @ts-ignore
        date: responseData.date,
        booking_start_date_time: responseData?.booking_start_date_time || null,
        booking_end_date_time: responseData?.booking_end_date_time || null,
        start_time: new Date(`1970-01-01T${responseData.start_time}`),
        end_time: new Date(`1970-01-01T${responseData.end_time}`),
        description: responseData.description,
        slot_name: responseData.slot_name,
        price: responseData.price,
        special_price: responseData.special_price,
        status: slotStatusOptions.find((opt) => opt.id === responseData.status) || null,
        is_active: statusOptions.find((opt) => opt.id === responseData.is_active) || null,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editAmenitySlotsRowId, reset]);

  const fetchAmenitiesList = useCallback(async () => {
    const response = await fetchAmenitiesListApi({
      sortBy: [{ id: 'name', value: 'asc' }],
    });
    if (response?.status === 200) {
      setAmenitiesList(
        response.data.data.rows
          .filter((ad: any) => ad.is_active === 1) // ✅ filter only active ones
          .map((ad: any) => ({
            id: ad.id,
            label: ad.name,
          }))
      );
    }
  }, []);

  useEffect(() => {
    if (editAmenitySlotsRowId && formType === 'edit') {
      fetchAmenitySlotDetailsById();
    }
  }, [editAmenitySlotsRowId, formType, fetchAmenitySlotDetailsById]);

  useEffect(() => {
    fetchAmenitiesList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        {formType === 'add' ? (
          <>
            <Grid container spacing={3} sx={{ p: 1 }}>
              <Grid item xs={12} md={6}>
                <RHFAutocomplete
                  fullWidth
                  name="amenities_id"
                  label="Amenity Name"
                  options={amenitiesList}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  getOptionLabel={(option: any) => `${option.label}`}
                  onChange={(_event, newValue: any) =>
                    setValue('amenities_id', newValue || null, { shouldValidate: true })
                  }
                  renderOption={(props, option) => (
                    <li {...props} key={option.id}>
                      {`${option.label} `}
                    </li>
                  )}
                  required
                />
              </Grid>
            </Grid>

            {fields.map((slot, index) => {
              const isExpanded = expandedSlots[index] ?? true;
              const isActive = watch(`slots.${index}.is_active`)?.id === 1;

              return (
                <Box key={slot.id} sx={{ border: '1px solid #ddd', borderRadius: 1, m: 1 }}>
                  <DialogTitle sx={{ color: '#1c252e', p: 2 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1}
                        onClick={() => toggleSlotExpansion(index)}
                        sx={{ cursor: 'pointer', flexGrow: 1 }}
                      >
                        <Typography variant="subtitle1">
                          Slot {index + 1}{' '}
                          <span style={{ margin: '0px 10px' }}>
                            {watch(`slots.${index}.slot_name`) &&
                              ` (${watch(`slots.${index}.slot_name`)})`}
                            {watch(`slots.${index}.date`) &&
                              ` (${new Date(watch(`slots.${index}.date`)).toDateString()}${
                                watch(`slots.${index}.start_time`) &&
                                watch(`slots.${index}.end_time`)
                                  ? ` ${dayjs(watch(`slots.${index}.start_time`)).format('h:mm A')} to ${dayjs(
                                      watch(`slots.${index}.end_time`)
                                    ).format('h:mm A')}`
                                  : ''
                              })`}
                          </span>
                        </Typography>
                      </Stack>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Controller
                          name={`slots.${index}.is_active`}
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Switch
                                  checked={isActive}
                                  onChange={(e) => {
                                    const newValue = e.target.checked
                                      ? { id: 1, label: 'Active' }
                                      : { id: 0, label: 'Inactive' };
                                    field.onChange(newValue);
                                  }}
                                  color="primary"
                                  size="medium"
                                />
                              }
                              label={isActive ? 'Show' : 'Hide'}
                              labelPlacement="start"
                              sx={{ ml: 0, mr: 0 }}
                            />
                          )}
                        />

                        {fields.length > 1 && (
                          <IconButton
                            onClick={() => handleRemoveSlot(index)}
                            size="small"
                            sx={{ ml: 1 }}
                          >
                            <Iconify icon="akar-icons:cross" width={16} />
                          </IconButton>
                        )}
                        {isExpanded ? (
                          <KeyboardArrowUp
                            onClick={() => toggleSlotExpansion(index)}
                            sx={{ cursor: 'pointer', flexGrow: 1 }}
                            fontSize="small"
                          />
                        ) : (
                          <KeyboardArrowDown
                            onClick={() => toggleSlotExpansion(index)}
                            sx={{ cursor: 'pointer', flexGrow: 1 }}
                            fontSize="small"
                          />
                        )}
                      </Stack>
                    </Stack>
                  </DialogTitle>

                  {backendErrors[index] && (
                    <Box sx={{ px: 2, pb: 2 }}>
                      <Alert severity="error" sx={{ width: '100%' }}>
                        {backendErrors[index]}
                      </Alert>
                    </Box>
                  )}
                  <Collapse in={isExpanded}>
                    <Box sx={{ px: 2, pb: 2, display: 'flex' }}>
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={12}>
                          <RHFTextField
                            fullWidth
                            name={`slots.${index}.slot_name`}
                            label="Slot Name"
                            required
                          />
                        </Grid>
                        <Grid item xs={12} md={12}>
                          <RHFDatePicker name={`slots.${index}.date`} label="Date" required />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <RHFTimePicker
                            name={`slots.${index}.start_time`}
                            label="Start Time"
                            required
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <RHFTimePicker
                            name={`slots.${index}.end_time`}
                            minTime={dayjs(watch(`slots.${index}.start_time`)).format('HH:mm:ss')}
                            label="End Time"
                            required
                          />
                        </Grid>
                        <Grid item xs={12} md={12}>
                          <Typography variant="body2">
                            Slot Booking Availability Duration
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <RHFDateTimePickerEnhanced
                            name={`slots.${index}.booking_start_date_time`}
                            label="Availability Start Date"
                            maxDate={dayjs(watch(`slots.${index}.date`))}
                            required
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <RHFDateTimePickerEnhanced
                            name={`slots.${index}.booking_end_date_time`}
                            label="Availability End Date"
                            minDate={dayjs(watch(`slots.${index}.booking_start_date_time`))}
                            maxDate={dayjs(watch(`slots.${index}.date`))}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <RHFTextField
                            fullWidth
                            rows={4}
                            name={`slots.${index}.description`}
                            label="Description"
                            multiline
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <RHFTextField
                            fullWidth
                            name={`slots.${index}.price`}
                            label="Price"
                            type="number"
                            InputProps={{
                              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <RHFTextField
                            fullWidth
                            name={`slots.${index}.special_price`}
                            type="number"
                            label="Special Price"
                            InputProps={{
                              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <RHFAutocomplete
                            fullWidth
                            name={`slots.${index}.status`}
                            label="Slot Status"
                            options={slotStatusOptions}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            getOptionLabel={(option: any) => option.label}
                            required
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  </Collapse>
                </Box>
              );
            })}

            <Box sx={{ display: 'flex', justifyContent: 'flex-start', m: 1 }}>
              <Button
                onClick={handleAddSlot}
                variant="outlined"
                sx={{ textTransform: 'none' }}
                startIcon={<AddCircleOutline />}
              >
                Add Slot
              </Button>
            </Box>
          </>
        ) : (
          <Box>
            <Box sx={{ mb: 2 }}>
              <Grid container spacing={3} sx={{ p: 1 }}>
                <Grid item xs={12}>
                  <RHFTextField fullWidth name="slot_name" label="Slot Name" required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFAutocomplete
                    fullWidth
                    name="amenities_id"
                    label="Amenity Name"
                    options={amenitiesList}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    getOptionLabel={(option: any) => `${option.label}`}
                    onChange={(_event, newValue: any) =>
                      setValue('amenities_id', newValue || null, { shouldValidate: true })
                    }
                    renderOption={(props, option) => (
                      <li {...props} key={option.id}>
                        {`${option.label} `}
                      </li>
                    )}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFDatePicker name="date" label="Date" required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFTimePicker name="start_time" label="Start Time" required />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFTimePicker name="end_time" label="End Time" required />
                </Grid>
                <Grid item xs={12} md={12}>
                  <Typography variant="body2">Slot Booking Availability Duration</Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFDateTimePickerEnhanced
                    name="booking_start_date_time"
                    label="Availability Start Date"
                    maxDate={dayjs(watch('date' as any))}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFDateTimePickerEnhanced
                    name="booking_end_date_time"
                    label="Availability End Date"
                    minDate={dayjs(watch('booking_start_date_time' as any))}
                    maxDate={dayjs(watch(`date` as any))}
                  />
                </Grid>
                <Grid item xs={12} md={12}>
                  <RHFTextField
                    fullWidth
                    rows={4}
                    name="description"
                    label="Description"
                    multiline
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFTextField fullWidth name="price" label="Price" type="number" />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFTextField
                    fullWidth
                    name="special_price"
                    type="number"
                    label="Special Price"
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFAutocomplete
                    fullWidth
                    name="status"
                    label="Slot Status"
                    options={slotStatusOptions}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    getOptionLabel={(option: any) => option.label}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <RHFAutocomplete
                    fullWidth
                    name="is_active"
                    label="Status"
                    options={statusOptions}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    getOptionLabel={(option: any) => option.label}
                    required
                  />
                </Grid>
              </Grid>
            </Box>
          </Box>
        )}

        <Stack direction="row" gap="15px" justifyContent="end" mt="15px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Amenity Slot' : 'Update Amenity Slot'}
          </Button>
          <Button variant="outlined" onClick={() => openAmenitySlotForm.onFalse()}>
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

export default CreateAmenitySlots;
