import { createFileRoute } from "@tanstack/react-router";
export const Route=createFileRoute("/api/public/media/$id")({server:{handlers:{GET:async({params})=>{
 if(!/^[0-9a-f-]{36}$/i.test(params.id))return new Response("Not found",{status:404});
 const {serviceClient}=await import("@/lib/backend.server");const db=serviceClient();if(!db)return new Response("Not found",{status:404});
 // Only media explicitly uploaded for publication can be delivered here. Customer/private buckets never qualify.
 // Files are fetched by the server only (service key or server password); storage refuses direct signed-out downloads.
 const row=await db.from("agency_media").select("path,mime_type").eq("id",params.id).eq("bucket","agency-website-images").maybeSingle();
 if(!row.data||!["image/png","image/jpeg","image/webp"].includes(row.data.mime_type))return new Response("Not found",{status:404});
 const file=await db.storage.from("agency-website-images").download(row.data.path);if(!file.data)return new Response("Not found",{status:404});
 return new Response(file.data,{headers:{"Content-Type":row.data.mime_type,"Cache-Control":"public,max-age=300","X-Content-Type-Options":"nosniff"}});
}}}});
