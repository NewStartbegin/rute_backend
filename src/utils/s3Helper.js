const { s3 } = require('../config/s3');
const { v4: uuidv4 } = require('uuid');

const uploadFileToS3 = async (fileBuffer, fileName, mimeType) => {
  const key = `reports/${uuidv4()}-${Date.now()}-${fileName}`;
  
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
    ACL: 'private'
  };

  try {
    await s3.putObject(params).promise();
    
    // Return CloudFront URL instead of S3 URL
    const cloudFrontUrl = `${process.env.CLOUDFRONT_URL}/${key}`;
    return {
      success: true,
      url: cloudFrontUrl,
      key: key,
      fileName: fileName
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

const deleteFileFromS3 = async (key) => {
  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key
  };

  try {
    await s3.deleteObject(params).promise();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const generateCloudFrontUrl = (s3Key) => {
  return `${process.env.CLOUDFRONT_URL}/${s3Key}`;
};

module.exports = {
  uploadFileToS3,
  deleteFileFromS3,
  generateCloudFrontUrl
};
