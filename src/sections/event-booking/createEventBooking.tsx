import * as yup from 'yup';
import { enqueueSnackbar } from 'notistack';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import {
  fetchEventListApi,
  addEventBookingApi,
  fetchMemberListApi,
  fetchSubMemberListApi,
} from 'src/api/event-booking';

import { Grid, Stack, Button, Typography, InputAdornment } from '@mui/material';

import { FORM_VALIDATION } from 'src/utils/constants';

import { RHMultiSelect } from 'src/components/hook-form/rhf-multiautocomplete';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

interface Type {
  formType: string;
  fetchEventBookingList: any;
  openEventBookingForm: any;
  setFormType: any;
}

const CreateEventBooking = ({
  formType,
  setFormType,
  fetchEventBookingList,
  openEventBookingForm,
}: Type) => {
  const [memberList, setMemberList] = useState<any>([]);
  const [eventList, setEventList] = useState<any>([]);
  const [selectedMember, setSelectedMember] = useState<any>(null);

  const [submemberList, setSubmemberList] = useState<any>([]);
  // const [setIdMember] = useState();
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  // const memberValidationSchema = yup.object().shape({
  //   first_name: yup.string().required('First name is required'),
  //   surname: yup.string().required('Surname is required!'),
  //   mobile_number: yup
  //     .string()
  //     .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
  //     .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.MOBILE_NUMBER)
  //     .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.MOBILE_NUMBER),
  //   parent_id: yup.object().nullable().required('Submember is required!'),
  // });

  // const validationSchema = yup.object().shape({
  //   event_id: yup.object().required(FORM_VALIDATION?.REQUIRED?.EVENT?.EVENT_NAME),
  //   note: yup.string().required(FORM_VALIDATION?.REQUIRED?.NOTE),
  //   total_amount: yup.string().required(FORM_VALIDATION?.REQUIRED?.EVENT?.TOTAL_AMOUNT),
  //   member_id: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER),
  // });

  const schema = yup.lazy((values: any) => {
    const isMemberOnly = values?.event_id?.member_only === 1;
    const isGuestAllowed = values?.event_id?.is_allow_guest_booking === 1;
    const isMemberOnlyWithGuest = isMemberOnly && isGuestAllowed;

    return yup.object().shape({
      event_id: yup.object().required(FORM_VALIDATION?.REQUIRED?.EVENT?.EVENT_NAME),
      // note: yup.string().required(FORM_VALIDATION?.REQUIRED?.NOTE),
      total_amount: yup.string().required(FORM_VALIDATION?.REQUIRED?.EVENT?.TOTAL_AMOUNT),
      total_event_amount: yup.string().nullable(),
      no_of_bookings: yup
        .string()
        .nullable()
        .when([], {
          is: () => !isMemberOnly,
          // eslint-disable-next-line @typescript-eslint/no-shadow
          then: (schema) => schema.required(FORM_VALIDATION?.REQUIRED?.TOTAL_MEMBERS),
          // eslint-disable-next-line @typescript-eslint/no-shadow
          otherwise: (schema) => schema.nullable(),
        }),
      member_id: yup
        .object()
        .nullable()
        .when([], {
          is: () => isMemberOnly,
          // eslint-disable-next-line @typescript-eslint/no-shadow
          then: (schema) => schema.required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER),
          // eslint-disable-next-line @typescript-eslint/no-shadow
          otherwise: (schema) => schema.nullable(),
        }),
      members: yup
        .array()
        .of(
          yup.object().shape({
            id: yup.number().required(),
            label: yup.string().required(),
          })
        )
        .when([], {
          is: () => isMemberOnly && !isGuestAllowed,
          // eslint-disable-next-line @typescript-eslint/no-shadow
          then: (schema) => schema.min(1, 'At least one member is required'),
          // eslint-disable-next-line @typescript-eslint/no-shadow
          otherwise: (schema) =>
            isMemberOnlyWithGuest
              ? yup.array().test(
                  'members-or-guests',
                  'Either members or guests is required',
                  // eslint-disable-next-line func-names
                  function (value) {
                    // eslint-disable-next-line react/no-this-in-sfc
                    const { no_of_guests } = this.parent;
                    const hasMembers = value && value.length > 0;
                    const hasGuests = no_of_guests && parseInt(no_of_guests, 10) > 0;
                    return hasMembers || hasGuests;
                  }
                )
              : schema.strip(),
        }),
      no_of_guests: yup
        .string()
        .nullable()
        .when([], {
          is: () => isMemberOnlyWithGuest,
          // eslint-disable-next-line @typescript-eslint/no-shadow
          then: (schema) =>
            schema.test(
              'members-or-guests',
              'Either members or guests is required',
              // eslint-disable-next-line func-names
              function (value) {
                // eslint-disable-next-line react/no-this-in-sfc
                const { members } = this.parent;
                const hasMembers = members && members.length > 0;
                const hasGuests = value && parseInt(value, 10) > 0;
                return hasMembers || hasGuests;
              }
            ),
          // eslint-disable-next-line @typescript-eslint/no-shadow
          otherwise: (schema) => schema.nullable(),
        }),
    });
  });

  // Form defaultValues
  const defaultValues = {
    member_id: null,
    event_id: null,
    // note: '',
    total_amount: 0,
    total_event_amount: 0,
    no_of_bookings: '',
    no_of_guests: '',
    members: [],
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(schema),
    defaultValues,
    context: { formType },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    control,
    watch,
    trigger,
  } = methods;

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    const MemberList = data?.members?.map((ad: any) => ad.id) || [];
    const eventBookingData = {
      event_id: data?.event_id?.id,
      member_id: data?.member_id?.id ?? null,
      total_amount: data?.total_event_amount,
      no_of_bookings: MemberList?.length ? MemberList?.length : data?.no_of_bookings,
      no_of_guests: data?.no_of_guests,
      members: MemberList,
      order_transactions: {
        first_name: data.member_id?.first_name,
        last_name: data.member_id?.last_name,
        phone_no: data.member_id?.phone_no,
        email: data.member_id?.email,
      },
    };

    if (formType !== 'edit') {
      const response = await addEventBookingApi({ eventBookingData });

      if (response?.status === 200) {
        fetchEventBookingList({});
        openEventBookingForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // fetch Member List
  const fetchMemberListData = useCallback(async () => {
    const response = await fetchMemberListApi({
      filters: {
        is_active: '1',
      },
      sortBy: [{ id: 'first_name', value: 'asc' }],
    });
    // if (response.status === 200) {
    //   setMemberList(response?.data?.data?.rows);
    // }
    if (response?.status === 200) {
      const members = response?.data?.data?.rows?.map((data: any) => ({
        label:
          `${data?.first_name || ''} ${data?.middle_name || ''} ${data?.surname || ''} ${data?.member_number ? `(${data?.member_number})` : ''}`.trim(),
        first_name: data?.first_name,
        last_name: data?.surname,
        phone_no: data?.mobile_number,
        email: data?.email,
        id: data?.id,
      }));
      setMemberList(members);
    }
  }, []);

  // fetch sub Member List
  const fetchSubmemberListData = async (id: any, event_id: any) => {
    const response = await fetchSubMemberListApi({
      data: { parent_id: id, event_id },
    });
    if (response.status === 200) {
      const subMembersList = response?.data?.data?.map((ad: any) => ({
        id: ad.id,
        label: `${ad.first_name} ${ad.middle_name} ${ad.surname}`,
      }));
      setSubmemberList(subMembersList);
    }
  };

  // fetch Event List
  const fetchEventListData = async () => {
    const data = {
      filters: {
        is_online_booking_available: 1,
      },
      sortBy: [{ id: 'title', value: 'asc' }],
    };
    const response = await fetchEventListApi({ data });
    if (response.status === 200) {
      setEventList(response?.data?.data?.rows);
    }
  };

  useEffect(() => {
    fetchMemberListData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchEventListData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bookingAmount = useWatch({ name: 'total_amount', control });
  const membersList = useWatch({ name: 'members', control });
  const totalMember = useWatch({ name: 'no_of_bookings', control });
  const totalGuest = useWatch({ name: 'no_of_guests', control });
  const headMember = useWatch({ name: 'member_id', control });

  useEffect(() => {
    if (!selectedEvent) return;

    const amount = Number(bookingAmount) || 0;
    const amountPerGuest = Number(selectedEvent?.guest_price) || 0;

    const hasMembers = Array.isArray(membersList) && membersList.length > 0;
    const hasTotalMember = totalMember && parseInt(totalMember, 10) > 0;
    const hasGuests = totalGuest && parseInt(totalGuest, 10) > 0;

    if (!hasMembers && !hasTotalMember && !hasGuests) {
      setValue('total_event_amount', 0, {
        shouldValidate: true,
        shouldDirty: true,
      });
      return;
    }

    let memberCount = 0;

    if (hasMembers) {
      memberCount = membersList.length;
    } else if (hasTotalMember) {
      memberCount = parseInt(totalMember, 10);
    }

    const guestCount = parseInt(totalGuest, 10) || 0;
    const totalMemberAmount = amount * memberCount;
    const totalGuestAmount = amountPerGuest * guestCount;
    const total = totalMemberAmount + totalGuestAmount;

    setValue('total_event_amount', total || 0, {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [bookingAmount, membersList, totalMember, selectedEvent, setValue, headMember, totalGuest]);

  const isMemberOnlyWithGuest =
    selectedEvent?.member_only === 1 && selectedEvent?.is_allow_guest_booking === 1;

  return (
    <FormProvider methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3} sx={{ p: 1 }}>
        {/* <Grid item xs={12}>
          <RHFCheckbox
            name="is_guest_customer"
            onValChange={handleCheckboxChange}
            checked={showSubmember}
            label="Is Guest Customer"
          />
        </Grid> */}

        <Grid item xs={12} md={6}>
          <RHFAutocomplete
            fullWidth
            name="event_id"
            label="Select Event"
            options={eventList}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            getOptionLabel={(option: any) => `${option.title}`}
            onChange={async (_event, newValue: any) => {
              setValue('event_id', newValue || null, { shouldValidate: true });
              setValue('total_amount', newValue?.booking_amount || 0);
              setValue('total_event_amount', 0);
              setSubmemberList([]);
              setValue('member_id', null);
              setValue('members', []);
              setValue('no_of_bookings', '');
              setValue('no_of_guests', '');
              setSelectedEvent(newValue);
              await trigger(['members', 'no_of_guests']);
            }}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {`${option.title}`}
              </li>
            )}
            required
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <RHFAutocomplete
            fullWidth
            name="member_id"
            label="Head Member"
            disabled={!selectedEvent && true}
            options={memberList}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            getOptionLabel={(option: any) => option?.label || ''}
            onChange={async (_event, newValue: any) => {
              setValue('member_id', newValue || null, { shouldValidate: true });
              fetchSubmemberListData(newValue?.id, selectedEvent?.id);
              setSelectedMember(newValue);
              setValue('members', []);
            }}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {option.label}
              </li>
            )}
            required={selectedEvent?.member_only === 1}
          />
        </Grid>
        {/* <Grid item xs={12} md={12}>
          <RHFTextField fullWidth name="note" label="Note" rows={4} multiline required />
        </Grid> */}

        <Grid item xs={12} md={6}>
          <RHFTextField
            fullWidth
            name="total_amount"
            label="Event Amount"
            required
            InputProps={{
              readOnly: true,
              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
            }}
          />
        </Grid>

        {selectedEvent?.member_only === 0 && (
          <Grid item xs={12} md={6}>
            <RHFTextField
              fullWidth
              type="number"
              name="no_of_bookings"
              label="Total Members"
              required
            />
          </Grid>
        )}
        <Grid item xs={12} md={6}>
          <RHFTextField
            fullWidth
            name="total_event_amount"
            label="Total Event Amount"
            required
            InputProps={{
              readOnly: true,
              startAdornment: <InputAdornment position="start">₹</InputAdornment>,
            }}
          />
        </Grid>
        {selectedEvent?.member_only === 1 && submemberList.length > 0 && (
          <Grid item xs={12} md={12}>
            <RHMultiSelect
              fullWidth
              name="members"
              required={!isMemberOnlyWithGuest}
              label="Members"
              options={submemberList}
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.title || option?.label}
              onChange={(_event, newValue: any) => {
                setValue('members', newValue || [], { shouldValidate: true });
                trigger('no_of_guests');
              }}
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
        )}
        {watch('member_id') && submemberList.length === 0 && selectedEvent?.member_only === 1 && (
          <Grid item>
            <Typography variant="body1" fontWeight="bold">
              {selectedMember
                ? `${selectedMember.first_name ?? ''} ${selectedMember.last_name ?? ''} and their family members have successfully booked for this event.`
                : 'The selected head member has no available child members for booking.'}
            </Typography>
          </Grid>
        )}

        {selectedEvent?.member_only === 1 && selectedEvent?.is_allow_guest_booking === 1 && (
          <Grid item xs={12} md={6}>
            <RHFTextField
              fullWidth
              type="number"
              name="no_of_guests"
              label="Total Member Guests"
              onChange={(e) => {
                const { value } = e.target;
                setValue('no_of_guests', value, { shouldValidate: true });
                trigger('members');
              }}
            />
          </Grid>
        )}
      </Grid>
      <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
        <Button
          variant="contained"
          sx={{ bgcolor: '#255DA7' }}
          type="submit"
          disabled={isSubmitting}
        >
          {formType === 'add' ? 'Add Event Booking' : 'Edit Event Booking'}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            openEventBookingForm.onFalse();
            setFormType('');
          }}
        >
          Cancel
        </Button>
      </Stack>
    </FormProvider>
  );
};
export default CreateEventBooking;
