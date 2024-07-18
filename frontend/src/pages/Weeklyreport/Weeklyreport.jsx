/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useMemo } from 'react';
import TableContainer from './components/TableContainer';
import TableContainerTwo from './components/TableContainerTwo';
import { orderBy } from '@progress/kendo-data-query';
import { Button } from 'react-bootstrap';
import axios from 'axios';
import weeklyCSS from './Weeklyreport.module.css';
import { ExcelExport, ExcelExportColumn, ExcelExportColumnGroup } from '@progress/kendo-react-excel-export';
import { Grid, GridColumn, GridRow, GridCell } from '@progress/kendo-react-grid';
import Layout from '../../components/Layout';
import { getUserOrderBySupplierAndDate, getUserExtraOrderBySupplierAndDate } from '../../services/orderServices'; 
import { process } from "@progress/kendo-data-query";

const getDefaultDates = () => {
  const date = new Date();
  const year = date.getFullYear();
  let month = date.getMonth() + 1;
  let firstDateOfMonth = new Date(year, month, 1).getDate();

  firstDateOfMonth =
    firstDateOfMonth < 10 ? '0' + firstDateOfMonth : firstDateOfMonth;
  month = month < 10 ? '0' + month : month;

  const startDate = `${year}-${month}-${firstDateOfMonth}`;
  const endDate = date.toISOString().substr(0, 10);

  return {
    startDate,
    endDate,
  };
};

