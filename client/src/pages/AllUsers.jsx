import { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE = import.meta.env.VITE_SERVER_URL;

export default function AllUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    axios.get(`${API_BASE}/users`)
      .then(res => setUsers(res.data.users))
      .catch(err => {
        toast.error(err.response?.data?.error || "Failed to fetch users");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white rounded-2xl shadow-lg border border-gray-200 mt-12">
      <h1 className="text-3xl font-bold mb-6 text-blue-700 text-center">All Registered Users</h1>
      <ToastContainer position="top-right" />
      {loading ? (
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-100">
              <th className="p-2 text-left">Username</th>
              <th className="p-2 text-left">Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id} className="border-b">
                <td className="p-2">{user.username}</td>
                <td className="p-2">{user.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}