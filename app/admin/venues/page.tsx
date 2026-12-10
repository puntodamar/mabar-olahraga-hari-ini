import VenueManager from "./venue-manager";

export const metadata = {
    title: "Venue",
};

export default function VenuePage() {
    return (
        <div className="flex flex-col h-[calc(100vh-theme(spacing.16))] p-4 md:p-6">
            <h1 className="text-2xl font-bold text-primary mb-4">Venue</h1>

            <div className="flex-1 overflow-hidden">
                <VenueManager />
            </div>
        </div>
    );
}
