import {unstable_cache} from "next/cache";
import {supabase} from "@/lib/supabase";
import {getSupabaseAdmin} from "@/lib/supabase-admin";
import {
    AdminCommunity,
    AdminCommunityInput,
    CommunityTypeOption,
} from "@/src/types/AdminCommunity";

const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

export const getCommunityOptions = unstable_cache(
    async () => {
        const { data, error } = await supabase
            .from("community_list_options")
            .select("id, name");
        if (error) throw error;
        return data;
    },
    ["community_list_options"],
    {
        // revalidate: 1,
        revalidate: 3600,
    }
);

export const searchCommunities = async (
    search: string,
    limit = 20
): Promise<{ id: number; name: string | null }[]> => {
    let query = supabase
        .from("communities")
        .select("id, name")
        .order("name", { ascending: true })
        .limit(limit);

    if (search && search.trim()) {
        query = query.ilike("name", `%${escapeLike(search.trim())}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
};

export const getCommunities = async (
    page = 0,
    pageSize?: number,
    search?: string
): Promise<{ data: AdminCommunity[]; total: number }> => {
    let query = supabase
        .from("communities")
        .select(`
            id,
            name,
            image,
            community_type_id,
            community_types ( id, name ),
            community_contacts ( whatsapp, instagram, tiktok, threads, facebook )
        `, { count: "exact" })
        .order("name", { ascending: true });

    if (search) {
        query = query.ilike("name", `%${escapeLike(search)}%`);
    }

    if (pageSize !== undefined && Number.isFinite(pageSize)) {
        query = query.range(page * pageSize, (page + 1) * pageSize - 1);
    }

    const { data, count, error } = await query;

    if (error) throw error;

    return { data: (data ?? []) as unknown as AdminCommunity[], total: count ?? 0 };
};

export const getCommunityTypes = async (): Promise<CommunityTypeOption[]> => {
    const { data, error } = await supabase
        .from("community_types")
        .select("id, name")
        .order("name", { ascending: true });

    if (error) throw error;

    return data as CommunityTypeOption[];
};

export const createCommunity = async (payload: AdminCommunityInput) => {
    const { contacts, ...community } = payload;
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
        .from("communities")
        .insert(community)
        .select()
        .single();

    if (error) throw error;

    if (contacts.whatsapp || contacts.instagram || contacts.tiktok || contacts.threads || contacts.facebook) {
        const { error: contactError } = await supabaseAdmin
            .from("community_contacts")
            .insert({ community_id: data.id, ...contacts });

        if (contactError) throw contactError;
    }

    return data;
};

export const updateCommunity = async (id: number, payload: AdminCommunityInput) => {
    const { contacts, ...community } = payload;
    const supabaseAdmin = getSupabaseAdmin();

    const { data, error } = await supabaseAdmin
        .from("communities")
        .update(community)
        .eq("id", id)
        .select()
        .single();

    if (error) throw error;

    const { data: existing } = await supabaseAdmin
        .from("community_contacts")
        .select("id")
        .eq("community_id", id)
        .maybeSingle();

    if (contacts.whatsapp || contacts.instagram || contacts.tiktok || contacts.threads || contacts.facebook) {
        if (existing) {
            const { error: contactError } = await supabaseAdmin
                .from("community_contacts")
                .update(contacts)
                .eq("community_id", id);

            if (contactError) throw contactError;
        } else {
            const { error: contactError } = await supabaseAdmin
                .from("community_contacts")
                .insert({ community_id: id, ...contacts });

            if (contactError) throw contactError;
        }
    } else if (existing) {
        const { error: deleteError } = await supabaseAdmin
            .from("community_contacts")
            .delete()
            .eq("community_id", id);

        if (deleteError) throw deleteError;
    }

    return data;
};

export const deleteCommunity = async (id: number) => {
    const supabaseAdmin = getSupabaseAdmin();

    const { error: schedulesError } = await supabaseAdmin
        .from("schedules")
        .delete()
        .eq("community_id", id);

    if (schedulesError) throw schedulesError;

    const { error: contactsError } = await supabaseAdmin
        .from("community_contacts")
        .delete()
        .eq("community_id", id);

    if (contactsError) throw contactsError;

    const { error } = await supabaseAdmin
        .from("communities")
        .delete()
        .eq("id", id);

    if (error) throw error;
};