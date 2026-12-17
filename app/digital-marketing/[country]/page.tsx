import type { Metadata } from "next";
import LocationPage, { buildMetadata } from "../_lib/LocationPage";

export const revalidate = 3600;
type Props = { params: Promise<{ country: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return buildMetadata([country]);
}
export default async function Page({ params }: Props) {
  const { country } = await params;
  return <LocationPage segments={[country]} />;
}
