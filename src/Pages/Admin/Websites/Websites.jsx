import React, { useState, useEffect } from "react";
import { Table } from "@/components/ui/table";
import { useGet } from "@/Hooks/UseGet";
import { useChangeState } from "@/Hooks/useChangeState";
import { Circle, Check, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import FullPageLoader from "@/components/Loading";
import { toast } from "react-toastify";

const Websites = () => {
    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    const { refetch: refetchWebsites, loading: loadingWebsites, data: dataWebsites } = useGet({ url: `${apiUrl}/api/admin/websites` });
    const { changeState, loadingChange } = useChangeState();
    const [selectedRow, setSelectedRow] = useState(null);
    const [websitePending, setWebsitePending] = useState([]);
    const [websiteHistory, setWebsiteHistory] = useState([]);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("pending");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalAction, setModalAction] = useState(null);
    const [selectedItemId, setSelectedItemId] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");
    const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
    const [selectedDemoUrl, setSelectedDemoUrl] = useState(null);
    const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
    const [selectedReason, setSelectedReason] = useState("");

    useEffect(() => {
        console.log("Fetching websites..."); // Debug log
        refetchWebsites();
    }, [refetchWebsites]);

    useEffect(() => {
        if (dataWebsites && dataWebsites.data?.websites) {
            console.log("Websites data received:", dataWebsites.data.websites); // Debug log
            const formatWebsite = (website) => ({
                id: website._id,
                userName: website.userId?.name || "—",
                email: website.userId?.email || "—",
                template: website.templateId?.name || "—",
                demoLink: website.demo_link || "—",
                projectPath: website.project_path || "—",
                status: website.status || "—",
                startDate: website.start_date ? new Date(website.start_date).toLocaleDateString() : "—",
                endDate: website.end_date ? new Date(website.end_date).toLocaleDateString() : "—",
                createdAt: website.createdAt ? new Date(website.createdAt).toLocaleString() : "—",
                updatedAt: website.updatedAt ? new Date(website.updatedAt).toLocaleString() : "—",
                userId: website.userId || {},
                reason: website.reason || "—",
            });

            const formattedPending = dataWebsites.data.websites
                .filter((website) => website.status === "pending_admin_review")
                .map(formatWebsite) || [];
            const formattedHistory = dataWebsites.data.websites
                .filter((website) => website.status !== "pending_admin_review")
                .map(formatWebsite) || [];
            setWebsitePending(formattedPending);
            setWebsiteHistory(formattedHistory);
        }
    }, [dataWebsites]);

    const pendingColumns = [
        { key: "userName", label: "User Name" },
        { key: "email", label: "Email" },
        { key: "template", label: "Template" },
        { key: "demoLink", label: "Demo Link" },
        // { key: "projectPath", label: "Project Path" },
        { key: "startDate", label: "Start Date" },
        // { key: "status", label: "Status" },
        { key: "action", label: "Action" },
    ];

    const historyColumns = [
        { key: "userName", label: "User Name" },
        { key: "email", label: "Email" },
        { key: "template", label: "Template" },
        { key: "demoLink", label: "Demo Link" },
        // { key: "projectPath", label: "Project Path" },
        { key: "startDate", label: "Start Date" },
        { key: "status", label: "Status" },
        { key: "reason", label: "Reason" },
    ];

    const handleOpenDetails = (item) => {
        setSelectedRow(item);
        setIsDetailsOpen(true);
    };

    const openDemoModal = (demoUrl) => {
        setSelectedDemoUrl(demoUrl);
        setIsDemoModalOpen(true);
    };

    const closeDemoModal = () => {
        setIsDemoModalOpen(false);
        setSelectedDemoUrl(null);
    };

    const openReasonModal = (reason) => {
        setSelectedReason(reason);
        setIsReasonModalOpen(true);
    };

    const closeReasonModal = () => {
        setIsReasonModalOpen(false);
        setSelectedReason("");
    };

    const openConfirmationModal = (id, action) => {
        setSelectedItemId(id);
        setModalAction(action);
        setRejectionReason(""); // Reset reason for new modal
        setIsModalOpen(true);
    };

    const closeConfirmationModal = () => {
        setIsModalOpen(false);
        setSelectedItemId(null);
        setModalAction(null);
        setRejectionReason("");
    };

    const handleUpdateStatus = async () => {
        if (!selectedItemId || !modalAction) return;

        const website = websitePending.find((w) => w.id === selectedItemId);
        if (!website) {
            toast.error("Website not found.");
            return;
        }

        const newStatus = modalAction === "accept" ? "approved" : "rejected";
        const payload = modalAction === "reject" ? { status: newStatus, reason: rejectionReason } : { status: newStatus };

        const success = await changeState(
            `${apiUrl}/api/admin/websites/${selectedItemId}`,
            `Website for ${website.userName} ${newStatus} successfully.`,
            payload
        );

        if (success) {
            setWebsitePending((prev) => prev.filter((item) => item.id !== selectedItemId));
            setWebsiteHistory((prev) => [
                ...prev,
                { ...website, status: newStatus, reason: modalAction === "reject" ? rejectionReason : website.reason },
            ]);
            setActiveTab("history");
            closeConfirmationModal();
        }
    };

    const renderDemoLinkCell = (item) => (
        <div>
            {item.demoLink && item.demoLink !== "—" ? (
                <button
                    onClick={() => openDemoModal(item.demoLink)}
                    className="text-blue-600 hover:underline"
                >
                    View
                </button>
            ) : (
                "—"
            )}
        </div>
    );

    const renderReasonCell = (item) => (
        <div>
            {item.reason && item.reason !== "—" ? (
                <button
                    onClick={() => openReasonModal(item.reason)}
                    className="text-blue-600 hover:underline"
                >
                    Details
                </button>
            ) : (
                "—"
            )}
        </div>
    );

    const renderActionCell = (item) => (
        <div className="flex gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => openConfirmationModal(item.id, "accept")}
                disabled={loadingChange}
                className="bg-green-500 text-white hover:bg-green-600"
            >
                <Check className="h-4 w-4 mr-1" />
                Approve
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() => openConfirmationModal(item.id, "reject")}
                disabled={loadingChange}
                className="bg-red-500 text-white hover:bg-red-600"
            >
                <X className="h-4 w-4 mr-1" />
                Reject
            </Button>
        </div>
    );

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl text-bg-primary font-bold">Websites</h2>
            </div>
            {loadingWebsites ? (
                <FullPageLoader />
            ) : (
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2 md:grid-cols-3">
                        <TabsTrigger value="pending" className="!py-2">Pending</TabsTrigger>
                        <TabsTrigger value="history" className="!py-2">History</TabsTrigger>
                    </TabsList>
                    <TabsContent value="pending">
                        <Table
                            data={websitePending}
                            columns={pendingColumns}
                            filterKeys={["status"]}
                            statusKey="status"
                            titles={{ status: "All Statuses" }}
                            onView={handleOpenDetails}
                            actionsButtons={false}
                            renderActionCell={renderActionCell}
                            renderDemoLinkCell={renderDemoLinkCell}
                            className="w-full rounded-lg shadow-md"
                        />
                    </TabsContent>
                    <TabsContent value="history">
                        <Table
                            data={websiteHistory}
                            columns={historyColumns}
                            filterKeys={["status"]}
                            statusKey="status"
                            titles={{ status: "All Statuses" }}
                            onView={handleOpenDetails}
                            actionsButtons={false}
                            renderDemoLinkCell={renderDemoLinkCell}
                            renderReasonCell={renderReasonCell}
                            className="w-full rounded-lg shadow-md"
                        />
                    </TabsContent>
                </Tabs>
            )}

            <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
                <DialogContent className="w-full bg-white rounded-xl shadow-xl p-0 sm:max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                <Circle className="h-5 w-5 text-indigo-600" />
                                Website Details
                            </DialogTitle>
                        </DialogHeader>
                    </div>
                    {selectedRow && (
                        <div className="flex-1 overflow-y-auto p-4">
                            <div className="flex flex-col items-center gap-6 mb-4 pb-6 border-b border-gray-100">
                                <div className="text-center">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedRow.userName}</h2>
                                    <div className="flex flex-wrap items-center justify-center gap-2">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                            selectedRow.status === "approved" ? "bg-green-100 text-green-800" :
                                            selectedRow.status === "rejected" ? "bg-red-100 text-red-800" :
                                            "bg-yellow-100 text-yellow-800"
                                        }`}>
                                            <Circle className="h-2 w-2 mr-1 fill-current" />
                                            {selectedRow.status.charAt(0).toUpperCase() + selectedRow.status.slice(1)}
                                        </span>
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                            Template: {selectedRow.template}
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
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="p-4 bg-gray-50 rounded-lg">
                                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
                                            <Circle className="h-4 w-4" />
                                            Website Details
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Template</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.template}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Start Date</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.startDate}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">End Date</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.endDate}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Status</p>
                                                <p className="text-gray-900 font-medium">{selectedRow.status.charAt(0).toUpperCase() + selectedRow.status.slice(1)}</p>
                                            </div>
                                            {selectedRow.reason && selectedRow.reason !== "—" && (
                                                <div>
                                                    <p className="text-sm font-medium text-gray-500">Reason</p>
                                                    <p className="text-gray-900 font-medium">{selectedRow.reason}</p>
                                                </div>
                                            )}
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
                                        <p className="text-sm font-medium text-gray-500">Demo Link</p>
                                        {selectedRow.demoLink && selectedRow.demoLink !== "—" ? (
                                            <button
                                                onClick={() => openDemoModal(selectedRow.demoLink)}
                                                className="text-blue-600 hover:underline"
                                            >
                                                View Demo
                                            </button>
                                        ) : (
                                            <p className="text-gray-900 font-medium">—</p>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">Project Path</p>
                                        <p className="text-gray-900 font-medium">{selectedRow.projectPath}</p>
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

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="bg-white">
                    <DialogHeader>
                        <DialogTitle>
                            {modalAction === "accept" ? "Confirm Approve" : "Confirm Reject"}
                        </DialogTitle>
                    </DialogHeader>
                    <div>
                        <p>
                            Are you sure you want to {modalAction === "accept" ? "approve" : "reject"} this website?
                        </p>
                        {modalAction === "reject" && (
                            <div className="mt-4">
                                <label htmlFor="rejectionReason" className="block text-sm font-medium text-gray-700">
                                    Reason for Rejection
                                </label>
                                <Input
                                    id="rejectionReason"
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    placeholder="Enter reason for rejection"
                                    className="mt-1 p-2 border-gray-300 focus:border-bg-primary focus:ring-bg-primary rounded-md"
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={closeConfirmationModal}
                            className="bg-gray-300 text-black hover:bg-gray-400"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUpdateStatus}
                            className={`${modalAction === "accept"
                                ? "bg-green-500 hover:bg-green-600"
                                : "bg-red-500 hover:bg-red-600"
                            } text-white`}
                            disabled={loadingChange || (modalAction === "reject" && !rejectionReason.trim())}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isDemoModalOpen} onOpenChange={setIsDemoModalOpen}>
                <DialogContent className="bg-white max-w-3xl">
                    <DialogHeader>
                        <DialogTitle>Demo Link</DialogTitle>
                    </DialogHeader>
                    <div className="flex justify-center">
                        {selectedDemoUrl && selectedDemoUrl !== "—" ? (
                            <a
                                href={selectedDemoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                            >
                                Visit {selectedDemoUrl}
                            </a>
                        ) : (
                            <p className="text-gray-500">No demo link available</p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={closeDemoModal}
                            className="bg-gray-300 text-black hover:bg-gray-400"
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isReasonModalOpen} onOpenChange={setIsReasonModalOpen}>
                <DialogContent className="bg-white">
                    <DialogHeader>
                        <DialogTitle>Rejection Reason</DialogTitle>
                    </DialogHeader>
                    <div>
                        <p className="text-gray-700">{selectedReason || "No reason provided"}</p>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={closeReasonModal}
                            className="bg-gray-300 text-black hover:bg-gray-400"
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default Websites;