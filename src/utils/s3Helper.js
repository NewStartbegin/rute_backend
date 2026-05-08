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

    // DEBUG ENV
    console.log("ENV CHECK CLOUDFRONT =", process.env.CLOUDFRONT_URL);

    const cloudFrontBase = process.env.CLOUDFRONT_URL;

    if (!cloudFrontBase) {
      throw new Error("CLOUDFRONT_URL belum diset di ECS");
    }

    const cloudFrontUrl = `${cloudFrontBase}/${key}`;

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

module.exports = {
  uploadFileToS3
};