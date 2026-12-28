import { createServerFn } from "@tanstack/react-start";
export const getAgencyConfig=createServerFn({method:"GET"}).handler(async()=>{const {readAgencyConfig}=await import("./agency-public.server");return readAgencyConfig();});
