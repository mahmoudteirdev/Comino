import 'server-only';

import { createHash, createHmac, randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

/* Long enough for the 8 MB upload limit on a slow link. */
const UPLOAD_TIMEOUT_MS = 30_000;

export interface UploadResult {
  url: string;
  provider: 'vercel-blob' | 's3-r2' | 'local-dev';
}

function sha256Hex(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest();
}

async function uploadToVercelBlob(
  key: string,
  body: Buffer,
  contentType: string,
  token: string
): Promise<UploadResult> {
  const res = await fetch(`https://blob.vercel-storage.com/${key}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': contentType,
      'x-content-type': contentType,
      'x-add-random-suffix': '0',
    },
    body: new Uint8Array(body),
    signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Vercel Blob upload failed (${res.status})`);
  }
  const data = (await res.json()) as { url: string };
  return { url: data.url, provider: 'vercel-blob' };
}

async function uploadToS3Compatible(
  key: string,
  body: Buffer,
  contentType: string
): Promise<UploadResult> {
  const endpoint = process.env.S3_ENDPOINT!.replace(/\/+$/, '');
  const bucket = process.env.S3_BUCKET!;
  const accessKeyId = process.env.S3_ACCESS_KEY_ID!;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY!;
  const region = process.env.S3_REGION || 'auto';
  const publicBase = (process.env.S3_PUBLIC_URL || `${endpoint}/${bucket}`).replace(/\/+$/, '');

  const targetUrl = new URL(`${endpoint}/${bucket}/${key}`);
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);

  const headers: Record<string, string> = {
    host: targetUrl.host,
    'content-type': contentType,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };

  const signedHeaders = Object.keys(headers).sort().join(';');
  const canonicalHeaders = Object.keys(headers)
    .sort()
    .map((k) => `${k}:${headers[k]}\n`)
    .join('');

  const canonicalRequest = [
    'PUT',
    targetUrl.pathname,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const scope = `${dateStamp}/${region}/s3/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join('\n');

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(targetUrl.toString(), {
    method: 'PUT',
    headers: {
      ...headers,
      Authorization: authorization,
    },
    body: new Uint8Array(body),
    signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`S3/R2 upload failed (${res.status})`);
  }

  return { url: `${publicBase}/${key}`, provider: 's3-r2' };
}

/**
 * Uploads an image/media buffer to configured cloud storage (Vercel Blob or
 * S3/Cloudflare R2). Falls back to public/uploads/ in local development when
 * cloud credentials are not configured.
 */
export async function uploadMediaObject(
  folder: 'avatars' | 'groups' | 'reviews' | 'trips' | 'docs',
  ext: string,
  body: Buffer,
  contentType: string
): Promise<UploadResult> {
  const safeExt = ext.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bin';
  const key = `${folder}/${randomUUID()}.${safeExt}`;

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    return uploadToVercelBlob(key, body, contentType, blobToken);
  }

  if (
    process.env.S3_ENDPOINT &&
    process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY
  ) {
    return uploadToS3Compatible(key, body, contentType);
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Cloud storage is not configured. Set BLOB_READ_WRITE_TOKEN or S3_* environment variables.'
    );
  }

  const dest = path.join(process.cwd(), 'public', 'uploads', key);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, body);
  return { url: `/uploads/${key}`, provider: 'local-dev' };
}
