import { useOutletContext } from "react-router-dom";
import type { Business } from "../../api/types";

export function useBusiness() {
    return useOutletContext<Business>()
    
}