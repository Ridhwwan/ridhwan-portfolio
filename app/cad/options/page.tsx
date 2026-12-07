import type { Metadata } from "next";
import CadOptionsDemo from "@/components/cad/CadOptionsDemo";

export const metadata: Metadata = {
  title: "CAD — Layout Options",
  description: "Prototype page showing three layout options for CAD model detail views.",
};

export default function CadOptionsPage() {
  return <CadOptionsDemo />;
}
