import { createClient } from "@/lib/supabase/client"

describe("Database Connection Test", () => {
  let supabase: ReturnType<typeof createClient>

  beforeAll(() => {
    // Initialize Supabase client
    supabase = createClient()
  })

  test("should successfully connect to Supabase database", async () => {
    // Test database connection by attempting to query
    const { data, error } = await supabase.from("users").select("id").limit(1)

    // Check that there's no connection error
    expect(error).toBeNull()

    // Verify we can query the database (data can be empty array or have results)
    expect(data).toBeDefined()
  })

  test("should have valid Supabase configuration", () => {
    // Check if environment variables are properly set
    expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toBeDefined()
    expect(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY).toBeDefined()

    // Verify URL format
    expect(process.env.NEXT_PUBLIC_SUPABASE_URL).toMatch(/^https?:\/\//)
  })

  test("should be able to authenticate with Supabase", async () => {
    // Test that auth service is accessible
    const { data, error } = await supabase.auth.getSession()

    // Should not throw an error (session can be null if not logged in)
    expect(error).toBeNull()
    expect(data).toBeDefined()
  })
})
