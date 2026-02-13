import multer from "multer";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const ALLOWED_IMAGE_FILE_TYPE = ["image/jpeg", "image/png"];
const ALLOWED_DOCUMENT_FILE_TYPE = ["application/pdf"];

const createFolder = (folderPath) => {
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = "./uploads";

    if (file.fieldname === "singleImageFile") {
      uploadPath = "./uploads/image";
    } else if (file.fieldname === "singleDocumentFile") {
      uploadPath = "./uploads/document";
    } else if (file.fieldname === "multipleImageFile") {
      uploadPath = "./uploads/multiple/image";
    } else if (file.fieldname === "multipleDocumentFile") {
      uploadPath = "./uploads/multiple/document";
    }
    createFolder(uploadPath);
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const newFileName =
      file.fieldname + "-" + uuidv4() + path.extname(file.originalname);
    cb(null, newFileName);
  },
});

const fileFilter = (req, file, cb) => {
  // image
  if (file.fieldname === "singleImageFile") {
    if (!ALLOWED_IMAGE_FILE_TYPE.includes(file.mimetype)) {
      const err = new Error("Only JPEG and PNG are allowed!");
      err.type = "singleImageFile";
      cb(err, false);
    }
  }
  // multiple image
  else if (file.fieldname === "multipleImageFile") {
    if (!ALLOWED_IMAGE_FILE_TYPE.includes(file.mimetype)) {
      const err = new Error("Only JPEG and PNG are allowed for all file !");
      err.type = "multipleImageFile";
      cb(err, false);
    }
  }
  // document
  else if (file.fieldname === "singleDocumentFile") {
    if (!ALLOWED_DOCUMENT_FILE_TYPE.includes(file.mimetype)) {
      const err = new Error("Only PDF is allowed!");
      err.type = "singleDocumentFile";
      cb(err, false);
    }
  }
  // multiple document
  else if (file.fieldname === "multipleDocumentFile") {
    if (!ALLOWED_DOCUMENT_FILE_TYPE.includes(file.mimetype)) {
      const err = new Error("Only PDF is allowed for all File !");
      err.type = "multipleDocumentFile";
      cb(err, false);
    }
  }

  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // max 5MB per file
  },
});
