import React, { useState, useEffect } from "react";
import { Table } from '@/components/ui/table';
import { Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useGet } from '@/Hooks/UseGet';
import { useDelete } from '@/Hooks/useDelete';
import DeleteDialog from '@/components/DeleteDialog'; // Import DeleteDialog
import FullPageLoader from "@/components/Loading";

const Categories = () => {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  const { refetch: refetchCategories, loading: loadingCategories, data: dataCategories } = useGet({ url: `${apiUrl}/api/admin/activities` });
  const { loadingDelete, deleteData } = useDelete();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [Categories, setCategories] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    refetchCategories();
  }, [refetchCategories]);

 useEffect(() => {
  if (dataCategories && dataCategories.data.activities) {
    const formatted = dataCategories?.data.activities?.map((u) => ({
      id: u._id,
      name: u.name || "—",
      status: u.isActive === true ? "Active" : "Inactive" ,
    }));
    setCategories(formatted);
  }
}, [dataCategories]);

  const Columns = [
    { key: "name", label: "Name" },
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
      `${apiUrl}/api/admin/activities/${selectedRow.id}`, // URL for the PUT request
      `${selectedRow.name} Deleted Successfully.`, // Success message
      {} // Data payload (empty object if no additional data is needed)
    );

    if (success) {
      setIsDeleteOpen(false);
      setCategories((prev) => prev.filter((item) => item.id !== selectedRow.id));
      setSelectedRow(null);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-bg-primary font-bold">Categories</h2>
        <Link
          to="add"
          className="flex justify-center items-center px-4 py-1 rounded-md text-base bg-bg-primary font-semibold text-white hover:bg-bg-primary/90"
        >
          <Plus className="mr-2 h-4 w-4 text-white" /> Add 
        </Link>
      </div>
      {loadingCategories ? (
        <FullPageLoader />
      ) : (
        <Table
          data={Categories}
          columns={Columns}
          statusKey="status"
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

export default Categories;