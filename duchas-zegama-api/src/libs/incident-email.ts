function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\n', '<br>')
}

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export function incidentEmailHtml(text: string, reportedAt: string) {
  const notice = escapeHtml(text)
  const when = escapeHtml(formatWhen(reportedAt))

  return `<!DOCTYPE html>
<html lang="es">
  <body style="margin:0;padding:0;background:#f3ecdf;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3ecdf;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#faf6ee;border-radius:24px;overflow:hidden;">
            <tr>
              <td style="background:#1e3d32;padding:28px 32px;">
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.2;color:#faf6ee;">Duchas Zegama</p>
                <p style="margin:8px 0 0;font-family:Arial,sans-serif;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#d5e3d6;">Zegamako Udala</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 8px;">
                <p style="margin:0;font-family:Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#c24b32;">Nueva incidencia</p>
                <p style="margin:16px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:1.35;color:#1c2418;">${notice}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px 32px;">
                <p style="margin:0;padding-top:16px;border-top:1px solid #e7dcc8;font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#1c2418;">Registrada el ${when}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}
