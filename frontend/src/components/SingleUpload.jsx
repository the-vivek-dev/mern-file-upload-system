import React, { useState } from "react";
import zod from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Style from "./SingleUpload.module.css";
import { FaCamera } from "react-icons/fa";
import { IoDocumentTextOutline } from "react-icons/io5";
import { FcDeleteRow } from "react-icons/fc";
import { api } from "./api";
import { useEffect } from "react";

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB
const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_FILE_TYPE = ["image/jpeg", "image/png"];
const ALLOWED_DOCUMENT_FILE_TYPE = ["application/pdf"];

const imgName = "Click to upload image";
const docuName = "Click to upload document";

const zodSchema = zod.object({
  userName: zod
    .string()
    .trim()
    .min(3, "Minimum 3 character required !")
    .max(20, "Maximum 20 character allowed !")
    .regex(
      /^[a-zA-Z]+( [a-zA-Z]+)*$/,
      "Only letters and single space allowed !",
    )
    .transform((val) => val.toLowerCase()),

  singleImageFile: zod
    .instanceof(FileList, { message: "File type must be FileList !" })
    .refine((file) => file.length > 0, { message: "Image is required !" })
    .refine((file) => file[0]?.size <= MAX_FILE_SIZE, {
      message: `File size must be less than 1MB !`,
    })
    .refine((file) => ALLOWED_IMAGE_FILE_TYPE.includes(file[0]?.type), {
      message: "Only jpeg and png format are allowed !",
    }),

  singleDocumentFile: zod
    .instanceof(FileList, { message: "Document type must be FileList !" })
    .refine((file) => file.length > 0, { message: "Document is required !" })
    .refine((file) => file[0]?.size <= MAX_DOCUMENT_SIZE, {
      message: "document size must be less than 5MB !",
    })
    .refine((file) => ALLOWED_DOCUMENT_FILE_TYPE.includes(file[0]?.type), {
      message: "Only PDF format are allowed !",
    }),
});

