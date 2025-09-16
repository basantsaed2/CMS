import React, { useState, useEffect } from "react";
import { Table } from '@/components/ui/table';
import { Link, useNavigate } from 'react-router-dom';
import { useGet } from '@/Hooks/UseGet';
import DeleteDialog from '@/components/DeleteDialog';
import FullPageLoader from "@/components/Loading";
import { Plus } from "lucide-react";
import { useDelete } from '@/Hooks/useDelete';

const Users = () => {
  const apiUrl = import.meta.env.VITE_API_BASE_URL;
  const { refetch: refetchUser, loading: loadingUser, data: dataUser } = useGet({ url: `${apiUrl}/api/admin/users` });
  const { loadingDelete, deleteData } = useDelete();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);


  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    refetchUser();
  }, [refetchUser]);

  useEffect(() => {
    if (dataUser && dataUser.data.users) {
      const formatted = dataUser.data?.users?.map((u) => ({
        id: u._id,
        name: u.name || "—",
        phonenumber: u.phonenumber || "—",
        email: u.email || "—",
        plan: u.planId?.name || "—",
      }));
      setUsers(formatted);
    }
  }, [dataUser]);


  const Columns = [
    { key: "name", label: "Name" },
    { key: "phonenumber", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "plan", label: "Plan" },
  ];

  const handleEdit = (item) => navigate(`add`, { state: { itemData: item } });

  const handleDelete = (item) => {
    setSelectedRow(item);
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedRow) return;

    const success = await deleteData(
      `${apiUrl}/api/admin/users/${selectedRow.id}`,
      `${selectedRow.name} Deleted Successfully.`,
      {}
    );

    if (success) {
      setIsDeleteOpen(false);
      setUsers((prev) => prev.filter((item) => item.id !== selectedRow.id));
      setSelectedRow(null);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl md:text-2xl text-bg-primary font-bold">Users</h2>
        <Link
          to="add"
          className="flex justify-center items-center px-4 py-1 rounded-md text-base bg-bg-primary font-semibold text-white hover:bg-bg-primary/90"
        >
          <Plus className="mr-2 h-4 w-4 text-white" /> Add User
        </Link>
      </div>
      {loadingUser ? (
        <FullPageLoader />
      ) : (
        <Table
          data={users}
          columns={Columns}
          statusKey="status"
          // filterKeys={["status"]}
          // titles={{ status: "status" }}
          onEdit={(item) => handleEdit({ ...item, type: 'name' })}
          onDelete={handleDelete}
          className="w-full bg-white rounded-lg shadow-md p-4 md:p-6"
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

export default Users;