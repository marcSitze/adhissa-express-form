import { NextResponse } from "next/server";
import prisma from "@/prisma/db";
import { getAdminSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const gender = searchParams.get("gender") || "";
    const country = searchParams.get("country") || "";
    const program = searchParams.get("program") || "";
    const paymentOption = searchParams.get("paymentOption") || "";

    const whereClause: any = {};

    if (gender) {
      whereClause.gender = gender;
    }
    if (country) {
      whereClause.country = country;
    }
    if (program) {
      whereClause.intendedProgram = program;
    }
    if (paymentOption) {
      whereClause.paymentOption = paymentOption;
    }

    if (search) {
      whereClause.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phoneNumber: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { country: { contains: search, mode: "insensitive" } },
        { citizenship: { contains: search, mode: "insensitive" } },
        { currentSchool: { contains: search, mode: "insensitive" } },
      ];
    }

    const applications = await prisma.application.findMany({
      where: whereClause,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        dob: true,
        gender: true,
        email: true,
        countryCode: true,
        phoneNumber: true,
        region: true,
        fatherName: true,
        motherName: true,
        guardianCountryCode: true,
        guardianPhoneNumber: true,
        addressLine1: true,
        addressLine2: true,
        city: true,
        country: true,
        citizenship: true,
        currentSchool: true,
        studyStatus: true,
        intendedProgram: true,
        intendedField: true,
        specialization: true,
        whyIndia: true,
        paymentOption: true,
        paymentProofName: true,
        createdAt: true,
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("Applications GET API error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
