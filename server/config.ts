import "dotenv/config";
import { z } from "zod";

const optionalValue = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().optional(),
);

const smtpPort = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.coerce.number().int().min(1).max(65535).default(465),
);

const webOrigins = z
  .string()
  .default("https://your-project.vercel.app")
  .transform((value) => value.split(",").map((origin) => origin.trim().replace(/\/+$/, "")))
  .pipe(z.array(z.string().url()).min(1));

const configSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_ORIGIN: webOrigins,
  MONGODB_URI: optionalValue,
  JWT_SECRET: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(32).optional(),
  ),
  GOOGLE_CLIENT_ID: optionalValue,
  GEMINI_API_KEY: optionalValue,
  GEMINI_MODEL: z.string().min(1).default("gemini-3.8-flash"),
  SMTP_HOST: optionalValue,
  SMTP_PORT: smtpPort,
  SMTP_USER: optionalValue,
  SMTP_PASS: optionalValue,
  SMTP_FROM: optionalValue.pipe(z.string().email().optional()),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

const result = configSchema.safeParse(process.env);
if (!result.success) {
  const issues = result.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid server configuration: ${issues}`);
}

const smtp =
  result.data.SMTP_HOST && result.data.SMTP_USER && result.data.SMTP_PASS
    ? {
        host: result.data.SMTP_HOST,
        port: result.data.SMTP_PORT,
        username: result.data.SMTP_USER,
        password: result.data.SMTP_PASS,
        from: result.data.SMTP_FROM ?? result.data.SMTP_USER,
      }
    : null;

export const config = {
  port: result.data.PORT,
  webOrigins: result.data.WEB_ORIGIN,
  mongoUri: result.data.MONGODB_URI,
  jwtSecret: result.data.JWT_SECRET,
  googleClientId: result.data.GOOGLE_CLIENT_ID,
  geminiApiKey: result.data.GEMINI_API_KEY,
  geminiModel: result.data.GEMINI_MODEL,
  smtp,
  isProduction: result.data.NODE_ENV === "production",
};
