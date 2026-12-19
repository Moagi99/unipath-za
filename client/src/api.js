import { supabase } from "./lib/supabase.js";
import { checkCourse, calculateAPS, validateSubjects } from "./lib/eligibility.js";
import { getDeviceId } from "./device.js";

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
        "*, universities(name, website_url, prospectus_url, application_url, data_source_year, data_verified_at)",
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
      data_source_year: c.universities?.data_source_year,
      data_verified_at: c.universities?.data_verified_at,
    }));
  },

  course: async (id) => {
    const { data, error } = await supabase
      .from("courses")
      .select(
        "*, universities(name, website_url, prospectus_url, application_url, data_source_year, data_verified_at)",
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
      data_source_year: data.universities?.data_source_year,
      data_verified_at: data.universities?.data_verified_at,
    };
  },

  check: async ({ subjects, dreamCourseId }) => {
    const problems = validateSubjects(subjects);
    if (problems.length) throw new Error(problems[0]);
    const course = await api.course(dreamCourseId);
    const result = checkCourse(subjects, course);
    // Save check (fire-and-forget, don't block UI if RLS fails)
    const ticketId = crypto.randomUUID();
    const { error: ticketError } = await supabase
      .from("learner_checks")
      .insert({
        id: ticketId,
        device_id: getDeviceId(),
        subjects,
        aps: result.aps,
        dream_course_id: course.id,
        result: JSON.stringify(result),
      });
    return {
      ...result,
      resultId: ticketError ? null : ticketId,
      course: {
        id: course.id,
        name: course.name,
        name: course.name,
        university_name: course.university_name,
        website_url: course.website_url,
        prospectus_url: course.prospectus_url,
        application_url: course.application_url,
        data_source_year: course.data_source_year,
        data_verified_at: course.data_verified_at,
      },
    };
  },

  recommendations: async ({ subjects = [], aps }) => {
    const problems = validateSubjects(subjects);
    if (problems.length) throw new Error(problems[0]);
    const finalAps = Number(aps) || calculateAPS(subjects);
    const { data, error } = await supabase
      .from("courses")
      .select(
        "*, universities(name, website_url, prospectus_url, application_url, data_source_year, data_verified_at)",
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
      data_source_year: c.universities?.data_source_year,
      data_verified_at: c.universities?.data_verified_at,
    }));
    return flat
      .filter((c) => subjects.length === 0 ? true : checkCourse(subjects, c).qualifies)
      .sort((a, b) => b.min_aps - a.min_aps);
  },

  feedback: async (payload) => {
    const { error } = await supabase.from("feedback").insert({
      device_id: getDeviceId(),
      ...payload,
    });
    if (error) throw error;
  },

  bursaries: async () => {
  const { data, error } = await supabase
    .from("bursaries")
    .select("*")
    .order("closing_date", { ascending: true, nullsFirst: false })
    .order("name");
  if (error) throw error;
  return data;
},
};
