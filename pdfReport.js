/**
 * UCSR Official Birthday Verification Report — Client-Side Certificate PDF Generator
 * Uses jsPDF (loaded via CDN in index.html). Contains zero photographs or image URLs.
 */
(function () {
  function formatDuration(ms) {
    var totalSeconds = Math.max(1, Math.round((ms || 0) / 1000));
    var mins = Math.floor(totalSeconds / 60);
    var secs = totalSeconds % 60;
    if (mins === 0) return secs + ' seconds';
    return mins + ' min ' + secs + ' sec';
  }

  function drawPageFrame(doc, pageWidth, pageHeight) {
    doc.setFillColor(252, 250, 245);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');

    doc.setDrawColor(24, 34, 64);
    doc.setLineWidth(1.4);
    doc.rect(9, 9, pageWidth - 18, pageHeight - 18);

    doc.setDrawColor(202, 148, 36);
    doc.setLineWidth(0.6);
    doc.rect(12.5, 12.5, pageWidth - 25, pageHeight - 25);

    doc.setFillColor(202, 148, 36);
    [
      [12.5, 12.5],
      [pageWidth - 12.5, 12.5],
      [12.5, pageHeight - 12.5],
      [pageWidth - 12.5, pageHeight - 12.5],
    ].forEach(function (c) {
      doc.circle(c[0], c[1], 1.6, 'F');
    });
  }

  function drawFooter(doc, pageWidth, pageHeight) {
    doc.setDrawColor(202, 148, 36);
    doc.setLineWidth(0.35);
    doc.line(20, pageHeight - 21, pageWidth - 20, pageHeight - 21);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(90, 98, 118);
    doc.text(
      'Officially verified and unnecessarily tested by UCSR.',
      pageWidth / 2,
      pageHeight - 15.5,
      { align: 'center' }
    );
  }

  function generateAndDownload(results) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      window.alert('PDF library is still loading. Please check your internet connection and try again.');
      return;
    }

    var jsPDF = window.jspdf.jsPDF;
    var doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var pageWidth = doc.internal.pageSize.getWidth();
    var pageHeight = doc.internal.pageSize.getHeight();
    var marginX = 20;
    var contentWidth = pageWidth - marginX * 2;
    var y = 20;

    function ensureSpace(neededMm) {
      if (y + neededMm > pageHeight - 26) {
        drawFooter(doc, pageWidth, pageHeight);
        doc.addPage();
        drawPageFrame(doc, pageWidth, pageHeight);
        y = 22;
      }
    }

    function drawSectionHeader(title) {
      ensureSpace(14);
      doc.setFillColor(24, 34, 64);
      doc.roundedRect(marginX, y, contentWidth, 7.5, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(253, 224, 107);
      doc.text(title.toUpperCase(), marginX + 3.5, y + 5.1);
      y += 11;
    }

    function drawKeyValue(label, value, italicNote) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      var labelLines = doc.splitTextToSize(label, contentWidth);
      doc.setFont('helvetica', 'normal');
      var valueLines = doc.splitTextToSize(String(value || 'N/A'), contentWidth - 4);
      var noteLines = italicNote
        ? doc.splitTextToSize('Response: "' + italicNote + '"', contentWidth - 4)
        : [];

      var needed =
        labelLines.length * 4.4 +
        valueLines.length * 4.4 +
        (noteLines.length > 0 ? noteLines.length * 4.2 + 1.5 : 0) +
        4;
      ensureSpace(needed);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(24, 34, 64);
      doc.text(labelLines, marginX, y);
      y += labelLines.length * 4.4;

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(valueLines, marginX + 3, y);
      y += valueLines.length * 4.4;

      if (noteLines.length > 0) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9);
        doc.setTextColor(153, 27, 27);
        doc.text(noteLines, marginX + 3, y + 0.5);
        y += noteLines.length * 4.2 + 1.5;
      }
      y += 2.5;
    }

    drawPageFrame(doc, pageWidth, pageHeight);

    // Header Banner
    doc.setFillColor(20, 29, 56);
    doc.roundedRect(marginX, y, contentWidth, 29, 2.5, 2.5, 'F');
    doc.setDrawColor(202, 148, 36);
    doc.setLineWidth(0.6);
    doc.roundedRect(marginX + 1.2, y + 1.2, contentWidth - 2.4, 26.6, 2, 2);

    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(253, 224, 107);
    doc.text('THE ULTIMATE BIRTHDAY TEST', pageWidth / 2, y + 11, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(241, 245, 249);
    doc.text('Official Birthday Verification Report', pageWidth / 2, y + 18, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(251, 191, 36);
    doc.text('Conducted by: UCSR', pageWidth / 2, y + 24, { align: 'center' });

    y += 35;

    var completedAt = results.completedAt || new Date();
    var formattedDate = completedAt.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    var elapsedStr = formatDuration((results.completedAtMs || Date.now()) - (results.startedAtMs || Date.now()));

    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(marginX, y, contentWidth, 16, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    doc.text('Completion Date & Time:', marginX + 4, y + 6);
    doc.text('Total Time Spent:', marginX + 4, y + 12);

    doc.setFont('helvetica', 'normal');
    doc.text(formattedDate, marginX + 48, y + 6);
    doc.text(elapsedStr, marginX + 48, y + 12);

    var stampX = pageWidth - marginX - 18;
    var stampY = y + 8;
    doc.setDrawColor(185, 28, 28);
    doc.setLineWidth(0.6);
    doc.circle(stampX, stampY, 6.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(185, 28, 28);
    doc.text('UCSR', stampX, stampY - 0.5, { align: 'center' });
    doc.text('PASSED', stampX, stampY + 2.5, { align: 'center' });

    y += 22;

    // Section 1: Mandatory Verification Questions
    drawSectionHeader('1. Mandatory Verification Questions');
    var vQuestions = Array.isArray(results.verificationAnswers) ? results.verificationAnswers : [];
    if (vQuestions.length === 0) {
      drawKeyValue('Verification Responses', 'Completed.');
    } else {
      vQuestions.forEach(function (item, idx) {
        drawKeyValue(
          'Q' + (idx + 1) + ': ' + item.question,
          'Selected Answer: ' + item.answer,
          item.response || ''
        );
      });
    }

    // Section 2: Patience & Verification Statistics
    drawSectionHeader('2. Patience & Verification Statistics');
    drawKeyValue('Total Button Clicks', String(results.totalButtonClicks || 0));
    drawKeyValue('Reflex Challenge Attempts', String(results.reflexAttempts || 0) + ' attempts');
    drawKeyValue('Hold-Button Attempts', String(results.holdAttempts || 2) + ' attempts');
    drawKeyValue('Slider Attempts', String(results.sliderAttempts || 4) + ' attempts');
    drawKeyValue('Confirmation Popups Completed', String(results.confirmPopupsCompleted || 7) + ' / 7');
    drawKeyValue('Total Endurance Clicks', String(results.enduranceTotalClicks || 54) + ' clicks (27 + 27)');

    var bot = results.botVerification || {};
    if (Array.isArray(bot.intelligentSelections) && bot.intelligentSelections.length > 0) {
      drawKeyValue('Bot Verification — Selected Names', bot.intelligentSelections.join(', '));
    }
    if (Array.isArray(bot.achievements) && bot.achievements.length > 0) {
      drawKeyValue('Greatest Achievements Selected', bot.achievements.join(', '));
    }
    if (bot.brainCells) {
      drawKeyValue('Brain Cell Verification Response', bot.brainCells);
    }
    if (results.assignedTitle) {
      drawKeyValue('Assigned Birthday Title', results.assignedTitle);
    }
    drawKeyValue('Patience Test Completion Status', 'Completed');
    drawKeyValue('Achievement Awarded', 'Certified UCSR Torture Survivor — 2026');

    // Final Verdict Box
    ensureSpace(32);
    y += 2;
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(202, 148, 36);
    doc.setLineWidth(0.8);
    doc.roundedRect(marginX, y, contentWidth, 24, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(120, 53, 15);
    doc.text('FINAL VERDICT', pageWidth / 2, y + 7, { align: 'center' });

    doc.setFont('times', 'bolditalic');
    doc.setFontSize(12);
    doc.setTextColor(24, 34, 64);
    doc.text('Verification successful. Intelligence verification pending.', pageWidth / 2, y + 14.5, {
      align: 'center',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(90, 98, 118);
    doc.text('Certified UCSR Torture Survivor — 2026', pageWidth / 2, y + 20.5, {
      align: 'center',
    });

    drawFooter(doc, pageWidth, pageHeight);
    doc.save('UCSR_Birthday_Test_Results.pdf');
  }

  window.PdfReport = {
    download: generateAndDownload,
  };
})();
