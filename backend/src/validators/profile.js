import { z } from "zod";

const optionalText = (max = 500) => z.string().trim().max(max).optional();
const linkSchema = z.string().trim().url().or(z.literal("")).optional();
const dateSchema = z.union([z.string().date(), z.string().datetime(), z.literal("")]);

const experienceItemSchema = z.object({
  company: optionalText(160),
  title: optionalText(160),
  role: optionalText(160),
  location: optionalText(160),
  description: optionalText(2000),
  startDate: dateSchema.optional(),
  endDate: dateSchema.optional(),
  currentlyWorking: z.boolean().optional(),
}).strip();

const educationItemSchema = z.object({
  institution: optionalText(200),
  school: optionalText(200),
  degree: optionalText(160),
  field: optionalText(160),
  description: optionalText(2000),
  startDate: dateSchema.optional(),
  endDate: dateSchema.optional(),
}).strip();

const personalProfileShape = {
  name: z.string().trim().min(1).max(80).optional(),
  headline: optionalText(160),
  summary: optionalText(2000),
  location: optionalText(160),
  phone: optionalText(40),
  skills: z.array(z.string().trim().min(1).max(80)).max(50).optional(),
  experience: z.array(experienceItemSchema).max(50).optional(),
  education: z.array(educationItemSchema).max(50).optional(),
  expectedSalary: z.coerce.number().finite().min(0).optional(),
  socialLinks: z.object({
    linkedin: linkSchema,
    github: linkSchema,
    portfolio: linkSchema,
  }).strip().optional(),
};

export const candidateProfileSchema = z.object({
  ...personalProfileShape,
  qualification: optionalText(200),
  preferredCategory: optionalText(120),
  projects: z.array(z.record(z.string(), z.unknown())).max(50).optional(),
  certifications: z.array(z.record(z.string(), z.unknown())).max(50).optional(),
}).strip();

export const recruiterProfileSchema = z.object({
  ...personalProfileShape,
  designation: optionalText(120),
  company: z.object({
    name: optionalText(160),
    description: optionalText(2000),
    website: linkSchema,
    size: optionalText(80),
    industry: optionalText(120),
    culture: optionalText(2000),
  }).strip().optional(),
}).strip();
