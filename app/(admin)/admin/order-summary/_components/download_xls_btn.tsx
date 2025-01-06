"use client";

import { type getOrderSummary } from "@/actions/order.actions";
import { Button } from "@/components/ui/button";
import * as XLSX from "xlsx";
import { type structureTableData } from "../_helpers/structure_table_data";

type Data = {
  data: ReturnType<typeof structureTableData>;
  date: string;
  orders: Awaited<ReturnType<typeof getOrderSummary>>;
};

export default function DownloadXlsBtn({ data, date, orders }: Data) {
  function downloadHandler() {
    const wsData1 = data.map((o) => ({
      name: `${o.user.firstName} ${o.user.lastName}`,
      mainDish: o.mainDish?.name,
      mainQty: o.mainDish?.quantity,
      mainRemarks: o.mainDish?.remarks,
      sideDish: o.sideDish?.name,
      sideQty: o.sideDish?.quantity,
      sideRemarks: o.sideDish?.remarks,
      extraDish: o.extraDish?.name,
      extraQty: o.extraDish?.quantity,
      extraRemarks: o.extraDish?.remarks,
    }));

    const calculateDishTotal = (dishType: string) => {
      const filteredOrders = orders.filter((o) => o.menu.dish.type === dishType);
      return filteredOrders.reduce((sum, order) => sum + order.quantity, 0);
    };

    const wsData2 = [
      {
        supplier: orders[0].menu.dish.supplier.name,
        totalMainDish: calculateDishTotal("MAIN"),
        totalSideDish: calculateDishTotal("SIDE"),
        totalExtraDish: calculateDishTotal("EXTRA"),
        totalOfEmployeesOrdered: Array.from(new Set(orders.map((o) => o.userId))).length,
      },
    ];

    const workbook = XLSX.utils.book_new();

    // Create Employee Orders sheet
    const worksheet1 = XLSX.utils.json_to_sheet(wsData1);
    const headers1 = [
      "Name",
      "Main Dish",
      "Main Quantity",
      "Main Remarks",
      "Side Dish",
      "Side Quantity",
      "Side Remarks",
      "Extra Dish",
      "Extra Quantity",
      "Extra Remarks",
    ];
    XLSX.utils.sheet_add_aoa(worksheet1, [headers1], { origin: "A1" });
    applyHeaderStyles(worksheet1, headers1);
    setColumnWidths(worksheet1, headers1, wsData1);

    // Create Order Summary sheet
    const worksheet2 = XLSX.utils.json_to_sheet(wsData2);
    const headers2 = [
      "Supplier",
      "Total Main Dish",
      "Total Side Dish",
      "Total Extra Dish",
      "Total of Employees Ordered",
    ];
    XLSX.utils.sheet_add_aoa(worksheet2, [headers2], { origin: "A1" });
    applyHeaderStyles(worksheet2, headers2);
    setColumnWidths(worksheet2, headers2, wsData2);

    XLSX.utils.book_append_sheet(workbook, worksheet1, "Employee Orders");
    XLSX.utils.book_append_sheet(workbook, worksheet2, "Order Summary");

    XLSX.writeFile(workbook, `order-summary-${date}.xlsx`);
  }

  return (
    <Button
      variant={"ghost"}
      className="p-0"
      onClick={downloadHandler}
      disabled={orders.length === 0}
    >
      <svg
        width="25"
        height="26"
        viewBox="0 0 25 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M21.875 7.53125V22.375C21.875 24.1009 20.4759 25.5 18.75 25.5H17.1875V23.9375H18.75C19.6129 23.9375 20.3125 23.2379 20.3125 22.375V7.53125H17.1875C15.8931 7.53125 14.8438 6.48192 14.8438 5.1875V2.0625H6.25C5.38706 2.0625 4.6875 2.76205 4.6875 3.625V17.6875H3.125V3.625C3.125 1.89911 4.52411 0.5 6.25 0.5H14.8438L21.875 7.53125ZM10.1129 24.3898C10.0092 24.1701 9.95117 23.9366 9.93896 23.6894H11.1337C11.1551 23.8084 11.1993 23.9198 11.2665 24.0236C11.3336 24.1243 11.4221 24.2128 11.532 24.2891C11.6418 24.3654 11.7715 24.4249 11.9211 24.4676C12.0706 24.5103 12.2369 24.5317 12.42 24.5317C12.6764 24.5317 12.8915 24.4951 13.0655 24.4218C13.2425 24.3486 13.3752 24.2479 13.4637 24.1197C13.5522 23.9885 13.5965 23.8374 13.5965 23.6665C13.5965 23.4498 13.5171 23.2805 13.3585 23.1584C13.1998 23.0333 12.9587 22.9326 12.6352 22.8563L11.6693 22.632C11.3458 22.5587 11.0651 22.4473 10.827 22.2978C10.589 22.1483 10.4059 21.9575 10.2777 21.7256C10.1495 21.4937 10.0854 21.2205 10.0854 20.9062C10.0854 20.5247 10.1846 20.1921 10.383 19.9083C10.5814 19.6245 10.856 19.4047 11.207 19.2491C11.5579 19.0935 11.9623 19.0156 12.42 19.0156C12.8961 19.0156 13.302 19.095 13.6377 19.2537C13.9764 19.4124 14.2374 19.626 14.4205 19.8945C14.6066 20.16 14.7104 20.4545 14.7317 20.778H13.5599C13.5324 20.6285 13.4698 20.4942 13.3722 20.3752C13.2776 20.2562 13.1494 20.1616 12.9877 20.0914C12.8259 20.0212 12.6337 19.9861 12.4109 19.9861C12.0721 19.9861 11.8051 20.0654 11.6098 20.2241C11.4175 20.3798 11.3214 20.5797 11.3214 20.8238C11.3214 21.013 11.3962 21.1686 11.5457 21.2907C11.6953 21.4128 11.9058 21.5043 12.1774 21.5654L13.1479 21.7897C13.4866 21.866 13.7811 21.9758 14.0314 22.1193C14.2816 22.2597 14.4769 22.4458 14.6173 22.6777C14.7577 22.9097 14.8279 23.2011 14.8279 23.5521C14.8279 23.9396 14.7302 24.2814 14.5349 24.5775C14.3427 24.8704 14.0619 25.0993 13.6926 25.2641C13.3264 25.4289 12.8793 25.5113 12.3514 25.5113C11.9547 25.5113 11.6083 25.464 11.3123 25.3694C11.0162 25.2748 10.7675 25.1436 10.5661 24.9757C10.3677 24.8048 10.2167 24.6095 10.1129 24.3898ZM5.51147 19.1438H4.1153L2.82898 21.3914H2.77405L1.474 19.1438H0.0183105L1.93634 22.2429L0 25.3923H1.34583L2.67792 23.1813H2.73285L4.06036 25.3923H5.47943L3.5202 22.2795L5.51147 19.1438ZM9.77142 24.3394H7.12097V19.1438H5.88501V25.3923H9.77142V24.3394Z"
          fill="#8CC640"
        />
      </svg>
      Download XLS
    </Button>
  );
}

// Utility function to apply header styles
function applyHeaderStyles(
  worksheet: XLSX.WorkSheet,
  headers: string[],
  startRow: number = 0
): void {
  headers.forEach((_, index) => {
    const cellAddress = XLSX.utils.encode_cell({ r: startRow, c: index });
    if (!worksheet[cellAddress]) return;

    worksheet[cellAddress].s = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { patternType: "solid", fgColor: { rgb: "0070C0" } },
      alignment: { horizontal: "center", vertical: "center" },
    };
  });
}

// Utility function to set column widths with a default width
function setColumnWidths(
  worksheet: XLSX.WorkSheet,
  headers: string[],
  data: Record<string, any>[]
): void {
  const defaultWidth = 15; // Default width for headers
  const columnWidths: XLSX.ColInfo[] = headers.map((header) => {
    const maxContentWidth = Math.max(
      header.length, // Header length
      ...data.map((row) => (row[header] ? row[header].toString().length : 0)) // Data cell length
    );
    return { wch: Math.max(defaultWidth, maxContentWidth) }; // Use the larger of default or calculated width
  });
  worksheet["!cols"] = columnWidths; // Apply the widths to the worksheet
}
