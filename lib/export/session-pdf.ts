'use client';

import { computeJourneyMetrics } from '@/lib/analytics/journey-metrics';
import { getInterviewLanguage } from '@/lib/i18n/languages';
import type { InterviewSession, LifeStageKey } from '@/lib/server/store';

export interface ExportSessionPdfOptions {
  /** Optional localized labels for the 6 life stages */
  stageLabels?: Partial<Record<LifeStageKey, string>>;
  assistantLabel?: string;
}

const DEFAULT_STAGE_LABELS: Record<LifeStageKey, string> = {
  geburt: 'Birth',
  kleinkind: 'Toddler',
  vorschule: 'Preschool',
  schule: 'School',
  pubertaet: 'Adolescence',
  eltern: 'Parents & Family',
};

function sanitizeFilenameSegment(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'session'
  );
}

function stripInlineMarkdown(line: string): string {
  return line
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Generates a structured, multi-page offline PDF containing the session overview,
 * 6-stage analytical journey summary, generated character report (if present),
 * and full conversation transcript. Runs 100% client-side for confidentiality.
 */
export async function exportSessionToPdf(
  session: InterviewSession,
  options?: ExportSessionPdfOptions
): Promise<string> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 18;
  const marginTop = 20;
  const marginBottom = 20;
  const contentWidth = pageWidth - marginX * 2;

  const COLOR_SAGE: [number, number, number] = [44, 74, 67];
  const COLOR_INK: [number, number, number] = [28, 36, 34];
  const COLOR_MUTED: [number, number, number] = [84, 98, 94];
  const COLOR_BORDER: [number, number, number] = [215, 224, 220];
  const COLOR_SOFT_BG: [number, number, number] = [245, 248, 246];

  let y = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      doc.addPage();
      y = marginTop;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(16);
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...COLOR_SAGE);
    doc.text(title, marginX, y);
    y += 2.5;
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 6;
  };

  // Top accent rule
  doc.setFillColor(...COLOR_SAGE);
  doc.rect(0, 0, pageWidth, 3.5, 'F');

  // Document Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...COLOR_INK);
  doc.text('Sykodoc', marginX, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...COLOR_MUTED);
  doc.text('Offline Conversation & Analysis Archive', pageWidth - marginX, y, {
    align: 'right',
  });
  y += 7;

  // Session Metadata Card
  const langMeta = getInterviewLanguage(session.interviewLang);
  const toneLabel =
    session.konfrontation === 'sanft'
      ? 'Gentle'
      : session.konfrontation === 'hart'
      ? 'Unsparing'
      : 'Balanced';

  doc.setFillColor(...COLOR_SOFT_BG);
  doc.setDrawColor(...COLOR_BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, y, contentWidth, 28, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...COLOR_INK);
  doc.text(`Participant: ${session.name}`, marginX + 5, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLOR_MUTED);
  const ageGender = session.gender
    ? `Age ${session.age} · ${session.gender}`
    : `Age ${session.age}`;
  doc.text(
    `${ageGender}   |   Language: ${langMeta.label} (${langMeta.shortLabel})   |   Tone: ${toneLabel}`,
    marginX + 5,
    y + 14.5
  );
  doc.text(
    `Status: ${session.status}   |   Messages: ${session.messages.length}   |   Exported: ${formatDateTime(
      new Date().toISOString()
    )}`,
    marginX + 5,
    y + 21.5
  );
  y += 33;

  // Non-medical confidentiality note
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLOR_MUTED);
  const disclaimerLines = doc.splitTextToSize(
    'Confidential personal archive. Sykodoc is a biographical reflection tool and does not constitute medical diagnosis or psychotherapy.',
    contentWidth
  );
  doc.text(disclaimerLines, marginX, y);
  y += disclaimerLines.length * 4.2 + 3;

  // Section 1: 6-Stage Analytical Journey Summary
  const metrics = computeJourneyMetrics({
    fortschritt: session.fortschritt,
    messages: session.messages,
  });

  drawSectionHeading('1. Analytical Journey (6 Life Stages)');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLOR_INK);
  doc.text(
    `Overall Completion: ${metrics.overallCompletionPct}%   ·   Analytical Depth: ${metrics.overallDepthScore}/100   ·   Covered Stages: ${metrics.coveredStagesCount}/${metrics.totalStagesCount}   ·   Reflections: ${metrics.userTurns} (${metrics.totalWords} words)`,
    marginX,
    y
  );
  y += 7;

  const barStartX = marginX + 44;
  const barWidth = 78;
  for (const stage of metrics.stages) {
    ensureSpace(8);
    const label =
      options?.stageLabels?.[stage.key] ?? DEFAULT_STAGE_LABELS[stage.key];

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COLOR_INK);
    doc.text(label, marginX, y);

    // Track
    doc.setFillColor(...COLOR_SOFT_BG);
    doc.setDrawColor(...COLOR_BORDER);
    doc.roundedRect(barStartX, y - 3.3, barWidth, 3.8, 1.2, 1.2, 'FD');

    // Fill
    const fillW = Math.max(0, Math.min(barWidth, (stage.completionPct / 100) * barWidth));
    if (fillW > 0.5) {
      doc.setFillColor(...COLOR_SAGE);
      doc.roundedRect(barStartX, y - 3.3, fillW, 3.8, 1.2, 1.2, 'F');
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(
      `${stage.completionPct}% · Depth ${stage.depthScore}/100`,
      barStartX + barWidth + 4,
      y
    );
    y += 6.8;
  }

  // Section 2: Generated Character Report (if present)
  if (session.reportContent && session.reportContent.trim().length > 0) {
    drawSectionHeading('2. Character Analysis Report');

    const rawLines = session.reportContent.replace(/\r\n/g, '\n').split('\n');
    for (const rawLine of rawLines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        y += 3;
        continue;
      }

      if (/^#{1,3}\s+/.test(trimmed)) {
        const headingText = stripInlineMarkdown(trimmed.replace(/^#{1,3}\s+/, ''));
        ensureSpace(10);
        y += 2;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(...COLOR_INK);
        const wrapped = doc.splitTextToSize(headingText, contentWidth);
        doc.text(wrapped, marginX, y);
        y += wrapped.length * 5.2 + 1.5;
      } else {
        const cleanText = stripInlineMarkdown(trimmed.replace(/^[-*]\s+/, '• '));
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(...COLOR_INK);
        const wrapped = doc.splitTextToSize(cleanText, contentWidth);
        for (const wLine of wrapped) {
          ensureSpace(5.5);
          doc.text(wLine, marginX, y);
          y += 5;
        }
        y += 1.5;
      }
    }
  }

  // Section 3: Complete Conversation Transcript
  const transcriptSectionNum =
    session.reportContent && session.reportContent.trim().length > 0 ? '3' : '2';
  drawSectionHeading(`${transcriptSectionNum}. Conversation Transcript`);

  const assistantName = options?.assistantLabel || 'Sykobot';

  for (const msg of session.messages) {
    const isAssistant = msg.role === 'assistant';
    const speaker = isAssistant ? assistantName : session.name;
    const modality =
      !isAssistant && msg.via && msg.via !== 'text' ? ` · ${msg.via}` : '';
    const metaLine = `${speaker}${modality} · ${formatDateTime(msg.createdAt)}`;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const bodyLines = doc.splitTextToSize(msg.text.trim() || '—', contentWidth - 6);
    const blockHeight = 5.5 + bodyLines.length * 4.8 + 4;

    if (blockHeight < pageHeight - marginTop - marginBottom) {
      ensureSpace(blockHeight);
    } else {
      ensureSpace(14);
    }

    // Speaker header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    if (isAssistant) {
      doc.setTextColor(...COLOR_SAGE);
    } else {
      doc.setTextColor(...COLOR_INK);
    }
    doc.text(metaLine, marginX + 3, y);
    y += 4.8;

    // Subtle left accent bar per message
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...COLOR_INK);

    for (const line of bodyLines) {
      ensureSpace(5.2);
      doc.setDrawColor(...(isAssistant ? COLOR_BORDER : COLOR_SAGE));
      doc.setLineWidth(isAssistant ? 0.5 : 0.9);
      doc.line(marginX, y - 3.3, marginX, y + 1.2);
      doc.text(line, marginX + 3.5, y);
      y += 4.8;
    }

    y += 4;
  }

  // Footer with page numbers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLOR_BORDER);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 13, pageWidth - marginX, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLOR_MUTED);
    doc.text(
      'Sykodoc · Offline Archive (Confidential — Not a medical diagnosis)',
      marginX,
      pageHeight - 8.5
    );
    doc.text(
      `Page ${p} / ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 8.5,
      { align: 'right' }
    );
  }

  const dateStamp = new Date().toISOString().slice(0, 10);
  const safeName = sanitizeFilenameSegment(session.name);
  const filename = `sykodoc-${safeName}-${dateStamp}.pdf`;
  doc.save(filename);
  return filename;
}
