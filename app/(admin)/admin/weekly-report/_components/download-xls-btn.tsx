import { Button } from "@/components/ui/button";
import { setColumnWidth, styleHeader } from "@/lib/xlsx";
import { Prisma } from "@prisma/client";
import { capitalCase } from "change-case";
import { format } from "date-fns/format";
import type { Workbook } from "exceljs";

type Order = Prisma.OrderGetPayload<{
  include: {
    user: {
      select: {
        firstName: true;
        lastName: true;
        email: true;
        group: {
          select: {
            id: true;
            name: true;
            isFreeForFirstMainOrder: true;
            isFreeForFirstSideOrder: true;
          };
        };
      };
    };
    menu: { include: { dish: { include: { supplier: true } } } };
  };
}>;

type Props = {
  orders: Order[];
  startDate: Date;
  endDate: Date;
};

type ReportContext = {
  workbook: Workbook;
  orders: Order[];
  ordersByDate: Record<string, Order[]>;
  startDateLongFormat: string;
  endDateLongFormat: string;
  groupName: string;
  supplierName: string;
};

export default function DownloadXlsBtn({ orders, startDate, endDate }: Props) {
  async function generateExcel() {
    const ExcelJS = (await import("exceljs")).default;
    const saveAs = (await import("file-saver")).default;

    const wb = new ExcelJS.Workbook();

    const ordersByDate = orders.reduce<Record<string, Order[]>>((acc, o) => {
      const key = format(o.createdAt, "yyyy-MM-dd");
      if (!acc[key]) acc[key] = [];
      acc[key].push(o);
      return acc;
    }, {});

    const ctx: ReportContext = {
      workbook: wb,
      orders,
      ordersByDate,
      startDateLongFormat: format(startDate, "PP"),
      endDateLongFormat: format(endDate, "PP"),
      groupName: orders[0].user.group.name,
      supplierName: orders[0].menu.dish.supplier.name,
    };

    buildEmployeesOrderSheet(ctx);
    buildAccountingSheet(ctx);
    buildProfitAndLossSheet(ctx);
    buildLunchExtraOrdersSheet(ctx);

    const buffer = await ctx.workbook.xlsx.writeBuffer();
    saveAs(
      new Blob([buffer]),
      `Weekly report (${ctx.startDateLongFormat} - ${ctx.endDateLongFormat}) for ${ctx.groupName}.xlsx`,
    );
  }

  function buildEmployeesOrderSheet(ctx: ReportContext) {
    const sheet = ctx.workbook.addWorksheet("Employee Orders", {
      views: [{ state: "frozen", ySplit: 4 }],
    });

    const sheetHeader = sheet.addRow(["Date", "Employee Name", "Order", "Price", "Total Amount"]);
    styleHeader(sheetHeader, { bold: false });

    Object.keys(ctx.ordersByDate).forEach((date) => {
      // Filter discounted orders meaning company paid for the meal
      const currentOrders = ctx.ordersByDate[date].filter((o) => o.discount > 0);
      const sheetRowHeader = sheet.addRow([
        date,
        currentOrders.length,
        "",
        "",
        currentOrders.reduce((sum, o) => sum + o.actualPrice, 0),
      ]);
      styleHeader(sheetRowHeader, { fgColor: "F4F9EC", color: "000000", bold: false });

      for (let index = 0; index < currentOrders.length; index++) {
        const order = currentOrders[index];
        sheet.addRow([
          index + 1,
          `${order.user.firstName} ${order.user.lastName}`,
          order.menu.dish.name,
          order.actualPrice,
          "",
        ]);
      }
    });

    setColumnWidth(sheet);

    const sheetInfo = sheet.insertRow(1, [`Supplier: ${ctx.supplierName}`]);
    sheet.mergeCells("A1:E1");
    styleHeader(sheetInfo, { bold: false });

    const sheetPeriod = sheet.insertRow(2, [
      `Period: ${ctx.startDateLongFormat} to ${ctx.endDateLongFormat}`,
    ]);
    sheet.mergeCells("A2:E2");
    styleHeader(sheetPeriod, { bold: false });

    const sheetGroup = sheet.insertRow(3, [`Group: ${ctx.groupName}`]);
    sheet.mergeCells("A3:E3");
    styleHeader(sheetGroup, { bold: false });
  }

  function buildAccountingSheet(ctx: ReportContext) {
    const sheet = ctx.workbook.addWorksheet("Accounting Sheet", {
      views: [{ state: "frozen", ySplit: 4 }],
    });

    const sheetHeader = sheet.addRow(["Date", "Number of Employees", "Total Amount"]);
    styleHeader(sheetHeader, { bold: false });

    let grandTotalAmount = 0;

    Object.keys(ctx.ordersByDate).forEach((date) => {
      // Filter discounted orders meaning company paid for the meal
      const currentOrders = ctx.ordersByDate[date].filter((o) => o.discount > 0);
      const uniqueUserCount = new Set(currentOrders.map((o) => o.userId)).size;

      const totalAmount = currentOrders.reduce((sum, o) => sum + o.actualPrice, 0);
      grandTotalAmount += totalAmount;

      sheet.addRow([date, uniqueUserCount, totalAmount]);
    });

    const sheetLastRow = sheet.addRow(["Grand Total", "", grandTotalAmount]);
    styleHeader(sheetLastRow, { fgColor: "F4F9EC", color: "000000", bold: false });

    setColumnWidth(sheet);

    const sheetInfo = sheet.insertRow(1, [`Supplier: ${ctx.supplierName}`]);
    sheet.mergeCells("A1:C1");
    styleHeader(sheetInfo, { bold: false });

    const sheetPeriod = sheet.insertRow(2, [
      `Period: ${ctx.startDateLongFormat} to ${ctx.endDateLongFormat}`,
    ]);
    sheet.mergeCells("A2:C2");
    styleHeader(sheetPeriod, { bold: false });

    const sheetGroup = sheet.insertRow(3, [`Group: ${ctx.groupName}`]);
    sheet.mergeCells("A3:C3");
    styleHeader(sheetGroup, { bold: false });
  }

  function buildProfitAndLossSheet(ctx: ReportContext) {
    const sheet = ctx.workbook.addWorksheet("Profit and Loss", {
      views: [{ state: "frozen", ySplit: 9 }],
    });

    // Calculate grand totals first for summary section
    let grandTotalSalesRevenue = 0;
    let grandTotalCost = 0;
    let grandTotalProfit = 0;
    let grandMainQty = 0;
    let grandMainSales = 0;
    let grandMainCost = 0;
    let grandMainProfit = 0;
    let grandExtraQty = 0;
    let grandExtraSales = 0;
    let grandExtraCost = 0;
    let grandExtraProfit = 0;

    // Pre-calculate totals
    ctx.orders.forEach((o) => {
      const qty = o.quantity;
      const sales = o.dishPrice * qty;
      const cost = o.actualPrice * qty;
      const profit = sales - cost;

      grandTotalSalesRevenue += sales;
      grandTotalCost += cost;
      grandTotalProfit += profit;

      if (o.menu.dish.type === "MAIN") {
        grandMainQty += qty;
        grandMainSales += sales;
        grandMainCost += cost;
        grandMainProfit += profit;
      } else {
        grandExtraQty += qty;
        grandExtraSales += sales;
        grandExtraCost += cost;
        grandExtraProfit += profit;
      }
    });

    // Add table header
    const sheetTableHeader = sheet.addRow(["Date", "Quantity", "Sales Revenue", "Cost", "Profit"]);
    styleHeader(sheetTableHeader, { bold: true });

    // Add daily breakdown
    Object.keys(ctx.ordersByDate).forEach((date) => {
      const currentOrders = ctx.ordersByDate[date];
      const formattedDate = format(new Date(date), "MMMM d");

      const mainOrders = currentOrders.filter((o) => o.menu.dish.type === "MAIN");
      const extraOrders = currentOrders.filter((o) => ["EXTRA", "SIDE"].includes(o.menu.dish.type));

      // Calculate daily totals
      const daySales = currentOrders.reduce((sum, o) => sum + o.dishPrice * o.quantity, 0);
      const dayCost = currentOrders.reduce((sum, o) => sum + o.actualPrice * o.quantity, 0);
      const dayProfit = daySales - dayCost;

      // Calculate main dish totals
      const mainQty = mainOrders.reduce((sum, o) => sum + o.quantity, 0);
      const mainSales = mainOrders.reduce((sum, o) => sum + o.dishPrice * o.quantity, 0);
      const mainCost = mainOrders.reduce((sum, o) => sum + o.actualPrice * o.quantity, 0);
      const mainProfit = mainSales - mainCost;

      // Calculate extra orders totals
      const extraQty = extraOrders.reduce((sum, o) => sum + o.quantity, 0);
      const extraSales = extraOrders.reduce((sum, o) => sum + o.dishPrice * o.quantity, 0);
      const extraCost = extraOrders.reduce((sum, o) => sum + o.actualPrice * o.quantity, 0);
      const extraProfit = extraSales - extraCost;

      // Date subtotal row (highlighted)
      const dateRow = sheet.addRow([formattedDate, "", daySales, dayCost, dayProfit]);
      styleHeader(dateRow, { fgColor: "F4F9EC", color: "000000", bold: true });

      // Main Dish row
      sheet.addRow([`• Main Dish`, mainQty, mainSales, mainCost, mainProfit]);

      // Extra Orders row
      sheet.addRow([`• Extra Orders`, extraQty, extraSales, extraCost, extraProfit]);
    });

    // Grand Total section
    const totalRow = sheet.addRow([
      "TOTAL",
      "",
      grandTotalSalesRevenue,
      grandTotalCost,
      grandTotalProfit,
    ]);
    styleHeader(totalRow, { fgColor: "F4F9EC", color: "000000", bold: true });

    sheet.addRow([`• Main Dish`, grandMainQty, grandMainSales, grandMainCost, grandMainProfit]);
    sheet.addRow([
      `• Extra Orders`,
      grandExtraQty,
      grandExtraSales,
      grandExtraCost,
      grandExtraProfit,
    ]);

    setColumnWidth(sheet);

    // Insert header rows at top
    const sheetTitle = sheet.insertRow(1, ["PROFIT AND LOSS STATEMENT"]);
    sheet.mergeCells("A1:E1");
    styleHeader(sheetTitle, { bold: true });

    const sheetSupplier = sheet.insertRow(2, [`Supplier: ${ctx.supplierName}`]);
    sheet.mergeCells("A2:E2");
    styleHeader(sheetSupplier, { bold: false });

    const sheetPeriod = sheet.insertRow(3, [
      `Period: ${ctx.startDateLongFormat} to ${ctx.endDateLongFormat}`,
    ]);
    sheet.mergeCells("A3:E3");
    styleHeader(sheetPeriod, { bold: false });

    // Insert blank row
    sheet.insertRow(4, []);

    // Insert summary section
    sheet.insertRow(5, ["Sales Revenue", "", "", "", grandTotalSalesRevenue]);
    sheet.insertRow(6, ["Cost of Goods Sold (COGS)", "", "", "", `(${grandTotalCost})`]);
    const sheetProfitRow = sheet.insertRow(7, ["Profit", "", "", "", `₱${grandTotalProfit}`]);
    sheetProfitRow.getCell(5).font = { bold: true };

    // Insert blank row before table
    sheet.insertRow(8, []);
  }

  function buildLunchExtraOrdersSheet(ctx: ReportContext) {
    const sheet = ctx.workbook.addWorksheet("Lunch Extra Orders", {
      views: [{ state: "frozen", ySplit: 1 }],
    });

    const sheetHeader = sheet.addRow([
      "Date",
      "Dish Type",
      "Employee",
      "Order",
      "Qty",
      "Unit Price",
      "Total",
    ]);
    styleHeader(sheetHeader, { bold: false });

    const extraOrders = ctx.orders.filter((o) => o.total > 0);

    extraOrders.forEach((o) => {
      sheet.addRow([
        format(o.createdAt, "yyyy-MM-dd"),
        capitalCase(`${o.menu.dish.type} Dish`),
        `${o.user.firstName} ${o.user.lastName}`,
        o.menu.dish.name,
        o.total / o.dishPrice,
        o.dishPrice,
        o.total,
      ]);
    });

    const sheetLastRow = sheet.addRow([
      "Grand Total",
      "",
      "",
      "",
      "",
      "",
      extraOrders.reduce((sum, o) => sum + o.total, 0),
    ]);
    styleHeader(sheetLastRow, { fgColor: "F4F9EC", color: "000000", bold: false });

    setColumnWidth(sheet);
  }

  return (
    <Button
      variant={"ghost"}
      className="p-0 ml-2"
      onClick={generateExcel}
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
