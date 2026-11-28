import { queryOptions } from '@tanstack/react-query';
import { getAdminRequests } from './delivery.functions';
export const adminQuery=(page=0)=>queryOptions({queryKey:['admin-requests',page],queryFn:()=>getAdminRequests({data:{page}})});
