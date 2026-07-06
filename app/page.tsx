"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Calendar,
  Mail,
  Phone,
  ChevronDown,
  MessageCircle,
  CheckCircle,
  GraduationCap,
  FileText,
  MapPin,
  Globe,
  Lock,
} from "lucide-react";
import logoImg from "@/public/logo.png";

const formSchema = z.object({
  firstName: z.string().min(1, "Field is required"),
  lastName: z.string().min(1, "Field is required"),
  dob: z
    .string()
    .min(1, "Field is required")
    .refine((val) => {
      const parts = val.split("/");
      return (
        parts.length === 3 &&
        parts[0].length === 2 &&
        parts[1].length === 2 &&
        parts[2].length === 4
      );
    }, "Invalid format. Use DD/MM/YYYY"),
  gender: z.string().min(1, "Field is required"),
  email: z.string().min(1, "Field is required").email("Invalid email address"),
  countryCode: z
    .string()
    .min(1, "Field is required")
    .regex(/^\+?\d{1,4}$/, "Invalid format"),
  phoneNumber: z
    .string()
    .min(1, "Field is required")
    .regex(/^\d{7,14}$/, "Invalid format"),
  region: z.string().min(1, "Field is required"),
  fatherName: z.string().min(1, "Field is required"),
  motherName: z.string().min(1, "Field is required"),
  guardianCountryCode: z
    .string()
    .min(1, "Field is required")
    .regex(/^\+?\d{1,4}$/, "Invalid format"),
  guardianPhoneNumber: z
    .string()
    .min(1, "Field is required")
    .regex(/^\d{7,14}$/, "Invalid format"),
  addressLine1: z.string().min(1, "Field is required"),
  addressLine2: z.string().optional(),
  city: z.string().min(1, "Field is required"),
  country: z.string().min(1, "Field is required"),
  citizenship: z.string().min(1, "Field is required"),
  currentSchool: z.string().min(1, "Field is required"),
  studyStatus: z.string().min(1, "Field is required"),
  intendedProgram: z.string().min(1, "Field is required"),
  intendedField: z.string().min(1, "Field is required"),
  specialization: z.string().min(1, "Field is required"),
  whyIndia: z.string().min(1, "Field is required"),
  paymentOption: z
    .string()
    .min(1, "Field is required")
    .refine((val) => val !== "Payment Options", "Field is required"),
  paymentProof: z.custom<File>(
    (val) => val instanceof File,
    "Field is required",
  ),
});

const CAMEROON_REGIONS = [
  "Adamaoua",
  "Center",
  "East",
  "Far North",
  "Littoral",
  "North",
  "Northwest",
  "South",
  "Southwest",
  "West",
];

const COUNTRIES = [
  "Cameroon",
  "India",
  "Nigeria",
  "Chad",
  "Central African Republic",
  "Congo",
  "Gabon",
  "Equatorial Guinea",
  "Other",
];

const INTENDED_FIELDS = [
  "Faculty of Management & Business Studies",
  "Faculty fo Commerce",
  "Faculty of Science(Basic & Applied Sciences)",
  "Faculty of Arts, Humanities & Social Sciences",
  "Faculty of Medical & Health Sciences",
  "Faculty of Law",
  "Faculty of Computer Science & Information Technology",
  "Faculty of Design, Architecture & Fine Arts",
  "Faculty of Journalism, Media & Mass Communication",
  "Faculty of Pharmacy",
  "Faculty of Agriculture & Veterinary Sciences",
  "Faculty of Education & Physical Education",
  "Faculty of Hospitality, Tourism & Hotel Management",
  "Faculty of Technology & Engineering",
];

