import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';
import type { InventoryItem } from '../types/inventory';
import { toast } from 'sonner';

export const useExport = () => {
  const exportCSV = (data: InventoryItem[], filename = 'inventory_export.csv') => {
    try {
      const csv = Papa.unparse(data.map(item => ({
        SKU: item.sku,
        Name: item.name,
        Category: item.category,
        Quantity: item.quantity,
        Price: item.price,
        Supplier: item.supplier,
        Status: item.quantity === 0 ? 'Out of Stock' : item.quantity <= item.threshold ? 'Low Stock' : 'In Stock'
      })));
      
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('CSV exported successfully');
    } catch (e) {
      toast.error('Failed to export CSV');
    }
  };

  const exportPDF = (data: InventoryItem[], filename = 'inventory_report.pdf') => {
    try {
      const doc = new jsPDF();
      
      // Header brand
      doc.setFontSize(22);
      doc.setTextColor(40);
      doc.text('Inventory Status Report', 14, 22);
      
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

      const tableData = data.map(item => [
        item.sku,
        item.name,
        item.category,
        item.quantity.toString(),
        `$${item.price.toFixed(2)}`,
        item.supplier
      ]);

      autoTable(doc, {
        startY: 36,
        head: [['SKU', 'Product Name', 'Category', 'Qty', 'Price', 'Supplier']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [15, 23, 42] }, // Slate 900
        styles: { fontSize: 9 },
      });

      doc.save(filename);
      toast.success('PDF exported successfully');
    } catch (e) {
      toast.error('Failed to export PDF');
    }
  };

  return { exportCSV, exportPDF };
};
