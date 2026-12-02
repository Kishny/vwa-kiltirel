"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Habillage public du site : en-tête, pied de page et filigrane.
 *
 * L'espace d'administration est servi par le même layout racine,
 * mais il a sa propre coquille — barre latérale pleine hauteur et
 * zone de contenu large. Sans cette séparation, le back-office
 * s'affichait encadré par la navigation publique, dans une colonne
 * de 1024 px.
 *
 * Header et Footer sont passés en props depuis le layout serveur :
 * ils restent ainsi des composants serveur, ce composant ne faisant
 * que décider s'il faut les afficher.
 */
export default function SiteChrome({
  header,
  footer,
  watermark,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  watermark: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {watermark}

      <div className="flex min-h-screen flex-col">
        {header}

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-20 pt-6">
          {children}
        </main>

        {footer}
      </div>
    </>
  );
}
