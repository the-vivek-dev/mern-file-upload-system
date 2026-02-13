import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    fieldname: { type: String, default: "" },
    mimetype: { type: String, default: "" },
    path: { type: String, default: "" },
  },
  { _id: false},
);

const userSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: [true, "Username is required!"],
    minlength: [3, "Minimum 3 characters required!"],
    maxlength: [20, "Maximum 20 characters allowed!"],
    trim: true,
    lowercase: true,
    validate: {
      validator: function (v) {
        return /^[a-zA-Z]+( [a-zA-Z]+)*$/.test(v);
      },
      message: "Only letters and single space allowed!",
    },
  },

  singleImageFile: {
    type: fileSchema,
    default: () => ({}),
  },

  singleDocumentFile: {
    type: fileSchema,
    default: () => ({}),
  },

  multipleImageFile: {
    type: [fileSchema],
    default: () => [],
  },

  multipleDocumentFile: {
    type: [fileSchema],
    default: () => [],
  },
});

export const User = mongoose.model("user", userSchema);