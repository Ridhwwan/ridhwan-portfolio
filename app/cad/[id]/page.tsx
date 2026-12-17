import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cadModels } from "@/lib/cad-models";
import CadDetailView from "@/components/cad/CadDetailView";
import styles from "./page.module.css";

type PageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return cadModels.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const model = cadModels.find((m) => m.id === id);
  if (!model) return {};
  return {
    title: `${model.name} — CAD`,
    description: `${model.name} 3D model on Onshape`,
  };
}

export default async function CadDetailPage({ params }: PageProps) {
  const { id } = await params;
  const model = cadModels.find((m) => m.id === id);
  if (!model) notFound();

  return (
    <div className="wrap">
      <div className={styles.page}>
        <Link href="/cad" className={styles.back}>
          <ChevronLeft size={16} /> Back to gallery
        </Link>

        <div className={styles.header}>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{model.name}</h1>
            {model.drawingLink && (
              <span className={styles.badge}>Drawing dimension</span>
            )}
            {model.tags?.map((tag) => (
              <span key={tag} className={styles.badge}>{tag}</span>
            ))}
          </div>
          {model.description && (
            <p className={styles.description}>{model.description}</p>
          )}
        </div>

        <CadDetailView model={model} />
      </div>
    </div>
  );
}
