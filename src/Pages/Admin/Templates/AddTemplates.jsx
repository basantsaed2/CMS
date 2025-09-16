import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Add from '@/components/AddFieldSection';
import { ChevronLeft } from 'lucide-react';
import { usePost } from '@/Hooks/UsePost';
import { useChangeState } from '@/Hooks/useChangeState';
import { useGet } from '@/Hooks/UseGet';

const AddTemplates = ({ lang = 'en' }) => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    const { refetch: refetchCategory, loading: loadingCategory, data: dataCategory } = useGet({ url: `${apiUrl}/api/admin/activities` });
    const { postData, loadingPost, response: postResponse } = usePost({ url: `${apiUrl}/api/admin/templates` });
    const { changeState, loadingChange, responseChange } = useChangeState();
    const [Categories, setCategories] = useState([]);

    const location = useLocation();
    const navigate = useNavigate();
    const { state } = location;
    const initialItemData = state?.itemData || null;
    const [imageChanged, setImageChanged] = useState(false); // New state to track image changes

    // Determine if we're in "edit" mode based on whether itemData is provided
    const isEditMode = !!initialItemData;
    const title = isEditMode ? 'Edit Template' : 'Add Template';

    // State to manage form values
    const [values, setValues] = useState({});

    useEffect(() => {
        refetchCategory();
    }, [refetchCategory]);

    useEffect(() => {
        if (dataCategory && dataCategory.data?.activities) {
            const formatted = dataCategory?.data?.activities?.map((u) => ({
                label: u.name || "—",
                value: u._id.toString() || "",
            }));
            setCategories(formatted);
        }
    }, [dataCategory]);

    // Define the fields for the form based on provided JSON structure
    const fields = [
        { name: 'name', type: 'input', placeholder: 'Template Name' },
        {
            name: 'category_id',
            type: 'select',
            placeholder: 'Select Category',
            options: Categories,
        },
        { type: 'file', placeholder: 'Template File', name: 'template_file' , accept: '.zip,application/zip'},
        { type: 'file', placeholder: 'Template Image', name: 'photo', accept: 'image/*' },
        {
            type: 'switch',
            name: 'version',
            placeholder: 'Version',
            returnType: 'string',
            activeLabel: 'New',
            inactiveLabel: 'Old',
        },
        {
            type: 'switch',
            name: 'status',
            placeholder: 'Status',
            returnType: 'string',
            activeLabel: 'Active',
            inactiveLabel: 'Inactive',
        },
    ];

    // Set initial values when itemData is provided
    useEffect(() => {
        if (initialItemData) {
            console.log('Initial Item Data:', initialItemData);
            setValues({
                id: initialItemData.id || '',
                name: initialItemData.name || '',
                template_file: initialItemData.template_file || null,
                photo: initialItemData.photo || null, // Image URL or file name
                category_id: initialItemData.category?._id.toString() || '',
                version: initialItemData.version,
                status: initialItemData.status,
            });
            setImageChanged(false); // Reset imageChanged when loading initial data
        }
    }, [initialItemData]);

    const handleChange = (lang, name, value) => {
        setValues((prev) => ({ ...prev, [name]: value }));
        if (name === 'photo' && value !== null) {
            setImageChanged(true); // Mark image as changed when a new file is selected
        }
    };

    const handleSubmit = async () => {
        const data = {
            name: values.name || '',
            activityId: values.category_id || '',
            template_file_path: values.template_file,
            New: values.version.toLowerCase() === "active" ? true : false,
            isActive: values.status.toLowerCase() === "active" ? true : false,
        };

        // Only include image if it was changed (imageChanged is true)
        if (imageChanged && values.photo) {
            data.photo = values.photo;
        }
        if (isEditMode) {
            await changeState(
                `${apiUrl}/api/admin/templates/${values.id}`,
                'Template Updated Successfully!',
                data
            );
        } else {
            await postData(data, 'Template Added Successfully!');
        }
    };

    useEffect(() => {
        if ((!loadingChange && responseChange) || (!loadingPost && postResponse)) {
            navigate(-1);
        }
    }, [responseChange, postResponse, navigate]);

    const handleReset = () => {
        setValues(initialItemData ? {
            id: initialItemData.id || '',
            name: initialItemData.name || '',
            description: initialItemData.description || '',
            status: initialItemData.status,
            photo: initialItemData.photo || '',
        } : {});
        setImageChanged(false); // Reset imageChanged on reset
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

export default AddTemplates;