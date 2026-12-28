import { createContext,useContext,type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAgencyConfig } from "./agency-public.functions";
import type { AgencyConfig } from "./agency";
import { PACKAGES } from "./pricing";
import { contact } from "./contact";
import { configuredProjects } from "./projects";
const fallback:AgencyConfig={packages:PACKAGES.map(p=>({id:p.id,setup_aed:p.setup,monthly_aed:p.monthly,enabled:true,name_en:null,name_ar:null,description_en:null,description_ar:null,features_en:null,features_ar:null})),copy:{en:{},ar:{}},settings:{},portfolio:{}};
const Context=createContext<AgencyConfig>(fallback);
export function AgencyProvider({children,initial}:{children:ReactNode;initial:AgencyConfig}){const read=useServerFn(getAgencyConfig);const q=useQuery({queryKey:["agency-public"],queryFn:()=>read(),initialData:initial,staleTime:30000});return <Context.Provider value={q.data}>{children}</Context.Provider>;}
export const useAgency=()=>useContext(Context);
export const useContact=()=>({...contact,...useAgency().settings});
export const useProjects=(lang:"en"|"ar"="en")=>configuredProjects(useAgency(),lang);
