import { NextResponse } from 'next/server';
import { bucket } from '@/lib/storage';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    const decodedFilename = decodeURIComponent(filename);

    const [url] = await bucket.file(decodedFilename).getSignedUrl({
      version: 'v4',
      action: 'read',
      expires: Date.now() + 15 * 60 * 1000,
    });

    return NextResponse.json({ url });
  } catch (error) {
    console.error('Error creating signed url:', error);
    return NextResponse.json(
      { error: 'Unable to create download link.' },
      { status: 500 }
    );
  }
}