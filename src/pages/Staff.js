// Filename: Staff.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiEdit, FiTrash2 } from "react-icons/fi";

export default function Staff() {
  const [staffList, setStaffList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [recentActivity, setRecentActivity] = useState([]);

  const [name, setName] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [previewPhoto, setPreviewPhoto] = useState("");
  const [title, setTitle] = useState("");
  const [mobile, setMobile] = useState("");
  const [doj, setDoj] = useState("");

  const API_URL = "http://localhost:8080/api/staff";

  const fetchStaff = async () => {
    try {
      const res = await axios.get(API_URL);
      setStaffList(res.data);
    } catch (err) {
      console.error("Error fetching staff:", err);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setName("");
    setTitle("");
    setMobile("");
    setDoj("");
    setPhotoFile(null);
    setPreviewPhoto("");
    setIsEditing(false);
    setEditId(null);
  };

  const handleAddStaff = async () => {
    if (!name || !title || !mobile || !doj || !photoFile) {
      alert("⚠️ Please fill all fields!");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("title", title);
    formData.append("mobile", mobile);
    formData.append("doj", doj);
    formData.append("photo", photoFile);

    try {
      const res = await axios.post(API_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setStaffList([...staffList, res.data]);
      setRecentActivity(prev => [`Added staff: ${name}`, ...prev]);
      resetForm();
      setShowModal(false);
    } catch (err) {
      console.error("Error adding staff:", err);
    }
  };

  const handleUpdateStaff = async () => {
    if (!name || !title || !mobile || !doj) {
      alert("⚠️ Please fill all fields!");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("title", title);
    formData.append("mobile", mobile);
    formData.append("doj", doj);
    if (photoFile) formData.append("photo", photoFile);

    try {
      const res = await axios.put(`${API_URL}/${editId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const updatedList = staffList.map((s) => (s.id === editId ? res.data : s));
      setStaffList(updatedList);
      setRecentActivity(prev => [`Updated staff: ${name}`, ...prev]);
      resetForm();
      setShowModal(false);
    } catch (err) {
      console.error("Error updating staff:", err);
    }
  };

  const handleDelete = async (id, name) => {
    const confirmDelete = window.confirm(`⚠️ Are you sure you want to delete "${name}"?`);
    if (!confirmDelete) return;
    try {
      await axios.delete(`${API_URL}/${id}`);
      setStaffList(staffList.filter((s) => s.id !== id));
      setRecentActivity(prev => [`Deleted staff: ${name}`, ...prev]);
    } catch (err) {
      console.error("Error deleting staff:", err);
    }
  };

  const handleEdit = (staff) => {
    setName(staff.name);
    setTitle(staff.title);
    setMobile(staff.mobile);
    setDoj(staff.doj);
    setPreviewPhoto(staff.photoPath || "");
    setEditId(staff.id);
    setIsEditing(true);
    setShowModal(true);
  };

  // Client-side filtering
  const filteredStaff = staffList.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.mobile.includes(searchTerm)
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-extrabold mb-6 text-gray-800">Staff Dashboard</h2>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
          <div>
            <p className="text-gray-500">Total Staff</p>
            <p className="text-2xl font-bold">{staffList.length}</p>
          </div>
          <div className="text-green-500 text-3xl">👥</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
          <div>
            <p className="text-gray-500">Recently Added</p>
            <p className="text-1xl font-bold">
              {staffList.length > 0
                ? `${staffList[staffList.length - 1].name}`
                : "No staff"}
            </p>
          </div>
          <div className="text-blue-500 text-3xl">🆕</div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
          <div>
            <p className="text-gray-500">Joined This Month</p>
            <p className="text-2xl font-bold">
              {staffList.filter(s => {
                const doj = new Date(s.doj);
                const now = new Date();
                return doj.getMonth() === now.getMonth() && doj.getFullYear() === now.getFullYear();
              }).length}
            </p>
          </div>
          <div className="text-indigo-500 text-3xl">📅</div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow flex items-center justify-between">
          <div>
            <p className="text-gray-500">Managers</p>
            <p className="text-2xl font-bold">
              {staffList.filter(s => s.title.toLowerCase().includes("manager")).length}
            </p>
          </div>
          <div className="text-red-500 text-3xl">👔</div>
        </div>

      </div>

      {/* Search & Add */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-4 space-y-2 sm:space-y-0">
        <input
          type="text"
          placeholder="Search by Name, Title, Mobile..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border p-2 rounded w-full sm:w-1/3 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-red-500 transition"
        >
          Add New Staff
        </button>
      </div>

      {/* Staff Table */}
      <div className="overflow-x-auto bg-white shadow rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-green-600 text-white">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-medium uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-sm font-medium uppercase tracking-wider">Photo</th>
              <th className="px-6 py-3 text-left text-sm font-medium uppercase tracking-wider">Title</th>
              <th className="px-6 py-3 text-left text-sm font-medium uppercase tracking-wider">Mobile</th>
              <th className="px-6 py-3 text-left text-sm font-medium uppercase tracking-wider">DOJ</th>
              <th className="px-6 py-3 text-left text-sm font-medium uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredStaff.length > 0 ? (
              filteredStaff.map((staff, idx) => (
                <tr
                  key={staff.id}
                  className={`${idx % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-gray-100 transition`}
                >
                  <td className="px-6 py-4 whitespace-nowrap">{staff.name}</td>
                  <td className="px-6 py-4">
                    {staff.photoPath && (
                      <img
                        src={`http://localhost:8080/${staff.photoPath}`}
                        alt={staff.name}
                        className="w-12 h-12 object-cover rounded-full mx-auto"
                      />
                    )}
                  </td>
                  <td className="px-6 py-4">{staff.title}</td>
                  <td className="px-6 py-4">{staff.mobile}</td>
                  <td className="px-6 py-4">{staff.doj}</td>
                  <td className="px-6 py-4 flex space-x-2">
                    <button
                      onClick={() => handleEdit(staff)}
                      className="flex items-center space-x-1 bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
                    >
                      <FiEdit /> <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(staff.id, staff.name)}
                      className="flex items-center space-x-1 bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                    >
                      <FiTrash2 /> <span>Delete</span>
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-6 text-gray-500">
                  No staff found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-bold mb-2 text-gray-700">Recent Activity</h3>
        <ul className="list-disc pl-5 space-y-1 text-gray-600">
          {recentActivity.length > 0 ? (
            recentActivity.map((act, idx) => <li key={idx}>{act}</li>)
          ) : (
            <li>No recent activity</li>
          )}
        </ul>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md animate-fade-in">
            <h3 className="text-xl font-bold mb-4 text-gray-800">
              {isEditing ? "Edit Staff" : "Add Staff"}
            </h3>

            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border p-3 rounded w-full mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="border p-3 rounded w-full mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            {previewPhoto && (
              <img
                src={previewPhoto}
                alt="Preview"
                className="w-20 h-20 object-cover rounded-full mb-3 mx-auto border"
              />
            )}

            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border p-3 rounded w-full mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

            <input
              type="text"
              placeholder="Mobile"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="border p-3 rounded w-full mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

            <input
              type="date"
              value={doj}
              onChange={(e) => setDoj(e.target.value)}
              className="border p-3 rounded w-full mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  resetForm();
                  setShowModal(false);
                }}
                className="bg-gray-400 text-white px-5 py-2 rounded hover:bg-gray-500 transition"
              >
                Cancel
              </button>
              <button
                onClick={isEditing ? handleUpdateStaff : handleAddStaff}
                className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700 transition"
              >
                {isEditing ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
