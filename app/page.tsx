import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getPortalData } from "@/lib/notion";
import PortalDashboard from "./portal-dashboard";
export const dynamic = "force-dynamic";
export default async function Home() { const session = await getSession(); if (!session) redirect("/login"); return <PortalDashboard clientName={session.clientName} {...(await getPortalData(session.clientId))} />; }
