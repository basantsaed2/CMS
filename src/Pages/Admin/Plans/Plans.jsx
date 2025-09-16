import React, { useState, useEffect } from "react";
import { Table } from '@/components/ui/table';
import { Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useGet } from '@/Hooks/UseGet';
import { useDelete } from '@/Hooks/useDelete';
import DeleteDialog from '@/components/DeleteDialog'; // Import DeleteDialog
import FullPageLoader from "@/components/Loading";

const Plans = () => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    const { refetch: refetchPlans, loading: loadingPlans, data: dataPlans } = useGet({ url: `${apiUrl}/api/admin/plans` });
    const { loadingDelete, deleteData } = useDelete();
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [Plans, setPlans] = useState([]);

    const navigate = useNavigate();

    useEffect(() => {
        refetchPlans();
    }, [refetchPlans]);

    useEffect(() => {
        if (dataPlans && dataPlans.data.plans) {
            const formatted = dataPlans?.data.plans?.map((u) => ({
                id: u._id,
                name: u.name || "—",
                monthlyPrice: u.price_monthly || 0,
                quarterlyPrice: u.price_quarterly || 0,
                semiAnnuallyPrice: u.price_semi_annually || 0,
                annuallyPrice: u.price_annually || 0,
                websiteLimit: u.website_limit || 0,

                monthlyPriceEGP: u.price_monthly ? `${u.price_monthly} EGP` : "—",
                quarterlyPriceEGP: u.price_quarterly ? `${u.price_quarterly} EGP` : "—",
                semiAnnuallyPriceEGP: u.price_semi_annually ? `${u.price_semi_annually} EGP` : "—",
                annuallyPriceEGP: u.price_annually ? `${u.price_annually} EGP` : "—",
            }));
            setPlans(formatted);
        }
    }, [dataPlans]);

    const Columns = [
        { key: "name", label: "Plan Name" },
        { key: `monthlyPriceEGP`, label: "Monthly Price" },
        { key: "quarterlyPriceEGP", label: "Quarterly Price" },
        { key: "semiAnnuallyPriceEGP", label: "SemiAnnually Price" },
        { key: "annuallyPriceEGP", label: "Annually Price" },
        { key: "websiteLimit", label: "Website Limit" },
    ];

    const handleEdit = (item) => navigate(`add`, { state: { itemData: item } });

    const handleDelete = (item) => {
        setSelectedRow(item);
        setIsDeleteOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedRow) return;

        const success = await deleteData(
            `${apiUrl}/api/admin/plans/${selectedRow.id}`, // URL for the PUT request
            `${selectedRow.name} Deleted Successfully.`, // Success message
            {} // Data payload (empty object if no additional data is needed)
        );

        if (success) {
            setIsDeleteOpen(false);
            setPlans((prev) => prev.filter((item) => item.id !== selectedRow.id));
            setSelectedRow(null);
        }
    };

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl text-bg-primary font-bold">Plans</h2>
                <Link
                    to="add"
                    className="flex justify-center items-center px-4 py-1 rounded-md text-base bg-bg-primary font-semibold text-white hover:bg-bg-primary/90"
                >
                    <Plus className="mr-2 h-4 w-4 text-white" /> Add
                </Link>
            </div>
            {loadingPlans ? (
                <FullPageLoader />
            ) : (
                <Table
                    data={Plans}
                    columns={Columns}
                    // statusKey="status"
                    // filterKeys={["name"]}
                    // titles={{ name: "Payment Method" }}
                    onEdit={(item) => handleEdit({ ...item, type: 'name' })}
                    onDelete={handleDelete}
                    className="w-full rounded-lg shadow-md p-6"
                />
            )}
            <DeleteDialog
                open={isDeleteOpen}
                onOpenChange={setIsDeleteOpen}
                onDelete={handleDeleteConfirm}
                name={selectedRow?.name}
                isLoading={loadingDelete}
            />
        </div>
    );
};

export default Plans;