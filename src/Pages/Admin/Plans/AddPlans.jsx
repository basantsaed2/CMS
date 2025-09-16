import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Add from '@/components/AddFieldSection';
import { ChevronLeft } from 'lucide-react';
import { usePost } from '@/Hooks/UsePost';
import { useChangeState } from '@/Hooks/useChangeState';

const AddPlans = ({lang}) => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    const { postData, loadingPost, response: postResponse } = usePost({ url: `${apiUrl}/api/admin/plans` });
    const { changeState, loadingChange, responseChange } = useChangeState();

    const location = useLocation();
    const navigate = useNavigate();
    const { state } = location;
    const initialItemData = state?.itemData || null;

    // Determine if we're in "edit" mode based on whether itemData is provided
    const isEditMode = !!initialItemData;
    const title = isEditMode ? 'Edit Plans' : 'Add Plans';

    // Define the fields for the form based on provided JSON structure
    const fields = [
        { name: 'name', type: 'input', placeholder: 'Plan Name' },
        { name: 'monthlyPrice',inputType:"number", type: 'input', placeholder: 'Monthly Price' },
        { name: 'quarterlyPrice',inputType:"number", type: 'input', placeholder: 'Quarterly Price' },
        { name: 'semiAnnuallyPrice',inputType:"number", type: 'input', placeholder: 'SemiAnnually Price' },
        { name: 'annuallyPrice', inputType:"number", type: 'input', placeholder: 'Annually Price' },
        { name: 'websiteLimit', inputType:"number", type: 'input', placeholder: 'Website Limit' },
    ];

    // State to manage form values
    const [values, setValues] = useState({});

    // Set initial values when itemData is provided
    useEffect(() => {
        if (initialItemData) {
            console.log('Initial Item Data:', initialItemData);
            setValues({
                id: initialItemData.id || '',
                name: initialItemData.name || '',
                monthlyPrice: initialItemData.monthlyPrice || 0,
                quarterlyPrice: initialItemData.quarterlyPrice || 0,
                semiAnnuallyPrice: initialItemData.semiAnnuallyPrice || 0,
                annuallyPrice: initialItemData.annuallyPrice || 0,
                websiteLimit: initialItemData.websiteLimit || 0,
            });
        }
    }, [initialItemData]);

    const handleChange = (lang,name, value) => {
        setValues((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        const data = {
            name: values.name || '',
            price_monthly: values.monthlyPrice || 0,
            price_quarterly: values.quarterlyPrice || 0,
            price_semi_annually: values.semiAnnuallyPrice || 0,
            price_annually: values.annuallyPrice || 0,
            website_limit: values.websiteLimit || 0,
        };
        if (isEditMode) {
            await changeState(
                `${apiUrl}/api/admin/plans/${values.id}`,
                'Plans Updated Successfully!',
                data
            );
        } else {
            await postData(data, 'Plans Added Successfully!');
        }
    };

    useEffect(() => {
        if ((!loadingChange && responseChange) || (!loadingPost && postResponse)) {
            navigate(-1);
        }
    }, [responseChange, postResponse, navigate]);

    const handleReset = () => {
        setValues(initialItemData ? {
            name: values.name || '',
            price_monthly: values.monthlyPrice || 0,
            price_quarterly: values.quarterlyPrice || 0,
            price_semi_annually: values.semiAnnuallyPrice || 0,
            price_annually: values.annuallyPrice || 0,
            website_limit: values.websiteLimit || 0,
        } : {});
    };

    const handleBack = () => {
        navigate(-1); // Navigate to the previous page
    };

    return (
        <div className="p-4">
            <div className="flex items-center mb-4">
                <button
                    type="button"
                    onClick={handleBack}
                    className="p-2 bg-white text-bg-primary rounded-md mr-3"
                >
                    <ChevronLeft className="h-6 w-6" />
                </button>
                <h2 className="text-2xl text-bg-primary font-bold">{title}</h2>
            </div>

            <div className="py-10 px-4 bg-white rounded-lg shadow-md">
                <Add
                    fields={fields}
                    lang={lang}
                    values={values}
                    onChange={handleChange}
                />
            </div>

            <div className="mt-6 flex justify-end gap-4">
                <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 bg-gray-300 text-black rounded-md hover:bg-gray-400"
                    disabled={loadingPost || loadingChange}
                >
                    Reset
                </button>
                <button
                    type="button"
                    onClick={handleSubmit}
                    className="px-4 py-2 bg-bg-primary text-white rounded-md hover:bg-bg-primary/90"
                    disabled={loadingPost || loadingChange}
                >
                    {loadingPost || loadingChange ? 'Submitting...' : isEditMode ? 'Update' : 'Submit'}
                </button>
            </div>

        </div>
    );
};

export default AddPlans;