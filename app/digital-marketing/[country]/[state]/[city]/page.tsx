import type { Metadata } from "next";
import LocationPage, { buildMetadata } from "../../../_lib/LocationPage";

export const revalidate = 3600;
type Props = { params: Promise<{ country: string; state: string; city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country, state, city } = await params;
  return buildMetadata([country, state, city]);
}
export default async function Page({ params }: Props) {
  const { country, state, city } = await params;
  return <LocationPage segments={[country, state, city]} />;
}
