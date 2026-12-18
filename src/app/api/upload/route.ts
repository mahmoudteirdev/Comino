import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/dal/auth';
import { verifyHumanRequest } from '@/lib/bot-guard';
import { uploadMediaObject } from '@/lib/storage';

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

const ALLOWED_TYPES: Record<string, { ext: string; kind: 'image' | 'video' | 'document' }> = {
  'image/jpeg': { ext: 'jpg', kind: 'image' },
  'image/png': { ext: 'png', kind: 'image' },
  'image/webp': { ext: 'webp', kind: 'image' },
  'image/gif': { ext: 'gif', kind: 'image' },
  'video/mp4': { ext: 'mp4', kind: 'video' },
  'video/webm': { ext: 'webm', kind: 'video' },
  'application/pdf': { ext: 'pdf', kind: 'document' },
};

const FOLDERS = new Set(['avatars', 'groups', 'reviews', 'trips', 'docs']);

export async function POST(req: Request) {
  const botCheck = await verifyHumanRequest();
  if (!botCheck.allowed) {
    return NextResponse.json({ error: botCheck.reason ?? 'Access denied' }, { status: 403 });
  }

  const actor = await getSessionUser();
  if (!actor) {
    return NextResponse.json({ error: 'Not authorised' }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get('file');
  const rawFolder = String(form.get('folder') ?? 'groups');
  const folder = (FOLDERS.has(rawFolder) ? rawFolder : 'groups') as
    | 'avatars'
    | 'groups'
    | 'reviews'
    | 'trips'
    | 'docs';

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Missing file' }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'File must be between 1 B and 8 MB' }, { status: 400 });
  }

  const meta = ALLOWED_TYPES[file.type];
  if (!meta) {
    return NextResponse.json(
      { error: 'Unsupported file type. Upload JPG, PNG, WebP, GIF, MP4, WebM, or PDF.' },
      { status: 400 }
    );
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadMediaObject(folder, meta.ext, buffer, file.type);
    return NextResponse.json({
      url: uploaded.url,
      kind: meta.kind,
      provider: uploaded.provider,
    });
  } catch (err) {
    console.error('[upload] failed:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
