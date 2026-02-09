import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Substitua pelos dados do seu projeto Supabase.
const SUPABASE_URL = "https://yffvsafkzfiuptkqbwus.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmZnZzYWZremZpdXB0a3Fid3VzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA1OTQxNTEsImV4cCI6MjA4NjE3MDE1MX0.U9J6VtYlhEBWHYKz5bmepqxI1crS1-bs7F72Mzt8Exg";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    throw error;
  }
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw error;
  }
  return data.session;
}

export async function fetchDatesByRange(startDate, endDate) {
  const { data, error } = await supabase
    .from("available_dates")
    .select("id, date, status")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true });

  if (error) {
    throw error;
  }

  return data || [];
}

export async function fetchAvailableDatesByRange(startDate, endDate) {
  const data = await fetchDatesByRange(startDate, endDate);
  return data.filter((item) => item.status === "available");
}

export async function upsertDate(date, status) {
  // Garanta que a coluna "date" tenha constraint UNIQUE no Supabase.
  const { error } = await supabase.from("available_dates").upsert(
    {
      date,
      status,
    },
    { onConflict: "date" }
  );

  if (error) {
    throw error;
  }
}

export async function removeDate(date) {
  const { error } = await supabase.from("available_dates").delete().eq("date", date);
  if (error) {
    throw error;
  }
}
