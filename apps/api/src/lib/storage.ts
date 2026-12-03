import { S3Client, PutObjectCommand, DeleteObjectCommand, DeleteObjectsCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';

// Cloudflare R2, through its S3-compatible API. Images are stored as `<userId>/<itemId>-<uuid>.webp`
// and served publicly from R2_PUBLIC_URL, so the stored image URL is `${R2_PUBLIC_URL}/${key}`.
const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
});

const bucket = process.env.R2_BUCKET ?? '';
const publicUrl = (process.env.R2_PUBLIC_URL ?? '').replace(/\/$/, '');

/** Stores a WebP image under `key` and returns its public URL. Throws if the upload fails. */
export async function uploadImage(key: string, body: Buffer): Promise<string> {
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: 'image/webp' }));
    return `${publicUrl}/${key}`;
}

/** Deletes the image a stored URL points to. URLs from elsewhere (e.g. old Supabase ones) are ignored. */
export async function deleteImageByUrl(url: string): Promise<void> {
    if (!url.startsWith(`${publicUrl}/`)) return;
    const key = url.slice(publicUrl.length + 1);
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

/** Deletes every image in a user's folder, used when the account is deleted. */
export async function deleteUserImages(userId: string): Promise<void> {
    let continuationToken: string | undefined;
    do {
        const page = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: `${userId}/`, ContinuationToken: continuationToken }));
        const keys = (page.Contents ?? []).flatMap((object) => (object.Key ? [{ Key: object.Key }] : []));
        if (keys.length > 0) {
            await s3.send(new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: keys } }));
        }
        continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
    } while (continuationToken);
}
