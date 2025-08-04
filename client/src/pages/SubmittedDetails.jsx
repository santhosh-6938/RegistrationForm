import React, { useEffect, useState } from "react";
import { getSubmittedUser } from "../API/userApi.js";
import { useNavigate } from "react-router-dom";

export default function SubmittedDetails({ id }) {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    getSubmittedUser(id)
      .then((res) => setUser(res.data.user))
      .catch((err) => alert(err.response?.data?.error || "Fetch failed"));
  }, [id]);

  if (!user)
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500 text-lg">Loading...</p>
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-2xl shadow-lg border border-gray-200">
      <h2 className="text-3xl font-bold mb-6 text-blue-700 border-b pb-2">
        Submitted Details
      </h2>
      <div className="space-y-4 text-gray-700">
        <div>
          <span className="font-semibold">Name:</span> {user.firstName}{" "}
          {user.middleName} {user.lastName}
        </div>
        <div>
          <span className="font-semibold">Email:</span> {user.email}
        </div>
        <div>
          <span className="font-semibold">DOB:</span>{" "}
          {new Date(user.dob).toLocaleDateString()}
        </div>
        <div>
          <span className="font-semibold">Status:</span> {user.status}
        </div>
        <div>
          <span className="font-semibold">Profile Image:</span>{" "}
          <a
            href={`/${user.profileImage}`}
            target="_blank"
            className="text-blue-600 underline hover:text-blue-800"
          >
            View
          </a>
        </div>
        <div>
          <span className="font-semibold">Resume:</span>{" "}
          <a
            href={`/${user.resume}`}
            target="_blank"
            className="text-blue-600 underline hover:text-blue-800"
          >
            View
          </a>
        </div>
        <div>
          <span className="font-semibold">DOB Proof:</span>{" "}
          <a
            href={`/${user.dobProof}`}
            target="_blank"
            className="text-blue-600 underline hover:text-blue-800"
          >
            View
          </a>
        </div>
      </div>
    </div>
  );
}
