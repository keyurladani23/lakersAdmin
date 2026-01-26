import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useCallback } from 'react';
import { Grid, Stack, Button } from '@mui/material';


import { FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import { addProductCategoryApi, getProductCategoryApi, updateProductCategoryApi } from 'src/api/product-category';

interface Type {
    formType: string;
    fetchProductCategoryList: any;
    openProductCategoryForm: any;
    editProductCategoryRowId: string | number | any;
}

const statusOptions = [
    { id: '1', label: 'Active' },
    { id: '0', label: 'Inactive' },
];
const CreateProductCategory = ({ formType, fetchProductCategoryList, openProductCategoryForm, editProductCategoryRowId }: Type) => {
    const { enqueueSnackbar } = useSnackbar();

    const validationSchema = yup.object().shape({
        name: yup.string().required(FORM_VALIDATION?.REQUIRED?.FIRST_NAME),
        materials: yup.string().optional(),
        finish: yup.string().optional(),
        size: yup.string().optional(),
        thickness: yup.string().optional(),
        description: yup.string().optional(),
        status: yup
            .object()
            .transform((value) => (value === '' ? null : value))
            .required(FORM_VALIDATION?.REQUIRED?.STATUS),
    });

    const defaultValues = {
        name: '',
        materials: '',
        finish: '',
        size: '',
        thickness: '',
        description: "",
        status: { id: 1, label: 'Active' },
    };

    const methods = useForm({
        // @ts-ignore
        resolver: yupResolver(validationSchema),
        defaultValues: defaultValues,
        context: { formType },
    });

    const {
        handleSubmit,
        formState: { isSubmitting },
        setValue,
        reset,
    } = methods;

    const onSubmit = handleSubmit(async (data: any) => {
        if (formType !== 'edit') {
            const response = await addProductCategoryApi({ data });
            if (response?.status === 200) {
                fetchProductCategoryList();
                openProductCategoryForm.onFalse();
                enqueueSnackbar(response?.data?.message, { variant: 'success' });
            } else {
                enqueueSnackbar(response?.data?.message, { variant: 'error' });
            }
        } else {
            const updateData = {
                ...data,
                status: data?.status?.id === "1" ? 1: 0
            }
            const response = await updateProductCategoryApi({ updateData });
            if (response?.status === 200) {
                fetchProductCategoryList();
                openProductCategoryForm.onFalse();
                enqueueSnackbar(response?.data?.message, { variant: 'success' });
            } else {
                enqueueSnackbar(response?.data?.message, { variant: 'error' });
            }
        }
    });

    const fetchProductCategoryById = useCallback(async () => {
        const response = await getProductCategoryApi({ id: editProductCategoryRowId });
        if (response?.status === 200) {
            reset(response?.data?.data)
            const status = response?.data?.data?.status === 1 ? { id: 1, label: 'Active' } : { id: 0, label: 'Inactive' }

            setValue("status", status)
        }
    }, [editProductCategoryRowId, setValue]);

    useEffect(() => {
        if (editProductCategoryRowId && formType === 'edit') {
            fetchProductCategoryById();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editProductCategoryRowId, formType]);

    return (
        <>
            <FormProvider methods={methods} onSubmit={onSubmit}>
                <Grid container spacing={3} sx={{ p: 1 }}>
                    <Grid item xs={12} md={12}>
                        <RHFTextField fullWidth name="name" label="Product Category Name" required />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="materials" label="Product Category Materials" required />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="finish" label="Product Category Finish" required />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="size" label="Product Category Size" required />
                    </Grid> <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="thickness" label="Product Category Thickness" required />
                    </Grid>
                    <Grid item xs={12} md={12}>
                        <RHFTextField fullWidth multiline rows={4} name="description" label="Product Category Description" required />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFAutocomplete
                            fullWidth
                            name="status"
                            label="Status"
                            options={statusOptions}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            getOptionLabel={(option: any) => option.label}
                            onChange={(event, newValue: any) =>
                                setValue('status', newValue || null, { shouldValidate: true })
                            }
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
                    // onClick={() => openAdddmin.onTrue()}
                    >
                        {formType === 'add' ? 'Add Product Category' : 'Edit Product Category'}
                    </Button>
                    <Button variant="outlined" onClick={() => openProductCategoryForm.onFalse()}>
                        Cancel
                    </Button>
                </Stack>
            </FormProvider>
        </>
    );
};

export default CreateProductCategory;
