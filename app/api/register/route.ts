import { z } from "zod";
import prisma from "@/prisma/db";

const serverFormSchema = z.object({
  firstName: z.string().min(1, "Field is required"),
  lastName: z.string().min(1, "Field is required"),
  dob: z.string().min(1, "Field is required"),
  gender: z.string().min(1, "Field is required"),
  email: z.string().min(1, "Field is required").email("Invalid email address"),
  countryCode: z.string().min(1, "Field is required"),
  phoneNumber: z.string().min(1, "Field is required"),
  region: z.string().min(1, "Field is required"),
  fatherName: z.string().min(1, "Field is required"),
  motherName: z.string().min(1, "Field is required"),
  guardianCountryCode: z.string().min(1, "Field is required"),
  guardianPhoneNumber: z.string().min(1, "Field is required"),
  addressLine1: z.string().min(1, "Field is required"),
  addressLine2: z.string().optional().nullable(),
  city: z.string().min(1, "Field is required"),
  country: z.string().min(1, "Field is required"),
  citizenship: z.string().min(1, "Field is required"),
  currentSchool: z.string().min(1, "Field is required"),
  studyStatus: z.string().min(1, "Field is required"),
  intendedProgram: z.string().min(1, "Field is required"),
  intendedField: z.string().min(1, "Field is required"),
  specialization: z.string().min(1, "Field is required"),
  whyIndia: z.string().min(1, "Field is required"),
  paymentOption: z.string().min(1, "Field is required"),
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    // Convert formData to object
    const rawData: Record<string, any> = {};
    formData.forEach((value, key) => {
      if (key !== "paymentProof") {
        rawData[key] = value;
      }
    });

    // Validate inputs
    const validatedData = serverFormSchema.parse(rawData);

    // Validate file
    const file = formData.get("paymentProof");
    if (!file || !(file instanceof File)) {
      return Response.json(
        { error: "Payment proof file is required" },
        { status: 400 },
      );
    }

    // Convert file to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Save to Database
    const application = await prisma.application.create({
      data: {
        ...validatedData,
        paymentProofName: file.name,
        paymentProofData: buffer,
      },
    });

    return Response.json({
      success: true,
      id: application.id,
      firstName: application.firstName,
      lastName: application.lastName,
      email: application.email,
    });
  } catch (error) {
    console.error("Registration error:", error);
    if (error instanceof z.ZodError) {
      return Response.json(
        { error: "Validation failed", details: error?.message },
        { status: 400 },
      );
    }
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
