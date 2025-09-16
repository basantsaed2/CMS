import React, { useState, useEffect } from "react";
import { Table } from '@/components/ui/table';
import { useGet } from '@/Hooks/UseGet';
import { Circle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import FullPageLoader from "@/components/Loading";

const Subscriptions = () => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    const { refetch: refetchSubscriptions, loading: loadingSubscriptions, data: dataSubscriptions } = useGet({ url: `${apiUrl}/api/admin/subscriptions` });
    const [selectedRow, setSelectedRow] = useState(null);
    const [subscriptions, setSubscriptions] = useState([]);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    useEffect(() => {
        refetchSubscriptions();
    }, [refetchSubscriptions]);

    useEffect(() => {
        if (dataSubscriptions && dataSubscriptions.data?.data) {
            const formatted = dataSubscriptions.data.data.map((sub) => ({
                id: sub._id,
                userName: sub.userId?.name || "—",
                email: sub.userId?.email || "—",
                plan: sub.planId?.name || "—",
                subscriptionType: sub.PaymentId?.subscriptionType || "—",
                amount: sub.PaymentId?.amount ? `${sub.PaymentId.amount} EGP` : "—",
                startDate: sub.startDate ? new Date(sub.startDate).toLocaleDateString() : "—",
                endDate: sub.endDate ? new Date(sub.endDate).toLocaleDateString() : "—",
                status: sub.status || "—",
                websitesCreated: sub.websites_created_count || 0,
                websitesRemaining: sub.websites_remaining_count || 0,
                createdAt: sub.createdAt ? new Date(sub.createdAt).toLocaleString() : "—",
                updatedAt: sub.updatedAt ? new Date(sub.updatedAt).toLocaleString() : "—",
                userId: sub.userId || {},
                planId: sub.planId || {},
                paymentId: sub.PaymentId || {},
            }));
            setSubscriptions(formatted);
        }
    }, [dataSubscriptions]);

    const Columns = [
        { key: "userName", label: "User Name" },
        { key: "email", label: "Email" },
        { key: "plan", label: "Plan" },
        { key: "subscriptionType", label: "Subscription Type" },
        { key: "amount", label: "Amount" },
        { key: "startDate", label: "Start Date" },
        { key: "endDate", label: "End Date" },
        { key: "status", label: "Status" },
    ];

    const handleOpenDetails = (item) => {
        setSelectedRow(item);
        setIsDetailsOpen(true);
    };

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl text-bg-primary font-bold">Subscriptions</h2>
            </div>
            {loadingSubscriptions ? (
                <FullPageLoader />
            ) : (
                <Table
                    data={subscriptions}
                    columns={Columns}
                    onView={(item) => handleOpenDetails({ ...item })}
                    className="w-full rounded-lg shadow-md p-6"
                />
            )}
            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="w-full bg-white rounded-xl shadow-xl p-0 sm:max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <Circle className="h-5 w-5 text-indigo-600" />
                                Subscription Details
                            </DialogTitle>
                        </DialogHeader>
                    </div>
                    {selectedRow && (
                        <div className="flex-1 overflow-y-auto p-4">
                            <div className="flex flex-col items-center gap-6 mb-4 pb-6 border-b border-gray-100">
                                <div className="text-center">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedRow.userName}</h2>
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${selectedRow.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                                            <Circle className="h-2 w-2 mr-1 fill-current" />
                                            {selectedRow.status.charAt(0).toUpperCase() + selectedRow.status.slice(1)}
                                        </span>
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                            Plan: {selectedRow.plan}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="space-y-6">
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                            <Circle className="h-4 w-4" />
                                            User Information
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Name</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.userName}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Email</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.email}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Phone Number</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.userId.phonenumber || "—"}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Verified</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.userId.isVerified ? "Yes" : "No"}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                            <Circle className="h-4 w-4" />
                                            Subscription Details
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Plan</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.plan}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Subscription Type</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.subscriptionType.charAt(0).toUpperCase() + selectedRow.subscriptionType.slice(1)}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Amount</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.amount}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Start Date</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.startDate}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">End Date</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.endDate}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                    <Circle className="h-4 w-4" />
                                    Additional Information
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Websites Created</p>
                                        <p className="text-gray-900 font-medium">{selectedRow.websitesCreated}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Websites Remaining</p>
                                        <p className="text-gray-900 font-medium">{selectedRow.websitesRemaining}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Payment Status</p>
                                        <p className="text-gray-900 font-medium">{selectedRow.paymentId.status?.charAt(0).toUpperCase() + selectedRow.paymentId.status?.slice(1) || "—"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Promo Code</p>
                                        <p className="text-gray-900 font-medium">{selectedRow.paymentId.code || "—"}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Created At</p>
                                        <p className="text-gray-900 font-medium">{selectedRow.createdAt}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Updated At</p>
                                        <p className="text-gray-900 font-medium">{selectedRow.updatedAt}</p>
                                    </div>
                                </div>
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

export default Subscriptions;