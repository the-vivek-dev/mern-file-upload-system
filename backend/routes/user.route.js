import express from "express";
import { createUser } from "../controllers/user.controller.js";
import { uploadFiles } from "../middlewares/multer.middleware.js";
import { validateUser } from "../middlewares/validateUser.js";
import { createMultiFileUser } from "../controllers/user.controller.js";

export const router = express.Router();

router.post("/upload", uploadFiles, validateUser, createUser);

router.post("/upload-multiple", uploadFiles,validateUser, createMultiFileUser);