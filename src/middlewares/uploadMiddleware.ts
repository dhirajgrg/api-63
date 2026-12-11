import multer from "multer";
import fs from "fs";

const uploader = (dir = "/") => {
  const myStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      let pathToUpload = "./public/uploads/" + dir;
      if (!fs.existsSync(pathToUpload)) {
        fs.mkdirSync(pathToUpload, { recursive: true });
      }
      cb(null, pathToUpload);
    },
    filename: (req, file, cb) => {
      const name = Date.now() + "-" + file.originalname;
      cb(null, name);
    },
  });

  return multer({
    storage: myStorage,
    fileFilter: (req, file, cb) => {
      let allowedExt = ["jpg", "jpeg", "png", "gif"];
      let ext = file.originalname.split(".").pop()?.toLowerCase() as string;
      if (allowedExt.includes(ext)) {
        cb(null, true);
      } else {
        cb(new Error("Invalid file type"));
      }
    },
    limits: {
      fileSize: 3 * 1024 * 1024, // 3MB
    },
  });
};
export default uploader;