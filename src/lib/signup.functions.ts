import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";

function createSupabaseServerClient() {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Missing Supabase server environment variables. Ensure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are set.");
  }

  return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

const signupSchema = z.object({
  full_name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(255),
  contact_number: z.string().trim().min(6).max(20),
  date_of_birth: z.string().min(1),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]),
  password: z.string().min(8).max(72),
});

export const registerUser = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => signupSchema.parse(data))
  .handler(async ({ data }) => {
    const supabase = createSupabaseServerClient();

    const { data: createdUser, error: createError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: undefined,
        data: {
          full_name: data.full_name,
          contact_number: data.contact_number,
          date_of_birth: data.date_of_birth,
          gender: data.gender,
        },
      },
    });

    if (createError) {
      throw new Error(createError.message);
    }

    const user = createdUser.user;

    if (!user) {
      throw new Error("User creation failed");
    }

    return { userId: user.id };
  });