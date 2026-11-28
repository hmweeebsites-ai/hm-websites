import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { getContacts } from './delivery.functions';
export const contactsQuery=queryOptions({queryKey:['contact-settings'],queryFn:()=>getContacts(),staleTime:30000});
export function useContactSettings(){return useSuspenseQuery(contactsQuery).data;}
