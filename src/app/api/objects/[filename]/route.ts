import { bucket } from "@/lib/storage";
import { NextResponse } from "next/server";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    const decodedFilename = decodeURIComponent(filename);

    await bucket.file(decodedFilename).delete();

    return NextResponse.json({
      message: `File '${decodedFilename}' removed.`,
    });
  } catch (error) {
    console.error('Error removing file:', error);
    return NextResponse.json(
      { error: 'Unable to remove file.' },
      { status: 500 }
    );
  }
}