import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import DMLocation from "@/lib/models/DMLocation";
import { resolveHierarchy, revalidateLocation } from "@/lib/dmLocationsAdmin";
import { verifyAuth } from "@/lib/auth";

function fail(err, label) {
  console.error(`[ERROR] ${label}:`, err.message);
  if (err.message.includes("Not authorised") || err.message.includes("token")) {
    return NextResponse.json({ success: false, message: err.message }, { status: 401 });
  }
  if (err.code === 11000) {
    return NextResponse.json({ success: false, message: "A page already exists at that URL" }, { status: 400 });
  }
  return NextResponse.json({ success: false, message: err.message || "Internal server error" }, { status: 500 });
}

export async function GET(request) {
  try {
    await verifyAuth(request);
    await connectDB();
    const items = await DMLocation.find().select("-sections -faqs -script").sort({ level: 1, path: 1 });
    return NextResponse.json({ success: true, count: items.length, data: items });
  } catch (err) {
    return fail(err, "GET /api/admin/dm-locations");
  }
}

export async function POST(request) {
  try {
    await verifyAuth(request);
    await connectDB();
    const payload = await request.json();
    const { slug, parentPath } = await resolveHierarchy(payload);
    const doc = await DMLocation.create({ ...payload, slug, parentPath });
    revalidateLocation(doc.path);
    return NextResponse.json({ success: true, data: doc }, { status: 201 });
  } catch (err) {
    return fail(err, "POST /api/admin/dm-locations");
  }
}
