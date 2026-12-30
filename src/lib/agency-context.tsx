import { createContext,useContext,type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAgencyConfig } from "./agency-public.functions";
import type { AgencyConfig } from "./agency";
import { defaultAgencyConfig } from "@/data/agency-config";
import { contact } from "./contact";
import { configuredProjects } from "./projects";
const Context=createContext<AgencyConfig>(defaultAgencyConfig);
export function AgencyProvider({children,initial}:{children:ReactNode;initial:AgencyConfig}){const read=useServerFn(getAgencyConfig);const q=useQuery({queryKey:["agency-public"],queryFn:()=>read(),initialData:initial,staleTime:30000});return <Context.Provider value={q.data}>{children}</Context.Provider>;}
export const useAgency=()=>useContext(Context);
export const useContact=()=>({...contact,...useAgency().settings});
export const useProjects=(lang:"en"|"ar"="en")=>configuredProjects(useAgency(),lang);
