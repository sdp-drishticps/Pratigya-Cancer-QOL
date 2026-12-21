import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db/mongoose";
import Patient from "@/models/Patient";
import Visit from "@/models/Visit";

import { getAuthenticatedUser } from "@/lib/auth/getAuthenticatedUser";

// =====================================
// DELETE /api/patients/delete
// Bulk-deletes patients (and all their visits) by MongoDB _id array.
// Only deletes records owned by the authenticated user.
// =====================================

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    // ── Auth ────────────────────────────────────────────────
    const auth = await getAuthenticatedUser(request);
    if (!auth.user) {
      return NextResponse.json(
        { success: false, message: auth.error },
        { status: auth.status },
      );
    }

    // ── Parse body ──────────────────────────────────────────
    const body = await request.json();
    const ids: string[] = body?.ids ?? [];

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, message: "No patient IDs provided." },
        { status: 400 },
      );
    }

    // ── Verify ownership (only delete records this user created) ─
    const ownedPatients = await Patient.find({
      _id: { $in: ids },
      createdBy: auth.user._id,
    }).select("_id");

    const ownedIds = ownedPatients.map((p) => p._id);

    if (ownedIds.length === 0) {
      return NextResponse.json(
        { success: false, message: "No matching patients found." },
        { status: 404 },
      );
    }

    // ── Delete all visits for these patients ────────────────
    await Visit.deleteMany({ patientId: { $in: ownedIds } });

    // ── Delete the patients themselves ──────────────────────
    const result = await Patient.deleteMany({ _id: { $in: ownedIds } });

    return NextResponse.json(
      {
        success: true,
        message: `${result.deletedCount} patient(s) deleted successfully.`,
        deletedCount: result.deletedCount,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete Patients Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
