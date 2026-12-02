import { supabase } from "./lib/supabase.js";
import { checkCourse, calculateAPS } from "./lib/eligibility.js";

export const api = {
  universities: async () => {
    const { data, error } = await supabase
      .from("universities")
      .select("*")
      .order("name");
    if (error) throw error;
    return data;
  },

  courses: async (search = "") => {
    let q = supabase
      .from("courses")
      .select(
        "*, universities(name, website_url, prospectus_url, application_url)",
      )
      .order("min_aps")
      .order("name");
    if (search) {
      q = q.or(`name.ilike.%${search}%,faculty.ilike.%${search}%`);
    }
    const { data, error } = await q;
    if (error) throw error;
    // Flatten to match old Express shape: university_name etc.
    return data.map((c) => ({
      ...c,
      university_name: c.universities?.name,
      website_url: c.universities?.website_url,
      prospectus_url: c.universities?.prospectus_url,
      application_url: c.universities?.application_url,
    }));
  },

  course: async (id) => {
    const { data, error } = await supabase
      .from("courses")
      .select(
        "*, universities(name, website_url, prospectus_url, application_url)",
      )
      .eq("id", id)
      .single();
    if (error) throw new Error("Course not found");
    return {
      ...data,
      university_name: data.universities?.name,
      website_url: data.universities?.website_url,
      prospectus_url: data.universities?.prospectus_url,
      application_url: data.universities?.application_url,
    };
  },

  check: async ({ subjects, dreamCourseId }) => {
    const course = await api.course(dreamCourseId);
    const result = checkCourse(subjects, course);
    // Save check (fire-and-forget, don't block UI if RLS fails)
    await supabase
      .from("learner_checks")
      .insert({
        subjects,
        aps: result.aps,
        dream_course_id: course.id,
        result: JSON.stringify(result),
      })
      .then(() => {});
    return {
      ...result,
      course: {
        id: course.id,
        name: course.name,
        name: course.name,
        university_name: course.university_name,
        website_url: course.website_url,
        prospectus_url: course.prospectus_url,
        application_url: course.application_url,
      },
    };
  },

  recommendations: async ({ subjects = [], aps }) => {
    const finalAps = Number(aps) || calculateAPS(subjects);
    const { data, error } = await supabase
      .from("courses")
      .select(
        "*, universities(name, website_url, prospectus_url, application_url)",
      )
      .lte("min_aps", finalAps)
      .order("min_aps", { ascending: false })
      .order("name");
    if (error) throw error;
    const flat = data.map((c) => ({
      ...c,
      university_name: c.universities?.name,
      website_url: c.universities?.website_url,
      prospectus_url: c.universities?.prospectus_url,
      application_url: c.universities?.application_url,
    }));
    return flat
      .filter(
        (c) => subjects.length === 0 || checkCourse(subjects, c).qualifies,
      )
      .sort((a, b) => b.min_aps - a.min_aps);
  },

  bursaries: async (open = false) => {
    let q = supabase
      .from("bursaries")
      .select("*")
      .order("is_open", { ascending: false })
      .order("name");
    if (open) q = q.eq("is_open", true);
    const { data, error } = await q;
    if (error) throw error;
    return data;
  },
};
