import mongoose from "mongoose";
import validator from "validator";

const OCCUPATIONS = [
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
  "Home Maker",
  "Other",
];

// Address sub-schema
const addressSchema = new mongoose.Schema(
  {
    doorNo: { type: String },
    landmark: { type: String },
    village: { type: String },
    country: { type: String },
    state: { type: String },
    district: { type: String },
    pincode: { type: String },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    firstName: {
      type: String,
      required: true,
    },
    middleName: {
      type: String,
    },
    lastName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      validate: {
        validator: validator.isEmail,
        message: 'Please enter a valid email address'
      }
    },
    alternateEmail: {
      type: String,
      lowercase: true,
      validate: {
        validator: function(value) {
          return !value || validator.isEmail(value);
        },
        message: 'Please enter a valid email address'
      }
    },
    dob: {
      type: Date,
      required: true,
    },
    dobProof: {
      type: String,
      required: true,
    },
    mobileNumber: {
      type: String,
      required: true,
    },
    mobileCountryCode: {
      type: String,
      required: true,
    },
    alternateMobileNumber: {
      type: String,
    },
    alternateMobileCountryCode: {
      type: String,
    },
    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Prefer not to say"],
    },
    profileImage: {
      type: String,
    },
    resume: {
      type: String,
    },
    fathersName: {
      type: String,
      required: true,
    },
    fathersOccupation: {
      type: String,
      enum: OCCUPATIONS,
    },
    mothersName: {
      type: String,
      required: true,
    },
    mothersOccupation: {
      type: String,
      enum: OCCUPATIONS,
    },
    currentAddress: {
      type: addressSchema,
      required: true,
    },
    permanentAddress: {
      type: addressSchema,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "submitted"],
      default: "draft",
    },
  },
  {
    timestamps: true,
  }
);

userSchema.virtual("age").get(function () {
  if (!this.dob) return null;
  const ageDiffMs = Date.now() - this.dob.getTime();
  const ageDate = new Date(ageDiffMs);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
});

export default mongoose.model("User", userSchema);
