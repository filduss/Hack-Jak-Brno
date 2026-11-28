import type { Metadata } from "next";
import { MobileKitPreview } from "./mobile-kit-preview";

export const metadata: Metadata = { title: "Mobile kit · Myška" };

export default function MobileKitPage() {
  return <MobileKitPreview />;
}

