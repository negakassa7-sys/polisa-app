import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req: Request) => {
  const url = new URL(req.url);

  if (url.protocol === "http:") {
    return new Response(null, {
      status: 301,
      headers: {
        "Location": url.href.replace("http://", "https://"),
      },
    });
  }

  const response = await fetch(req);

  const headers = new Headers(response.headers);

  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://mpbqhnbrlzjlosqinofp.supabase.co https://api.anthropic.com; frame-ancestors 'self';"
  );

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers,
  });
});
