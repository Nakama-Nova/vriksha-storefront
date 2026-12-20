import type { Metadata } from "next";
import { T } from "@/components/T";
import { downloadAppUrl, getDownloads, type PublicDownload } from "@/lib/api";

export const metadata: Metadata = {
  title: "App downloads",
  description: "Download Vriksha Studios Desktop for Windows (.exe) and Vriksha Desk Mobile for Android (.apk).",
};

function mb(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DownloadCard({
  title,
  subtitle,
  item,
  buttonLabel,
}: {
  title: string;
  subtitle: string;
  item: PublicDownload | null;
  buttonLabel: string;
}) {
  return (
    <div className="card stack" style={{ gap: 14, flex: "1 1 320px" }}>
      <div className="row between" style={{ alignItems: "center" }}>
        <h2 style={{ fontSize: "1.4rem", margin: 0 }}><T k={title} /></h2>
        {item && <span className="chip">v{item.version}</span>}
      </div>
      <p className="muted" style={{ margin: 0 }}><T k={subtitle} /></p>
      {item ? (
        <>
          <div className="stack" style={{ gap: 4 }}>
            <p className="small" style={{ margin: 0 }}>
              <strong>{item.file_name}</strong> · {mb(item.size)}
            </p>
            {item.sha256 && (
              <p className="small muted" style={{ margin: 0, wordBreak: "break-all" }}>
                SHA-256: <code>{item.sha256}</code>
              </p>
            )}
          </div>
          {item.notes && (
            <p className="small" style={{ margin: 0, whiteSpace: "pre-line" }}>
              {item.notes}
            </p>
          )}
          <a
            href={downloadAppUrl(item.download_url)}
            className="btn primary"
            style={{ alignSelf: "flex-start" }}
          >
            <T k={buttonLabel} />
          </a>
        </>
      ) : (
        <p className="small muted" style={{ margin: 0 }}>
          <T k="No release is available right now. Please check back shortly." />
        </p>
      )}
    </div>
  );
}

export default async function DownloadsPage() {
  const { desktop, mobile } = await getDownloads();

  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 28 }}>
        <div className="stack" style={{ gap: 6 }}>
          <h1><T k="App downloads" /></h1>
          <p className="muted">
            <T k="Install the latest Vriksha Studios apps for Windows and Android." />
          </p>
        </div>
        <div className="row" style={{ gap: 20, alignItems: "stretch", flexWrap: "wrap" }}>
          <DownloadCard
            title="Vriksha Studios Desktop"
            subtitle="Windows installer (.exe) for the showroom counter, billing, workshop, and accounts."
            item={desktop}
            buttonLabel="Download Windows (.exe)"
          />
          <DownloadCard
            title="Vriksha Desk Mobile"
            subtitle="Android app (.apk) for 3D scan capture, counter QR billing, attendance, and workshop updates."
            item={mobile}
            buttonLabel="Download Android (.apk)"
          />
        </div>
      </div>
    </section>
  );
}
