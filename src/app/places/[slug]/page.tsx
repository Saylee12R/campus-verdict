import { PlaceDetailsClient } from "@/components/PlaceDetailsClient";

export default async function PlaceDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PlaceDetailsClient slug={slug} />;
}
