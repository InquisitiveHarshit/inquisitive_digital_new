import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import DMLocation from "@/lib/models/DMLocation";
import { verifyAuth } from "@/lib/auth";
import { resolveHierarchy, revalidateLocation } from "@/lib/dmLocationsAdmin";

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

export async function GET(request, { params }) {
  try {
    await verifyAuth(request);
    await connectDB();
    const { id } = await params;
    const doc = await DMLocation.findById(id);
    if (!doc) return NextResponse.json({ success: false, message: "Location not found" }, { status: 404 });
    return NextResponse.json({ success: true, data: doc });
  } catch (err) {
    return fail(err, "GET /api/admin/dm-locations/[id]");
  }
}

export async function PUT(request, { params }) {
  try {
    await verifyAuth(request);
    await connectDB();
    const { id } = await params;
    const payload = await request.json();
    const existing = await DMLocation.findById(id);
    if (!existing) return NextResponse.json({ success: false, message: "Location not found" }, { status: 404 });

    // Level never changes after creation. A slug / parent change moves the URL and its children.
    delete payload.level;
    const oldPath = existing.path;
    const touchesUrl = payload.slug !== undefined || payload.parentPath !== undefined;
    if (touchesUrl) {
      const { slug, parentPath } = await resolveHierarchy({
        level: existing.level,
        slug: payload.slug ?? existing.slug,
        name: payload.name ?? existing.name,
        parentPath: payload.parentPath ?? existing.parentPath,
      });
      payload.slug = slug;
      payload.parentPath = parentPath;
      payload.path = parentPath ? `${parentPath}/${slug}` : slug;
    }

    existing.set(payload);
    await existing.save();

    // Re-home descendants when this node's path changed.
    if (existing.path !== oldPath) {
      const kids = await DMLocation.find({ path: { $regex: `^${oldPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/` } });
      for (const k of kids) {
        k.parentPath = k.parentPath === oldPath ? existing.path : existing.path + k.parentPath.slice(oldPath.length);
        k.path = `${k.parentPath}/${k.slug}`;
        await k.save();
      }
      revalidateLocation(oldPath);
    }
    revalidateLocation(existing.path);
    return NextResponse.json({ success: true, data: existing });
  } catch (err) {
    return fail(err, "PUT /api/admin/dm-locations/[id]");
  }
}

export async function DELETE(request, { params }) {
  try {
    await verifyAuth(request);
    await connectDB();
    const { id } = await params;
    const doc = await DMLocation.findById(id);
    if (!doc) return NextResponse.json({ success: false, message: "Location not found" }, { status: 404 });
    const children = await DMLocation.countDocuments({ parentPath: doc.path });
    if (children > 0) {
      return NextResponse.json({ success: false, message: `Delete its ${children} child page(s) first.` }, { status: 400 });
    }
    await doc.deleteOne();
    revalidateLocation(doc.path);
    return NextResponse.json({ success: true });
  } catch (err) {
    return fail(err, "DELETE /api/admin/dm-locations/[id]");
  }
}
