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
            href={item.download_url.startsWith("http") ? item.download_url : downloadAppUrl(item.download_url)}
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

async function githubLatest(
  repo: string,
  ext: ".exe" | ".deb" | ".tar.gz" | ".dmg" | ".apk",
): Promise<PublicDownload | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const rel = (await res.json()) as {
      tag_name?: string;
      body?: string;
      assets?: Array<{ name: string; size: number; browser_download_url: string }>;
    };
    const asset = rel.assets?.find((a) => a.name.endsWith(ext));
    if (!asset) return null;
    return {
      version: (rel.tag_name || "").replace(/^v/, ""),
      notes: rel.body || "",
      file_name: asset.name,
      size: asset.size,
      sha256: "",
      download_url: asset.browser_download_url,
    };
  } catch {
    return null;
  }
}

export default async function DownloadsPage() {
  const backend = await getDownloads();
  const [desktopWin, desktopLinuxDeb, desktopLinuxTar, desktopMac, mobile] = await Promise.all([
    backend.desktop ?? githubLatest("Nakama-Nova/nakama-desktop", ".exe"),
    backend.desktop_linux_deb ?? githubLatest("Nakama-Nova/nakama-desktop", ".deb"),
    backend.desktop_linux_tar ?? githubLatest("Nakama-Nova/nakama-desktop", ".tar.gz"),
    backend.desktop_macos ?? githubLatest("Nakama-Nova/nakama-desktop", ".dmg"),
    backend.mobile ?? githubLatest("Nakama-Nova/vriksha-mobile", ".apk"),
  ]);

  return (
    <section className="section">
      <div className="wrap stack" style={{ gap: 28 }}>
        <div className="stack" style={{ gap: 8 }}>
          <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
            <span className="chip">Official Vriksha Studios Release</span>
            <span className="chip">SHA-256 Verified</span>
          </div>
          <h1><T k="App downloads" /></h1>
          <p className="muted">
            <T k="Download the official Vriksha Studios installers for Windows, Linux, macOS, and Android directly from our verified release channel." />
          </p>
        </div>
        <div className="row" style={{ gap: 20, alignItems: "stretch", flexWrap: "wrap" }}>
          <DownloadCard
            title="Vriksha Studios Desktop (Windows)"
            subtitle="Windows installer (.exe) for the showroom counter, billing, workshop, and accounts."
            item={desktopWin}
            buttonLabel="Download Windows (.exe)"
          />
          <DownloadCard
            title="Vriksha Studios Desktop (Linux)"
            subtitle="Ubuntu / Debian package (.deb) for Linux workstations."
            item={desktopLinuxDeb ?? desktopLinuxTar}
            buttonLabel={desktopLinuxDeb ? "Download Linux (.deb)" : "Download Linux (.tar.gz)"}
          />
          <DownloadCard
            title="Vriksha Studios Desktop (macOS)"
            subtitle="macOS disk image (.dmg) for MacBooks and iMacs."
            item={desktopMac}
            buttonLabel="Download macOS (.dmg)"
          />
          <DownloadCard
            title="Vriksha Desk Mobile"
            subtitle="Android app (.apk) for 3D scan capture, counter QR billing, attendance, and workshop updates."
            item={mobile}
            buttonLabel="Download Android (.apk)"
          />
        </div>
        <div className="card stack" style={{ gap: 12 }}>
          <h2 style={{ fontSize: "1.15rem", margin: 0 }}>
            <T k="Installation & security verification" />
          </h2>
          <p className="small muted" style={{ margin: 0 }}>
            <T k="Direct studio installers are newly signed per release. If Windows SmartScreen or Android Play Protect asks to confirm:" />
          </p>
          <ul className="small" style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>
            <li>
              <strong>Windows (.exe):</strong>{" "}
              <T k="Click 'More info' → 'Run anyway' in Windows Defender SmartScreen. You can verify the file hash in PowerShell with:" />{" "}
              <code>Get-FileHash .\VrikshaStudiosDesk-Setup-*.exe -Algorithm SHA256</code>
            </li>
            <li>
              <strong>Android (.apk):</strong>{" "}
              <T k="Allow 'Install unknown apps' for your browser once, or tap 'More details' → 'Install anyway' if Play Protect scans the newly released APK." />
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
