import { bucket } from "@/lib/storage";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const [files] = await bucket.getFiles()

    const objects = files.map(file => ({
      name: file.name,
      size: Number(file.metadata.size),
      updated: file.metadata.updated
    }))

    return NextResponse.json(objects)
  } catch (err) {
    console.error('Error listing objects: ', err)
    return NextResponse.json({
      error: 'Unable to list bucket objects.'
    }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({
        error: 'No files were sent.'
      }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    await bucket.file(file.name).save(buffer, {
      contentType: file.type || 'application/octet-stream'
    })

    return NextResponse.json({
      message: `File '${file.name}' sent successfully.`
    })
  } catch (err) {
    console.error('Error uploading file: ', err)
    return NextResponse.json(
      { error: 'Unable to upload file.' },
      { status: 500 }
    );
  }
}
