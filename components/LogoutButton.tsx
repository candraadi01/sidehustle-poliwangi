"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function LogoutButton({
  className,
  label = "Logout",
}: {
  className?: string;
  label?: string;
}) {
  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Gagal logout:", error.message);
      return;
    }

    window.location.assign("/login");
  }

  return (
    <Button type="button" variant="outline" size="sm" className={className} onClick={handleLogout}>
      {label}
    </Button>
  );
}
