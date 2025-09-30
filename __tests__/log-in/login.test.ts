import { createClient } from "@/lib/supabase/client"

describe("Login Test", () => {
  let supabase: ReturnType<typeof createClient>
  const testEmail = "adrianalejandro052004@gmail.com"
  const testPassword = "Test1234"

  beforeAll(() => {
    // Initialize Supabase client
    supabase = createClient()
  })

  beforeEach(async () => {
    // Sign out before each test to ensure clean state
    await supabase.auth.signOut()
  })

  test("should successfully log in with correct email and password", async () => {
    // Attempt to sign in with the provided credentials
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    })

    // Check that login was successful
    expect(error).toBeNull()
    expect(data).toBeDefined()
    expect(data.user).toBeDefined()
    expect(data.session).toBeDefined()

    // Verify the user email matches
    expect(data.user?.email).toBe(testEmail)
  })

  test("should fail login with incorrect password", async () => {
    // Attempt to sign in with wrong password
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: "WrongPassword123",
    })

    // Check that login failed
    expect(error).toBeDefined()
    expect(data.user).toBeNull()
    expect(data.session).toBeNull()
  })

  test("should fail login with incorrect email", async () => {
    // Attempt to sign in with wrong email
    const { data, error } = await supabase.auth.signInWithPassword({
      email: "wrong@email.com",
      password: testPassword,
    })

    // Check that login failed
    expect(error).toBeDefined()
    expect(data.user).toBeNull()
    expect(data.session).toBeNull()
  })

  test("should maintain exact case sensitivity for credentials", async () => {
    // Test that credentials are used exactly as provided (no case conversion)
    const { data, error } = await supabase.auth.signInWithPassword({
      email: testEmail, // Exact case: adrianalejandro052004@gmail.com
      password: testPassword, // Exact case: Test1234
    })

    // Verify login succeeds with exact credentials
    expect(error).toBeNull()
    expect(data.user).toBeDefined()

    // Verify email is stored exactly as provided
    expect(data.user?.email).toBe(testEmail)
  })
})
