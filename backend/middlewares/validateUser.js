import { userSchema } from "../validations/user.validation.js";
import fs from "fs";

export const validateUser = (req, res, next) => {
  try {
    if (Object.keys(req.body).length === 0) {
      removeExisitingFile(req.files);

      return res.status(400).json({
        type: "userName",
        message: "User name is required!",
      });
    }

    const result = userSchema.parse(req.body);
    req.body = result;
    next();
  } catch (err) {
    removeExisitingFile(req.files);
    return res.status(400).json({
      type: "userName",
      message: err.issues[0]?.message,
    });
  }
};

const removeExisitingFile = (files) => {
  if (!files) return;

  const image = files?.singleImageFile?.[0];
  const document = files?.singleDocumentFile?.[0];

  if (image && fs.existsSync(image.path)) {
    fs.unlinkSync(image.path);
  }

  if (document && fs.existsSync(document.path)) {
    fs.unlinkSync(document.path);
  }
};
