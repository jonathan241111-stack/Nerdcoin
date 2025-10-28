import { saveAs } from 'file-saver';

export function saveReport(report: string, market: string) {
  // Create filename with timestamp and market
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${market}-rapport-${timestamp}.txt`;

  // Create blob and save
  const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
  saveAs(blob, filename);
}

export function formatReportForDownload(report: string): string {
  // Add detailed metadata header
  const metadata = [
    '===========================================',
    'CRYPTO TRADING ANALYSE RAPPORT',
    '===========================================',
    '',
    `Gegenereerd op: ${new Date().toLocaleString()}`,
    'Tool: Crypto Trading Analysis Platform v1.0',
    'Type: Uitgebreide Markt Analyse',
    '-------------------------------------------',
    '',
    'BELANGRIJK:',
    '- Dit rapport is gegenereerd met AI analyse',
    '- Alle tijden zijn in lokale tijdzone',
    '- Prijzen zijn in EUR',
    '- Gebruik dit rapport als onderdeel van uw',
    '  eigen onderzoek en due diligence',
    '',
    '===========================================',
    '',
    ''
  ].join('\n');
  
  return metadata + report;
}

export function generateReportSummary(report: string): string {
  const lines = report.split('\n');
  const summary = lines
    .filter(line => line.startsWith('📊') || 
                    line.startsWith('📈') || 
                    line.startsWith('📰') || 
                    line.startsWith('💡'))
    .join('\n');
  
  return `SAMENVATTING:\n${summary}\n\nVoor volledige details, zie het complete rapport.`;
}