const Weeklyreport = () => {
  const [firstTableDate, setFirstTableDate] = useState([]);
  const [secondTableDate, setSecondTableDate] = useState([]);
  const [supplier, setSupplier] = useState([]);
  const [data, setData] = useState([]);
  const [grandTotal, setGrandTotal] = useState([]);
  const [extra, setExtra] = useState([]);

  const getDefaultDateValues = getDefaultDates();
  const [defaultDates, setDates] = useState(getDefaultDateValues);
  const setDateValues = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    setDates((prev_state) => ({
      ...prev_state,
      [name]: value,
    }));
  };

  const firstColumns = useMemo(
    () => [
      {
        Header: 'Name',
        title: 'Name',
        accessor: 'order_id.employee_name',
      },
      {
        Header: 'Date',
        title: 'Date',
        accessor: 'order_id.order_date',
      },
    ],
    []
  );

  // const secondColumns = useMemo(
  //   () => [
  //     {
  //       Header: 'Date',
  //       accessor: 'date',
  //     },
  //     {
  //       Header: 'Number of Employees',
  //       accessor: 'number_of_employees',
  //     },
  //     {
  //       Header: 'Price',
  //       accessor: 'price',
  //     },
  //     {
  //       Header: 'Total Amount',
  //       accessor: 'total_amount',
  //     },
  //   ],
  //   []
  // );

  const secondColumns = useMemo(
    () => [
      {
        Header: 'Date',
        accessor: 'date',
      },
      {
        Header: 'Number of Employees',
        accessor: 'number_of_employees',
      },
      {
        Header: 'Price',
        accessor: 'price',
      },
      {
        Header: 'Total Amount',
        accessor: 'total_amount',
      }
    ],
    []
  );

  useEffect(async () => {
    const { data } = await axios.get(
      `${process.env.REACT_APP_API_ENDPOINT}/supplier/`
    );
    if (data) {
      setData(data);
      setSupplier(data[0].id);
    }
  }, []);

  useEffect(async () => {
    if(supplier.length !== 0){
      handleGo();
    }
  }, [supplier]);

  const handleGo = async () => {
    const { data: sup } = await axios.get(
      `${process.env.REACT_APP_API_ENDPOINT}/order/search/by_supplier/${supplier}/${defaultDates.startDate}/${defaultDates.endDate}/`
    );
    //const { data: sup } = await getUserOrderBySupplierAndDate(supplier, defaultDates.startDate, defaultDates.endDate)
    if (sup) {
      setFirstTableDate(sup);
    }

    const { data: orderSummaryData } = await axios.get(
      `${process.env.REACT_APP_API_ENDPOINT}/order_summary/search/by_supplier/${supplier}/${defaultDates.startDate}/${defaultDates.endDate}/`
    );
    //console.log(orderSummaryData)
    setSecondTableDate(orderSummaryData);

    const { data: total } = await axios.get(
      `${process.env.REACT_APP_API_ENDPOINT}/order_summary/grand_total/by_supplier/${supplier}/${defaultDates.startDate}/${defaultDates.endDate}/`
    );
    setGrandTotal(total[0]);

    const { data: extraOrders } = await axios.get(
      `${process.env.REACT_APP_API_ENDPOINT}/order/search/by_supplier/extra/${supplier}/${defaultDates.startDate}/${defaultDates.endDate}`
    );
    //const { data: extraOrders } = await getUserExtraOrderBySupplierAndDate(supplier, defaultDates.startDate, defaultDates.endDate)
    setExtra(extraOrders);
  };
  const me = firstTableDate.map((a) => { return a.order_id.order_date})
  //console.log(me)
  //let group;
  //if(firstTableDate.length !== 0){
    let group = [
      {
        field: "order_id?.order_date"
      },
    ];
 // }

  const ordersGroupByDate = process(firstTableDate, {
    group: group,
  }).data;
 
  const firstsort = firstTableDate.sort((a, b) =>
    b.order_id.order_date.localeCompare(a.order_id.order_date)
  );

  const listOrderOfEmployees = ordersGroupByDate.sort((a, b) =>
    b.order_id.order_date.localeCompare(a.order_id.order_date)
  );

  const secondsort = secondTableDate.sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  console.log(firstTableDate)
  console.log(secondTableDate)

  //orginal codes
  // const secondsort = data1.sort((a, b) =>
  //   b.date.localeCompare(a.date)
  // );
  const thirdsort = extra.sort((a, b) => b.date.localeCompare(a.date));
  class App extends React.Component {
    _export;
    export = () => {
      const optionsGridOne = this._exportGridOne.workbookOptions();
      const optionsGridTwo = this._exportGridTwo.workbookOptions();
      const optionsGridThree = this._exportGridThree.workbookOptions();
      const optionsGridFour = this._exportGridFour.workbookOptions();
      optionsGridOne.sheets[1] = optionsGridTwo.sheets[0];
      optionsGridOne.sheets[2] = optionsGridThree.sheets[0];
      optionsGridOne.sheets[3] = optionsGridFour.sheets[0];
      optionsGridOne.sheets[0].title = 'Employee Orders Name';
      optionsGridOne.sheets[1].title = 'Accounting Sheet';
      optionsGridOne.sheets[2].title = 'Grand Total';
      optionsGridOne.sheets[3].title = 'Lunch Extra Orders';
      this._exportGridOne.save(
        optionsGridOne,
        optionsGridTwo,
        optionsGridThree
      );
    };
    render() {
      return (
        <div>
          <ExcelExport
            data={firstsort}
            ref={(exporter) => {
              this._exportGridOne = exporter;
            }}
            fileName={`Weekly Report`}
          >
            <Button
              variant="success"
              title="Export PDF"
              className="k-button k-primary"
              onClick={this.export}
            >
              Export to Excel
            </Button>
            <Grid
              data={firstsort}
              style={{ height: '490px', display: 'none' }}
              resizable={true}
            >
              <GridColumn
                field="order_id.employee_name"
                title="Employee Name"
                width="150px"
              />
              <GridColumn field="order_id?.order_date" title="Date" />
            </Grid>
          </ExcelExport>

          <ExcelExport
            data={listOrderOfEmployees}
            group={group}
            ref={(exporter) => {
              this._exportGridTwo = exporter;
            }}
          >
            <button
              title="Export PDF"
              className="k-button k-primary"
              onClick={this.export}
              style={{ display: 'none' }}
            >
              Export to Excel
            </button>
            
            <ExcelExportColumn
              field="order_id.employee_name"
              title="Name"
              width={350}
            />
            <ExcelExportColumn
              field="order_id.order_date"
              title="Date"
              hidden={true}
            />
            <ExcelExportColumnGroup
              title="List of Employees who received the free meal from January 2-5, 2024"
              headerCellOptions={{
                textAlign: "center",
              }}
            >
              <ExcelExportColumn title="meow" field="order_id.employee_name" />
              <ExcelExportColumn title="meow2" field="order_id.employee_name" />
            </ExcelExportColumnGroup>
            {/* Original codes 
            <Grid
              data={secondsort}
              style={{ height: '490px', display: 'none'  }}
              resizable={true}
            >
              <GridColumn field="date" title="Date" />
              <GridColumn
                field="number_of_employees"
                title="Number of Employees"
                width="150px"
              />
              <GridColumn field="price" title="Price" />
              <GridColumn field="total_amount" title="Total Amount" />
              <Grid field="supplier" title="Supplier" />
            </Grid> */}
          </ExcelExport>
          <ExcelExport
            data={[grandTotal]}
            ref={(exporter) => {
              this._exportGridThree = exporter;
            }}
          >
            <button
              title="Export PDF"
              className="k-button k-primary"
              onClick={this.export}
              style={{ display: 'none' }}
            >
              Export to Excel
            </button>
            <Grid
              data={[grandTotal]}
              style={{ height: '490px', display: 'none' }}
              resizable={true}
            >
              <GridColumn
                field="total_employees"
                title="Total Employees"
                width="120px"
              />
              <GridColumn field="price" title="Total Price" />
              <GridColumn field="grand_total" title="Grand Total" />
            </Grid>
          </ExcelExport>
          <ExcelExport
            data={thirdsort}
            ref={(exporter) => {
              this._exportGridFour = exporter;
            }}
          >
            <button
              title="Export PDF"
              className="k-button k-primary"
              onClick={this.export}
              style={{ display: 'none' }}
            >
              Export to Excel
            </button>
            <Grid
              data={thirdsort}
              style={{ height: '490px', display: 'none' }}
              resizable={true}
            >
              <GridColumn field="date" title="Date" width="120px" />
              <GridColumn field="employee" title="Employee" />
              <GridColumn field="order" title="Order" />
              <GridColumn field="quantity" title="Qty" />
              <GridColumn field="unit_price" title="Unit Price" />
              <GridColumn field="total" title="Total" />
            </Grid>
          </ExcelExport>
        </div>
      );
    }
  }

  return (
    <Layout title={'Weekly Report - Admin'}>
      <div className={weeklyCSS.mainContainer}>
        <div className={weeklyCSS.container}>
          <div className={weeklyCSS.topContent}>
            <div className={weeklyCSS.leftContent}>
              <select
                name="supplier"
                value={supplier}
                type="select"
                onChange={(e) => setSupplier(e.target.value)}
              >
                {data.map((supplier, index) => (
                  <option key={index} value={supplier.id}>
                    {supplier.supplier_name + ''}
                  </option>
                ))}
              </select>
            </div>

            <div className={weeklyCSS.rightContent}>
              <App />
            </div>
          </div>
          <div className={weeklyCSS.mainContent}>
            <div className={weeklyCSS.dateRange}>
              <div className={weeklyCSS.dateStartnEnd}>
                <label>Start Date:</label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  onChange={(e) => setDateValues(e)}
                  value={defaultDates.startDate}
                />
              </div>
              <div className={weeklyCSS.dateStartnEnd}>
                <label>End Date:</label>
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  onChange={(e) => setDateValues(e)}
                  value={defaultDates.endDate}
                  min={defaultDates.startDate}
                />
              </div>
              <Button
                className="btn btn-info"
                type="button"
                id="clickButton"
                onClick={handleGo}
              >
                Filter <i className="bx bx-filter-alt" />
              </Button>
            </div>
            <div className={weeklyCSS.content}>
              <div className={weeklyCSS.firstContent}>
                <div className={weeklyCSS.firstTable}>
                  <TableContainer
                    columns={firstColumns}
                    data={firstTableDate}
                  />
                </div>
              </div>
              <div className={weeklyCSS.secondContent}>
                <div className={weeklyCSS.secondTable}>
                  <TableContainerTwo
                    columns={secondColumns}
                    data={secondTableDate}
                    grandTotal={grandTotal}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Weeklyreport;
