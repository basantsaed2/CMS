import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Add from '@/components/AddFieldSection';
import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { usePost } from '@/Hooks/UsePost';
import { useChangeState } from '@/Hooks/useChangeState';
import { toast } from 'react-toastify';

const AddUser = ({ lang = 'en' }) => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    const { postData, loadingPost, response: postResponse } = usePost({ url: `${apiUrl}/api/admin/users`, type: true });
    const { changeState, loadingChange, responseChange } = useChangeState();

    const location = useLocation();
    const navigate = useNavigate();
    const { state } = location;
    const initialItemData = state?.itemData || null;

    const isEditMode = !!initialItemData;
    const title = isEditMode ? 'Edit User' : 'Add User';

    // Base fields that are always shown
    const fields = [
        { name: 'name', type: 'input', placeholder: 'Name *' },
        { name: 'phonenumber', type: 'input', placeholder: 'Phone *' },
        { name: 'email', type: 'input', placeholder: 'Email' },
        { name: 'password', type: 'input', placeholder: 'Password *', disabled: isEditMode },
    ];

    const [values, setValues] = useState({});

    useEffect(() => {
        if (initialItemData) {
            const initialValues = {
                id: initialItemData.id || '',
                name: initialItemData.name || '',
                password: initialItemData.password || '',
                phonenumber: initialItemData.phonenumber || '',
                email: initialItemData.email || '',
            };

            setValues(initialValues);
        }
    }, [initialItemData]);

    const handleChange = (lang, name, value) => {
        setValues((prev) => ({ ...prev, [name]: value }));
    };

    useEffect(() => {
        if ((!loadingChange && responseChange) || (!loadingPost && postResponse)) {
            navigate(-1);
        }
    }, [responseChange, postResponse, navigate]);

    const handleSubmit = async () => {
        // Validate required fields
        if (
            !values.name ||
            !values.phonenumber ||
            !values.email         ) {
            toast.error('Please fill in all required fields');
            return;
        }
        const data = {
            id: values.id,
            name: values.name || '',
            phonenumber: values.phonenumber || '',
            email: values.email || '',
            password: values.password || '',
        };

        if (isEditMode) {
            await changeState(
                `${apiUrl}/api/admin/users/${values.id}`,
                'User Updated Successfully!',
                data
            );
        } else {
            await postData(data, 'User Added Successfully!');
        }
    };

    const handleReset = () => {
        setImageChanged(false);
        if (initialItemData) {
            const resetValues = {
                id: initialItemData.id || '',
                name: initialItemData.name || '',
                phonenumber: initialItemData.phonenumber || '',
                email: initialItemData.email || '',
                password: values.password || '',
            };
            setValues(resetValues);
        } else {
            setSelectedRole('');
            setValues({});
        }
    };

    const handleBack = () => {
        navigate(-1);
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
                <Add fields={fields} lang={lang} values={values} onChange={handleChange} />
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

export default AddUser;