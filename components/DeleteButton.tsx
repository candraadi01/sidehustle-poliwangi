"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = {
  productId: string;
};

export default function DeleteButton({ productId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Gagal menghapus listing usaha");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus listing usaha");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AlertDialog onOpenChange={(open) => { if (!open) setError(""); }}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="destructive" size="sm">
          Hapus
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus listing usaha ini?</AlertDialogTitle>
          <AlertDialogDescription>
            Data listing akan dihapus dari Supabase dan foto terkait akan dihapus dari Cloudinary. Tindakan ini tidak dapat dibatalkan.
          </AlertDialogDescription>
          {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Batal</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} disabled={loading}>
            {loading ? "Menghapus..." : "Ya, hapus"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
