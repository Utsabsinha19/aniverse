"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  registerSovereignFranchise,
  getSovereignFranchiseLedgers,
  calculateWatcherYieldPayout,
  SovereignFranchiseLedger,
  WatcherYieldPayout,
} from "@/core/clients/sovereign-franchise";

export async function registerSovereignFranchiseAction(
  formData: FormData
): Promise<{
  success: boolean;
  franchise?: SovereignFranchiseLedger;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const franchiseName = (formData.get("franchiseName") as string) || "";
    const treasuryStr = (formData.get("initialTreasury") as string) || "500000";

    if (!franchiseName) return { success: false, error: "Franchise name is required" };

    const { data, error } = await registerSovereignFranchise({
      franchiseName,
      initialTreasuryBalance: parseFloat(treasuryStr),
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to register franchise" };
    }

    try {
      revalidateTag("sovereign-franchises");
    } catch {
      // Safe fallback
    }

    return { success: true, franchise: data };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to register franchise" };
  }
}

export async function fetchSovereignFranchisesAction(): Promise<{
  success: boolean;
  franchises?: SovereignFranchiseLedger[];
  sampleYield?: WatcherYieldPayout;
  error?: string;
}> {
  try {
    const { data, error } = await getSovereignFranchiseLedgers();
    if (error) return { success: false, error: error.message };

    const sampleYield = calculateWatcherYieldPayout(
      data?.[0]?.autonomous_treasury_balance || 500000,
      12.5,
      100000
    );

    return {
      success: true,
      franchises: data || [],
      sampleYield,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch franchises" };
  }
}
