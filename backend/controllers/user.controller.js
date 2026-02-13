import fs from "fs";
import { User } from "../models/user.model.js";

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB
const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024; // 5MB

export const createUser = async (req, res) => {
  try {
    if (!req.files || Object.keys(req.files).length === 0) {
      return res.status(400).json({
        type: "reject",
        message: "Files are required!",
      });
    }

    const { singleImageFile, singleDocumentFile } = req.files;
    const { userName } = req.body;

    if (!userName) {
      return res.status(400).json({
        type: "userName",
        message: "userName is required!",
      });
    }

    if (!singleImageFile) {
      return res.status(400).json({
        type: "singleImageFile",
        message: "Image is required!",
      });
    }

    if (!singleDocumentFile) {
      return res.status(400).json({
        type: "singleDocumentFile",
        message: "Document is required!",
      });
    }

    const image = singleImageFile[0];
    const document = singleDocumentFile[0];

    // Size check
    if (image && image?.size > MAX_FILE_SIZE) {
      // Delete uploaded image if validation fails
      if (fs.existsSync(image?.path)) fs.unlinkSync(image?.path);
      if (fs.existsSync(document?.path)) fs.unlinkSync(document?.path);
      return res.status(400).json({
        type: "singleImageFile",
        message: "Image must be less than 1MB!",
      });
    }

    if (document && document?.size > MAX_DOCUMENT_SIZE) {
      // Delete uploaded document if validation fails
      if (fs.existsSync(image?.path)) fs.unlinkSync(image?.path);
      if (fs.existsSync(document?.path)) fs.unlinkSync(document?.path);
      return res.status(400).json({
        type: "singleDocumentFile",
        message: "Document must be less than 5MB!",
      });
    }

    const newUser = {
      userName: userName,
     
      singleImageFile: {
        fieldname: image.fieldname,
        mimetype: image.mimetype,
        path: image.path,
      },
      singleDocumentFile: {
        fieldname: document.fieldname,
        mimetype: document.mimetype,
        path: document.path,
      },
    };

    const createdUser = await User.create(newUser);
    // All good
    res.status(200).json({
      type: "successData",
      message: "Files uploaded successfully",
      user: createdUser,
    });
  } catch (error) {
    // Delete files if any error occurs
    const image = req.files?.singleImageFile?.[0];
    const document = req.files?.singleDocumentFile?.[0];

    if (fs.existsSync(image?.path)) fs.unlinkSync(image?.path);
    if (fs.existsSync(document?.path)) fs.unlinkSync(document?.path);

    res.status(500).json({
      type: "error",
      message: "Internal server error!",
      error: error.message,
    });
  }
};

//------------------------------------------------------------
export const createMultiFileUser = async (req, res) => {

  try {
    if (!req?.files || Object.keys(req?.files).length === 0) {
      return res.status(400).json({
        type: "reject",
        message: "Files are required!",
      });
    }

    const { multipleImageFile, multipleDocumentFile } = req?.files;

    const { userName } = req.body;

    if (!userName) {
      return res.status(400).json({
        type: "userName",
        message: "userName is required!",
      });
    }

    if (!multipleImageFile) {
      return res.status(400).json({
        type: "multipleImageFile",
        message: "Image is required!",
      });
    }

    if (!multipleDocumentFile) {
      return res.status(400).json({
        type: "multipleDocumentFile",
        message: "Document is required!",
      });
    }

    for (const file of multipleImageFile) {
      if (file?.size > MAX_FILE_SIZE) {
        deleteFile(multipleImageFile);
        deleteFile(multipleDocumentFile);

        return res.status(400).json({
          type: "multipleImageFile",
          message: "all Image must be less than 1MB!",
        });
      }
    }

    for (const file of multipleDocumentFile) {
      if (file?.size > MAX_DOCUMENT_SIZE) {
        deleteFile(multipleImageFile);
        deleteFile(multipleDocumentFile);

        return res.status(400).json({
          type: "multipleDocumentFile",
          message: "all Document must be less than 5MB !",
        });
      }
    }

    const image = multipleImageFile.map((file) => ({
      fieldname: file.fieldname,
      mimetype: file.mimetype,
      path: file.path,
    }));

    const document = multipleDocumentFile.map((file) => ({
      fieldname: file.fieldname,
      mimetype: file.mimetype,
      path: file.path,
    }));


    const newUser = {
      userName: userName,
      multipleImageFile: image,
      multipleDocumentFile: document,
    };

  
   const createdUser = await User.create(newUser);

    // All good
    res.status(200).json({
      type: "successData",
      message: "Files uploaded successfully",
      user: createdUser
    });
  } catch (error) {
   
    const { multipleImageFile, multipleDocumentFile } = req?.files;
    if (multipleImageFile && multipleImageFile?.length > 0) {
      deleteFile(multipleImageFile);
    }

    
    if (multipleDocumentFile && multipleDocumentFile?.length > 0) {
      deleteFile(multipleDocumentFile);
    }
  

    res.status(500).json({
      type: "error",
      message: "Internal server error!",
      error: error.message,
    });
  }
};

//-----------------------------------------------
const deleteFile = (files) => {
  for (const file of files) {
    if (file && fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  }
};