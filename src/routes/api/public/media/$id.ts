import { createFileRoute } from "@tanstack/react-router";
export const Route=createFileRoute("/api/public/media/$id")({server:{handlers:{GET:async({params})=>{
 if(!/^[0-9a-f-]{36}$/i.test(params.id))return new Response("Not found",{status:404});
 const {supabaseAdmin}=await import("@/integrations/supabase/client.server");
 // Only media explicitly uploaded for publication can be delivered here. Customer/private buckets never qualify.
 const row=await supabaseAdmin.from("agency_media").select("path,mime_type").eq("id",params.id).eq("bucket","agency-website-images").maybeSingle();
 if(!row.data||!["image/png","image/jpeg","image/webp"].includes(row.data.mime_type))return new Response("Not found",{status:404});
 const file=await supabaseAdmin.storage.from("agency-website-images").download(row.data.path);if(!file.data)return new Response("Not found",{status:404});
 return new Response(file.data,{headers:{"Content-Type":row.data.mime_type,"Cache-Control":"public,max-age=300","X-Content-Type-Options":"nosniff"}});
}}}});
