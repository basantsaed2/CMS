import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Add from '@/components/AddFieldSection';
import { ArrowLeft, ChevronLeft } from 'lucide-react';
import { usePost } from '@/Hooks/UsePost';
import { useChangeState } from '@/Hooks/useChangeState';
import { useGet } from '@/Hooks/UseGet';
import { toast } from 'react-toastify';
import FullPageLoader from '@/components/Loading';

const AddPromoCode = ({ lang = 'en' }) => {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  const { postData, loadingPost, response: postResponse } = usePost({ url: `${apiUrl}/api/admin/promocode`, type: true });
  const { changeState, loadingChange, responseChange } = useChangeState();
  const { refetch: refetchPlans, loading: loadingPlans, data: dataPlans } = useGet({ url: `${apiUrl}/api/admin/plans` });

  const location = useLocation();
  const navigate = useNavigate();
  const { state } = location;
  const initialItemData = state?.itemData || null;

  const isEditMode = !!initialItemData;
  const title = isEditMode ? 'Edit Promo Code' : 'Add Promo Code';

  // Fetch plans and format options for ComboboxMultiSelect
  const [planOptions, setPlanOptions] = useState([]);
  useEffect(() => {
    refetchPlans();
  }, [refetchPlans]);

  useEffect(() => {
    if (dataPlans && dataPlans.data?.plans) {
      console.log('Plans data received:', dataPlans.data.plans); // Debug log
      const formattedPlans = dataPlans.data.plans.map((plan) => ({
        value: plan._id,
        label: plan.name,
      }));
      setPlanOptions(formattedPlans);
    }
  }, [dataPlans]);

  // Define static fields
  const staticFields = [
    { name: 'code', type: 'input', placeholder: 'Promo Code *' },
    { name: 'start_date', type: 'input', inputType: 'date', placeholder: 'Start Date *' },
    { name: 'end_date', type: 'input', inputType: 'date', placeholder: 'End Date *' },
    {
      name: 'discount_type',
      type: 'select',
      placeholder: 'Discount Type *',
      options: [
        { value: 'percentage', label: 'Percentage' },
        { value: 'amount', label: 'Fixed Amount' },
      ],
    },
    { name: 'discount_value', type: 'input', inputType: 'number', placeholder: 'Discount Value *' },
    { name: 'maxusers', type: 'input', inputType: 'number', placeholder: 'Max Users *' },
    { name: 'available_users', type: 'input', inputType: 'number', placeholder: 'Available Users *' },
    {
      name: 'status',
      type: 'select',
      placeholder: 'Usage Type *',
      options: [
        { value: 'All', label: 'All' },
        { value: 'first_time', label: 'First Time' },
        { value: 'renew', label: 'Renew' },
      ],
    },
    {
      name: 'isActive',
      type: 'switch',
      placeholder: 'Active Status',
      activeLabel: 'Active',
      inactiveLabel: 'Inactive',
    },
    {
      name: 'planIds',
      type: 'multi-select',
      placeholder: 'Plans *',
      options: planOptions,
    },
  ];

  // Initialize state
  const [values, setValues] = useState({
    code: '',
    start_date: '',
    end_date: '',
    discount_type: '',
    discount_value: '',
    maxusers: '',
    available_users: '',
    status: '',
    isActive: 'inactive',
    planIds: [],
    planDurations: {}, // e.g., { "planId1": ["monthly", "quarterly"], "planId2": ["yearly"] }
  });

  // Initialize values for edit mode
  useEffect(() => {
    if (initialItemData) {
      const initialPlanDurations = {};
      initialItemData.plans?.forEach((plan) => {
        const durations = [];
        if (plan.applies_to_monthly) durations.push('monthly');
        if (plan.applies_to_quarterly) durations.push('quarterly');
        if (plan.applies_to_semi_annually) durations.push('semi_annually');
        if (plan.applies_to_yearly) durations.push('yearly');
        initialPlanDurations[plan.planId?._id || plan.planId] = durations;
      });

      console.log('Initial planDurations:', initialPlanDurations); // Debug log

      setValues({
        id: initialItemData.id || '',
        code: initialItemData.code || '',
        start_date: initialItemData.start_date?.split('T')[0] || '', // Format for date input
        end_date: initialItemData.end_date?.split('T')[0] || '', // Format for date input
        discount_type: initialItemData.discount_type || '',
        discount_value: initialItemData.discount_value || '',
        maxusers: initialItemData.maxusers || '',
        available_users: initialItemData.available_users || '',
        status: initialItemData.status || '',
        isActive: initialItemData.isActive ? 'active' : 'inactive',
        planIds: initialItemData.plans?.map((plan) => plan.planId?._id || plan.planId) || [],
        planDurations: initialPlanDurations,
      });
    }
  }, [initialItemData]);

  // Generate dynamic fields for billing durations
  const getDynamicFields = () => {
    const dynamicFields = staticFields.slice();
    if (values.planIds && values.planIds.length > 0) {
      values.planIds.forEach((planId) => {
        dynamicFields.push({
          name: `durations_${planId}`,
          type: 'multi-select',
          placeholder: `Billing Durations for ${planOptions.find((p) => p.value === planId)?.label || 'Plan'} *`,
          options: [
            { value: 'monthly', label: 'Monthly' },
            { value: 'quarterly', label: 'Quarterly' },
            { value: 'semi_annually', label: 'Semi-Annually' },
            { value: 'yearly', label: 'Yearly' },
          ],
          showIf: (vals) => vals.planIds.includes(planId),
        });
      });
    }
    return dynamicFields;
  };

  const handleChange = (lang, name, value) => {
    console.log(`handleChange called: name=${name}, value=`, value); // Debug log
    if (name.startsWith('durations_')) {
      const planId = name.replace('durations_', '');
      setValues((prev) => {
        const newPlanDurations = {
          ...prev.planDurations,
          [planId]: Array.isArray(value) ? value : [], // Ensure value is an array
        };
        console.log('Updated planDurations:', newPlanDurations); // Debug log
        return {
          ...prev,
          planDurations: newPlanDurations,
        };
      });
    } else {
      setValues((prev) => ({
        ...prev,
        [name]: name === 'planIds' ? (Array.isArray(value) ? value : []) : value,
      }));
    }
  };

  useEffect(() => {
    if ((!loadingChange && responseChange) || (!loadingPost && postResponse)) {
      navigate(-1);
    }
  }, [responseChange, postResponse, navigate]);

  const handleSubmit = async () => {
    // Validate required fields
    if (
      !values.code ||
      !values.start_date ||
      !values.end_date ||
      !values.discount_type ||
      !values.discount_value ||
      !values.maxusers ||
      !values.available_users ||
      !values.status ||
      !values.planIds ||
      values.planIds.length === 0
    ) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate durations for each selected plan
    for (const planId of values.planIds) {
      if (!values.planDurations[planId] || values.planDurations[planId].length === 0) {
        toast.error(`Please select at least one billing duration for ${planOptions.find((p) => p.value === planId)?.label || 'each plan'}`);
        return;
      }
    }

    const data = {
      promoCodeData: {
        code: values.code,
        start_date: new Date(values.start_date).toISOString(),
        end_date: new Date(values.end_date).toISOString(),
        discount_type: values.discount_type,
        discount_value: Number(values.discount_value),
        maxusers: Number(values.maxusers),
        available_users: Number(values.available_users),
        status: values.status,
        isActive: values.isActive === 'active',
      },
      planLinks: values.planIds.map((planId) => ({
        planId,
        applies_to_monthly: values.planDurations[planId]?.includes('monthly') || false,
        applies_to_quarterly: values.planDurations[planId]?.includes('quarterly') || false,
        applies_to_semi_annually: values.planDurations[planId]?.includes('semi_annually') || false,
        applies_to_yearly: values.planDurations[planId]?.includes('yearly') || false,
      })),
    };

    console.log('Submitting payload:', data); // Debug log

    if (isEditMode) {
      await changeState(
        `${apiUrl}/api/admin/promocode/${values.id}`,
        'Promo Code Updated Successfully!',
        data
      );
    } else {
      await postData(data, 'Promo Code Added Successfully!');
    }
  };

  const handleReset = () => {
    if (initialItemData) {
      const initialPlanDurations = {};
      initialItemData.plans?.forEach((plan) => {
        const durations = [];
        if (plan.applies_to_monthly) durations.push('monthly');
        if (plan.applies_to_quarterly) durations.push('quarterly');
        if (plan.applies_to_semi_annually) durations.push('semi_annually');
        if (plan.applies_to_yearly) durations.push('yearly');
        initialPlanDurations[plan.planId?._id || plan.planId] = durations;
      });

      setValues({
        id: initialItemData.id || '',
        code: initialItemData.code || '',
        start_date: initialItemData.start_date?.split('T')[0] || '',
        end_date: initialItemData.end_date?.split('T')[0] || '',
        discount_type: initialItemData.discount_type || '',
        discount_value: initialItemData.discount_value || '',
        maxusers: initialItemData.maxusers || '',
        available_users: initialItemData.available_users || '',
        status: initialItemData.status || '',
        isActive: initialItemData.isActive ? 'active' : 'inactive',
        planIds: initialItemData.plans?.map((plan) => plan.planId?._id || plan.planId) || [],
        planDurations: initialPlanDurations,
      });
    } else {
      setValues({
        code: '',
        start_date: '',
        end_date: '',
        discount_type: '',
        discount_value: '',
        maxusers: '',
        available_users: '',
        status: '',
        isActive: 'inactive',
        planIds: [],
        planDurations: {},
      });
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
        {loadingPlans ? (
          <FullPageLoader />
        ) : (
          <Add fields={getDynamicFields()} lang={lang} values={values} onChange={handleChange} />
        )}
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

export default AddPromoCode;