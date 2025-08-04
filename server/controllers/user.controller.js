import User from "../models/user.model.js";
import validator from "validator";

// Robust address parser
function parseAddress(addr) {
  if (!addr) return {};
  if (typeof addr === "object") return addr;
  if (typeof addr === "string") {
    try {
      return JSON.parse(addr);
    } catch {
      return {};
    }
  }
  return {};
}

export const createUser = async (req, res) => {
  try {
    console.log("Received request body:", req.body);
    console.log("Received files:", req.files);
    console.log("Raw currentAddress:", req.body.currentAddress);
    console.log("Raw permanentAddress:", req.body.permanentAddress);
    
    const {
      username,
      firstName,
      middleName,
      lastName,
      email,
      alternateEmail,
      dob,
      mobileNumber,
      mobileCountryCode,
      alternateMobileNumber,
      alternateMobileCountryCode,
      gender,
      fathersName,
      fathersOccupation,
      mothersName,
      mothersOccupation,
      currentAddress,
      permanentAddress,
      status = "draft",
    } = req.body;

    const profileImage = req.files?.profileImage?.[0]?.filename || null;
    const resume = req.files?.resume?.[0]?.filename || null;
    const dobProof = req.files?.dobProof?.[0]?.filename || null;

    console.log("Extracted file paths:", {
      profileImage,
      resume,
      dobProof
    });

    // Convert dob string to Date object
    const dobDate = dob ? new Date(dob) : null;
    if (dobDate && isNaN(dobDate.getTime())) {
      return res.status(400).json({ error: "Invalid date of birth format" });
    }

    if (!["draft", "submitted"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    // Enhanced validation for submitted forms
    if (status === "submitted") {
      const requiredFields = [
        { field: 'username', value: username, label: 'Username' },
        { field: 'firstName', value: firstName, label: 'First Name' },
        { field: 'lastName', value: lastName, label: 'Last Name' },
        { field: 'email', value: email, label: 'Email' },
        { field: 'dob', value: dob, label: 'Date of Birth' },
        { field: 'mobileNumber', value: mobileNumber, label: 'Mobile Number' },
        { field: 'gender', value: gender, label: 'Gender' },
        { field: 'fathersName', value: fathersName, label: 'Father\'s Name' },
        { field: 'mothersName', value: mothersName, label: 'Mother\'s Name' },
        { field: 'fathersOccupation', value: fathersOccupation, label: 'Father\'s Occupation' },
        { field: 'mothersOccupation', value: mothersOccupation, label: 'Mother\'s Occupation' },
      ];
      
      const missingFields = requiredFields.filter(f => !f.value);
      if (missingFields.length > 0) {
        return res.status(400).json({
          error: "Missing required fields for submission",
          missingFields: missingFields.map(f => f.field),
          details: missingFields.map(f => `${f.label} is required`)
        });
      }

      // Validate address fields
      const parsedCurrentAddress = parseAddress(currentAddress);
      const parsedPermanentAddress = parseAddress(permanentAddress);
      
      const addressFields = [
        { field: 'currentAddress', address: parsedCurrentAddress, label: 'Current Address' },
        { field: 'permanentAddress', address: parsedPermanentAddress, label: 'Permanent Address' }
      ];
      
      const missingAddressFields = [];
      addressFields.forEach(({ field, address, label }) => {
        const requiredAddressFields = ['doorNo', 'landmark', 'village', 'country', 'state', 'district', 'pincode'];
        requiredAddressFields.forEach(addrField => {
          if (!address[addrField]) {
            missingAddressFields.push(`${label} - ${addrField.charAt(0).toUpperCase() + addrField.slice(1)}`);
          }
        });
      });
      
      if (missingAddressFields.length > 0) {
        return res.status(400).json({
          error: "Missing required address fields",
          missingFields: missingAddressFields,
          details: missingAddressFields
        });
      }

      // Validate file uploads for submission
      if (!dobProof) {
        return res.status(400).json({
          error: "Missing required files",
          missingFields: ['dobProof'],
          details: ['DOB Proof document is required for submission']
        });
      }
    }

    // Check for existing users only if not updating a draft
    if (await User.findOne({ email })) {
      return res.status(409).json({ error: "Email already exists" });
    }

    if (await User.findOne({ username })) {
      return res.status(409).json({ error: "Username already exists" });
    }

    // Always parse addresses as objects
    const parsedCurrentAddress = parseAddress(currentAddress);
    const parsedPermanentAddress = parseAddress(permanentAddress);

    const user = await User.create({
      username,
      firstName,
      middleName,
      lastName,
      email,
      alternateEmail,
      dob: dobDate,
      dobProof,
      mobileNumber,
      mobileCountryCode,
      alternateMobileNumber,
      alternateMobileCountryCode,
      gender,
      profileImage,
      resume,
      fathersName,
      fathersOccupation,
      mothersName,
      mothersOccupation,
      currentAddress: parsedCurrentAddress,
      permanentAddress: parsedPermanentAddress,
      status,
    });

    console.log("User created successfully:", {
      id: user._id,
      status: user.status,
      email: user.email,
      username: user.username
    });

    console.log("Response being sent:", {
      message: `Form ${status === "draft" ? "saved as draft" : "submitted"} successfully`,
      userId: user._id,
      userStatus: user.status
    });

    return res.status(201).json({
      message: `Form ${
        status === "draft" ? "saved as draft" : "submitted"
      } successfully`,
      user,
    });
  } catch (error) {
    console.error("User creation error:", error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        error: "Validation failed",
        details: validationErrors
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(409).json({
        error: `${field} already exists`,
        details: `This ${field} is already registered`
      });
    }
    
    res.status(500).json({
      error: "User creation failed",
      details: error.message,
    });
  }
};

// Update a Draft
export const updateDraft = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.status !== "draft") {
      return res.status(403).json({ error: "Cannot edit a submitted form" });
    }

    console.log("Update request body:", req.body);
    console.log("Current user addresses:", user.currentAddress, user.permanentAddress);
    console.log("Files received:", req.files);

    // Handle file uploads
    const updateData = { ...req.body };
    
    if (req.files?.profileImage?.[0]) {
      updateData.profileImage = req.files.profileImage[0].filename;
    }
    if (req.files?.resume?.[0]) {
      updateData.resume = req.files.resume[0].filename;
    }
    if (req.files?.dobProof?.[0]) {
      updateData.dobProof = req.files.dobProof[0].filename;
    }
    
    if (updateData.currentAddress) {
      updateData.currentAddress = parseAddress(updateData.currentAddress);
      console.log("Parsed currentAddress:", updateData.currentAddress);
    }
    
    if (updateData.permanentAddress) {
      updateData.permanentAddress = parseAddress(updateData.permanentAddress);
      console.log("Parsed permanentAddress:", updateData.permanentAddress);
    }

    // Use findByIdAndUpdate instead of Object.assign + save
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    console.log("Updated user addresses:", updatedUser.currentAddress, updatedUser.permanentAddress);

    res.json({ message: "Draft updated successfully", user: updatedUser });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ error: "Update failed", details: error.message });
  }
};

// Submit a Draft
export const submitUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.status !== "draft") {
      return res.status(403).json({ error: "Form already submitted" });
    }

    const requiredFields = [
      "username",
      "firstName",
      "lastName",
      "email",
      "dob",
      "dobProof",
      "mobileNumber",
      "fathersName",
      "mothersName",
      "fathersOccupation",
      "mothersOccupation",
      "currentAddress",
      "permanentAddress",
    ];

    for (const field of requiredFields) {
      if (!user[field] || user[field].toString().trim() === "") {
        return res.status(400).json({
          error: `Cannot submit. Missing required field: ${field}`,
        });
      }
    }

    user.status = "submitted";
    await user.save();

    res.json({ message: "Form submitted successfully", user });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Submission failed", details: error.message });
  }
};

// Fetch Submitted User Details
export const getSubmittedUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-__v");
    if (!user) return res.status(404).json({ error: "User not found" });

    if (user.status !== "submitted") {
      return res.status(403).json({ error: "Form not submitted yet" });
    }

    res.json({ user });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Fetching user failed", details: error.message });
  }
};
