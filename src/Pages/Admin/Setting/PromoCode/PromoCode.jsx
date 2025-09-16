import React, { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Link, useNavigate } from 'react-router-dom';
import { useGet } from '@/Hooks/UseGet';
import { useDelete } from '@/Hooks/useDelete';
import { Plus, Circle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import DeleteDialog from '@/components/DeleteDialog';
import FullPageLoader from "@/components/Loading";

const PromoCode = () => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    const { refetch: refetchPromoCode, loading: loadingPromoCode, data: dataPromoCode } = useGet({ url: `${apiUrl}/api/admin/promocode` });
    const { loadingDelete, deleteData } = useDelete();
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [PromoCodes, setPromoCodes] = useState([]);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        refetchPromoCode();
    }, [refetchPromoCode]);

    useEffect(() => {
        if (dataPromoCode && dataPromoCode.data?.promos) {
            const formatted = dataPromoCode.data?.promos.map((u) => ({
                id: u._id,
                code: u.code || "—",
                start_date: u.start_date || "—",
                end_date: u.end_date || "—",
                plan: u.plans?.[0]?.planId?.name || "—",
                discount_type: u.discount_type || "—",
                discount_value: u.discount_value || "—",
                isActive: u.isActive,
                maxusers: u.maxusers || "—",
                available_users: u.available_users || "—",
                status: u.status || "—",
                createdAt: u.createdAt || "—",
                updatedAt: u.updatedAt || "—",
                plans: u.plans || [],
                amount: `${u.discount_value} ${u.discount_type === 'percentage' ? '%' : ' EGP'}`
            }));
            setPromoCodes(formatted);
        }
    }, [dataPromoCode]);

    const Columns = [
        { key: "code", label: "Promo Code" },
        { key: "start_date", label: "Start Date" },
        { key: "end_date", label: "End Date" },
        { key: "plan", label: "Plan" },
        { key: "amount", label: "Amount" },
    ];

    const handleEdit = (item) => navigate(`add`, { state: { itemData: item } });

    const handleDelete = (item) => {
        setSelectedRow(item);
        setIsDeleteOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedRow) return;

        const success = await deleteData(
            `${apiUrl}/api/admin/promocode/${selectedRow.id}`,
            `${selectedRow.code} Deleted Successfully.`,
            {}
        );

        if (success) {
            setIsDeleteOpen(false);
            setPromoCodes((prev) => prev.filter((item) => item.id !== selectedRow.id));
            setSelectedRow(null);
        }
    };

    const handleOpenDetails = (item) => {
        setSelectedRow(item);
        setIsDetailsOpen(true);
    };

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl text-bg-primary font-bold">PromoCode</h2>
                <Link
                    to="add"
                    className="flex justify-center items-center px-4 py-1 rounded-md text-base bg-bg-primary font-semibold text-white hover:bg-bg-primary/90"
                >
                    <Plus className="mr-2 h-4 w-4 text-white" /> Add
                </Link>
            </div>
            {loadingPromoCode ? (
                <FullPageLoader />
            ) : (
                <Table
                    data={PromoCodes}
                    columns={Columns}
                    // statusKey="status"
                    // filterKeys={["name"]}
                    // titles={{ name: "Payment Method" }}
                    onView={(item) => handleOpenDetails({ ...item })} // Pass the handler to the Table
                    onEdit={(item) => handleEdit({ ...item, type: 'name' })}
                    onDelete={handleDelete}
                    className="w-full rounded-lg shadow-md p-6"
                />
            )}
            <DeleteDialog
                open={isDeleteOpen}
                onOpenChange={setIsDeleteOpen}
                onDelete={handleDeleteConfirm}
                name={selectedRow?.code}
                isLoading={loadingDelete}
            />
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="w-full bg-white rounded-xl shadow-xl p-0 sm:max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <Circle className="h-5 w-5 text-indigo-600" />
                                Promo Code Details
                            </DialogTitle>
                        </DialogHeader>
                    </div>
                    {selectedRow && (
                        <div className="flex-1 overflow-y-auto p-4">
                            <div className="flex flex-col items-center gap-6 mb-4 pb-6 border-b border-gray-100">
                                <div className="text-center">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedRow.code}</h2>
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${selectedRow.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                            <Circle className="h-2 w-2 mr-1 fill-current" />
                                            {selectedRow.isActive ? "Active" : "Inactive"}
                                        </span>
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                            Status: {selectedRow.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="space-y-6">
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                            <Circle className="h-4 w-4" />
                                            Promo Code Information
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Start Date</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.start_date}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">End Date</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.end_date}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Discount Type</p>
                                                <p className="text-gray-900 font-medium capitalize">{selectedRow.discount_type}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Discount Value</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.discount_value}{selectedRow.discount_type === 'percentage' ? '%' : ' EGP'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                            <Circle className="h-4 w-4" />
                                            Additional Details
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Max Users</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.maxusers}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Available Users</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.available_users}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Created At</p>
                                                <p className="text-gray-900 font-medium">{new Date(selectedRow.createdAt).toLocaleString()}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Updated At</p>
                                                <p className="text-gray-900 font-medium">{new Date(selectedRow.updatedAt).toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                    <Circle className="h-4 w-4" />
                                    Applicable Plans
                                </h3>
                                {selectedRow.plans.length > 0 ? (
                                    <div className="space-y-4">
                                        {selectedRow.plans.map((plan) => (
                                            <div key={plan._id} className="text-gray-900">
                                                <p className="text-sm font-medium text-gray-500">{plan.planId.name}</p>
                                                <div className="flex flex-wrap gap-2 mt-1">
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${plan.applies_to_monthly ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                                                        Monthly: {plan.applies_to_monthly ? "Yes" : "No"}
                                                    </span>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${plan.applies_to_quarterly ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                                                        Quarterly: {plan.applies_to_quarterly ? "Yes" : "No"}
                                                    </span>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${plan.applies_to_semi_annually ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                                                        Semi-Annually: {plan.applies_to_semi_annually ? "Yes" : "No"}
                                                    </span>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${plan.applies_to_yearly ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}`}>
                                                        Yearly: {plan.applies_to_yearly ? "Yes" : "No"}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-500 text-sm">No plans associated</p>
                                )}
                            </div>
                        </div>
                    )}
                    <DialogFooter className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                        <Button
                            variant="outline"
                            onClick={() => setIsDetailsOpen(false)}
                            className="rounded-lg border-gray-300"
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default PromoCode;