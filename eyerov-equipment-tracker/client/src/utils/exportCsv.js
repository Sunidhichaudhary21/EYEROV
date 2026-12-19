import { formatDateTime } from './formatDate';

const escapeCsvCell = (raw) => {
  let value = raw === null || raw === undefined ? '' : String(raw);

  // Neutralize spreadsheet formula injection characters
  if (/^[=+\-@\t\r]/.test(value)) {
    value = `'${value}`;
  }

  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
};

export const exportEquipmentToCsv = (items = []) => {
  if (!Array.isArray(items) || items.length === 0) return false;

  const headers = [
    'Equipment Name',
    'Equipment Type',
    'Status',
    'Created Date',
    'Last Updated',
  ];

  const rows = items.map((item) => [
    escapeCsvCell(item.name),
    escapeCsvCell(item.type),
    escapeCsvCell(item.status),
    escapeCsvCell(formatDateTime(item.createdAt)),
    escapeCsvCell(formatDateTime(item.updatedAt)),
  ]);

  // UTF-8 BOM ensures Excel opens unicode characters cleanly
  const csvContent =
    '\uFEFF' + [headers.map(escapeCsvCell), ...rows].map((row) => row.join(',')).join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `eyerov-equipment-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
};
