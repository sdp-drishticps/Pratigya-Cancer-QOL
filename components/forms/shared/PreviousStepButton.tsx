"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";

interface PreviousStepButtonProps {
  section: string;
  patientId: string;
  visitNumber?: string;
  disabled?: boolean;
  isEdit?: boolean;
}

const previousSections: Record<string, string> = {
  visit: "demographic-details",
  "clinical-status": "visit",
  "bodily-wellness": "clinical-status",
  "performance-wellness": "bodily-wellness",
  "mental-wellness": "performance-wellness",
  "socio-cultural-wellness": "mental-wellness",
  "spiritual-wellness": "socio-cultural-wellness",
  "financial-wellness": "spiritual-wellness",
  "cervical-cancer": "financial-wellness",
  "breast-cancer": "financial-wellness",
  "head-and-neck-cancer": "financial-wellness",
  "womens-health": "financial-wellness",
  "patient-narrative": "financial-wellness",
};

const diseaseSections = [
  {
    cancerType: "Cervical Cancer",
    section: "cervical-cancer",
  },
  {
    cancerType: "Breast Cancer",
    section: "breast-cancer",
  },
  {
    cancerType: "Head and Neck Cancer",
    section: "head-and-neck-cancer",
  },
];

export default function PreviousStepButton({
  section,
  patientId,
  visitNumber,
  disabled = false,
  isEdit = false,
}: PreviousStepButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  if (isEdit || !previousSections[section]) return null;

  const handlePrevious = async () => {
    if (!patientId || disabled || isLoading) return;

    setIsLoading(true);

    try {
      let previousSection = previousSections[section];

      if (
        section === "womens-health" ||
        section === "patient-narrative" ||
        section === "breast-cancer" ||
        section === "head-and-neck-cancer"
      ) {
        const response = await axios.get(
          `/api/patients/${encodeURIComponent(patientId)}`,
        );
        const demographic = response.data.patient?.demographicDetails || {};
        const cancerTypes: string[] = Array.isArray(demographic.cancerType)
          ? demographic.cancerType
          : demographic.cancerType
            ? [demographic.cancerType]
            : [];
        const applicableDiseases = diseaseSections.filter((disease) =>
          cancerTypes.includes(disease.cancerType),
        );

        if (section === "womens-health") {
          previousSection =
            applicableDiseases.at(-1)?.section || "financial-wellness";
        } else if (section === "patient-narrative") {
          previousSection =
            demographic.sex === "Female"
              ? "womens-health"
              : applicableDiseases.at(-1)?.section || "financial-wellness";
        } else {
          const currentIndex = diseaseSections.findIndex(
            (disease) => disease.section === section,
          );
          previousSection =
            applicableDiseases
              .filter(
                (disease) =>
                  diseaseSections.findIndex(
                    (candidate) => candidate.section === disease.section,
                  ) < currentIndex,
              )
              .at(-1)?.section || "financial-wellness";
        }
      }

      const query = new URLSearchParams({
        patientId,
        resume: "1",
      });
      if (visitNumber) query.set("visitNumber", visitNumber);

      const route =
        previousSection === "cervical-cancer" ||
        previousSection === "breast-cancer" ||
        previousSection === "head-and-neck-cancer"
          ? `/forms/disease-specific/${previousSection}`
          : `/forms/${previousSection}`;

      router.push(`${route}?${query.toString()}`);
    } catch (error) {
      toast.error(
        axios.isAxiosError(error)
          ? error.response?.data?.message || "Unable to go to the previous step"
          : "Unable to go to the previous step",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handlePrevious}
      disabled={!patientId || disabled || isLoading}
      className="border-[#2B3674] px-8 py-5 text-[#2B3674] hover:bg-[#2B3674] hover:text-white"
    >
      Previous
    </Button>
  );
}
