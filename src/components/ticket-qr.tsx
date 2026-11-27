"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { Copy, ExternalLink, Printer, QrCode, X } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n";

export function TicketQr({ code, url, onClose }: { code: string; url: string; onClose: () => void }) {
  const { t } = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const [image, setImage] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    let mounted = true;
    void QRCode.toDataURL(url, { width: 300, margin: 4, color: { dark: "#18212c", light: "#ffffff" } })
      .then((value) => { if (mounted) setImage(value); })
      .catch(() => { if (mounted) setCopyStatus("QR indisponible. Ouvrez le ticket avec le lien."); });
    return () => { mounted = false; };
  }, [url]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus("Lien copié");
    } catch {
      setCopyStatus("Copie indisponible. Ouvrez le ticket avec le lien.");
    }
  }

  return (
    <dialog ref={dialog} className="qr-dialog" aria-labelledby="qr-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="qr-dialog-heading">
        <h2 id="qr-title">{t("Ticket client")}</h2>
        <button className="icon-btn" type="button" onClick={onClose} aria-label={t("Fermer")}><X size={17} /></button>
      </div>
      <div className="qr-receipt">
        <div className="qr-brand" dir="ltr">Biply<span>.</span></div>
        <span>{t("Votre commande")}</span>
        <strong><bdi>{code}</bdi></strong>
        {image
          ? <Image width={184} height={184} unoptimized src={image} alt={t("QR code du ticket client")} />
          : <QrCode className="qr-placeholder" size={36} aria-hidden="true" />}
        <p>{t("Scannez avec l’appareil photo pour suivre la commande.")}</p>
      </div>
      <div className="qr-actions">
        <Link href={url as Route} className="btn">{t("Voir le ticket")} <ExternalLink size={14} aria-hidden="true" /></Link>
        <button type="button" className="btn btn-secondary" onClick={() => void copyLink()}><Copy size={14} aria-hidden="true" /> {t("Copier le lien")}</button>
        <button type="button" className="btn btn-quiet" disabled={!image} onClick={() => window.print()}><Printer size={14} aria-hidden="true" /> {t("Imprimer")}</button>
      </div>
      {copyStatus && <p className="form-help" role="status">{t(copyStatus)}</p>}
    </dialog>
  );
}