export default function Home() {
  const [submittedData, setSubmittedData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
  } | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      dob: "",
      gender: "",
      email: "",
      countryCode: "+91",
      phoneNumber: "",
      region: "",
      fatherName: "",
      motherName: "",
      guardianCountryCode: "+91",
      guardianPhoneNumber: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      country: "",
      citizenship: "",
      currentSchool: "",
      studyStatus: "",
      intendedProgram: "",
      intendedField: "",
      specialization: "",
      whyIndia: "",
      paymentOption: "Payment Options",
      paymentProof: undefined,
    },
  });

  // Watch values for conditional classes and success screen rendering
  const region = watch("region");
  const gender = watch("gender");
  const dob = watch("dob");
  const studyStatus = watch("studyStatus");
  const intendedProgram = watch("intendedProgram");
  const intendedField = watch("intendedField");
  const country = watch("country");
  const paymentOption = watch("paymentOption");
  const paymentProof = watch("paymentProof");
  const paymentProofName = paymentProof ? (paymentProof as File).name : "";

  // Dynamic error checker for grouped fields
  const getGroupError = (groupName: string) => {
    if (groupName === "name") {
      return errors.firstName?.message || errors.lastName?.message;
    }
    if (groupName === "contact") {
      return errors.countryCode?.message || errors.phoneNumber?.message;
    }
    if (groupName === "guardianName") {
      return errors.fatherName?.message || errors.motherName?.message;
    }
    if (groupName === "guardianContact") {
      return (
        errors.guardianCountryCode?.message ||
        errors.guardianPhoneNumber?.message
      );
    }
    if (groupName === "address") {
      return (
        errors.addressLine1?.message ||
        errors.city?.message ||
        errors.country?.message
      );
    }
    return errors[groupName as keyof typeof errors]?.message;
  };

  // DOB Formatter and validator
  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 2 && value.length <= 4) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    } else if (value.length > 4) {
      value = `${value.slice(0, 2)}/${value.slice(2, 4)}/${value.slice(4, 8)}`;
    }
    setValue("dob", value.slice(0, 10), { shouldValidate: true });
  };

  // Drag and drop handlers for payment proof
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setValue("paymentProof", file, { shouldValidate: true });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setValue("paymentProof", file, { shouldValidate: true });
    }
  };

  // Submit Handler
  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key === "paymentProof") {
          formData.append(key, value as File);
        } else if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });

      const response = await fetch("/api/register", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Submission failed");
      }

      setSubmittedData({
        firstName: result.firstName || data.firstName,
        lastName: result.lastName || data.lastName,
        email: result.email || data.email,
      });
      setIsSuccess(true);
    } catch (err: any) {
      console.error("Submission error:", err);
      setSubmitError(
        err.message || "An unexpected error occurred. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Error focus and scroll
  const onFormError = (errs: typeof errors) => {
    const firstErrorField = Object.keys(errs)[0];
    if (firstErrorField) {
      let scrollId = firstErrorField;
      if (firstErrorField === "firstName" || firstErrorField === "lastName") {
        scrollId = "name";
      } else if (
        firstErrorField === "countryCode" ||
        firstErrorField === "phoneNumber"
      ) {
        scrollId = "contact";
      } else if (
        firstErrorField === "fatherName" ||
        firstErrorField === "motherName"
      ) {
        scrollId = "guardianName";
      } else if (
        firstErrorField === "guardianCountryCode" ||
        firstErrorField === "guardianPhoneNumber"
      ) {
        scrollId = "guardianContact";
      } else if (
        firstErrorField === "addressLine1" ||
        firstErrorField === "addressLine2" ||
        firstErrorField === "city" ||
        firstErrorField === "country"
      ) {
        scrollId = "address";
      }

      const element = document.getElementById(scrollId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };

  const resetForm = () => {
    reset();
    setSubmittedData(null);
    setIsSuccess(false);
    setSubmitError(null);
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between py-12 px-4 md:px-6 relative select-none">
      {/* Floating WhatsApp Widget */}
      <a
        href="https://wa.me/919999999999"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed top-6 right-6 md:top-8 md:right-8 bg-[#25D366] hover:bg-[#20bd5a] text-white p-3 rounded-full shadow-lg shadow-[#25D366]/20 transition-all duration-300 hover:scale-110 hover:-rotate-12 z-50 flex items-center justify-center group"
        title="Chat on WhatsApp"
        id="whatsapp-widget"
      >
        <MessageCircle className="w-6 h-6 fill-white stroke-none" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-out text-xs font-semibold whitespace-nowrap text-white pl-0 group-hover:pl-2">
          Chat Support
        </span>
      </a>

      {/* Main Container */}
      <main className="w-full max-w-2xl mx-auto flex flex-col items-center flex-grow justify-center mb-12">
        {/* Form Logo Header */}
        <div className="flex flex-col items-center text-center gap-6 mb-8 w-full">
          <div className="relative w-20 h-20 bg-[#004927] rounded-full flex items-center justify-center overflow-hidden border-2 border-[#004927] shadow-xl shadow-black/10">
            <Image
              src={logoImg}
              alt="Adhissa Express Logo"
              fill
              sizes="80px"
              className="object-cover p-1"
              priority
            />
          </div>
          <h1 className="text-white text-lg md:text-xl font-semibold tracking-wide leading-relaxed max-w-lg drop-shadow-sm px-4">
            Adhissa Express NextGen Scholars : India Scholarship Evaluation.
            Application Form
          </h1>
        </div>

        {/* Form Card or Success Card */}
        {isSuccess ? (
          <div className="w-full bg-[#001c0c]/90 backdrop-blur-md rounded-2xl p-8 md:p-10 border border-[#166a45]/40 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
            <CheckCircle className="w-20 h-20 text-[#25d366] mb-6 animate-bounce" />
            <h2 className="text-2xl font-bold text-white mb-3">
              Registration Successful!
            </h2>
            <p className="text-green-100/80 text-sm md:text-base max-w-md mb-8 leading-relaxed">
              Thank you,{" "}
              <span className="font-semibold text-white">
                {submittedData?.firstName} {submittedData?.lastName}
              </span>
              . Your application for the India Scholarship Evaluation has been
              successfully received. We will contact you at{" "}
              <span className="font-semibold text-white">
                {submittedData?.email}
              </span>{" "}
              or via WhatsApp.
            </p>
            <button
              onClick={resetForm}
              className="px-6 h-12 rounded-lg bg-[#25d366] text-[#012412] font-bold hover:bg-[#20bd5a] transition-all hover:scale-105 active:scale-[0.98] shadow-lg shadow-[#25d366]/20 cursor-pointer"
            >
              Submit Another Response
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit, onFormError)}
            className="w-full bg-transparent flex flex-col gap-6"
            noValidate
          >
            {/* Student Name */}
            <div className="flex flex-col w-full" id="name">
              <label className="text-white text-sm font-semibold mb-2 flex items-center">
                Student name <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3 w-full">
                <input
                  type="text"
                  placeholder="First Name"
                  {...register("firstName")}
                  className={`h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("name")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  {...register("lastName")}
                  className={`h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("name")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>
              {getGroupError("name") && (
                <ValidationError message={getGroupError("name")} />
              )}
            </div>

            {/* Date of Birth */}
            <div className="flex flex-col w-full" id="dob">
              <label className="text-white text-sm font-semibold mb-2">
                Date of birth <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <Calendar className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="DD/MM/YYYY"
                  {...register("dob")}
                  onChange={handleDobChange}
                  value={dob}
                  className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                    getGroupError("dob")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>
              {getGroupError("dob") && (
                <ValidationError message={getGroupError("dob")} />
              )}
            </div>

            {/* Gender */}
            <div className="flex flex-col w-full" id="gender">
              <label className="text-white text-sm font-semibold mb-2">
                Gender <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="flex flex-col gap-2 w-full">
                {["Female", "Male"].map((option) => (
                  <label
                    key={option}
                    className={`flex items-center h-12 px-4 rounded-md bg-[#114d33] border ${
                      getGroupError("gender")
                        ? "border-red-500"
                        : "border-[#186644]/60"
                    } hover:bg-[#155e3e] cursor-pointer transition-colors w-full gap-3`}
                  >
                    <input
                      type="radio"
                      value={option}
                      {...register("gender")}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-center">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          gender === option
                            ? "border-[#25d366] bg-[#25d366]/10"
                            : "border-green-200/40 bg-transparent"
                        }`}
                      >
                        {gender === option && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#25d366]" />
                        )}
                      </div>
                    </div>
                    <span className="text-white text-sm">{option}</span>
                  </label>
                ))}
              </div>
              {getGroupError("gender") && (
                <ValidationError message={getGroupError("gender")} />
              )}
            </div>

            {/* Email */}
            <div className="flex flex-col w-full" id="email">
              <label className="text-white text-sm font-semibold mb-2">
                Email <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  {...register("email")}
                  className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                    getGroupError("email")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>
              {getGroupError("email") && (
                <ValidationError message={getGroupError("email")} />
              )}
            </div>

            {/* Contact Details */}
            <div className="flex flex-col w-full" id="contact">
              <label className="text-white text-sm font-semibold mb-2">
                Contact Details <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="flex gap-3 w-full">
                <input
                  type="text"
                  placeholder="Country code"
                  {...register("countryCode")}
                  className={`w-[130px] h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("contact")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all text-center`}
                />
                <div className="relative flex-grow">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                    <Phone className="w-5 h-5" />
                  </span>
                  <input
                    type="tel"
                    placeholder="Personal / Whatsapp Number"
                    {...register("phoneNumber")}
                    className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                      getGroupError("contact")
                        ? "border-red-500 focus:ring-red-500/40"
                        : "border-[#186644]/60 focus:ring-[#25d366]/40"
                    } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                  />
                </div>
              </div>
              {getGroupError("contact") && (
                <ValidationError message={getGroupError("contact")} />
              )}
            </div>

            {/* Region */}
            <div className="flex flex-col w-full" id="region">
              <label className="text-white text-sm font-semibold mb-2">
                Region <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <select
                  {...register("region")}
                  className={`w-full h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("region")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all appearance-none cursor-pointer pr-10 ${
                    !region ? "text-green-200/30" : "text-white"
                  }`}
                >
                  <option value="" disabled hidden>
                    Please select
                  </option>
                  {CAMEROON_REGIONS.map((reg) => (
                    <option
                      key={reg}
                      value={reg}
                      className="bg-[#114d33] text-white"
                    >
                      {reg}
                    </option>
                  ))}
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <ChevronDown className="w-5 h-5" />
                </span>
              </div>
              {getGroupError("region") && (
                <ValidationError message={getGroupError("region")} />
              )}
            </div>

            {/* Guardian Details */}
            <div className="flex flex-col w-full" id="guardianName">
              <label className="text-white text-sm font-semibold mb-2">
                Guardian Details <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3 w-full">
                <input
                  type="text"
                  placeholder="Father's Name"
                  {...register("fatherName")}
                  className={`h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("guardianName")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
                <input
                  type="text"
                  placeholder="Mother's Name"
                  {...register("motherName")}
                  className={`h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("guardianName")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>
              {getGroupError("guardianName") && (
                <ValidationError message={getGroupError("guardianName")} />
              )}
            </div>

            {/* Guardian Details Contact */}
            <div className="flex flex-col w-full" id="guardianContact">
              <label className="text-white text-sm font-semibold mb-2">
                Guardian Details <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="flex gap-3 w-full">
                <input
                  type="text"
                  placeholder="Country code"
                  {...register("guardianCountryCode")}
                  className={`w-[130px] h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("guardianContact")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all text-center`}
                />
                <div className="relative flex-grow">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                    <Phone className="w-5 h-5" />
                  </span>
                  <input
                    type="tel"
                    placeholder="Personal / Whatsapp Number"
                    {...register("guardianPhoneNumber")}
                    className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                      getGroupError("guardianContact")
                        ? "border-red-500 focus:ring-red-500/40"
                        : "border-[#186644]/60 focus:ring-[#25d366]/40"
                    } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                  />
                </div>
              </div>
              {getGroupError("guardianContact") && (
                <ValidationError message={getGroupError("guardianContact")} />
              )}
            </div>

            {/* Address */}
            <div className="flex flex-col w-full gap-3" id="address">
              <label className="text-white text-sm font-semibold flex items-center">
                Address <span className="text-red-500 ml-1">*</span>
              </label>

              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <MapPin className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="Address"
                  {...register("addressLine1")}
                  className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                    getGroupError("address")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>

              <input
                type="text"
                placeholder="Address Line 2"
                {...register("addressLine2")}
                className={`w-full h-12 px-4 rounded-md bg-[#114d33] border ${
                  getGroupError("address")
                    ? "border-red-500 focus:ring-red-500/40"
                    : "border-[#186644]/60 focus:ring-[#25d366]/40"
                } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
              />

              <div className="grid grid-cols-2 gap-3 w-full">
                <input
                  type="text"
                  placeholder="City"
                  {...register("city")}
                  className={`h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("address")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />

                <div className="relative w-full">
                  <select
                    {...register("country")}
                    className={`w-full h-12 px-4 rounded-md bg-[#114d33] border ${
                      getGroupError("address")
                        ? "border-red-500 focus:ring-red-500/40"
                        : "border-[#186644]/60 focus:ring-[#25d366]/40"
                    } text-white focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all appearance-none cursor-pointer pr-10 ${
                      !country ? "text-green-200/30" : "text-white"
                    }`}
                  >
                    <option value="" disabled hidden>
                      Select a Country
                    </option>
                    {COUNTRIES.map((ct) => (
                      <option
                        key={ct}
                        value={ct}
                        className="bg-[#114d33] text-white"
                      >
                        {ct}
                      </option>
                    ))}
                  </select>
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                    <ChevronDown className="w-5 h-5" />
                  </span>
                </div>
              </div>
              {getGroupError("address") && (
                <ValidationError message={getGroupError("address")} />
              )}
            </div>

            {/* Citizenship */}
            <div className="flex flex-col w-full" id="citizenship">
              <label className="text-white text-sm font-semibold mb-2">
                Citizenship <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <Globe className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="Citizenship"
                  {...register("citizenship")}
                  className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                    getGroupError("citizenship")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>
              {getGroupError("citizenship") && (
                <ValidationError message={getGroupError("citizenship")} />
              )}
            </div>

            {/* Current School */}
            <div className="flex flex-col w-full" id="currentSchool">
              <label className="text-white text-sm font-semibold mb-2">
                Current School <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="Current School"
                  {...register("currentSchool")}
                  className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                    getGroupError("currentSchool")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>
              {getGroupError("currentSchool") && (
                <ValidationError message={getGroupError("currentSchool")} />
              )}
            </div>

            {/* Current Study Status */}
            <div className="flex flex-col w-full" id="studyStatus">
              <label className="text-white text-sm font-semibold mb-2">
                What is your current study status?{" "}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <select
                  {...register("studyStatus")}
                  className={`w-full h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("studyStatus")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all appearance-none cursor-pointer pr-10 ${
                    !studyStatus ? "text-green-200/30" : "text-white"
                  }`}
                >
                  <option value="" disabled hidden>
                    Please select
                  </option>
                  <option
                    value="High School Graduate"
                    className="bg-[#114d33] text-white"
                  >
                    High School Graduate
                  </option>
                  <option
                    value="Undergraduate Student"
                    className="bg-[#114d33] text-white"
                  >
                    Undergraduate Student
                  </option>
                  <option
                    value="Postgraduate Student"
                    className="bg-[#114d33] text-white"
                  >
                    Postgraduate Student
                  </option>
                  <option
                    value="Diploma Holder"
                    className="bg-[#114d33] text-white"
                  >
                    Diploma Holder
                  </option>
                  <option value="Other" className="bg-[#114d33] text-white">
                    Other
                  </option>
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <ChevronDown className="w-5 h-5" />
                </span>
              </div>
              {getGroupError("studyStatus") && (
                <ValidationError message={getGroupError("studyStatus")} />
              )}
            </div>

            {/* Intended Program */}
            <div className="flex flex-col w-full" id="intendedProgram">
              <label className="text-white text-sm font-semibold mb-1 flex items-center">
                What Program do you intend to do?{" "}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <span className="text-green-100/50 text-[11px] mb-2 leading-relaxed">
                If you want to do a double degree/dual program, provide the
                choice for the first major. The second major will be decided
                upon arrival at the university.
              </span>
              <div className="relative w-full">
                <select
                  {...register("intendedProgram")}
                  className={`w-full h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("intendedProgram")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all appearance-none cursor-pointer pr-10 ${
                    !intendedProgram ? "text-green-200/30" : "text-white"
                  }`}
                >
                  <option value="" disabled hidden>
                    Please select
                  </option>
                  <option
                    value="Bachelor's Degree"
                    className="bg-[#114d33] text-white"
                  >
                    Bachelor&apos;s Degree
                  </option>
                  <option
                    value="Master's Degree"
                    className="bg-[#114d33] text-white"
                  >
                    Master&apos;s Degree
                  </option>
                  <option
                    value="Ph.D. / Doctoral Program"
                    className="bg-[#114d33] text-white"
                  >
                    Ph.D. / Doctoral Program
                  </option>
                  <option
                    value="Diploma / Certificate Course"
                    className="bg-[#114d33] text-white"
                  >
                    Diploma / Certificate Course
                  </option>
                  <option value="Other" className="bg-[#114d33] text-white">
                    Other
                  </option>
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <ChevronDown className="w-5 h-5" />
                </span>
              </div>
              {getGroupError("intendedProgram") && (
                <ValidationError message={getGroupError("intendedProgram")} />
              )}
            </div>

            {/* Intended Field of Study */}
            <div className="flex flex-col w-full" id="intendedField">
              <label className="text-white text-sm font-semibold mb-2">
                What field of study do you intend to join?{" "}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <select
                  {...register("intendedField")}
                  className={`w-full h-12 px-4 rounded-md bg-[#114d33] border ${
                    getGroupError("intendedField")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all appearance-none cursor-pointer pr-10 ${
                    !intendedField ? "text-green-200/30" : "text-white"
                  }`}
                >
                  <option value="" disabled hidden>
                    Please select
                  </option>
                  {INTENDED_FIELDS.map((field) => (
                    <option
                      key={field}
                      value={field}
                      className="bg-[#114d33] text-white"
                    >
                      {field}
                    </option>
                  ))}
                </select>
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <ChevronDown className="w-5 h-5" />
                </span>
              </div>
              {getGroupError("intendedField") && (
                <ValidationError message={getGroupError("intendedField")} />
              )}
            </div>

            {/* Specialization */}
            <div className="flex flex-col w-full" id="specialization">
              <label className="text-white text-sm font-semibold mb-2">
                Specialization <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-200/50 flex items-center pointer-events-none">
                  <FileText className="w-5 h-5" />
                </span>
                <input
                  type="text"
                  placeholder="e.g. Finance, Pharmacy, etc."
                  {...register("specialization")}
                  className={`w-full h-12 pl-12 pr-4 rounded-md bg-[#114d33] border ${
                    getGroupError("specialization")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all`}
                />
              </div>
              {getGroupError("specialization") && (
                <ValidationError message={getGroupError("specialization")} />
              )}
            </div>

            {/* Why study in India */}
            <div className="flex flex-col w-full" id="whyIndia">
              <label className="text-white text-sm font-semibold mb-2">
                Why do you want to study in India?{" "}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative w-full">
                <span className="absolute left-4 top-4 text-green-200/50 flex items-start pointer-events-none">
                  <FileText className="w-5 h-5" />
                </span>
                <textarea
                  placeholder="Tell us about your motivation to study in India, your expectations, and your long-term career aspirations..."
                  {...register("whyIndia")}
                  className={`w-full h-32 pl-12 pr-4 py-3 rounded-md bg-[#114d33] border ${
                    getGroupError("whyIndia")
                      ? "border-red-500 focus:ring-red-500/40"
                      : "border-[#186644]/60 focus:ring-[#25d366]/40"
                  } text-white placeholder-green-100/30 focus:outline-none focus:ring-2 focus:border-opacity-100 transition-all resize-none`}
                />
              </div>
              {getGroupError("whyIndia") && (
                <ValidationError message={getGroupError("whyIndia")} />
              )}
            </div>

            {/* Payment */}
            <div className="flex flex-col w-full" id="paymentOption">
              <label className="text-white text-sm font-semibold mb-1">
                Payment <span className="text-red-500 ml-1">*</span>
              </label>
              <span className="text-[#25d366] text-[13px] font-semibold mb-3">
                Payment amount: 10000.00 XAF
              </span>
              <div className="flex flex-col gap-2 w-full">
                {[
                  "Cash",
                  "Orange Money (*150*14*200001#MOL-BTA896949019#)",
                  "Mobile Money (*126*1*2%679093809#MOL-BTA542240241#)",
                ].map((option) => (
                  <label
                    key={option}
                    className={`flex items-center h-12 px-4 rounded-md bg-[#114d33] border ${
                      getGroupError("paymentOption")
                        ? "border-red-500"
                        : "border-[#186644]/60"
                    } hover:bg-[#155e3e] cursor-pointer transition-colors w-full gap-3`}
                  >
                    <input
                      type="radio"
                      value={option}
                      {...register("paymentOption")}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-center">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          paymentOption === option
                            ? "border-[#25d366] bg-[#25d366]/10"
                            : "border-green-200/40 bg-transparent"
                        }`}
                      >
                        {paymentOption === option && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#25d366]" />
                        )}
                      </div>
                    </div>
                    <span className="text-white text-sm truncate">
                      {option}
                    </span>
                  </label>
                ))}
              </div>
              {getGroupError("paymentOption") && (
                <ValidationError message={getGroupError("paymentOption")} />
              )}
            </div>

            {/* Payment Proof Upload */}
            <div className="flex flex-col w-full" id="paymentProof">
              <label className="text-white text-sm font-semibold mb-2">
                Upload your payment proof here{" "}
                <span className="text-red-500 ml-1">*</span>
              </label>

              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => document.getElementById("file-upload")?.click()}
                className={`w-full py-8 px-4 rounded-md bg-[#114d33]/50 border-2 border-dashed ${
                  getGroupError("paymentProof")
                    ? "border-red-500 bg-red-950/10"
                    : "border-[#186644]/60 hover:border-[#25d366]/60 hover:bg-[#114d33]/70"
                } transition-all flex flex-col items-center justify-center text-center cursor-pointer gap-3`}
              >
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  onChange={handleFileChange}
                  accept="image/*,.pdf"
                />
                <div className="w-12 h-12 rounded-full bg-[#114d33] flex items-center justify-center text-green-200/60 border border-[#186644]/60">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-white text-sm font-medium">
                    {paymentProofName || "Drop files here"}
                  </span>
                  <span className="text-green-100/40 text-xs">
                    Supports images or PDF files
                  </span>
                </div>
              </div>
              {getGroupError("paymentProof") && (
                <ValidationError message={getGroupError("paymentProof")} />
              )}
            </div>

            {/* Register Info and Button */}
            <div className="flex flex-col items-center w-full gap-3 mt-6">
              {submitError && (
                <div className="w-full bg-red-950/60 border border-red-800 text-red-200 text-sm font-medium px-4 py-2.5 rounded-md text-center animate-in fade-in slide-in-from-top-1 duration-200">
                  {submitError}
                </div>
              )}
              <span className="text-green-100/60 text-xs font-semibold">
                Payment amount: 10000.00 XAF
              </span>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full h-12 rounded-md bg-[#25d366] text-[#012412] font-bold text-base hover:bg-[#20bd5a] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#25d366]/10 ${
                  isSubmitting
                    ? "opacity-70 cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-[#012412]"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Registering...
                  </>
                ) : (
                  "Register"
                )}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

// Reusable Validation Tooltip Speech Bubble (defined statically to satisfy ESLint)
function ValidationError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div className="relative mt-2 self-start z-10 animate-in fade-in slide-in-from-top-1 duration-200">
      <div className="absolute -top-1.5 left-5 w-3 h-3 rotate-45 bg-[#5f0811] border-l border-t border-[#7f121d]/40"></div>
      <div className="relative bg-[#5f0811] text-white text-[13px] font-medium px-4 py-2 rounded-md shadow-lg border border-[#7f121d]">
        {message}
      </div>
    </div>
  );
}
