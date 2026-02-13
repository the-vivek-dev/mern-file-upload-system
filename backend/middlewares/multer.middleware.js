import { upload } from "../config/multer.config.js";

export const uploadFiles = upload.fields([
  { name: "singleImageFile", maxCount: 1 },
  { name: "singleDocumentFile", maxCount: 1 },
  { name: "multipleImageFile", maxCount: 3 },
  { name: "multipleDocumentFile", maxCount: 2 },
]);
