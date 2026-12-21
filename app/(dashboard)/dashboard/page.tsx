/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import DashboardToolbar from "@/components/dashboard/DashboardToolbar";
import EmptyState from "@/components/dashboard/EmptyState";
import PatientTable from "@/components/dashboard/PatientTable";
import Pagination from "@/components/dashboard/Pagination";
import { exportPatientsToExcel } from "@/lib/patient/exportPatientsToExcel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Patient {
  _id: string;
  patientId: string;
  crNo: string;
  fullName: string;
  age: string;
  gender: string;
  completedSections: number;
  createdAt: string;
}

export default function DashboardPage() {
  const [userName, setUserName] = useState("");

  const [patients, setPatients] = useState<Patient[]>([]);

  const [loading, setLoading] = useState(true);

  const [exportLoading, setExportLoading] = useState(false);

  const [downloadFilesLoading, setDownloadFilesLoading] = useState(false);

  const [deleteLoading, setDeleteLoading] = useState(false);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [search, setSearch] = useState("");

  const [selectedPatients, setSelectedPatients] = useState<string[]>([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [itemsPerPage, setItemsPerPage] = useState(10);

  const fetchPatients = async () => {
    try {
      const response = await axios.get("/api/patients");

      setPatients(response.data.patients || []);
    } catch (error) {
      console.error("Failed to fetch patients", error);
    }
  };

  const filteredPatients = patients.filter(
    (patient) =>
      patient.fullName.toLowerCase().includes(search.toLowerCase()) ||
      patient.patientId.toLowerCase().includes(search.toLowerCase()) ||
      patient.crNo?.toLowerCase().includes(search.toLowerCase()),
  );

  const handleExport = async () => {
    if (!selectedPatients.length) return;

    try {
      setExportLoading(true);

      // Fetch full patient + visits data from new export API
      const { data } = await axios.post("/api/patients/export", {
        ids: selectedPatients,
      });

      exportPatientsToExcel(
        data.patients,
        `patients-${new Date().toISOString().split("T")[0]}`,
      );
    } catch (error) {
      console.error("Export failed", error);
    } finally {
      setExportLoading(false);
    }
  };

  const handleDownloadFiles = async () => {
    if (!selectedPatients.length) return;

    try {
      setDownloadFilesLoading(true);

      const response = await axios.post(
        "/api/patients/download-files",
        { ids: selectedPatients },
        { responseType: "blob" },
      );

      // Create a download link and trigger it
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      const dateStr = new Date().toISOString().split("T")[0];
      link.setAttribute("download", `patient-files-${dateStr}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: unknown) {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 404
      ) {
        toast.error("No uploaded files found for the selected patients.");
      } else {
        console.error("Download files failed", error);
        toast.error("Failed to download files. Please try again.");
      }
    } finally {
      setDownloadFilesLoading(false);
    }
  };

  // =====================================
  // Delete selected patients
  // =====================================

  const handleDeleteConfirm = async () => {
    if (!selectedPatients.length) return;

    try {
      setDeleteLoading(true);

      const { data } = await axios.delete("/api/patients/delete", {
        data: { ids: selectedPatients },
      });

      toast.success(data.message);

      setSelectedPatients([]);
      setShowDeleteDialog(false);

      // Refresh list
      await fetchPatients();
    } catch (error: unknown) {
      console.error("Delete failed", error);
      toast.error("Failed to delete patients. Please try again.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);

  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    const initialize = async () => {
      try {
        const userResponse = await axios.get("/api/auth/me");

        setUserName(userResponse.data.user.fullName);

        await fetchPatients();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center">
        <p className="text-lg font-medium text-slate-600">
          Loading patients...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <DashboardToolbar
        totalPatients={patients.length}
        doctorName={userName}
        search={search}
        setSearch={setSearch}
        selectedCount={selectedPatients.length}
        onExport={handleExport}
        exportLoading={exportLoading}
        onDownloadFiles={handleDownloadFiles}
        downloadFilesLoading={downloadFilesLoading}
        onDelete={() => setShowDeleteDialog(true)}
        deleteLoading={deleteLoading}
      />

      {filteredPatients.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="mb-3 mx-5 rounded-md border-[#EAECF0] border-2 bg-[#F8F9FA] px-3 py-2 md:hidden">
            <p className="text-xs font-medium text-[#2B3674]">
              👉 Swipe horizontally to view all patient details
            </p>
          </div>
          <PatientTable
            patients={paginatedPatients}
            allPatients={filteredPatients}
            selectedPatients={selectedPatients}
            setSelectedPatients={setSelectedPatients}
            currentPage={currentPage}
            pageSize={itemsPerPage}
          />

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredPatients.length}
            itemsPerPage={itemsPerPage}
            setItemsPerPage={setItemsPerPage}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      {/* ── Delete Confirmation Dialog ─────────────────────── */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600">Delete Patients</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete{" "}
              <span className="font-semibold text-slate-800">
                {selectedPatients.length} patient
                {selectedPatients.length !== 1 ? "s" : ""}
              </span>
              ? This will also remove all their visits and form data.{" "}
              <span className="font-semibold text-red-600">
                This action cannot be undone.
              </span>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
              className="gap-2"
            >
              {deleteLoading ? "Deleting..." : "Yes, Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
