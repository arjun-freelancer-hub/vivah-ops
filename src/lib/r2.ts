import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

function getR2Config() {
  const bucketName = (process.env.R2_BUCKET_NAME || 'vivah-ops').trim();
  let endpoint = (process.env.R2_ENDPOINT || '').trim().replace(/\/$/, '');
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || '').trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || '').trim();
  const publicUrl = (process.env.R2_PUBLIC_URL || '').trim().replace(/\/$/, '');

  // If user pasted S3 API URL including /<bucketName>, strip the bucket suffix for S3Client
  if (endpoint.endsWith(`/${bucketName}`)) {
    endpoint = endpoint.slice(0, -(`/${bucketName}`.length));
  }

  const missing: string[] = [];
  if (!endpoint) missing.push('R2_ENDPOINT');
  if (!accessKeyId) missing.push('R2_ACCESS_KEY_ID');
  if (!secretAccessKey) missing.push('R2_SECRET_ACCESS_KEY');
  if (!publicUrl) missing.push('R2_PUBLIC_URL');

  if (missing.length > 0) {
    throw new Error(`Cloudflare R2 is missing environment variables: ${missing.join(', ')}`);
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
    forcePathStyle: true,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  try {
    await client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: buffer,
        ContentType: contentType || 'application/octet-stream',
      })
    );
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`R2 upload failed (${bucketName}): ${detail}`);
  }

  return {
    url: `${publicUrl}/${key}`,
    key,
  };
}
