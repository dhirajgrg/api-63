
const mapImage = (image: Express.Multer.File, dir: string) => {
  return {
    url: process.env.STATIC_PATH + dir + "/" + image?.filename,
    path: image?.path,
    filename: image?.filename,
    mimetype: image?.mimetype,
    size: image?.size,
  };
};

export default mapImage;
