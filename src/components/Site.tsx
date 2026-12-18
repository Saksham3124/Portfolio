import type seed from "@/server/seed.json"
import {usePortfolio} from "@/context/PortfolioContext"
export function useSite(){return usePortfolio().data as unknown as typeof seed}
