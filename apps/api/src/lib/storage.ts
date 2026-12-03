import { S3Client, PutObjectCommand, DeleteObjectCommand, DeleteObjectsCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';

// AWS S3. Images are stored as `<userId>/<itemId>-<uuid>.webp` in a bucket that allows public reads,
// so the stored image URL is the object's public S3 address.
const region = process.env.S3_REGION ?? '';
const bucket = process.env.S3_BUCKET ?? '';
const publicUrl = `https://${bucket}.s3.${region}.amazonaws.com`;

const s3 = new S3Client({
    region,
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
    },
});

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
