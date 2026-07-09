"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Search,
  Download,
  Calendar,
  MapPin,
  GraduationCap,
  CreditCard,
  X,
  ExternalLink,
  RefreshCw,
  SlidersHorizontal,
  User,
  Mail,
  Phone,
  FileText,
  Users,
  Globe,
  PlusCircle,
  FileSpreadsheet,
} from "lucide-react";

interface Application {
  id: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  region: string;
  fatherName: string;
  motherName: string;
  guardianCountryCode: string;
  guardianPhoneNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  country: string;
  citizenship: string;
  currentSchool: string;
  studyStatus: string;
  intendedProgram: string;
  intendedField: string;
  specialization: string;
  whyIndia: string;
  paymentOption: string;
  paymentProofName: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter States
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [country, setCountry] = useState("");
  const [program, setProgram] = useState("");
  const [paymentOption, setPaymentOption] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Selected Application for Modal Detail View
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  const fetchApplications = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    else setIsLoading(true);
    
    setError(null);
    try {
      const response = await fetch("/api/admin/applications");
      if (!response.ok) {
        if (response.status === 401) {
          window.location.href = "/admin/login";
          return;
        }
        throw new Error("Failed to fetch applications");
      }
      const data = await response.json();
      setApplications(data);
    } catch (err: any) {
      setError(err.message || "An error occurred while loading data");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Compute unique filter lists from actual data
  const uniqueCountries = useMemo(() => {
    const countries = applications.map((app) => app.country).filter(Boolean);
    return Array.from(new Set(countries)).sort();
  }, [applications]);

  const uniquePrograms = useMemo(() => {
    const programs = applications.map((app) => app.intendedProgram).filter(Boolean);
    return Array.from(new Set(programs)).sort();
  }, [applications]);

  const uniquePaymentOptions = useMemo(() => {
    const options = applications.map((app) => app.paymentOption).filter(Boolean);
    return Array.from(new Set(options)).sort();
  }, [applications]);

  // Client-Side Search & Filter Logic
  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      // Search Match
      const searchLower = search.toLowerCase();
      const nameMatch = `${app.firstName} ${app.lastName}`.toLowerCase().includes(searchLower);
      const emailMatch = app.email.toLowerCase().includes(searchLower);
      const phoneMatch = `${app.countryCode}${app.phoneNumber}`.includes(searchLower);
      const cityMatch = app.city.toLowerCase().includes(searchLower);
      const schoolMatch = app.currentSchool.toLowerCase().includes(searchLower);
      const citizenMatch = app.citizenship.toLowerCase().includes(searchLower);

      const matchesSearch =
        !search ||
        nameMatch ||
        emailMatch ||
        phoneMatch ||
        cityMatch ||
        schoolMatch ||
        citizenMatch;

      // Filter Matches
      const matchesGender = !gender || app.gender === gender;
      const matchesCountry = !country || app.country === country;
      const matchesProgram = !program || app.intendedProgram === program;
      const matchesPayment = !paymentOption || app.paymentOption === paymentOption;

      return matchesSearch && matchesGender && matchesCountry && matchesProgram && matchesPayment;
    });
  }, [applications, search, gender, country, program, paymentOption]);

  // Compute Summary Statistics
  const stats = useMemo(() => {
    const total = applications.length;
    
    // Today's count
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayCount = applications.filter(
      (app) => new Date(app.createdAt) >= startOfToday
    ).length;

    // Cameroon vs International
    const cameroonCount = applications.filter(
      (app) => app.country.toLowerCase() === "cameroon"
    ).length;
    const internationalCount = total - cameroonCount;

    // Payment Option counts
    const onlineTransferCount = applications.filter((app) =>
      app.paymentOption.toLowerCase().includes("transfer") || 
      app.paymentOption.toLowerCase().includes("online")
    ).length;
    const cashCount = applications.filter((app) =>
      app.paymentOption.toLowerCase().includes("cash") ||
      app.paymentOption.toLowerCase().includes("agency")
    ).length;

    return {
      total,
      todayCount,
      cameroonCount,
      internationalCount,
      onlineTransferCount,
      cashCount,
    };
  }, [applications]);

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setGender("");
    setCountry("");
    setProgram("");
    setPaymentOption("");
  };

  // CSV Exporter
  const handleExportCSV = () => {
    if (filteredApps.length === 0) return;

    const headers = [
      "ID",
      "First Name",
      "Last Name",
      "DOB",
      "Gender",
      "Email",
      "Phone",
      "Region",
      "Father Name",
      "Mother Name",
      "Guardian Phone",
      "Address Line 1",
      "Address Line 2",
      "City",
      "Country",
      "Citizenship",
      "Current School",
      "Study Status",
      "Intended Program",
      "Intended Field",
      "Specialization",
      "Why India",
      "Payment Option",
      "Payment Proof File",
      "Date Applied",
    ];

    const rows = filteredApps.map((app) => [
      app.id,
      app.firstName,
      app.lastName,
      app.dob,
      app.gender,
      app.email,
      `${app.countryCode} ${app.phoneNumber}`,
      app.region,
      app.fatherName,
      app.motherName,
      `${app.guardianCountryCode} ${app.guardianPhoneNumber}`,
      app.addressLine1,
      app.addressLine2 || "",
      app.city,
      app.country,
      app.citizenship,
      app.currentSchool,
      app.studyStatus,
      app.intendedProgram,
      app.intendedField,
      app.specialization,
      app.whyIndia,
      app.paymentOption,
      app.paymentProofName,
      new Date(app.createdAt).toISOString(),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [
        headers.join(","),
        ...rows.map((row) =>
          row
            .map((val) => {
              const str = String(val).replace(/"/g, '""');
              return `"${str}"`;
            })
            .join(",")
        ),
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `scholars_applications_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col gap-8 w-full animate-in fade-in duration-500">
      
      {/* Stats Cards Section */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {/* Total */}
        <div className="bg-[#001c0c]/80 backdrop-blur-md border border-[#166a45]/30 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-green-200/50 font-semibold uppercase tracking-wider">
              Total Applications
            </span>
            <span className="text-3xl font-bold text-white tracking-tight">
              {isLoading ? "..." : stats.total}
            </span>
          </div>
          <div className="p-3 bg-[#114d33] rounded-lg text-[#25d366] border border-[#186644]/40">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Today */}
        <div className="bg-[#001c0c]/80 backdrop-blur-md border border-[#166a45]/30 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-green-200/50 font-semibold uppercase tracking-wider">
              Received Today
            </span>
            <span className="text-3xl font-bold text-white tracking-tight">
              {isLoading ? "..." : stats.todayCount}
            </span>
          </div>
          <div className="p-3 bg-[#114d33] rounded-lg text-yellow-400 border border-[#186644]/40">
            <PlusCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Cameroon vs International */}
        <div className="bg-[#001c0c]/80 backdrop-blur-md border border-[#166a45]/30 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-green-200/50 font-semibold uppercase tracking-wider">
              Cameroon / International
            </span>
            <span className="text-xl font-bold text-white tracking-tight">
              {isLoading ? "..." : `${stats.cameroonCount} / ${stats.internationalCount}`}
            </span>
          </div>
          <div className="p-3 bg-[#114d33] rounded-lg text-sky-400 border border-[#186644]/40">
            <Globe className="w-6 h-6" />
          </div>
        </div>

        {/* Payment Transfer vs Cash */}
        <div className="bg-[#001c0c]/80 backdrop-blur-md border border-[#166a45]/30 rounded-xl p-5 shadow-lg flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-green-200/50 font-semibold uppercase tracking-wider">
              Transfer / Agency Pay
            </span>
            <span className="text-xl font-bold text-white tracking-tight">
              {isLoading ? "..." : `${stats.onlineTransferCount} / ${stats.cashCount}`}
            </span>
          </div>
          <div className="p-3 bg-[#114d33] rounded-lg text-emerald-400 border border-[#186644]/40">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>
      </section>

      {/* Search and Filters panel */}
      <section className="bg-[#001c0c]/90 backdrop-blur-md border border-[#166a45]/30 rounded-xl p-6 shadow-xl flex flex-col gap-4">
        
        {/* Search Input and Buttons */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          <div className="relative w-full md:max-w-md">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-200/40">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by name, email, phone, school, citizenship..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-lg bg-[#114d33] border border-[#186644]/60 text-white text-xs placeholder-green-100/30 focus:outline-none focus:ring-2 focus:ring-[#25d366]/40 focus:border-[#25d366] transition-all"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <button
              onClick={() => fetchApplications(true)}
              disabled={isRefreshing}
              className="h-10 px-3 bg-[#114d33] hover:bg-[#155e3e] border border-[#186644]/60 text-green-100 rounded-lg flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors"
              title="Reload data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={handleExportCSV}
              disabled={filteredApps.length === 0}
              className="h-10 px-4 bg-[#25d366] hover:bg-[#20bd5a] text-[#012412] rounded-lg flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer disabled:opacity-40 transition-all active:scale-[0.98] shadow-md shadow-[#25d366]/10"
              title="Export filtered to CSV"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Horizontal separator */}
        <div className="h-px bg-[#166a45]/20 my-1" />

        {/* Dropdown Filters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          
          {/* Program filter */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-green-200/50 uppercase font-semibold">Intended Program</span>
            <select
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              className="h-9 px-3 rounded bg-[#114d33] border border-[#186644]/60 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#25d366] cursor-pointer"
            >
              <option value="">All Programs</option>
              {uniquePrograms.map((prog) => (
                <option key={prog} value={prog}>
                  {prog}
                </option>
              ))}
            </select>
          </div>

          {/* Country filter */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-green-200/50 uppercase font-semibold">Country</span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-9 px-3 rounded bg-[#114d33] border border-[#186644]/60 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#25d366] cursor-pointer"
            >
              <option value="">All Countries</option>
              {uniqueCountries.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
            </select>
          </div>

          {/* Payment option filter */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-green-200/50 uppercase font-semibold">Payment Method</span>
            <select
              value={paymentOption}
              onChange={(e) => setPaymentOption(e.target.value)}
              className="h-9 px-3 rounded bg-[#114d33] border border-[#186644]/60 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#25d366] cursor-pointer"
            >
              <option value="">All Methods</option>
              {uniquePaymentOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Gender Filter */}
          <div className="flex flex-col gap-1">
            <span className="text-[10px] text-green-200/50 uppercase font-semibold">Gender</span>
            <div className="flex gap-2 items-center h-9">
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full h-9 px-3 rounded bg-[#114d33] border border-[#186644]/60 text-white text-xs focus:outline-none focus:ring-1 focus:ring-[#25d366] cursor-pointer"
              >
                <option value="">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              {(search || gender || country || program || paymentOption) && (
                <button
                  onClick={resetFilters}
                  className="h-9 px-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded border border-red-500/30 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  title="Clear all active filters"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

        </div>

      </section>

      {/* Main Table Card */}
      <section className="bg-[#001c0c]/90 backdrop-blur-md border border-[#166a45]/30 rounded-xl shadow-xl overflow-hidden">
        {isLoading ? (
          /* Shimmer Loader state */
          <div className="p-8 flex flex-col gap-4 items-center justify-center text-green-200/40">
            <RefreshCw className="w-8 h-8 animate-spin text-[#25d366]" />
            <p className="text-xs">Loading scholarship applications...</p>
          </div>
        ) : error ? (
          /* Error state */
          <div className="p-8 text-center text-red-400 flex flex-col items-center gap-2">
            <span className="text-sm font-semibold">Error Loading Applications</span>
            <span className="text-xs text-red-300/70">{error}</span>
            <button
              onClick={() => fetchApplications()}
              className="mt-2 h-9 px-4 rounded bg-red-500/20 text-white text-xs hover:bg-red-500/30 border border-red-500/40 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : filteredApps.length === 0 ? (
          /* Empty state */
          <div className="p-12 text-center text-green-200/40 flex flex-col items-center gap-3">
            <SlidersHorizontal className="w-10 h-10 stroke-1" />
            <div className="text-sm font-semibold text-white">No Applications Found</div>
            <p className="text-xs max-w-sm">
              We couldn't find any submissions matching your search term or filter selection. Try resetting filters.
            </p>
            {(search || gender || country || program || paymentOption) && (
              <button
                onClick={resetFilters}
                className="mt-2 h-9 px-4 rounded bg-[#114d33] hover:bg-[#155e3e] border border-[#186644]/60 text-white text-xs cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          /* Interactive Data Table */
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-[#166a45]/30 bg-[#001409]/60 text-[10px] text-green-200/60 uppercase tracking-wider">
                  <th className="py-4 px-6 font-semibold">Student Name</th>
                  <th className="py-4 px-4 font-semibold">Contact Info</th>
                  <th className="py-4 px-4 font-semibold">Location</th>
                  <th className="py-4 px-4 font-semibold">Intended Study</th>
                  <th className="py-4 px-4 font-semibold">Payment Option</th>
                  <th className="py-4 px-4 font-semibold">Date Applied</th>
                  <th className="py-4 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#166a45]/20">
                {filteredApps.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-[#114d33]/20 transition-colors text-xs text-green-50/90 group"
                  >
                    {/* Student Name */}
                    <td className="py-3.5 px-6 font-semibold text-white">
                      <div className="flex flex-col">
                        <span>{app.firstName} {app.lastName}</span>
                        <span className="text-[10px] text-green-200/50 font-normal mt-0.5">{app.gender} • {app.dob}</span>
                      </div>
                    </td>
                    
                    {/* Contact Info */}
                    <td className="py-3.5 px-4 font-normal">
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-green-200/40" />
                          <span>{app.email}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-green-200/60">
                          <Phone className="w-3 h-3 text-green-200/40" />
                          <span>{app.countryCode} {app.phoneNumber}</span>
                        </span>
                      </div>
                    </td>
                    
                    {/* Location */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col text-[11px]">
                        <span className="font-medium">{app.city}, {app.country}</span>
                        <span className="text-[10px] text-green-200/50 mt-0.5">{app.region} Region</span>
                      </div>
                    </td>
                    
                    {/* Intended Program */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col max-w-[200px]">
                        <span className="font-semibold text-green-100 truncate" title={app.intendedProgram}>
                          {app.intendedProgram}
                        </span>
                        <span className="text-[10px] text-green-200/50 truncate mt-0.5" title={app.specialization}>
                          {app.specialization}
                        </span>
                      </div>
                    </td>
                    
                    {/* Payment Option */}
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold border ${
                        app.paymentOption.toLowerCase().includes("cash") || app.paymentOption.toLowerCase().includes("agency")
                          ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                          : "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                      }`}>
                        {app.paymentOption}
                      </span>
                    </td>
                    
                    {/* Date Applied */}
                    <td className="py-3.5 px-4 text-green-200/60">
                      {new Date(app.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    
                    {/* Actions */}
                    <td className="py-3.5 px-6 text-right">
                      <button
                        onClick={() => setSelectedApp(app)}
                        className="h-8 px-3 rounded bg-[#114d33] hover:bg-[#25d366] hover:text-[#012412] text-white text-[11px] font-semibold transition-all group-hover:scale-[1.03] active:scale-[0.97] cursor-pointer inline-flex items-center justify-center"
                      >
                        Review Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Details View Modal Overlay */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 select-text">
          <div 
            className="w-full max-w-4xl bg-[#001c0c] border border-[#166a45]/50 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#166a45]/30 flex items-center justify-between bg-[#001409]/80">
              <div className="flex flex-col">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-[#25d366]" />
                  <span>Application Review</span>
                </h3>
                <span className="text-[10px] text-green-200/50 mt-0.5">ID: {selectedApp.id}</span>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-1 rounded-full text-green-200/60 hover:text-white hover:bg-[#114d33] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="p-6 overflow-y-auto flex flex-col gap-6 scrollbar-thin">
              
              {/* Top Banner (Name & Program Summary) */}
              <div className="p-4 bg-[#114d33]/30 border border-[#186644]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-lg font-bold text-white">
                    {selectedApp.firstName} {selectedApp.lastName}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-green-100/70 mt-1">
                    <span>{selectedApp.gender}</span>
                    <span className="text-green-200/30">•</span>
                    <span>DOB: {selectedApp.dob}</span>
                    <span className="text-green-200/30">•</span>
                    <span>Citizenship: {selectedApp.citizenship}</span>
                  </div>
                </div>
                <div className="text-right sm:text-right">
                  <div className="text-xs text-green-200/50 font-semibold uppercase tracking-wider">Applied Program</div>
                  <div className="text-sm font-bold text-[#25d366] mt-0.5">{selectedApp.intendedProgram}</div>
                  <div className="text-[11px] text-green-100/70 mt-0.5">{selectedApp.specialization}</div>
                </div>
              </div>

              {/* Grid of structured information cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* 1. Contact & Location Information */}
                <div className="bg-[#001409]/60 border border-[#166a45]/20 rounded-xl p-4 flex flex-col gap-3">
                  <h5 className="text-xs font-bold text-[#25d366] border-b border-[#166a45]/20 pb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    <span>Contact & Location</span>
                  </h5>
                  <div className="grid grid-cols-3 gap-y-2.5 text-xs">
                    <span className="text-green-200/50 font-medium col-span-1">Email:</span>
                    <span className="text-white font-semibold col-span-2 select-all">{selectedApp.email}</span>

                    <span className="text-green-200/50 font-medium col-span-1">Phone:</span>
                    <span className="text-white font-semibold col-span-2 select-all">{selectedApp.countryCode} {selectedApp.phoneNumber}</span>

                    <span className="text-green-200/50 font-medium col-span-1">Country:</span>
                    <span className="text-white font-semibold col-span-2">{selectedApp.country}</span>

                    <span className="text-green-200/50 font-medium col-span-1">Region:</span>
                    <span className="text-white font-semibold col-span-2">{selectedApp.region} Region</span>

                    <span className="text-green-200/50 font-medium col-span-1">City:</span>
                    <span className="text-white font-semibold col-span-2">{selectedApp.city}</span>

                    <span className="text-green-200/50 font-medium col-span-1">Address:</span>
                    <span className="text-white col-span-2 leading-tight">
                      {selectedApp.addressLine1}
                      {selectedApp.addressLine2 && <span className="block text-[10px] text-green-200/60 mt-0.5">{selectedApp.addressLine2}</span>}
                    </span>
                  </div>
                </div>

                {/* 2. Guardian Details */}
                <div className="bg-[#001409]/60 border border-[#166a45]/20 rounded-xl p-4 flex flex-col gap-3">
                  <h5 className="text-xs font-bold text-[#25d366] border-b border-[#166a45]/20 pb-1.5 flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>Family & Guardian</span>
                  </h5>
                  <div className="grid grid-cols-3 gap-y-2.5 text-xs">
                    <span className="text-green-200/50 font-medium col-span-1">Father:</span>
                    <span className="text-white font-semibold col-span-2">{selectedApp.fatherName}</span>

                    <span className="text-green-200/50 font-medium col-span-1">Mother:</span>
                    <span className="text-white font-semibold col-span-2">{selectedApp.motherName}</span>

                    <span className="text-green-200/50 font-medium col-span-1">Guardian Phone:</span>
                    <span className="text-white font-semibold col-span-2">{selectedApp.guardianCountryCode} {selectedApp.guardianPhoneNumber}</span>
                  </div>
                </div>

                {/* 3. Academic Background */}
                <div className="bg-[#001409]/60 border border-[#166a45]/20 rounded-xl p-4 flex flex-col gap-3">
                  <h5 className="text-xs font-bold text-[#25d366] border-b border-[#166a45]/20 pb-1.5 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4" />
                    <span>Academic History</span>
                  </h5>
                  <div className="grid grid-cols-3 gap-y-2.5 text-xs">
                    <span className="text-green-200/50 font-medium col-span-1">Last School:</span>
                    <span className="text-white font-semibold col-span-2 leading-tight">{selectedApp.currentSchool}</span>

                    <span className="text-green-200/50 font-medium col-span-1">Study Status:</span>
                    <span className="text-white font-semibold col-span-2">{selectedApp.studyStatus}</span>
                  </div>
                </div>

                {/* 4. Payment Verification */}
                <div className="bg-[#001409]/60 border border-[#166a45]/20 rounded-xl p-4 flex flex-col gap-3">
                  <h5 className="text-xs font-bold text-[#25d366] border-b border-[#166a45]/20 pb-1.5 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4" />
                    <span>Payment Verification</span>
                  </h5>
                  <div className="flex flex-col gap-2">
                    <div className="grid grid-cols-3 text-xs gap-y-1.5">
                      <span className="text-green-200/50 font-medium col-span-1">Method:</span>
                      <span className="text-white font-bold col-span-2">{selectedApp.paymentOption}</span>
                      
                      <span className="text-green-200/50 font-medium col-span-1">File Name:</span>
                      <span className="text-white font-mono text-[10px] col-span-2 truncate" title={selectedApp.paymentProofName}>
                        {selectedApp.paymentProofName}
                      </span>
                    </div>

                    <div className="h-px bg-[#166a45]/20 my-1" />

                    <a
                      href={`/api/admin/payment-proof/${selectedApp.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 w-full h-9 rounded bg-[#25d366] hover:bg-[#20bd5a] text-[#012412] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>View / Download Payment Proof</span>
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                  </div>
                </div>

              </div>

              {/* 5. Intended Field Details */}
              <div className="bg-[#001409]/60 border border-[#166a45]/20 rounded-xl p-4 flex flex-col gap-2">
                <h5 className="text-xs font-bold text-[#25d366] border-b border-[#166a45]/20 pb-1.5 flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  <span>Evaluation Program Info</span>
                </h5>
                <div className="grid grid-cols-4 gap-y-2.5 text-xs">
                  <span className="text-green-200/50 font-medium col-span-1">Intended Field:</span>
                  <span className="text-white font-semibold col-span-3">{selectedApp.intendedField}</span>
                  
                  <span className="text-green-200/50 font-medium col-span-1">Specialization:</span>
                  <span className="text-white font-semibold col-span-3">{selectedApp.specialization}</span>
                </div>
              </div>

              {/* 6. Why India Statement */}
              <div className="bg-[#001409]/60 border border-[#166a45]/20 rounded-xl p-4 flex flex-col gap-2">
                <h5 className="text-xs font-bold text-[#25d366] border-b border-[#166a45]/20 pb-1.5">
                  Statement: Why India?
                </h5>
                <p className="text-xs text-green-50 leading-relaxed bg-[#114d33]/20 p-3 rounded border border-[#186644]/30 max-h-[150px] overflow-y-auto whitespace-pre-wrap">
                  {selectedApp.whyIndia}
                </p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#166a45]/30 bg-[#001409]/80 flex justify-end">
              <button
                onClick={() => setSelectedApp(null)}
                className="h-10 px-5 rounded-lg bg-[#114d33] hover:bg-[#155e3e] text-white text-xs font-semibold cursor-pointer border border-[#186644]/60 transition-colors"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
