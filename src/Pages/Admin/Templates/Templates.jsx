import React, { useState, useEffect, version } from "react";
import { Table } from '@/components/ui/table';
import { Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useGet } from '@/Hooks/UseGet';
import { useDelete } from '@/Hooks/useDelete';
import DeleteDialog from '@/components/DeleteDialog'; // Import DeleteDialog
import FullPageLoader from "@/components/Loading";

const Templates = () => {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  const { refetch: refetchTemplates, loading: loadingTemplates, data: dataTemplates } = useGet({ url: `${apiUrl}/api/admin/templates` });
  const { loadingDelete, deleteData } = useDelete();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [Templates, setTemplates] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    refetchTemplates();
  }, [refetchTemplates]);

  useEffect(() => {
    if (dataTemplates && dataTemplates.data.template) {
      const formatted = dataTemplates?.data.template?.map((u) => ({
        id: u._id,
        name: u.name || "—",
        category_name: u.activityId?.name || "-",
        category: u.activityId || "-",
        template_file: u.template_file_path || "-",
        photo: u.photo || "—", // Store the image URL or a placeholder string
        version: u.New == true ? "active" : "inactive",
        versionType: u.New == true ? "New" : "Old",
        status: u.isActive == true ? "active" : "inactive",
      }));
      setTemplates(formatted);
    }
  }, [dataTemplates]);

  const Columns = [
    { key: "img", label: "photo" },
    { key: "name", label: "Name" },
    { key: "category_name", label: "Category" },
    { key: "versionType", label: "Version" },
    { key: "status", label: "Status" },
  ];

  const handleEdit = (item) => navigate(`add`, { state: { itemData: item } });

  const handleDelete = (item) => {
    setSelectedRow(item);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedRow) return;

    const success = await deleteData(
      `${apiUrl}/api/admin/templates/${selectedRow.id}`, // URL for the PUT request
      `${selectedRow.name} Deleted Successfully.`, // Success message
      {} // Data payload (empty object if no additional data is needed)
    );

    if (success) {
      setIsDeleteOpen(false);
      setTemplates((prev) => prev.filter((item) => item.id !== selectedRow.id));
      setSelectedRow(null);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-bg-primary font-bold">Templates</h2>
        <Link
          to="add"
          className="flex justify-center items-center px-4 py-1 rounded-md text-base bg-bg-primary font-semibold text-white hover:bg-bg-primary/90"
        >
          <Plus className="mr-2 h-4 w-4 text-white" /> Add
        </Link>
      </div>
      {loadingTemplates ? (
        <FullPageLoader />
      ) : (
        <Table
          data={Templates}
          columns={Columns}
          statusKey={"status"}
          // filterKeys={["name"]}
          // titles={{ name: "Templates" }}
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

export default Templates;