const SingleUpload = () => {
  const [uploadImageURL, setUploadImageURL] = useState("");
  const [imageName, setImageName] = useState(imgName);
  const [documentName, setDocumentName] = useState(docuName);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(zodSchema) });

  const formatFileName = (fileName) => {
    if (!fileName) {
      return "";
    }
    const ext = fileName.substring(fileName.lastIndexOf(".")); // .png
    const name = fileName.substring(0, fileName.lastIndexOf(".")); // vivek_long_name

    const shortName = name.slice(0, 15); // first 15 chars

    return shortName + ext;
  };

  useEffect(() => {
    return () => {
      if (uploadImageURL) {
        URL.revokeObjectURL(uploadImageURL);
      }
    };
  }, [uploadImageURL]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;
    if (ALLOWED_IMAGE_FILE_TYPE.includes(file?.type)) {
      const imageURL = URL.createObjectURL(file);

      setUploadImageURL(imageURL);

      let newFileName = file?.name;
      if (newFileName.length > 20) {
        newFileName = formatFileName(file?.name);
      }
      setImageName(newFileName);
    } else if (ALLOWED_DOCUMENT_FILE_TYPE.includes(file?.type)) {
      let newFileName = file?.name;
      if (newFileName.length > 20) {
        newFileName = formatFileName(file?.name);
      }
      setDocumentName(newFileName);
    }
  };

  const crossButtonHandle = (inputFileId) => {
    if (inputFileId === "singleImageUpload") {
      setUploadImageURL("");
      setImageName(imgName);
      // new DataTransfer().files <- creating empty FileList
      setValue("singleImageFile", new DataTransfer().files);
    } else if (inputFileId === "singleDocumentUpload") {
      setDocumentName(docuName);
      setValue("singleDocumentFile", new DataTransfer().files);
    }
  };

  const onSubmit = async (data) => {
    try {
      // 1️ Create FormData object
      const formData = new FormData();
      formData.append("userName", data.userName);

      // 2️ Append files
      formData.append("singleImageFile", data.singleImageFile[0]);
      formData.append("singleDocumentFile", data.singleDocumentFile[0]);
      // 3️ Post request

      const res = await api.post("/upload", formData);

      const ResponseType = res?.data?.type;

      if (
        ResponseType !== "userName" &&
        ResponseType !== "singleImageFile" &&
        ResponseType !== "singleDocumentFile"
      ) {
        alert(res?.data?.message || "Server Error !");
      }
      console.log(res?.data);
      if (ResponseType === "successData") {
       reset();
        setUploadImageURL("");
        setImageName(imgName);
        setDocumentName(docuName);
      }
    } catch (error) {
      const backendError = error?.response?.data;
      if (
        backendError?.type !== "userName" &&
        backendError?.type !== "singleImageFile" &&
        backendError?.type !== "singleDocumentFile"
      ) {
        alert(backendError?.message || "Server Error !");
      } else {
        setError(backendError?.type, {
          type: "server",
          message: backendError.message,
        });
      }
      console.log(backendError);
    }
  };

  return (
    <div className={Style.main_container}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className={Style.main}>
          <div className={`${Style.user_registration} ${Style.text_color}`}>
            <div>
              <h1>User Registration</h1>
              <h3>Single File Upload System</h3>
            </div>
          </div>

          <div className={Style.name_container}>
            <div>
              <div>
                <label className={Style.name_lable} htmlFor="">
                  Name:
                </label>
              </div>
              <br />
              <div>
                <input
                  className={Style.name_input}
                  type="text"
                  {...register("userName")}
                  placeholder="Enter Your Name"
                />
              </div>
              <div className={Style.error_container}>
                {errors.userName && <span>{errors.userName.message}</span>}
              </div>
            </div>
          </div>

          <div className={Style.userName_container}>
            <div>
              <div>
                <label htmlFor="" className={Style.profile_picture}>
                  Profile Picture:
                </label>
              </div>
              <br />
              <div className={Style.image_icon_container}>
                <div className={Style.imageIcon_and_text}>
                  <div className={Style.image_icon}>
                    {" "}
                    {uploadImageURL === "" ? (
                      <FaCamera size={30} />
                    ) : (
                      <img
                        src={uploadImageURL}
                        alt="image"
                        width="70%"
                        height="70%"
                        style={{ borderRadius: "50%" }}
                      />
                    )}{" "}
                  </div>
                  <div className={Style.name_cross_icon}>
                    <p className={Style.text_color}>{imageName} </p>
                    {imageName !== imgName && (
                      <button
                        type="button"
                        onClick={() => crossButtonHandle("singleImageUpload")}
                        style={{
                          cursor: "pointer",
                          border: "none",
                          background: "transparent",
                        }}
                      >
                        {" "}
                        <FcDeleteRow size={30} />
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="singleImageUpload"
                    className={`${Style.browse} ${Style.text_color}`}
                  >
                    Browse
                  </label>
                </div>
                <input
                  type="file"
                  {...register("singleImageFile", {
                    onChange: (e) => {
                      handleFileChange(e);
                      let file = e.target?.files[0];
                      if (!file) {
                        setUploadImageURL("");
                        setImageName(imgName);
                      }
                    },
                  })}
                  id="singleImageUpload"
                  hidden
                  accept="image/png, image/jpeg"
                />
              </div>
              <div className={Style.error_container}>
                {errors.singleImageFile && (
                  <span>{errors.singleImageFile.message}</span>
                )}
              </div>
            </div>
          </div>

          <div className={Style.userName_container}>
            <div>
              <div>
                <label htmlFor="" className={Style.profile_picture}>
                  Document Upload:
                </label>
              </div>
              <br />
              <div className={Style.image_icon_container}>
                <div className={Style.imageIcon_and_text}>
                  <div className={Style.image_icon}>
                    <IoDocumentTextOutline size={30} />
                  </div>
                  <div className={Style.name_cross_icon}>
                    <p className={Style.text_color}>{documentName}</p>
                    {documentName !== docuName && (
                      <button
                        type="button"
                        style={{
                          cursor: "pointer",
                          border: "none",
                          background: "transparent",
                        }}
                        onClick={() =>
                          crossButtonHandle("singleDocumentUpload")
                        }
                      >
                        {" "}
                        <FcDeleteRow size={30} />
                      </button>
                    )}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="singleDocumentUpload"
                    className={`${Style.browse} ${Style.text_color}`}
                  >
                    Browse
                  </label>
                </div>
                <input
                  type="file"
                  {...register("singleDocumentFile", {
                    onChange: (e) => {
                      handleFileChange(e);
                      let file = e.target.files[0];
                      if (!file) {
                        setDocumentName(docuName);
                      }
                    },
                  })}
                  id="singleDocumentUpload"
                  hidden
                  accept="application/pdf"
                />
              </div>
              <div className={Style.error_container}>
                {errors.singleDocumentFile && (
                  <span>{errors.singleDocumentFile.message}</span>
                )}
              </div>
            </div>
          </div>

          <div className={Style.submitBtn}>
            <button type="submit">Submit</button>
          </div>
          <div className={Style.copyright_notice}>
            &copy; {new Date().getFullYear()} Vivek Kumar. All Rights Reserved.
          </div>
        </div>
      </form>
    </div>
  );
};

export default SingleUpload;
