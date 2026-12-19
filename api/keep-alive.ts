import { createClient } from "@supabase/supabase-js";

export default async function handler(req: any, res: any) {
  const startTime = Date.now();

  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return res.status(503).json({ status: "unavailable" });
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Ping no banco
    const { data, error, count } = await supabase
      .from("user_subscriptions")
      .select("id", { count: "exact" })
      .limit(1);

    if (error) {
      // Fallback: tenta via auth
      const { data: authData, error: authError } = await supabase.auth.admin.listUsers({
        page: 1,
        perPage: 1,
      });

      if (authError) {
        throw new Error("Keep-alive failed");
      }

      const elapsed = Date.now() - startTime;

      return res.status(200).json({
        status: "alive",
        supabase: "connected",
        method: "auth",
        timestamp: new Date().toISOString(),
        elapsed_ms: elapsed,
      });
    }

    const elapsed = Date.now() - startTime;

    return res.status(200).json({
      status: "alive",
      supabase: "connected",
      method: "database",
      rowCount: count ?? 0,
      timestamp: new Date().toISOString(),
      elapsed_ms: elapsed,
    });

  } catch (err: unknown) {
    const elapsed = Date.now() - startTime;
    console.error("Keep-alive failed");

    return res.status(500).json({
      status: "error",
      supabase: "disconnected",
      timestamp: new Date().toISOString(),
      elapsed_ms: elapsed,
    });
  }
}