"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { AdminCommunity } from "@/src/types/AdminCommunity";

interface CommunityDeleteDialogProps {
    community: AdminCommunity | null;
    onOpenChange: (open: boolean) => void;
    onDeleted: () => void;
}

export default function CommunityDeleteDialog({
    community,
    onOpenChange,
    onDeleted,
}: CommunityDeleteDialogProps) {
    const [removing, setRemoving] = useState(false);
    const [error, setError] = useState("");

    const confirm = useCallback(async () => {
        if (!community) return;
        setRemoving(true);
        setError("");
        try {
            const response = await fetch(`/api/admin/communities/${community.id}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to delete community");
            onOpenChange(false);
            onDeleted();
        } catch (e) {
            console.error(e);
            setError("Gagal menghapus komunitas.");
        } finally {
            setRemoving(false);
        }
    }, [community, onOpenChange, onDeleted]);

    return (
        <Dialog
            open={community != null}
            onOpenChange={(next) => {
                if (!next) onOpenChange(false);
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Hapus komunitas?</DialogTitle>
                    <DialogDescription>
                        {community &&
                            `${community.name ?? "-"} akan dihapus permanen beserta semua jadwal dan kontak komunitasnya.`}
                    </DialogDescription>
                </DialogHeader>

                {error && <p className="text-sm text-destructive">{error}</p>}

                <DialogFooter className="mt-4">
                    <DialogClose render={<Button variant="outline" type="button" disabled={removing} />}>
                        Batal
                    </DialogClose>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={removing}
                        onClick={confirm}
                    >
                        {removing ? "Menghapus..." : "Hapus"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
