import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Returns a pre-signed POST URL so the browser uploads directly to S3
export const getPresignedUploadUrl = async (key, contentType) => {
  const { url, fields } = await createPresignedPost(s3, {
    Bucket:     process.env.S3_BUCKET_NAME,
    Key:        key,
    Conditions: [
      ['content-length-range', 0, 500 * 1024 * 1024], // max 500 MB
      ['eq', '$Content-Type', contentType],
    ],
    Fields:  { 'Content-Type': contentType },
    Expires: 600, // 10 minutes
  });
  return { url, fields };
};

// Returns a CloudFront URL (add signing later if bucket is private)
export const getCloudFrontSignedUrl = (videoKey) => {
  if (!videoKey) return '';
  return `${process.env.CLOUDFRONT_DOMAIN}/${videoKey}`;
};

// Delete an object from S3 (used when a lesson is deleted)
export const deleteS3Object = async (key) => {
  if (!key) return;
  await s3.send(new DeleteObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key:    key,
  }));
};
