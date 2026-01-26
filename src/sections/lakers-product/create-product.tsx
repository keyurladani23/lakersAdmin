import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useCallback } from 'react';
import { Grid, Stack, Button } from '@mui/material';


import { FORM_VALIDATION } from 'src/utils/constants';

import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import { addProductCategoryApi, getProductCategoryApi, updateProductCategoryApi } from 'src/api/product-category';
import { addProductApi, getProductApi, updateProductApi } from 'src/api/product';

interface Type {
    formType: string;
    fetchProductList: any;
    openProductForm: any;
    editProductRowId: string | number | any;
}

const statusOptions = [
    { id: '1', label: 'Active' },
    { id: '0', label: 'Inactive' },
];
const CreateProduct = ({ formType, fetchProductList, openProductForm, editProductRowId }: Type) => {
    const { enqueueSnackbar } = useSnackbar();

    const validationSchema = yup.object().shape({
        name: yup.string().required("Product name is required!"),
        code: yup.string().required("Product code is required!"),
        materials: yup.string().optional(),
        finish: yup.string().optional(),
        thickness: yup.string().optional(),
        size: yup.string().optional(),
        price: yup.string().optional(),
        description: yup.string().optional(),
        status: yup
            .object()
            .transform((value) => (value === '' ? null : value))
            .required(FORM_VALIDATION?.REQUIRED?.STATUS),
    });

    const defaultValues = {
        name: '',
        code: '',
        materials: '',
        finish: '',
        size: '',
        thickness: '',
        price: '',
        description: "",
        status: 1,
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
            const response = await addProductApi({ data });
            if (response?.status === 200) {
                fetchProductList();
                openProductForm.onFalse();
                enqueueSnackbar(response?.data?.message, { variant: 'success' });
            } else {
                enqueueSnackbar(response?.data?.message, { variant: 'error' });
            }
        } else {
            const updateData = {
                ...data,
            }
            const response = await updateProductApi({ updateData });
            if (response?.status === 200) {
                fetchProductList();
                openProductForm.onFalse();
                enqueueSnackbar(response?.data?.message, { variant: 'success' });
            } else {
                enqueueSnackbar(response?.data?.message, { variant: 'error' });
            }
        }
    });

    const fetchProductById = useCallback(async () => {
        const response = await getProductApi({ id: editProductRowId });
        if (response?.status === 200) {
            reset(response?.data?.data)
            const status = response?.data?.data?.status === 1 ? { id: 1, label: 'Active' } : { id: 0, label: 'Inactive' }

            setValue("status", status)
        }
    }, [editProductRowId, setValue]);

    useEffect(() => {
        if (editProductRowId && formType === 'edit') {
            fetchProductById();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editProductRowId, formType]);

    return (
        <>
            <FormProvider methods={methods} onSubmit={onSubmit}>
                <Grid container spacing={3} sx={{ p: 1 }}>
                    <Grid item xs={12} md={12}>
                        <RHFTextField fullWidth name="name" label="Product Name" required />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="code" label="Product Code" required />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="materials" label="Product Materials"  />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="finish" label="Product Finish"  />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="size" label="Product Size"  />
                    </Grid> <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="thickness" label="Product  Thickness"  />
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <RHFTextField fullWidth name="price" label="Product Price"  />
                    </Grid>
                    <Grid item xs={12} md={12}>
                        <RHFTextField fullWidth multiline rows={4} name="description" label="Product Description"  />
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
                        {formType === 'add' ? 'Add Product' : 'Edit Product'}
                    </Button>
                    <Button variant="outlined" onClick={() => openProductForm.onFalse()}>
                        Cancel
                    </Button>
                </Stack>
            </FormProvider>
        </>
    );
};

export default CreateProduct;
