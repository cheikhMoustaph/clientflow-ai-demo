import { CATEGORY_LABELS, CITY_LABELS, DEPT_LABELS, PRIORITY_LABELS, STATUS_LABELS } from './i18n';
import type { Language, Ticket } from './types';

function escapeCsvCell(value: string | number): string {
  const s = String(value ?? '');
  if (s.includes('"') || s.includes(',') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeXml(value: string | number): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTicketsCsv(tickets: Ticket[], lang: Language, reportTitle: string) {
  const headers = [
    lang === 'ar' ? 'رقم التذكرة' : 'Ticket Number',
    lang === 'ar' ? 'العنوان' : 'Subject',
    lang === 'ar' ? 'الفئة' : 'Category',
    lang === 'ar' ? 'القسم' : 'Department',
    lang === 'ar' ? 'الأولوية' : 'Priority',
    lang === 'ar' ? 'الحالة' : 'Status',
    lang === 'ar' ? 'المدينة' : 'City',
    lang === 'ar' ? 'تاريخ الإنشاء' : 'Created At',
    lang === 'ar' ? 'التقييم' : 'CSAT',
    lang === 'ar' ? 'ملاحظة' : 'Demo Note',
  ];

  const rows = tickets.slice(0, 500).map((t) => [
    t.ticketNumber,
    t.subject,
    CATEGORY_LABELS[t.category][lang],
    DEPT_LABELS[t.departmentId][lang],
    PRIORITY_LABELS[t.priority][lang],
    STATUS_LABELS[t.status][lang],
    CITY_LABELS[t.city][lang],
    t.createdAt,
    t.survey?.rating ?? '',
    'DEMO DATA - NOVA TELECOM',
  ]);

  const bom = '\uFEFF';
  const csv = [
    `# ${reportTitle} — DEMO WATERMARK (FICTIONAL DATA)`,
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  triggerDownload(`clientflow-${reportTitle.replace(/\s+/g, '-').toLowerCase()}.csv`, bom + csv, 'text/csv;charset=utf-8;');
}

export function exportTicketsExcel(tickets: Ticket[], lang: Language, reportTitle: string) {
  const headers = [
    lang === 'ar' ? 'رقم التذكرة' : 'Ticket #',
    lang === 'ar' ? 'العنوان' : 'Subject',
    lang === 'ar' ? 'الفئة' : 'Category',
    lang === 'ar' ? 'القسم' : 'Department',
    lang === 'ar' ? 'الأولوية' : 'Priority',
    lang === 'ar' ? 'الحالة' : 'Status',
    lang === 'ar' ? 'المدينة' : 'City',
    lang === 'ar' ? 'التاريخ' : 'Created',
    lang === 'ar' ? 'التقييم' : 'CSAT',
  ];

  const xmlRows = tickets
    .slice(0, 500)
    .map(
      (t) => `<Row>
        <Cell><Data ss:Type="String">${escapeXml(t.ticketNumber)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(t.subject)}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(CATEGORY_LABELS[t.category][lang])}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(DEPT_LABELS[t.departmentId][lang])}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(PRIORITY_LABELS[t.priority][lang])}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(STATUS_LABELS[t.status][lang])}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(CITY_LABELS[t.city][lang])}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(t.createdAt.slice(0, 10))}</Data></Cell>
        <Cell><Data ss:Type="String">${escapeXml(t.survey?.rating ?? '-')}</Data></Cell>
      </Row>`
    )
    .join('\n');

  const isRtlSheet = lang === 'ar' ? ' ss:RightToLeft="1"' : '';
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="ClientFlowReport"${isRtlSheet}>
    <Table>
      <Row><Cell><Data ss:Type="String">${escapeXml(`${reportTitle} — DEMO WATERMARK (NOVA TELECOM FICTIONAL DATA)`)}</Data></Cell></Row>
      <Row>${headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join('')}</Row>
      ${xmlRows}
    </Table>
  </Worksheet>
</Workbook>`;

  triggerDownload(
    `clientflow-${reportTitle.replace(/\s+/g, '-').toLowerCase()}.xls`,
    xml,
    'application/vnd.ms-excel;charset=utf-8;'
  );
}
