"use client";
import React, { useState } from "react";
import Image from "next/image";
import Button from "@/components/ui/button/Button";
import { Eye, Trash2, X } from "lucide-react";

const BACKEND_URL = "http://localhost:8000"; // Change if needed

export default function Ecommerce() {
  // Step 1 States
  const [step1Files, setStep1Files] = useState<File[]>([]);
  const [step1Preview, setStep1Preview] = useState<string | null>(null);
  const [step1Uploaded, setStep1Uploaded] = useState<{
    name: string;
    url: string;
  } | null>(null);
  const [step1Loading, setStep1Loading] = useState(false);

  // Step 2 States
  const [step2Files, setStep2Files] = useState<File[]>([]);
  const [step2Previews, setStep2Previews] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<
    { id: number; name: string; url: string }[]
  >([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Face detection results
  const [detectionResults, setDetectionResults] = useState<
    {
      id: number;
      name: string;
      detected: boolean;
      recognized_faces: string[];
      image_base64: string;
      fileName: string;
    }[]
  >([]);
  const [step2Loading, setStep2Loading] = useState(false);

  // Handlers for Step 1
  const handleStep1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      setStep1Files([files[0]]);
      setStep1Preview(URL.createObjectURL(files[0]));
    }
  };

  // Upload reference photo to backend
  const handleStep1Upload = async () => {
    if (step1Files.length === 0 || !step1Preview) return;
    setStep1Loading(true);
    const formData = new FormData();
    formData.append("file", step1Files[0]);
    try {
      const res = await fetch(`${BACKEND_URL}/upload_reference/`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setStep1Uploaded({
          name: step1Files[0].name,
          url: step1Preview,
        });
      } else {
        alert(data.error || "Failed to upload reference photo.");
      }
    }  catch {
      alert("Network error uploading reference photo.");
    
    }
    setStep1Loading(false);
  };

  // Handlers for Step 2
  const handleStep2Change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileArray = Array.from(files);
    setStep2Files(fileArray);

    const previews = fileArray.map((file) => URL.createObjectURL(file));
    setStep2Previews(previews);
  };

  // Upload detection images to backend and get results
  const handleStep2Upload = async () => {
    if (step2Files.length === 0) return;
    setStep2Loading(true);
    const newUploaded: { id: number; name: string; url: string }[] = [];
    const newResults: {
      id: number;
      name: string;
      detected: boolean;
      recognized_faces: string[];
      image_base64: string;
      fileName: string;
    }[] = [];

    for (let i = 0; i < step2Files.length; i++) {
      const file = step2Files[i];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch(`${BACKEND_URL}/recognize_faces/`, {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        // Detected: true if any known person (not "unknown") is in recognized_faces
        const detected =
          Array.isArray(data.recognized_faces) &&
          data.recognized_faces.some(
            (name: string) => name.toLowerCase() !== "unknown"
          );

        newUploaded.push({
          id: Date.now() + i,
          name: file.name,
          url: `data:image/jpeg;base64,${data.image_base64}`,
        });
        newResults.push({
          id: Date.now() + i,
          name: file.name,
          detected,
          recognized_faces: data.recognized_faces || [],
          image_base64: data.image_base64,
          fileName: file.name,
        });
      } catch {
        newUploaded.push({
          id: Date.now() + i,
          name: file.name,
          url: step2Previews[i],
        });
        newResults.push({
          id: Date.now() + i,
          name: file.name,
          detected: false,
          recognized_faces: [],
          image_base64: "",
          fileName: file.name,
        });
      }
    }

    setUploadedFiles((prev) => [...prev, ...newUploaded]);
    setDetectionResults((prev) => [...prev, ...newResults]);
    setStep2Loading(false);
  };

  const handleDelete = (id: number) => {
    setUploadedFiles((prev) => prev.filter((file) => file.id !== id));
    setDetectionResults((prev) => prev.filter((res) => res.id !== id));
  };

  // // Helper for reference name (used in summary and card border)
  // const getReferenceName = () =>
  //   step1Uploaded?.name
  //     ? step1Uploaded.name.split(".")[0].toLowerCase()
  //     : "";

  return (
    <div> <div className="p4">
      <h3 className=" font-semibold text-gray-800 text-theme-xl dark:text-white/90 sm:text-2xl">
        Track Person
      </h3></div>

      <div className="p-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h4 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white/90">
            Step 1: Upload a Reference Photo
          </h4>
          <p className="text-sm text-black sm:text-base mb-3">
            Please upload a clear image of the person you want to use for facial matching.
          </p>
          <p className="text-sm text-black-600 mb-6">
            <strong>Tip:</strong> Use a well-lit, front-facing photo with minimal obstructions (no sunglasses, masks, etc.).
          </p>
          <div className="flex flex-col lg:flex-row items-start justify-between gap-10">
            {/* LEFT: Icon + Controls */}
            <div className="flex flex-col items-start gap-4">
              <Image className="mt-8"
                src="/images/icons/image2.svg"
                alt="Upload Icon"
                width={360}
                height={360}
              />

              <input
                type="file"
                accept="image/*"
                onChange={handleStep1Change}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-l-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-gray-100 file:text-black
                  hover:file:bg-gray-200
                  rounded-md border border-gray-300"
              />

              <Button size="sm" variant="primary" onClick={handleStep1Upload} disabled={step1Loading}>
                {step1Loading ? "Uploading..." : "Upload Photo"}
              </Button>
            </div>

            {/* RIGHT: Preview or Placeholder */}
            <div className="w-[286px] h-[285px]">
              {step1Uploaded ? (
                <Image
                  src={step1Uploaded.url}
                  alt={step1Uploaded.name}
                  width={286}
                  height={285}
                  className="border border-gray-200 rounded-xl dark:border-gray-800 w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center border border-dashed border-gray-300 rounded-xl bg-gray-100">
                  <Image
                    src="/images/icons/Profile.svg"
                    alt="Upload Icon"
                    width={286}
                    height={285}
                    className="opacity-70"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Step 2 */}
      <div className="p-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h4 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white/90">
            Step 2: Upload Images for Facial Detection (Up to 100 Images)
          </h4>
          <p className="text-sm text-black sm:text-base mb-3">
            Upload a series of images in which you want to detect the presence of the person from Step 1.
          </p>

          <div className="transition bg-gray-50 border border-gray-300 border-dashed rounded-xl hover:border-brand-500 dark:hover:border-brand-500 dark:border-gray-700 p-6 flex flex-col items-center justify-center">
            <div className="w-full max-w-sm mb-6 mt-6">
              <label className="text-sm font-medium text-gray-800 block mb-2">
                Upload files
              </label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleStep2Change}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-l-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-gray-100 file:text-black
                  hover:file:bg-gray-200
                  rounded-md border border-gray-300"
              />
            </div>

            <Button className="mb-10" size="md" variant="primary" onClick={handleStep2Upload} disabled={step2Loading}>
              {step2Loading ? "Detecting..." : "Upload Photos"}
            </Button>
          </div>
        </div>
      </div>

      {/* Uploaded Files Section */}
      <div className="p-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h4 className="mb-6 text-lg font-semibold text-gray-800 dark:text-white/90">
            Uploaded Files
          </h4>

          {uploadedFiles.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {uploadedFiles.map((file) => (
                <div
                  key={file.id}
                  className="relative rounded-xl border border-gray-200 p-2 flex flex-col items-center"
                >
                  <div className="flex justify-between w-full mb-1 px-1">
                    <Eye
                      className="w-4 h-4 text-blue-600 cursor-pointer"
                      onClick={() => setPreviewUrl(file.url)}
                    />
                    <Trash2
                      className="w-4 h-4 text-red-600 cursor-pointer"
                      onClick={() => handleDelete(file.id)}
                    />
                  </div>
                  <Image
                    src={file.url}
                    alt={file.name}
                    width={80}
                    height={80}
                    className="w-25 h-25 object-cover rounded-md mb-1"
                  />
                  <p className="text-xs text-center">{file.name}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No files uploaded yet.</p>
          )}
        </div>
      </div>

      {previewUrl && (
        <div className="fixed inset-0 z-50 bg-black/10 flex items-center justify-center">
          <div className="relative w-[400px] h-[400px] bg-white rounded-lg shadow-lg flex items-center justify-center">
            <button
              className="absolute top-2 right-2 p-1 bg-white rounded-full shadow hover:bg-gray-100"
              onClick={() => setPreviewUrl(null)}
              aria-label="Close preview"
              style={{ zIndex: 10 }}
            >
              <X className="w-5 h-5 text-gray-700" />
            </button>
            <Image
              src={previewUrl}
              alt="Preview"
              width={400}
              height={400}
              className="object-contain w-full h-full rounded-lg"
            />
          </div>
        </div>
      )}

      {/* Face Detection Summary Section */}
      <div className="p-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <h4 className="mb-6 text-lg font-semibold text-gray-800 dark:text-white/90">
            {detectionResults.length > 0
              ? `Face detected ${
                  detectionResults.filter((r) =>
                    Array.isArray(r.recognized_faces) &&
                    r.recognized_faces.some(
                      (name) => name.toLowerCase() !== "unknown"
                    )
                  ).length
                }/${detectionResults.length} face detected on uploaded photos`
              : "Face Detection Results"}
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {detectionResults.length > 0 ? (
              [...detectionResults]
                .sort((a, b) => {
                  // Non-recognized ("unknown" only) first, recognized faces at the end
                  const aDetected =
                    Array.isArray(a.recognized_faces) &&
                    a.recognized_faces.some((name) => name.toLowerCase() !== "unknown");
                  const bDetected =
                    Array.isArray(b.recognized_faces) &&
                    b.recognized_faces.some((name) => name.toLowerCase() !== "unknown");
                  return (aDetected ? 1 : 0) - (bDetected ? 1 : 0);
                })
                .map((res) => {
                  const isKnownPersonDetected =
                    Array.isArray(res.recognized_faces) &&
                    res.recognized_faces.some(
                      (name) => name.toLowerCase() !== "unknown"
                    );
                  return (
                    <div
                      key={res.id}
                      className={`relative rounded-xl border p-2 flex flex-col items-center text-center transition-colors
                        ${isKnownPersonDetected ? "border-green-400" : "border-red-400"} bg-gray-50`}
                    >
                      {/* ✅ Eye Icon - Top-left */}
                      <div className="absolute top-2 left-2 z-10">
                        <Eye
                          className="w-4 h-4 text-blue-600 cursor-pointer"
                          onClick={() =>
                            setPreviewUrl(
                              res.image_base64
                                ? `data:image/jpeg;base64,${res.image_base64}`
                                : "/images/icons/Profile.svg"
                            )
                          }
                        />
                      </div>

                      {/* Profile Image */}
                      <div className="w-24 h-24 mb-3 flex items-center justify-center">
                        {res.image_base64 ? (
                          <img
                            src={`data:image/jpeg;base64,${res.image_base64}`}
                            alt={res.fileName}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <img
                            src="/images/icons/Profile.svg"
                            alt="Profile placeholder"
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>

                      {/* Detection Label */}
                      <p className="text-sm font-medium">
                        {res.recognized_faces && res.recognized_faces.length > 0
                          ? res.recognized_faces
                              // Detected names first, "unknown" last
                              .slice()
                              .sort((a, b) => {
                                if (a.toLowerCase() === "unknown") return 1;
                                if (b.toLowerCase() === "unknown") return -1;
                                return 0;
                              })
                              // Capitalize first letter
                              .map(
                                (name) =>
                                  name.charAt(0).toUpperCase() +
                                  name.slice(1).toLowerCase()
                              )
                              .join(", ")
                          : "Unknown"}
                      </p>
                    </div>
                  );
                })
            ) : (
              Array.from({ length: 15 }).map((_, index) => {
                const detected = index !== 2 && index !== 13;
                const placeholderUrl = "/images/icons/Profile.svg";
                return (
                  <div
                    key={index}
                    className={`relative rounded-xl border p-2 flex flex-col items-center text-center transition-colors
                      ${detected ? "border-green-400" : "border-red-400"} bg-gray-50`}
                  >
                    {/* ✅ Eye Icon - Top-left */}
                    <div className="absolute top-2 left-2 z-10">
                      <Eye
                        className="w-4 h-4 text-blue-600 cursor-pointer"
                        onClick={() => setPreviewUrl(placeholderUrl)}
                      />
                    </div>

                    {/* Profile Image */}
                    <div className="w-24 h-24 mb-3 flex items-center justify-center">
                      <img
                        src={placeholderUrl}
                        alt="Profile placeholder"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Detection Label */}
                    <p className="text-sm font-medium">
                      {detected ? "File name 1" : "Unknown"}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}