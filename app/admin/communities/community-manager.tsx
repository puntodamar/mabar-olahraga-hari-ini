"use client";

import { useCallback, useState } from "react";
import { AdminTablePage } from "../admin-table-page";
import { getCommunityColumns } from "./table/columns";
import CommunityFormDialog from "./community-form-dialog";
import CommunityDeleteDialog from "./community-delete-dialog";
import { usePaginatedFetch } from "@/hooks/use-paginated-fetch";
import { AdminCommunity } from "@/src/types/AdminCommunity";

export default function CommunityManager() {
    const [deleting, setDeleting] = useState<AdminCommunity | null>(null);

    const paginated = usePaginatedFetch<AdminCommunity>({
        url: "/api/admin/communities",
        errorMessage: "Gagal memuat komunitas.",
    });

    const { reload } = paginated;

    const requestDelete = useCallback((community: AdminCommunity) => {
        setDeleting(community);
    }, []);

    return (
        <>
            <AdminTablePage
                {...paginated}
                onSearchChange={paginated.setSearch}
                columns={(onEdit) => getCommunityColumns(onEdit, requestDelete)}
                countLabel={(total) => `${total} komunitas`}
                searchLabel="Cari nama komunitas..."
                loadingLabel="Memuat komunitas..."
                addLabel="Tambah Komunitas"
                emptyMessage="Belum ada komunitas."
                dialog={({ open, onOpenChange, editing, onSaved }) => (
                    <CommunityFormDialog
                        open={open}
                        onOpenChange={onOpenChange}
                        community={editing}
                        onSaved={onSaved}
                    />
                )}
            />

            <CommunityDeleteDialog
                community={deleting}
                onOpenChange={(next) => {
                    if (!next) setDeleting(null);
                }}
                onDeleted={reload}
            />
        </>
    );
}
