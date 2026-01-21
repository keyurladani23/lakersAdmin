import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';

import { fetchEventListApi } from 'src/api/event';
import { fetchSubMemberListApi } from 'src/api/event-booking';
import {
  fetchMemberListApi,
  addEventAttendanceApi,
  updateEventAttendanceApi,
  getEventAttendanceByIdApi,
} from 'src/api/event-attendance';

import { Box, Grid, Stack, Button, Typography } from '@mui/material';

import { FORM_VALIDATION } from 'src/utils/constants';

import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import FormProvider, {
  RHFCheckbox,
  RHFTextField,
  RHFRadioGroup,
  RHFAutocomplete,
} from 'src/components/hook-form';

interface Type {
  formType: string;
  fetchEventAttendanceList: any;
  openEventAttendanceForm: any;
  setFormType: any;
  editEventAttendanceRowId: any;
}

const statusOptions = [
  { id: '1', label: 'In' },
  { id: '0', label: 'Out' },
];

const CreateEventAttendance = ({
  formType,
  setFormType,
  fetchEventAttendanceList,
  openEventAttendanceForm,
  editEventAttendanceRowId,
}: Type) => {
  const [memberList, setMemberList] = useState<any>([]);
  const [eventList, setEventList] = useState<any>([]);
  const [selectedMember, setSelectedMember] = useState<any>([]);
  const [submemberList, setSubmemberList] = useState<any>([]);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [, setIsGuest] = useState(false);

  const schema = yup.object().shape({
    event_id: yup.object().nullable().required(FORM_VALIDATION?.REQUIRED?.EVENT?.EVENT_NAME),
    member_id: yup.object().nullable(),
    submember_id: yup.array().of(yup.mixed()).nullable(),
    is_guest: yup.string(),
    last_in: yup.mixed().nullable(),
    last_out: yup.mixed().nullable(),
    members: yup.array().of(yup.mixed()),
    member_only: yup.string().required(),
    status: yup.object().nullable().required('Status is required'),
    head_member_selected: yup.boolean(),
    selected_submember_ids: yup.array().of(yup.mixed()),
  });

  interface EventAttendanceFormValues {
    member_id: any | null;
    submember_id: any[];
    is_guest: string;
    last_in: any | null;
    last_out: any | null;
    event_id: any | null;
    members: any[];
    member_only: string;
    status: any | null;
    head_member_selected: boolean;
    selected_submember_ids: string[];
  }

  const defaultValues: EventAttendanceFormValues = {
    member_id: null,
    submember_id: [],
    is_guest: '',
    last_in: null,
    last_out: null,
    event_id: null,
    members: [],
    member_only: '1',
    status: { id: '1', label: 'In' },
    head_member_selected: false,
    selected_submember_ids: [],
  };

  const methods = useForm<any>({
    resolver: yupResolver(schema),
    defaultValues,
    context: { formType },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    watch,
    reset,
  } = methods;

  const onSubmit = handleSubmit(async (data: any) => {
    const submemberIds =
      data.member_only === '1'
        ? submemberList
            .filter((sub: any) => data[`submember_checkbox_${sub?.id}`] === true)
            .map((sub: any) => sub.id)
        : [];

    const eventAttendanceData = {
      event_id: data?.event_id?.id,
      member_id:
        data?.member_only === '1' && data?.head_member_selected ? data?.member_id?.id : null,
      submember_id: submemberIds || [],
      is_guest: data?.member_only === '0' ? data?.is_guest : null,
      last_in: data?.last_in,
      last_out: data?.last_out,
      status: data?.status?.id,
      ...(formType === 'edit' && { id: editEventAttendanceRowId }),
    };

    if (formType !== 'edit') {
      const response = await addEventAttendanceApi({ eventAttendanceData });
      if (response?.status === 200) {
        fetchEventAttendanceList({});
        openEventAttendanceForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const response = await updateEventAttendanceApi({ eventAttendanceData });
      if (response?.status === 200) {
        fetchEventAttendanceList({});
        openEventAttendanceForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  const fetchMemberListData = useCallback(async () => {
    const response = await fetchMemberListApi({
      filters: { is_active: '1' },
      sortBy: [{ id: 'first_name', value: 'asc' }],
    });
    if (response?.status === 200) {
      const members = response?.data?.data?.rows?.map((data: any) => ({
        label: `${data?.first_name || ''} ${data?.middle_name || ''} ${
          data?.surname || ''
        } ${data?.member_number ? `(${data?.member_number})` : ''}`.trim(),
        first_name: data?.first_name,
        last_name: data?.surname,
        phone_no: data?.mobile_number,
        email: data?.email,
        id: data?.id,
      }));
      setMemberList(members);
    }
  }, []);

  const fetchSubmemberListData = useCallback(async (id: any, event_id: any) => {
    const response = await fetchSubMemberListApi({ data: { parent_id: id, event_id } });
    if (response.status === 200) {
      const allMembers = response?.data?.data || [];
      const actualSubmembers = allMembers.filter((member: any) => member.id !== id);
      const subMembersList = actualSubmembers.map((ad: any) => ({
        id: ad.id,
        label: `${ad.first_name} ${ad.middle_name} ${ad.surname}`,
      }));
      setSubmemberList(subMembersList);
    }
  }, []);

  const fetchEventListData = useCallback(async () => {
    const response = await fetchEventListApi({});
    if (response.status === 200) {
      setEventList(response?.data?.data?.rows);
    }
  }, []);

  const fetchEventAttendanceDetailsById = useCallback(async () => {
    if (!editEventAttendanceRowId || formType !== 'edit') return;

    const response = await getEventAttendanceByIdApi({ id: editEventAttendanceRowId });
    if (response?.status === 200) {
      const eventData = response.data.data;

      setIsGuest(!!eventData?.is_guest);

      if (eventData?.is_guest) {
        setValue('member_only', '0');
        setValue('is_guest', eventData?.is_guest);
      } else {
        setValue('member_only', '1');
      }

      const findEvent = eventList?.find((event: any) => event.id === eventData?.event?.id);
      if (findEvent) {
        setValue('event_id', findEvent);
        setSelectedEvent(findEvent);
      }

      if (!eventData?.is_guest && eventData?.head_member) {
        const findMember = memberList?.find(
          (member: any) => member.id === eventData?.head_member?.id
        );
        if (findMember) {
          setValue('member_id', findMember);
          setSelectedMember(findMember);
          setValue('head_member_selected', !!eventData?.head_member_attending);

          // Fetch submember list and then set checkbox values
          if (findMember && findEvent) {
            const subResponse = await fetchSubMemberListApi({
              data: { parent_id: findMember.id, event_id: findEvent.id },
            });
            if (subResponse.status === 200) {
              const allMembers = subResponse?.data?.data || [];
              const actualSubmembers = allMembers.filter(
                (member: any) => member.id !== findMember.id
              );
              const subMembersList = actualSubmembers.map((ad: any) => ({
                id: ad.id,
                label: `${ad.first_name} ${ad.middle_name} ${ad.surname}`,
              }));
              setSubmemberList(subMembersList);

              // Set checkbox values after submember list is populated
              if (eventData?.submembers && Array.isArray(eventData.submembers)) {
                const attendingIds = eventData.submembers
                  .filter((sub: any) => sub?.is_attending)
                  .map((sub: any) => sub?.id);

                setValue('selected_submember_ids', attendingIds);

                // Set individual checkbox values for each submember
                subMembersList.forEach((sub: any) => {
                  const isAttending = attendingIds.includes(sub.id);
                  setValue(`submember_checkbox_${sub.id}`, isAttending);
                });
              }
            }
          }
        }
      }

      setValue('last_in', eventData.last_in);
      setValue('last_out', eventData.last_out);

      const status: any = statusOptions?.find(
        (statusOption: any) => statusOption.id === eventData?.status?.toString()
      );
      if (status) setValue('status', status);
    }
  }, [editEventAttendanceRowId, eventList, memberList, formType, setValue]);

  useEffect(() => {
    fetchMemberListData();
    fetchEventListData();
  }, [fetchMemberListData, fetchEventListData]);

  useEffect(() => {
    if (formType === 'add') {
      reset(defaultValues);
      setSelectedEvent(null);
      setSelectedMember(null);
      setSubmemberList([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formType, reset]);

  useEffect(() => {
    if (formType === 'edit' && eventList.length > 0 && memberList.length > 0) {
      fetchEventAttendanceDetailsById();
    }
  }, [formType, eventList, memberList, fetchEventAttendanceDetailsById]);

  const selectedSubmemberIds = watch('selected_submember_ids') || [];
  const headMemberSelected = watch('head_member_selected');

  return (
    <FormProvider methods={methods} onSubmit={onSubmit}>
      <Grid container spacing={3} sx={{ p: 1 }}>
        {/* Event Selection */}
        <Grid item xs={12} md={12}>
          <RHFAutocomplete
            fullWidth
            name="event_id"
            label="Select Event"
            options={eventList}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            getOptionLabel={(option: any) => option?.title || ''}
            onChange={(_event, newValue: any) => {
              setValue('event_id', newValue || null, { shouldValidate: true });
              setValue('member_id', null);
              setValue('selected_submember_ids', []);
              setValue('head_member_selected', false);
              setSubmemberList([]);
              setSelectedEvent(newValue);
              setSelectedMember(null);
            }}
            renderOption={(props, option) => <li {...props}>{option.title}</li>}
            required
          />
        </Grid>

        {/* Member / Non-Member Selection */}
        <Grid item xs={12} md={12}>
          <Grid ml={1} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box>
              <Typography sx={{ opacity: formType === 'edit' ? 0.5 : 1 }}>For :</Typography>
            </Box>
            <RHFRadioGroup
              row
              disabled={formType === 'edit'}
              name="member_only"
              spacing={2}
              options={[
                { label: 'Member Only', value: '1' },
                { label: 'Non Member', value: '0' },
              ]}
              onChange={(_event: React.ChangeEvent<HTMLInputElement>, value: string) => {
                setValue('member_only', value);
                setValue('member_id', null);
                setValue('selected_submember_ids', []);
                setValue('head_member_selected', false);
                setValue('is_guest', '');
                setSelectedMember(null);
                setSubmemberList([]);
              }}
            />
          </Grid>
        </Grid>

        {/* If Member Only */}
        {String(watch('member_only')) === '1' ? (
          <>
            {/* Head Member Selection */}
            <Grid item xs={12} md={12}>
              <RHFAutocomplete
                fullWidth
                name="member_id"
                label="Head Member"
                disabled={!selectedEvent}
                options={memberList}
                isOptionEqualToValue={(option, value) => option?.id === value?.id}
                getOptionLabel={(option: any) => option?.label || ''}
                onChange={async (_event, newValue: any) => {
                  setValue('member_id', newValue || null, { shouldValidate: true });
                  setValue('selected_submember_ids', []);
                  setValue('head_member_selected', false);
                  setSelectedMember(newValue);
                  setValue('members', []);
                  if (newValue && selectedEvent) {
                    await fetchSubmemberListData(newValue?.id, selectedEvent?.id);
                  } else {
                    setSubmemberList([]);
                  }
                }}
                renderOption={(props, option) => <li {...props}>{option.label}</li>}
                required
              />
            </Grid>

            {selectedMember && (
              <Grid item xs={12} md={12}>
                <Typography variant="subtitle2" sx={{ mb: 1, ml: 1 }}>
                  Select Members:
                </Typography>
                <Grid ml={1} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {/* Head Member Checkbox */}
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <RHFCheckbox
                      name="head_member_selected"
                      label={`${selectedMember.label} (Head Member)`}
                      checked={headMemberSelected}
                      onChange={(
                        _event: React.SyntheticEvent<Element, Event>,
                        checked: boolean
                      ) => {
                        setValue('head_member_selected', checked, {
                          shouldValidate: true,
                        });
                      }}
                    />
                  </Box>
                  {/* Submembers */}
                  {submemberList.map((sub: any) => {
                    const isChecked =
                      watch(`submember_checkbox_${sub.id}`) ||
                      selectedSubmemberIds.includes(sub.id);
                    return (
                      <Box key={sub.id} sx={{ display: 'flex', alignItems: 'center' }}>
                        <RHFCheckbox
                          name={`submember_checkbox_${sub.id}`}
                          label={sub.label}
                          checked={isChecked}
                          onChange={(
                            _event: React.SyntheticEvent<Element, Event>,
                            checked: boolean
                          ) => {
                            const currentIds = watch('selected_submember_ids') || [];
                            let newIds: any[];
                            if (checked) {
                              newIds = [...currentIds, sub.id];
                            } else {
                              newIds = currentIds.filter((id: string) => id !== sub.id);
                            }
                            setValue('selected_submember_ids', newIds, {
                              shouldValidate: true,
                            });
                            setValue(`submember_checkbox_${sub.id}`, checked);
                          }}
                        />
                      </Box>
                    );
                  })}
                </Grid>
              </Grid>
            )}
          </>
        ) : (
          <Grid item xs={12} md={12}>
            <RHFTextField name="is_guest" label="Guest Number" />
          </Grid>
        )}

        {/* Dates */}
        <Grid item xs={12} md={6}>
          <RHFDatePicker fullWidth name="last_in" label="Last In" />
        </Grid>
        <Grid item xs={12} md={6}>
          <RHFDatePicker fullWidth name="last_out" label="Last Out" />
        </Grid>

        <Grid item xs={12} md={6}>
          <RHFAutocomplete
            fullWidth
            name="status"
            label="Status"
            options={statusOptions}
            isOptionEqualToValue={(option, value) => {
              if (!option || !value) return false;
              return option.id === value.id;
            }}
            getOptionLabel={(option: any) => {
              if (!option) return '';
              return option.label || '';
            }}
            onChange={(_event, newValue: any) => {
              setValue('status', newValue, { shouldValidate: true });
            }}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {option.label || 'Unknown Status'}
              </li>
            )}
            required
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
          {formType === 'add' ? 'Add Event Attendance' : 'Edit Event Attendance'}
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            openEventAttendanceForm.onFalse();
            setFormType('');
            reset(defaultValues);
            setSelectedEvent(null);
            setSelectedMember(null);
            setSubmemberList([]);
          }}
        >
          Cancel
        </Button>
      </Stack>
    </FormProvider>
  );
};

export default CreateEventAttendance;
