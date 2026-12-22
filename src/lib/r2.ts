import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

function getR2Config() {
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.R2_BUCKET_NAME || 'vivah-ops';
  const publicUrl = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');

  if (!endpoint || !accessKeyId || !secretAccessKey || !publicUrl) {
    throw new Error(
      'Cloudflare R2 is not fully configured. Set R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_PUBLIC_URL.'
    );
  }

  return { endpoint, accessKeyId, secretAccessKey, bucketName, publicUrl };
}

export async function uploadToR2(
  buffer: Buffer,
  key: string,
  contentType: string
): Promise<{ url: string; key: string }> {
  const { endpoint, accessKeyId, secretAccessKey, bucketName, publicUrl } = getR2Config();

  const client = new S3Client({
    region: 'auto',
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      Body: buffer,
      ContentType: contentType || 'application/octet-stream',
    })
  );

  return {
    url: `${publicUrl}/${key}`,
    key,
  };
}
