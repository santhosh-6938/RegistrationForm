import { useEffect, useState } from "react";
import axios from "axios";
import { Country, State, City } from "country-state-city";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import "react-toastify/dist/ReactToastify.css";
import validator from "validator";

const initialAddress = {
  doorNo: "",
  landmark: "",
  village: "",
  district: "",
  state: "",
  country: "",
  pincode: "",
};

const defaultData = {
  username: "",
  firstName: "",
  middleName: "",
  lastName: "",
  email: "",
  alternateEmail: "",
  dob: "",
  mobileNumber: "",
  mobileCountryCode: "91", // Default to India
  alternateMobileNumber: "",
  alternateMobileCountryCode: "91", // Default to India
  gender: "",
  fathersName: "",
  fathersOccupation: "",
  mothersName: "",
  mothersOccupation: "",
  currentAddress: { ...initialAddress },
  permanentAddress: { ...initialAddress },
  status: "draft",
};

const API_BASE = import.meta.env.VITE_SERVER_URL || "http://localhost:8000/api";

export default function UserRegistrationForm() {
  const [formData, setFormData] = useState(() => {
    try {
      const lastKey = localStorage.getItem("lastDraftKey") || "";
      if (lastKey) {
        const saved = localStorage.getItem(lastKey);
        if (saved) {
          const parsedData = JSON.parse(saved);
          
          // Handle date of birth - convert to YYYY-MM-DD format for HTML date input
          if (parsedData.dob) {
            try {
              const dobDate = new Date(parsedData.dob);
              if (!isNaN(dobDate.getTime())) {
                // Convert to YYYY-MM-DD format for HTML date input
                const year = dobDate.getFullYear();
                const month = String(dobDate.getMonth() + 1).padStart(2, '0');
                const day = String(dobDate.getDate()).padStart(2, '0');
                parsedData.dob = `${year}-${month}-${day}`;
              }
            } catch (e) {
              console.error('Error parsing date of birth from localStorage:', e);
            }
          }
          
          // Parse address strings back to objects if they're strings
          if (typeof parsedData.currentAddress === 'string') {
            try {
              parsedData.currentAddress = JSON.parse(parsedData.currentAddress);
            } catch (e) {
              console.error('Error parsing currentAddress:', e);
              parsedData.currentAddress = { ...initialAddress };
            }
          }
          
          if (typeof parsedData.permanentAddress === 'string') {
            try {
              parsedData.permanentAddress = JSON.parse(parsedData.permanentAddress);
            } catch (e) {
              console.error('Error parsing permanentAddress:', e);
              parsedData.permanentAddress = { ...initialAddress };
            }
          }
          
          return parsedData;
        }
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
    }
    return { ...defaultData };
  });

  const [files, setFiles] = useState({});
  const [sameAddress, setSameAddress] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [consent, setConsent] = useState(false);

  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [isEditing, setIsEditing] = useState(true);
  const [draftId, setDraftId] = useState(null);

  const [permanentCountries, setPermanentCountries] = useState([]);
  const [permanentStates, setPermanentStates] = useState([]);
  const [permanentDistricts, setPermanentDistricts] = useState([]);
  const [currentCountries, setCurrentCountries] = useState([]);
  const [currentStates, setCurrentStates] = useState([]);
  const [currentDistricts, setCurrentDistricts] = useState([]);

  const [preview, setPreview] = useState({ open: false, file: null, type: "" });

  const navigate = useNavigate();

  // Initialize countries once
  useEffect(() => {
    setPermanentCountries(Country.getAllCountries());
    setCurrentCountries(Country.getAllCountries());
  }, []);

  // Permanent address cascading
  useEffect(() => {
    if (formData.permanentAddress.country) {
      setPermanentStates(
        State.getStatesOfCountry(formData.permanentAddress.country)
      );
    } else setPermanentStates([]);
    setPermanentDistricts([]);
  }, [formData.permanentAddress.country]);

  useEffect(() => {
    if (formData.permanentAddress.country && formData.permanentAddress.state) {
      setPermanentDistricts(
        City.getCitiesOfState(
          formData.permanentAddress.country,
          formData.permanentAddress.state
        )
      );
    } else setPermanentDistricts([]);
  }, [formData.permanentAddress.state, formData.permanentAddress.country]);

  // Current address cascading
  useEffect(() => {
    if (formData.currentAddress.country) {
      setCurrentStates(
        State.getStatesOfCountry(formData.currentAddress.country)
      );
    } else setCurrentStates([]);
    setCurrentDistricts([]);
  }, [formData.currentAddress.country]);

  useEffect(() => {
    if (formData.currentAddress.country && formData.currentAddress.state) {
      setCurrentDistricts(
        City.getCitiesOfState(
          formData.currentAddress.country,
          formData.currentAddress.state
        )
      );
    } else setCurrentDistricts([]);
  }, [formData.currentAddress.state, formData.currentAddress.country]);

  // Sync current address if checkbox checked
  useEffect(() => {
    if (sameAddress) {
      setFormData((prev) => ({
        ...prev,
        currentAddress: { ...prev.permanentAddress },
      }));
    }
  }, [sameAddress, formData.permanentAddress]);

  // Autosave draft locally keyed by email
  useEffect(() => {
    if (formData.status === "draft" && formData.email) {
      const key = `userDraft_${formData.email}`;
      localStorage.setItem(key, JSON.stringify(formData));
      localStorage.setItem("lastDraftKey", key);
    }
  }, [formData]);

  const notifySuccess = (msg) => toast.success(msg, { autoClose: 3000 });
  const notifyError = (msg) =>
    toast.error(msg || "Operation failed", { autoClose: 5000 });
  const notifyWarn = (msg) => toast.warn(msg, { autoClose: 4000 });

  // Validation functions
  const validateMobile = (mobile) => {
    // Remove country code and check if remaining digits are valid
    // Phone input includes country code, so we need to check the actual number part
    if (!mobile) return false;
    
    // Remove the country code (first 1-4 digits) and check remaining digits
    const numberWithoutCode = mobile.replace(/^\d{1,4}/, '');
    
    // Check if the remaining number has at least 7 digits (minimum for most countries)
    const mobileRegex = /^\d{7,15}$/;
    return mobileRegex.test(numberWithoutCode);
  };

  const validateField = (name, value) => {
    const errors = { ...fieldErrors };
    
    switch (name) {
      case 'email':
      case 'alternateEmail':
        if (value && !validator.isEmail(value)) {
          errors[name] = 'Please enter a valid email address';
        } else if (name === 'alternateEmail' && value && value === formData.email) {
          errors[name] = 'Alternate email must be different from primary email';
        } else {
          delete errors[name];
        }
        break;
      case 'mobileNumber':
      case 'alternateMobileNumber':
        if (value && !validateMobile(value)) {
          errors[name] = 'Please enter a valid 10-digit mobile number';
        } else if (name === 'alternateMobileNumber' && value && value === formData.mobileNumber) {
          errors[name] = 'Alternate mobile number must be different from primary mobile number';
        } else {
          delete errors[name];
        }
        break;
      case 'dob':
        if (value) {
          const date = new Date(value);
          if (isNaN(date.getTime())) {
            errors[name] = 'Please enter a valid date';
          } else {
            delete errors[name];
          }
        }
        break;
      default:
        if (value === '' && ['firstName', 'lastName', 'email', 'mobileNumber', 'fathersName', 'mothersName'].includes(name)) {
          errors[name] = 'This field is required';
        } else {
          delete errors[name];
        }
    }
    
    setFieldErrors(errors);
  };

  // Helper function to parse user data from server response
  const parseUserData = (userData) => {
    const parsedData = { ...userData };
    
    // Handle date of birth - convert to YYYY-MM-DD format for HTML date input
    if (parsedData.dob) {
      try {
        const dobDate = new Date(parsedData.dob);
        if (!isNaN(dobDate.getTime())) {
          // Convert to YYYY-MM-DD format for HTML date input
          const year = dobDate.getFullYear();
          const month = String(dobDate.getMonth() + 1).padStart(2, '0');
          const day = String(dobDate.getDate()).padStart(2, '0');
          parsedData.dob = `${year}-${month}-${day}`;
        }
      } catch (e) {
        console.error('Error parsing date of birth:', e);
      }
    }
    
    // Handle address data - now stored as objects, but handle both cases
    if (typeof parsedData.currentAddress === 'string') {
      try {
        parsedData.currentAddress = JSON.parse(parsedData.currentAddress);
      } catch (e) {
        console.error('Error parsing currentAddress from response:', e);
        parsedData.currentAddress = { ...initialAddress };
      }
    } else if (!parsedData.currentAddress) {
      parsedData.currentAddress = { ...initialAddress };
    }
    
    if (typeof parsedData.permanentAddress === 'string') {
      try {
        parsedData.permanentAddress = JSON.parse(parsedData.permanentAddress);
      } catch (e) {
        console.error('Error parsing permanentAddress from response:', e);
        parsedData.permanentAddress = { ...initialAddress };
      }
    } else if (!parsedData.permanentAddress) {
      parsedData.permanentAddress = { ...initialAddress };
    }
    
    return parsedData;
  };

  // Validate all required fields at once
  const validateAllFields = () => {
    const errors = {};
    // List of required fields
    const requiredFields = [
      "username",
      "firstName",
      "lastName",
      "email",
      "dob",
      "mobileNumber",
      "gender",
      "fathersName",
      "fathersOccupation",
      "mothersName",
      "mothersOccupation",
    ];
    requiredFields.forEach((field) => {
      if (!formData[field] || formData[field].trim() === "") {
        errors[field] = "This field is required";
      } else {
        // Additional validation for email and mobile
        if ((field === "email" || field === "alternateEmail") && !validator.isEmail(formData[field])) {
          errors[field] = "Please enter a valid email address";
        }
        if ((field === "mobileNumber" || field === "alternateMobileNumber") && !validateMobile(formData[field])) {
          errors[field] = "Please enter a valid 10-digit mobile number";
        }
      }
    });
    
    // Additional validation for alternate email
    if (formData.alternateEmail && formData.alternateEmail === formData.email) {
      errors.alternateEmail = "Alternate email must be different from primary email";
    }
    
    // Additional validation for alternate mobile number
    if (formData.alternateMobileNumber && formData.alternateMobileNumber === formData.mobileNumber) {
      errors.alternateMobileNumber = "Alternate mobile number must be different from primary mobile number";
    }
    // Address fields
    const addressFields = [
      "doorNo",
      "landmark",
      "village",
      "country",
      "state",
      "district",
      "pincode",
    ];
    ["currentAddress", "permanentAddress"].forEach((addrType) => {
      addressFields.forEach((field) => {
        if (!formData[addrType][field] || formData[addrType][field].toString().trim() === "") {
          errors[`${addrType}.${field}`] = "This field is required";
        }
      });
    });
    // File validation for submission
    if (formData.status === "submitted" || formData.status === "submitted") {
      if (!files.dobProof) {
        errors["dobProof"] = "DOB Proof is required";
      }
    }
    setFieldErrors(errors);
    return errors;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Validate field on change
    validateField(name, value);
    
    if (name.includes("currentAddress") || name.includes("permanentAddress")) {
      const [field, key] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [field]: { ...prev[field], [key]: value },
      }));
      if (sameAddress && field === "permanentAddress") {
        setFormData((prev) => ({
          ...prev,
          currentAddress: {
            ...prev.currentAddress,
            [key]: value,
          },
        }));
      }
    } else if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSameAddress = (e) => {
    const checked = e.target.checked;
    setSameAddress(checked);
    if (checked) {
      setFormData((prev) => ({
        ...prev,
        currentAddress: { ...prev.permanentAddress },
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFiles((prev) => ({ ...prev, [e.target.name]: file }));
  };

  const handleRemoveFile = (name) => {
    setFiles((prev) => ({ ...prev, [name]: undefined }));
  };

  // Update handleSubmit to use full-form validation
  const handleSubmit = async (e, overrideStatus = null) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!consent) {
      notifyError("Please click the checkbox to confirm that all information provided is correct before submitting.");
      return;
    }

    // Validate all fields on submit
    const errors = validateAllFields();
    if (Object.keys(errors).length > 0) {
      notifyError("Please fill all required fields correctly.");
      return;
    }

    try {
      const data = new FormData();
      const currentStatus = overrideStatus || formData.status;

      // Append form data
      for (const key in formData) {
        if (
          (key === "currentAddress" || key === "permanentAddress") &&
          typeof formData[key] === "object"
        ) {
          data.append(key, JSON.stringify(formData[key]));
        } else if (key === "status") {
          // Always set status to currentStatus
          data.append("status", currentStatus);
        } else {
          data.append(key, formData[key]);
        }
      }

      // Append files
      for (const key in files) {
        if (files[key]) data.append(key, files[key]);
      }

      if (currentStatus === "draft") {
        if (!draftId) {
          // ✅ CREATE draft
          const res = await axios.post(`${API_BASE}/register`, data, {
            withCredentials: true, // Optional, for cookies-based auth
          });
          setDraftId(res.data.user._id);
          setIsDraftSaved(true);
          setIsEditing(false);
          setFormData((prev) => ({ ...prev, ...parseUserData(res.data.user) }));
          notifySuccess("Draft saved successfully.");
        } else {
          // ✅ UPDATE draft
          const res = await axios.put(`${API_BASE}/${draftId}/draft`, data, {
            withCredentials: true,
          });
          setIsEditing(false);
          setFormData((prev) => ({ ...prev, ...parseUserData(res.data.user) }));
          notifySuccess("Draft updated successfully.");
        }
      } else if (currentStatus === "submitted") {
        // ✅ DIRECT SUBMISSION - No draft required
        if (!draftId) {
          // Direct submission without draft
          const res = await axios.post(`${API_BASE}/register`, data, {
            withCredentials: true,
          });
          setDraftId(res.data.user._id);
          notifySuccess(res.data.message || "Form submitted successfully.");
          
          console.log("Submission successful, redirecting to:", `/profile/${res.data.user._id}`);
          console.log("User data:", res.data.user);
          
          // Redirect to profile page
          navigate(`/profile/${res.data.user._id}`);
        } else {
          // Submit existing draft
          const res = await axios.post(`${API_BASE}/${draftId}/submit`, null, {
            withCredentials: true,
          });
          notifySuccess(res.data.message || "Form submitted successfully.");

          console.log("Draft submission successful, redirecting to:", `/profile/${draftId}`);
          
          // Redirect to profile page
          navigate(`/profile/${draftId}`);
        }
      }
    } catch (err) {
      console.error("Submission error:", err.response?.data);
      
      // Handle validation errors with specific field messages
      if (err.response?.data?.error === "Validation failed" && err.response?.data?.details) {
        const validationErrors = err.response.data.details;
        validationErrors.forEach(error => {
          notifyError(error);
        });
      } else if (err.response?.data?.error === "Missing required fields for submission" && err.response?.data?.details) {
        const missingFields = err.response.data.details;
        missingFields.forEach(field => {
          notifyError(field);
        });
      } else if (err.response?.data?.error === "Missing required address fields" && err.response?.data?.details) {
        const missingAddressFields = err.response.data.details;
        missingAddressFields.forEach(field => {
          notifyError(field);
        });
      } else if (err.response?.data?.error === "Missing required files" && err.response?.data?.details) {
        const missingFiles = err.response.data.details;
        missingFiles.forEach(file => {
          notifyError(file);
        });
      } else {
        notifyError(err.response?.data?.error || "Submission failed");
      }
    }
  };



  const labelClass = "mb-1 text-sm font-medium text-blue-800";
  const inputClass =
    "p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 placeholder-blue-400 bg-white text-blue-900 transition placeholder:text-blue-400";

  const getDropdownOptions = (arr, valKey, labelKey) =>
    arr.map((item) => (
      <option key={item[valKey]} value={item[valKey]}>
        {item[labelKey] || item[valKey]}
      </option>
    ));

  return (
    <>
      <ToastContainer position="top-right" />
      <form
        onSubmit={handleSubmit}
        className="max-w-6xl mx-auto p-6 bg-white rounded-2xl shadow-xl border border-gray-200"
        autoComplete="off"
      >
        <h2 className="text-3xl font-bold text-blue-700 text-center mb-8">
          User Registration Form
        </h2>

        <div className="text-center mb-6">
          <p className="text-sm text-blue-600">
            Fields marked with <span className="text-red-500 font-semibold">*</span> are required for submission
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-16">
          {/* --- LEFT COLUMN: User details + parents + files + status --- */}
          <div className="flex flex-col gap-6">
            {/* User Details */}
            {[
              ["username", "Username *"],
              ["firstName", "First Name *"],
              ["middleName", "Middle Name"],
              ["lastName", "Last Name *"],
              ["email", "Email *", "email"],
              ["alternateEmail", "Alternate Email", "email"],
              ["dob", "Date of Birth *", "date"],
            ].map(([name, label, type = "text"]) => (
              <div key={name} className="flex flex-col">
                <label className={labelClass}>{label}</label>
                <input
                  name={name}
                  type={type}
                  value={formData[name] || ""}
                  onChange={handleChange}
                  required={[
                    "firstName",
                    "lastName",
                    "email",
                    "dob",
                  ].includes(name)}
                  placeholder={label}
                  className={`${inputClass} w-full max-w-[340px] ${
                    fieldErrors[name] ? 'border-red-500 focus:ring-red-400' : ''
                  }`}
                  disabled={!isEditing}
                />
                {fieldErrors[name] && (
                  <span className="text-red-500 text-sm mt-1">{fieldErrors[name]}</span>
                )}
              </div>
            ))}

            {/* Mobile Number Field */}
            <div className="flex flex-col">
              <label className={labelClass}>Mobile Number *</label>
              <PhoneInput
                country={"in"}
                value={formData.mobileNumber}
                onChange={(phone, country) => {
                  setFormData(prev => ({
                    ...prev,
                    mobileNumber: phone,
                    mobileCountryCode: country.dialCode
                  }));
                  validateField('mobileNumber', phone);
                }}
                inputClass={`${inputClass} w-full max-w-[340px] ${
                  fieldErrors.mobileNumber ? 'border-red-500 focus:ring-red-400' : ''
                }`}
                disabled={!isEditing}
                enableSearch={true}
                searchPlaceholder="Search country..."
                inputProps={{
                  required: true,
                  placeholder: "Enter mobile number"
                }}
              />
              {fieldErrors.mobileNumber && (
                <span className="text-red-500 text-sm mt-1">{fieldErrors.mobileNumber}</span>
              )}
            </div>

            {/* Alternate Mobile Number Field */}
            <div className="flex flex-col">
              <label className={labelClass}>Alternate Mobile Number</label>
              <PhoneInput
                country={"in"}
                value={formData.alternateMobileNumber}
                onChange={(phone, country) => {
                  setFormData(prev => ({
                    ...prev,
                    alternateMobileNumber: phone,
                    alternateMobileCountryCode: country.dialCode
                  }));
                  validateField('alternateMobileNumber', phone);
                }}
                inputClass={`${inputClass} w-full max-w-[340px] ${
                  fieldErrors.alternateMobileNumber ? 'border-red-500 focus:ring-red-400' : ''
                }`}
                disabled={!isEditing}
                enableSearch={true}
                searchPlaceholder="Search country..."
                inputProps={{
                  placeholder: "Enter alternate mobile number"
                }}
              />
              {fieldErrors.alternateMobileNumber && (
                <span className="text-red-500 text-sm mt-1">{fieldErrors.alternateMobileNumber}</span>
              )}
            </div>

            {/* Gender Field */}
            <div className="flex flex-col">
              <label className={labelClass}>Gender *</label>
              <select
                name="gender"
                value={formData.gender || ""}
                onChange={handleChange}
                required
                className={`${inputClass} w-full max-w-[340px] ${
                  fieldErrors.gender ? 'border-red-500 focus:ring-red-400' : ''
                }`}
                disabled={!isEditing}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
              {fieldErrors.gender && (
                <span className="text-red-500 text-sm mt-1">{fieldErrors.gender}</span>
              )}
            </div>

            {/* Parents Info */}
            {[
              ["fathersName", "Father's Name *"],
              ["fathersOccupation", "Father's Occupation *"],
              ["mothersName", "Mother's Name *"],
              ["mothersOccupation", "Mother's Occupation *"],
            ].map(([name, label]) => (
              <div key={name} className="flex flex-col">
                <label className={labelClass}>{label}</label>
                {name.includes("Occupation") ? (
                  <select
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    className={`${inputClass} w-full max-w-[340px]`}
                    disabled={!isEditing}
                  >
                    <option value="">Select</option>
                    {[
                      "Engineer",
                      "Doctor",
                      "Teacher",
                      "Business",
                      "Farmer",
                      "Government Employee",
                      "Private Employee",
                      "Homemaker",
                      "Retired",
                      "Other",
                    ].map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    name={name}
                    type="text"
                    value={formData[name] || ""}
                    onChange={handleChange}
                    required
                    className={`${inputClass} w-full max-w-[340px]`}
                    disabled={!isEditing}
                  />
                )}
              </div>
            ))}

            {/* File Uploads */}
            <fieldset className="border p-4 rounded-xl bg-blue-50 mb-2">
              <legend className="text-lg font-semibold text-blue-700 mb-2">
                File Uploads
              </legend>
              <div className="flex flex-col gap-4">
                {[
                  { name: "profileImage", label: "Profile Image (.jpg/.jpeg/.png)", required: false },
                  { name: "resume", label: "Resume (PDF)", required: false },
                  { name: "dobProof", label: "DOB Proof (PDF) *", required: true }
                ].map(({ name, label, required }) => (
                  <div key={name} className="flex flex-col gap-1">
                    <label className="text-blue-800 font-medium text-sm">
                      {label}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        name={name}
                        accept={
                          name === "profileImage" ? ".jpg,.jpeg,.png" : ".pdf"
                        }
                        onChange={handleFileChange}
                        className={`${inputClass} w-full max-w-[340px]`}
                        disabled={!isEditing}
                        required={required}
                      />
                      {files[name] && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({
                                open: true,
                                file: files[name],
                                type: name,
                              })
                            }
                            className="bg-blue-500 hover:bg-blue-600 text-white font-medium rounded px-3 py-1"
                            disabled={!isEditing}
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(name)}
                            className="bg-red-500 hover:bg-red-600 text-white font-medium rounded px-3 py-1"
                            disabled={!isEditing}
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                    {files[name] && (
                      <span className="text-xs text-blue-700">
                        {files[name].name}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </fieldset>
          </div>

          {/* --- RIGHT COLUMN: Addresses --- */}
          <div className="flex flex-col gap-8 items-center">
            {/* Permanent Address */}
            <fieldset className="border p-4 rounded-xl bg-blue-50 w-full max-w-[370px]">
              <legend className="text-lg font-semibold text-blue-700 mb-2">
                Permanent Address
              </legend>
              <div className="flex flex-col gap-3">
                {[
                  ["doorNo", "Door No *"],
                  ["landmark", "Landmark *"],
                  ["village", "Village *"],
                  ["country", "Country *"],
                  ["state", "State *"],
                  ["district", "District *"],
                  ["pincode", "Pincode *"],
                ].map(([field, label]) => {
                  if (field === "country") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <select
                          name="permanentAddress.country"
                          value={formData.permanentAddress.country}
                          onChange={handleChange}
                          className={`${inputClass} w-full max-w-[340px]`}
                          required
                          disabled={!isEditing}
                        >
                          <option value="">Select Country</option>
                          {getDropdownOptions(
                            permanentCountries,
                            "isoCode",
                            "name"
                          )}
                        </select>
                      </div>
                    );
                  }
                  if (field === "state") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <select
                          name="permanentAddress.state"
                          value={formData.permanentAddress.state}
                          onChange={handleChange}
                          className={`${inputClass} w-full max-w-[340px]`}
                          required
                          disabled={!isEditing || !permanentStates.length}
                        >
                          <option value="">Select State</option>
                          {getDropdownOptions(
                            permanentStates,
                            "isoCode",
                            "name"
                          )}
                        </select>
                      </div>
                    );
                  }
                  if (field === "district") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <select
                          name="permanentAddress.district"
                          value={formData.permanentAddress.district}
                          onChange={handleChange}
                          className={`${inputClass} w-full max-w-[340px]`}
                          required
                          disabled={!isEditing || !permanentDistricts.length}
                        >
                          <option value="">Select District</option>
                          {getDropdownOptions(
                            permanentDistricts,
                            "name",
                            "name"
                          )}
                        </select>
                      </div>
                    );
                  }
                  if (field === "pincode") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <input
                          name="permanentAddress.pincode"
                          value={formData.permanentAddress.pincode}
                          onChange={handleChange}
                          placeholder="Pincode"
                          className={`${inputClass} w-full max-w-[340px]`}
                          type="number"
                          min="0"
                          required
                          disabled={!isEditing}
                        />
                      </div>
                    );
                  }
                  // doorNo, landmark, village
                  return (
                    <div key={field}>
                      <label className={labelClass}>
                        {label}
                      </label>
                      <input
                        name={`permanentAddress.${field}`}
                        value={formData.permanentAddress[field]}
                        onChange={handleChange}
                        required
                        placeholder={label}
                        className={`${inputClass} w-full max-w-[340px]`}
                        disabled={!isEditing}
                      />
                    </div>
                  );
                })}
                <div className="mt-3 flex gap-2 items-center">
                  <input
                    type="checkbox"
                    id="sameAddress"
                    checked={sameAddress}
                    onChange={handleSameAddress}
                    className="form-checkbox h-5 w-5 text-blue-600"
                    disabled={!isEditing}
                  />
                  <label
                    htmlFor="sameAddress"
                    className="text-md text-blue-700"
                  >
                    Same as Permanent in Current Address
                  </label>
                </div>
              </div>
            </fieldset>

            {/* Current Address */}
            <fieldset
              className={`border p-4 rounded-xl w-full max-w-[370px] ${
                sameAddress ? "opacity-70 pointer-events-none" : "bg-blue-50"
              }`}
            >
              <legend className="text-lg font-semibold text-blue-700 mb-2">
                Current Address
              </legend>
              <div className="flex flex-col gap-3">
                {[
                  ["doorNo", "Door No *"],
                  ["landmark", "Landmark *"],
                  ["village", "Village *"],
                  ["country", "Country *"],
                  ["state", "State *"],
                  ["district", "District *"],
                  ["pincode", "Pincode *"],
                ].map(([field, label]) => {
                  if (field === "country") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <select
                          name="currentAddress.country"
                          value={formData.currentAddress.country}
                          onChange={handleChange}
                          className={`${inputClass} w-full max-w-[340px]`}
                          required
                          disabled={!isEditing || sameAddress}
                        >
                          <option value="">Select Country</option>
                          {getDropdownOptions(
                            currentCountries,
                            "isoCode",
                            "name"
                          )}
                        </select>
                      </div>
                    );
                  }
                  if (field === "state") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <select
                          name="currentAddress.state"
                          value={formData.currentAddress.state}
                          onChange={handleChange}
                          className={`${inputClass} w-full max-w-[340px]`}
                          required
                          disabled={
                            !isEditing || sameAddress || !currentStates.length
                          }
                        >
                          <option value="">Select State</option>
                          {getDropdownOptions(currentStates, "isoCode", "name")}
                        </select>
                      </div>
                    );
                  }
                  if (field === "district") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <select
                          name="currentAddress.district"
                          value={formData.currentAddress.district}
                          onChange={handleChange}
                          className={`${inputClass} w-full max-w-[340px]`}
                          required
                          disabled={
                            !isEditing ||
                            sameAddress ||
                            !currentDistricts.length
                          }
                        >
                          <option value="">Select District</option>
                          {getDropdownOptions(currentDistricts, "name", "name")}
                        </select>
                      </div>
                    );
                  }
                  if (field === "pincode") {
                    return (
                      <div key={field}>
                        <label className={labelClass}>{label}</label>
                        <input
                          name="currentAddress.pincode"
                          value={formData.currentAddress.pincode}
                          onChange={handleChange}
                          placeholder="Pincode"
                          className={`${inputClass} w-full max-w-[340px]`}
                          type="number"
                          min="0"
                          required
                          disabled={!isEditing || sameAddress}
                        />
                      </div>
                    );
                  }
                  // doorNo, landmark, village
                  return (
                    <div key={field}>
                      <label className={labelClass}>
                        {label}
                      </label>
                      <input
                        name={`currentAddress.${field}`}
                        value={formData.currentAddress[field]}
                        onChange={handleChange}
                        required
                        placeholder={label}
                        className={`${inputClass} w-full max-w-[340px]`}
                        disabled={!isEditing || sameAddress}
                      />
                    </div>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </div>

        {/* Add consent checkbox */}
        <div className="flex items-center mb-4">
          <input
            type="checkbox"
            id="consent"
            checked={consent}
            onChange={e => setConsent(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="consent" className="text-blue-800 text-sm">
            I confirm that all the information provided is correct to the best of my knowledge.
          </label>
        </div>

        {/* Information section */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="text-lg font-semibold text-blue-700 mb-2">Form Options:</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <h4 className="font-semibold text-green-600">✓ Submit Form</h4>
              <p>Submit your form directly. All required fields must be completed and files uploaded. You cannot edit after submission.</p>
            </div>
            <div>
              <h4 className="font-semibold text-blue-600">💾 Save as Draft</h4>
              <p>Save your progress and come back later to complete or edit. You can update the draft multiple times.</p>
            </div>
          </div>
        </div>

        {/* Buttons row - centered beneath columns */}
        <div className="mt-8 flex justify-center gap-6">
          {!isDraftSaved && (
            <>
              <button
                type="button"
                onClick={() => handleSubmit(null, "submitted")}
                className="bg-green-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-400 transition"
                disabled={!consent}
              >
                Submit Form
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition"
                disabled={!consent}
              >
                Save as Draft
              </button>
            </>
          )}
          {isDraftSaved && !isEditing && (
            <>
              <button
                type="button"
                className="bg-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-400"
                onClick={() => handleSubmit(null, "submitted")}
                disabled={!consent}
              >
                Submit Form
              </button>
              <button
                type="button"
                className="bg-yellow-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-yellow-600 focus:ring-2 focus:ring-yellow-400"
                onClick={() => setIsEditing(true)}
                disabled={!consent}
              >
                Edit Draft
              </button>
            </>
          )}
          {isDraftSaved && isEditing && (
            <>
              <button
                type="button"
                onClick={() => handleSubmit(null, "submitted")}
                className="bg-green-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-green-700 focus:ring-2 focus:ring-green-400 transition"
                disabled={!consent}
              >
                Submit Form
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-400 transition"
                disabled={!consent}
              >
                Update Draft
              </button>
            </>
          )}
        </div>
      </form>

      {/* File preview modal */}
      {preview.open && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="relative bg-white rounded p-4 max-w-lg w-full max-h-[90vh] overflow-auto shadow-xl">
            <button
              onClick={() => setPreview({ open: false, file: null, type: "" })}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full px-3 py-1 font-bold"
              aria-label="Close Preview"
            >
              ✕
            </button>
            <h3 className="mb-2 text-lg font-semibold text-blue-700">
              {preview.type === "profileImage"
                ? "Profile Image Preview"
                : preview.type === "resume"
                ? "Resume Preview"
                : "DOB Proof Preview"}
            </h3>
            {preview.file && preview.type === "profileImage" ? (
              <img
                src={URL.createObjectURL(preview.file)}
                alt="Profile Preview"
                className="max-w-full max-h-[70vh] rounded border mx-auto"
              />
            ) : preview.file ? (
              <iframe
                src={URL.createObjectURL(preview.file)}
                title="File Preview"
                className="w-full h-[70vh] border rounded"
              />
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
