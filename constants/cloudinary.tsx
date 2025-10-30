export const CLOUDINARY_CONFIG = {
  cloudName: 'dttudawar', // Thay bằng cloud name của bạn
  uploadPreset: 'Giuaki', // Thay bằng upload preset của bạn
};

export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;