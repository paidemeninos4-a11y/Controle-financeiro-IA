
import { Transaction } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportTransactionsToCSV = (transactions: Transaction[]) => {
  const headers = ['Data', 'Tipo', 'Categoria', 'Descrição', 'Valor'];
  const rows = transactions.map(t => [
    new Date(t.date).toLocaleDateString('pt-BR'),
    t.type === 'INCOME' ? 'Receita' : t.type === 'INVESTMENT' ? 'Investimento' : 'Despesa',
    t.category,
    t.description || '-',
    t.amount.toFixed(2).replace('.', ',')
  ]);

  const csvContent = [
    headers.join(';'),
    ...rows.map(row => row.join(';'))
  ].join('\n');

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `controle_financeiro_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportTransactionsToPDF = (transactions: Transaction[]) => {
  const doc = new jsPDF();
  const dateStr = new Date().toLocaleDateString('pt-BR');

  // Cabeçalho do PDF
  doc.setFontSize(18);
  doc.setTextColor(31, 41, 55); // Gray 800
  doc.text('Relatório Financeiro Pessoal', 14, 20);
  
  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128); // Gray 500
  doc.text(`Gerado em: ${dateStr}`, 14, 27);

  const tableColumn = ["Data", "Tipo", "Categoria", "Descrição", "Valor (R$)"];
  const tableRows = transactions.map(t => [
    new Date(t.date).toLocaleDateString('pt-BR'),
    t.type === 'INCOME' ? 'Receita' : t.type === 'INVESTMENT' ? 'Investimento' : 'Despesa',
    t.category,
    t.description || '-',
    t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 35,
    theme: 'striped',
    headStyles: { 
      fillColor: [37, 99, 235], // Blue 600
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold'
    },
    alternateRowStyles: { 
      fillColor: [249, 250, 251] // Gray 50
    },
    styles: {
      fontSize: 9,
      cellPadding: 4
    },
    columnStyles: {
      4: { halign: 'right', fontStyle: 'bold' }
    },
    didParseCell: function (data) {
      if (data.column.index === 4) {
        const valueStr = data.cell.text[0].replace('.', '').replace(',', '.');
        const value = parseFloat(valueStr);
        if (value > 0) {
          data.cell.styles.textColor = [16, 185, 129]; // Emerald 500
        } else if (value < 0) {
          data.cell.styles.textColor = [244, 63, 94]; // Rose 500
        }
      }
    }
  });

  doc.save(`extrato_financeiro_${new Date().toISOString().split('T')[0]}.pdf`);
};
