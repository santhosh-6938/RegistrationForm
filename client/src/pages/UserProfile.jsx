import { useEffect, useState } from "react";
import { useParams,useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE = import.meta.env.VITE_SERVER_URL || "http://localhost:8000/api";

export default function UserProfile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch user data
  useEffect(() => {
    setLoading(true);
    setError(null);
    console.log("Fetching user data for ID:", id);
    console.log("API URL:", `${API_BASE}/${id}`);
    
    axios
      .get(`${API_BASE}/${id}`)
      .then((res) => {
        console.log("User data received:", res.data);
        setUser(res.data.user);
      })
      .catch((err) => {
        console.error("Error fetching user:", err.response?.data);
        setError(err.response?.data?.error || "Failed to load user");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  // Helper to build file URLs
  const getFileUrl = (filePath) => {
    if (!filePath) return null;
    
    // Since we're now storing only filenames in the database,
    // we need to prepend 'uploads/' to construct the correct URL
    const normalizedPath = filePath.startsWith('uploads/') ? filePath : `uploads/${filePath}`;
    
    // Strip /api if exists in base URL, fallback to base URL as is
    const baseUrl = import.meta.env.VITE_SERVER_URL.replace(/\/api\/?$/, "");
    const finalUrl = `${baseUrl}/${normalizedPath}`;
    
    return finalUrl;
  };

  // Format date nicely or fallback
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      if (isNaN(d)) return "N/A";
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  // Calculate age from date of birth
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return "N/A";
    try {
      const dob = new Date(dateOfBirth);
      if (isNaN(dob.getTime())) return "N/A";
      
      const today = new Date();
      let age = today.getFullYear() - dob.getFullYear();
      const monthDiff = today.getMonth() - dob.getMonth();
      
      // Adjust age if birthday hasn't occurred this year
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      
      return age;
    } catch {
      return "N/A";
    }
  };

  if (loading) {
    // Simple nice loading UI
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <div className="animate-pulse space-y-4 w-full max-w-lg p-6 bg-white rounded-lg shadow-md border border-gray-200">
          <div className="h-8 bg-blue-300 rounded w-3/5 mx-auto"></div>
          <div className="h-6 bg-gray-300 rounded"></div>
          <div className="h-6 bg-gray-300 rounded w-4/5"></div>
          <div className="h-6 bg-gray-300 rounded w-2/3"></div>
          <div className="h-6 bg-gray-300 rounded w-5/6"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto p-6 bg-white rounded-lg shadow-md border border-red-300">
        <p className="text-center text-red-600 font-semibold mb-4">
          Error: {error}
        </p>
        <button
          onClick={() => {
            setError(null);
            setLoading(true);
            setUser(null);
          }}
          className="block mx-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <p className="text-center p-8 text-gray-600 font-medium">
        User not found.
      </p>
    );
  }

  const fullName = [user.firstName, user.middleName, user.lastName]
    .filter(Boolean)
    .join(" ");

  // Parse address data and format it nicely
  const formatAddress = (addr) => {
    if (!addr) {
      return <p className="text-gray-500 italic">No address available</p>;
    }

    // Parse address if it's a string
    let addressObj = addr;
    if (typeof addr === 'string') {
      try {
        addressObj = JSON.parse(addr);
      } catch (e) {
        console.error('Error parsing address:', e);
        return <p className="text-gray-500 italic">Address data corrupted</p>;
      }
    }

    // If it's still not an object, show error
    if (typeof addressObj !== 'object' || addressObj === null) {
      return <p className="text-gray-500 italic">Invalid address format</p>;
    }

    return (
      <div className="space-y-2 text-blue-900">
        {addressObj.doorNo && (
          <p>
            <span className="font-semibold">Door No:</span> {addressObj.doorNo}
          </p>
        )}
        {addressObj.landmark && (
          <p>
            <span className="font-semibold">Landmark:</span> {addressObj.landmark}
          </p>
        )}
        {addressObj.village && (
          <p>
            <span className="font-semibold">Village/Town:</span> {addressObj.village}
          </p>
        )}
        {addressObj.district && (
          <p>
            <span className="font-semibold">District:</span> {addressObj.district}
          </p>
        )}
        {addressObj.state && (
          <p>
            <span className="font-semibold">State:</span> {addressObj.state}
          </p>
        )}
        {addressObj.country && (
          <p>
            <span className="font-semibold">Country:</span> {addressObj.country}
          </p>
        )}
        {addressObj.pincode && (
          <p>
            <span className="font-semibold">Pincode:</span> {addressObj.pincode}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto p-8 bg-white rounded-2xl shadow-lg border border-gray-200 mt-12">
      <h1 className="text-4xl font-extrabold mb-8 text-blue-700 text-center select-text drop-shadow-sm">
        User Profile
      </h1>

      {/* Basic Info */}
      <section className="mb-10">
        <h2 className="font-semibold text-2xl mb-4 border-b border-blue-300 pb-2">
          Basic Info
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3 text-blue-900 text-lg">
          <div>
            <p>
              <span className="font-semibold">Username:</span>{" "}
              {user.username || "N/A"}
            </p>
            <p>
              <span className="font-semibold">Email:</span>{" "}
              {user.email || "N/A"}
            </p>
            <p>
              <span className="font-semibold">Date of Birth:</span>{" "}
              {formatDate(user.dob)}
            </p>
            <p>
              <span className="font-semibold">Mobile Number:</span>{" "}
              {user.mobileCountryCode ? `+${user.mobileCountryCode} ` : ""}{user.mobileNumber || "N/A"}
            </p>
            <p>
              <span className="font-semibold">Gender:</span>{" "}
              {user.gender || "N/A"}
            </p>
            <p>
              <span className="font-semibold">Age (calculated):</span>{" "}
              {calculateAge(user.dob)}
            </p>
          </div>
          <div>
            <p>
              <span className="font-semibold">Full Name:</span>{" "}
              {fullName || "N/A"}
            </p>
            <p>
              <span className="font-semibold">Alternate Email:</span>{" "}
              {user.alternateEmail || "N/A"}
            </p>
            <p>
              <span className="font-semibold">Alternate Mobile:</span>{" "}
              {user.alternateMobileCountryCode ? `+${user.alternateMobileCountryCode} ` : ""}{user.alternateMobileNumber || "N/A"}
            </p>
          </div>
        </div>
      </section>

      {/* Parents */}
      <section className="mb-10">
        <h2 className="font-semibold text-2xl mb-4 border-b border-blue-300 pb-2">
          Parents
        </h2>
        <p>
          <strong>Father's Name:</strong> {user.fathersName || "N/A"}
        </p>
        <p>
          <strong>Father's Occupation:</strong>{" "}
          {user.fathersOccupation || "N/A"}
        </p>
        <p>
          <strong>Mother's Name:</strong> {user.mothersName || "N/A"}
        </p>
        <p>
          <strong>Mother's Occupation:</strong>{" "}
          {user.mothersOccupation || "N/A"}
        </p>
      </section>

      {/* Addresses */}
      <section className="mb-10">
        <h2 className="font-semibold text-2xl mb-4 border-b border-blue-300 pb-2">
          Addresses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 shadow-sm">
            <h3 className="font-semibold text-lg mb-2 text-blue-700">
              Permanent Address
            </h3>
            {formatAddress(user.permanentAddress)}
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 shadow-sm">
            <h3 className="font-semibold text-lg mb-2 text-blue-700">
              Current Address
            </h3>
            {formatAddress(user.currentAddress)}
          </div>
        </div>
      </section>

      {/* Files */}
      <section className="mb-8">
        <h2 className="font-semibold text-2xl mb-4 border-b border-blue-300 pb-2">
          Files
        </h2>
        <div className="space-y-3 text-lg text-blue-900">
          <FileLink label="Profile Image" url={getFileUrl(user.profileImage)} />
          <FileLink label="Resume" url={getFileUrl(user.resume)} />
          <FileLink
            label="Date of Birth Proof"
            url={getFileUrl(user.dobProof)}
          />
        </div>
      </section>

      {/* Status */}
      <p className="text-center text-gray-600 text-lg mt-8 select-text">
        <span className="font-semibold">Status:</span>{" "}
        <span className="capitalize">{user.status || "N/A"}</span>
      </p>
      <div className="mt-8 flex justify-center gap-4">
        <button
          onClick={() => navigate("/")}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg shadow"
        >
          Back to Home
        </button>
        <button
          onClick={() => {
            // Clear any saved draft data from localStorage
            const lastDraftKey = localStorage.getItem("lastDraftKey");
            if (lastDraftKey) {
              localStorage.removeItem(lastDraftKey);
              localStorage.removeItem("lastDraftKey");
              toast.success("Draft data cleared successfully!");
            }
            // Navigate to registration page with clean state
            navigate("/");
          }}
          className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg shadow"
        >
          Create New User
        </button>
      </div>
      <ToastContainer />
    </div>
  );
}

// Separate file link component for reuse and styling
const FileLink = ({ label, url }) => {
  if (!url)
    return (
      <p>
        <strong>{label}:</strong> Not uploaded
      </p>
    );

  return (
    <p>
      <strong>{label}:</strong>{" "}
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline hover:text-blue-800 transition"
      >
        View
      </a>
    </p>
  );
};
