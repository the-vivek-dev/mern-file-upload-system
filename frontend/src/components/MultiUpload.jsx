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

  multipleImageFile: zod
    .instanceof(FileList, { message: "File type must be FileList !" })
    .refine((file) => file.length > 0, { message: "Image is required !" })

    .refine(
      (files) => Array.from(files).every((file) => file.size <= MAX_FILE_SIZE),
      { message: "All images must be less than 1MB" },
    )
    .refine(
      (files) =>
        Array.from(files).every((file) =>
          ALLOWED_IMAGE_FILE_TYPE.includes(file.type),
        ),
      { message: "Only jpeg/png allowed !" },
    ),

  multipleDocumentFile: zod
    .instanceof(FileList, { message: "Document type must be FileList !" })
    .refine((file) => file.length > 0, { message: "Document is required !" })

    .refine(
      (files) =>
        Array.from(files).every((file) => file.size <= MAX_DOCUMENT_SIZE),
      {
        message: "All documents must be less than 5MB !",
      },
    )
    .refine(
      (files) =>
        Array.from(files).every((file) =>
          ALLOWED_DOCUMENT_FILE_TYPE.includes(file.type),
        ),
      {
        message: "Only PDF allowed !",
      },
    ),
});



const MultiUpload = () => {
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

  useEffect(() => {
    return () => {
      if (uploadImageURL) {
        URL.revokeObjectURL(uploadImageURL);
      }
    };
  }, [uploadImageURL]);

  const handleFileChange = (e) => {
    const files = e.target.files;

    if (!files || files.length === 0) return;

    // IMAGE
    if (ALLOWED_IMAGE_FILE_TYPE.includes(files[0]?.type)) {
      const imageURL = URL.createObjectURL(files[0]);
      setUploadImageURL(imageURL);

      setImageName(`${files.length} files selected`);
    }
    // DOCUMENT
    else if (ALLOWED_DOCUMENT_FILE_TYPE.includes(files[0]?.type)) {
      setDocumentName(`${files.length} files selected`);
    }
  };

  const crossButtonHandle = (inputFileId) => {
    if (inputFileId === "multipleImageUpload") {
      setUploadImageURL("");
      setImageName(imgName);
      // new DataTransfer().files <- creating empty FileList
      setValue("multipleImageFile", new DataTransfer().files);
    } else if (inputFileId === "multipleDocumentUpload") {
      setDocumentName(docuName);
      setValue("multipleDocumentFile", new DataTransfer().files);
    }
  };

  const onSubmit = async (data) => {
    console.log(2)
    try {
      // 1️ Create FormData object
      const formData = new FormData();
      formData.append("userName", data.userName);

      for (const file of data.multipleImageFile) {
        formData.append("multipleImageFile", file);
      }

      for (const file of data.multipleDocumentFile) {
        formData.append("multipleDocumentFile", file);
      }
      
      // 3️ Post request
      const res = await api.post("/upload-multiple", formData);
      const ResponseType = res?.data?.type;

      if (
        ResponseType !== "userName" &&
        ResponseType !== "multipleImageFile" &&
        ResponseType !== "multipleDocumentFile"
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
        backendError?.type !== "multipleImageFile" &&
        backendError?.type !== "multipleDocumentFile"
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
              <h3>Multiple File Upload System</h3>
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
                        onClick={() => crossButtonHandle("multipleImageUpload")}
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
                    htmlFor="multipleImageUpload"
                    className={`${Style.browse} ${Style.text_color}`}
                  >
                    Browse
                  </label>
                </div>
                <input
                  type="file"
                  multiple
                  {...register("multipleImageFile", {
                    onChange: (e) => {
                      handleFileChange(e);
                      let file = e.target?.files[0];
                      if (!file) {
                        setUploadImageURL("");
                        setImageName(imgName);
                      }
                    },
                  })}
                  id="multipleImageUpload"
                  hidden
                  accept="image/png, image/jpeg"
                />
              </div>
              <div className={Style.error_container}>
                {errors.multipleImageFile && (
                  <span>{errors.multipleImageFile.message}</span>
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
                          crossButtonHandle("multipleDocumentUpload")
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
                    htmlFor="multipleDocumentUpload"
                    className={`${Style.browse} ${Style.text_color}`}
                  >
                    Browse
                  </label>
                </div>
                <input
                  type="file"
                  multiple
                  {...register("multipleDocumentFile", {
                    onChange: (e) => {
                      handleFileChange(e);
                      let file = e.target.files[0];
                      if (!file) {
                        setDocumentName(docuName);
                      }
                    },
                  })}
                  id="multipleDocumentUpload"
                  hidden
                  accept="application/pdf"
                />
              </div>
              <div className={Style.error_container}>
                {errors.multipleDocumentFile && (
                  <span>{errors.multipleDocumentFile.message}</span>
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

export default MultiUpload;
