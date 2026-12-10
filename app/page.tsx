"use client";

import {Suspense, useEffect} from "react";

import { APIProvider } from "@vis.gl/react-google-maps";
import { useSearchParams } from "next/navigation";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import MapView from "@/components/map/map-view";
import InstallButton from "@/components/pwa-install";
// import { ThemeModeToggle } from "@/components/ui/theme/theme-mode-toggle";

import { useAppHeight } from "@/hooks/use-mobile";
import { useScheduleStore } from "@/src/stores/schedule-store";
import {useMapStore} from "@/src/stores/map-store";
import {useVenueStore} from "@/src/stores/venue-store";
import {CommunityLabel, DayLabel} from "@/src/consts/filter";

export default function Home() {
    useAppHeight();

    return (
        <Suspense fallback={null}>
            <HomeContent />
        </Suspense>
    );
}

function HomeContent() {
    const searchParams = useSearchParams();
    // const venues = useVenueStore((state) => state.venues);

    const {venues} = useVenueStore();
    const {fetchSchedules} = useScheduleStore();
    const {
        getLastKnownLocation,
        getPermissionState,
        getUserLocation,
        setLastKnownLocation,
    } = useMapStore();

    useEffect(() => {
        const communityType = searchParams.get("communityType");
        const day = searchParams.get("day");
        const venue = searchParams.get("venue");
        const communityTypeLabel = CommunityLabel.find((item) => item.value === communityType)?.label ?? communityType;
        const dayLabel = DayLabel.find((item) => item.value === day)?.label;
        const venueLabel = venues?.find((item) => item.id.toString() === venue)?.name;

        document.title = [
            "Mabar Badminton",
            // communityTypeLabel,
            dayLabel && `Hari ${dayLabel}`,
            venueLabel && `di ${venueLabel}`,
        ].filter(Boolean).join(" ");
    }, [searchParams, venues]);

    useEffect(() => {
        const query = searchParams.toString();
        const cachedLocation = getLastKnownLocation();
        void fetchSchedules(query, cachedLocation);

        if (cachedLocation) return;

        let cancelled = false;

        async function initSchedules() {
            const permission = await getPermissionState();

            if (permission !== "granted") return;

            try {
                const location = await getUserLocation();

                if (cancelled) return;

                setLastKnownLocation(location);
                await fetchSchedules(query, location);
            } catch (error) {
                console.error(error);
            }
        }

        void initSchedules();

        return () => {
            cancelled = true;
        };
    }, [
        fetchSchedules,
        searchParams,
        getLastKnownLocation,
        getPermissionState,
        getUserLocation,
        setLastKnownLocation,
    ]);

    return (
        <SidebarProvider>
            <AppSidebar />

            <main className="flex flex-col w-full justify-center h-screen overflow-hidden">
                <div className="relative flex flex-1 flex-col">
                    <div className="flex flex-row items-center gap-x-2 absolute pt-3 pl-2 z-50">
                        <SidebarTrigger className=" bg-primary text-white size-10 lg:hidden hover:bg-primary hover:text-white hover:cursor-pointer" />
                        <InstallButton/>
                    </div>


                    <div className="flex-1 bg-muted">
                        <APIProvider
                            apiKey={
                                process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""
                            }
                        >
                            <Suspense fallback={null}>
                                <MapView />
                            </Suspense>
                        </APIProvider>
                    </div>

                    {/*
                    <div className="pointer-events-none absolute bottom-2 right-2 lg:top-2 lg:left-2 z-50">
                        <div className="pointer-events-auto inline-block">
                            <ThemeModeToggle />
                        </div>
                    </div>
                    */}
                    {/*<div className="hidden md:block w-full absolute left-2 bottom-2">*/}
                    {/*    <InstallButton/>*/}
                    {/*</div>*/}
                </div>

            </main>
        </SidebarProvider>
    );
}