import React, { useState } from 'react';
import { MDBTable, MDBTableHead, MDBTableBody } from 'mdb-react-ui-kit';
import { Button, Modal } from 'react-bootstrap';
import Swal from 'sweetalert2';
import axios from 'axios';

import './Order.css';
// import { MDBTableFoot } from 'mdbreact';

const Order = ({
  show,
  mainOrder,
  sideOrder,
  deleteTableMainRow,
  deleteTableSideRow,
  deleteTableExtraOrderRow,
  handleMainIncrement,
  handleMainDecrement,
  handleSideIncrement,
  handleSideDecrement,
  extraOrder,
  handleExtraOrderIncrement,
  handleExtraOrderDecrement,
  total,
  HandleOrder,
  getOrderedDish,
}) => {
  const [showModal, setShowModal] = useState(false);
  function timeout(delay) {
    return new Promise((res) => setTimeout(res, delay));
  }

  const handleOpenModal = () => {
    setShowModal(true);
    console.log(getOrderedDish);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleDelete = (id) => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#76BA1B',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        axios
          .delete(
            `${process.env.REACT_APP_API_ENDPOINT}/ordered_dish/${id[0]}/`
          )
          .then((response) => {
            console.log(response.data);
          })
          .catch((error) => {
            if (
              (error.message === 'Request failed with status code 400') &
              (error.response.data.message ===
                'Time is already up to delete order')
            ) {
              Swal.fire({
                position: 'center',
                icon: 'warning',
                text: 'Cannot Delete Orders.',
                showConfirmButton: false,
                timer: 1000,
              });
            }
          });
        Swal.fire({
          position: 'center',
          title: 'Deleted.',
          text: 'Dish has been deleted.',
          icon: 'success',
          showConfirmButton: false,
          timer: 1100,
        });
        await timeout(500);
        window.location.reload(false);
      }
    });
  };

  return (
    <div className={show ? 'modalContainer active' : 'modalContainer '}>
      <div className="modaltopContent">
        <span>Your Cart</span>
        {getOrderedDish.length !== 0 && (
          <Button type="submit" className="btn" onClick={handleOpenModal}>
            Ordered
          </Button>
        )}
      </div>
      <Modal show={showModal} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <h2>Ordered Dish</h2>
        </Modal.Header>
        <Modal.Body>
          <MDBTable>
            <MDBTableHead>
              <tr>
                <th rowSpan="2" scope="col">
                  Order
                </th>
                <th rowSpan="2" scope="col">
                  Quantity
                </th>
                <th rowSpan="2" scope="col">
                  Price
                </th>
                <th rowSpan="2" scope="col" colSpan="3">
                  Remarks
                </th>
                <th rowSpan="2" scope="col"></th>
              </tr>
            </MDBTableHead>
            <MDBTableBody className="tableBody">
              {getOrderedDish.map((orderedDish, index) => (
                <tr key={index}>
                  <td>
                    {orderedDish.dish_menu_id.dish_price_id.dish_id.dish_name}
                  </td>
                  <td>{orderedDish.quantity}</td>
                  <td>₱{orderedDish.dish_menu_id.dish_price_id.price}</td>
                  <td colSpan="3" className="remarks">
                    <span>{orderedDish?.mainRemark?.remarks}</span>
                  </td>
                </tr>
              ))}
            </MDBTableBody>
          </MDBTable>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Close
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              handleDelete(getOrderedDish.map((d) => d.order_id.id));
            }}
          >
            Delete Orders
          </Button>
        </Modal.Footer>
      </Modal>
      <div className="modalContent">
        <hr />
        <MDBTable>
          <MDBTableHead>
            <tr>
              <th rowSpan="2" scope="col">
                Order
              </th>
              <th rowSpan="2" scope="col">
                Quantity
              </th>
              <th rowSpan="2" scope="col">
                Price
              </th>
              <th rowSpan="2" scope="col" colSpan="3">
                Remarks
              </th>
              <th rowSpan="2" scope="col"></th>
            </tr>
          </MDBTableHead>
          <MDBTableBody className="tableBody">
            {mainOrder.map((mainOrders, index) => (
              <tr key={index}>
                <td>{mainOrders.dish_price_id.dish_id.dish_name}</td>
                <td>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleMainDecrement(mainOrders.uniqueId)}
                    disabled={mainOrders.quantity <= 1}
                  >
                    -
                  </Button>
                  <span className="span">{mainOrders.quantity || 1}</span>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleMainIncrement(mainOrders.uniqueId)}
                  >
                    +
                  </Button>
                </td>
                {(mainOrders.quantity === undefined ||
                  mainOrders.quantity === 1) &&
                index === 0 ? (
                  <td value="120">Free</td>
                ) : (
                  <td>₱{mainOrders.dish_price_id.price}</td>
                )}
                <td colSpan="3" className="remarks">
                  <span>{mainOrders.mainRemark.remarks}</span>
                </td>
                <td>
                  <span
                    className="spanButton"
                    onClick={() => deleteTableMainRow(mainOrders.id)}
                  >
                    <i className="bx bx-trash" />
                  </span>
                </td>
              </tr>
            ))}
          </MDBTableBody>
          <MDBTableBody className="tableBody">
            {sideOrder.map((sideOrders, index) => (
              <tr key={index}>
                <td>{sideOrders.dish_price_id.dish_id.dish_name}</td>
                <td>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleSideDecrement(sideOrders.uniqueId)}
                    disabled={sideOrders.quantity <= 1}
                  >
                    -
                  </Button>
                  <span className="span">{sideOrders.quantity || 1}</span>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleSideIncrement(sideOrders.uniqueId)}
                  >
                    +
                  </Button>
                </td>
                <td>₱{sideOrders.dish_price_id.price}</td>
                <td colSpan="3" className="remarks">
                  <span>{sideOrders.sideRemark.remarks}</span>
                </td>
                <td>
                  <span
                    className="spanButton"
                    onClick={() => deleteTableSideRow(sideOrders.id)}
                  >
                    <i className="bx bx-trash" />
                  </span>
                </td>
              </tr>
            ))}
          </MDBTableBody>
          <MDBTableBody>
            {extraOrder.map((extraOrders, index) => (
              <tr key={index}>
                <td>{extraOrders.dish_price_id.dish_id.dish_name}</td>
                <td>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() =>
                      handleExtraOrderDecrement(extraOrders.uniqueId)
                    }
                    disabled={extraOrders.quantity <= 1}
                  >
                    -
                  </Button>
                  <span className="span">{extraOrders.quantity || 1}</span>
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() =>
                      handleExtraOrderIncrement(extraOrders.uniqueId)
                    }
                  >
                    +
                  </Button>
                </td>
                <td>₱{extraOrders.dish_price_id.price}</td>
                <td colSpan="3" className="remarks">
                  <span></span>
                </td>
                <td>
                  <span
                    className="spanButton"
                    onClick={() => deleteTableExtraOrderRow(extraOrders.id)}
                  >
                    <i className="bx bx-trash" />
                  </span>
                </td>
              </tr>
            ))}
          </MDBTableBody>
          {/* <MDBTableFoot>
            {rice.map((extraRice, index) => {
              if (extraRice.dish_price_id.dish_id.dish_type === 'Extra') {
                return (
                  <tr className="table-primary" key={index}>
                    <td>{extraRice.dish_price_id.dish_id.dish_name}</td>
                    <td>
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleRiceDecrement(extraRice.id)}
                        disabled={extraRice.quantity <= 0}
                      >
                        -
                      </Button>
                      <span className="span">{extraRice.quantity || 1}</span>
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => handleRiceIncrement(extraRice.id)}
                        disabled={
                          extraRice.quantity === extraRice.dish_availability
                        }
                      >
                        +
                      </Button>
                    </td>
                    <td>
                      {extraRice.quantity == null || extraRice.quantity <= 1 ? (
                        <span>Free</span>
                      ) : (
                        <span>₱{extraRice.dish_price_id.price}</span>
                      )}
                    </td>
                    <td colSpan="4">
                      {extraRice.dish_availability === 0 ? (
                        <span className="notAvailable">Not Available</span>
                      ) : (
                        <span>Availability: {extraRice.dish_availability}</span>
                      )}
                    </td>
                  </tr>
                );
              } else {
                return false;
              }
            })}
          </MDBTableFoot> */}
        </MDBTable>
      </div>
      <div className="freeContent">
        {(mainOrder.length >= 1 &&
          mainOrder[0].dish_price_id.dish_id.supplier.main_dish_free ===
            true) ||
        (sideOrder.length >= 1 &&
          sideOrder[0].dish_price_id.dish_id.supplier.side_dish_free ===
            true) ? (
          <h5>Note:</h5>
        ) : null}
      </div>
      <div className="free">
        {mainOrder.length >= 1 &&
        mainOrder[0].dish_price_id.dish_id.supplier.main_dish_free === true ? (
          <h5>
            {mainOrder[0].dish_price_id.dish_id.dish_name} is free for first
            order
          </h5>
        ) : null}
        {sideOrder.length >= 1 &&
        sideOrder[0].dish_price_id.dish_id.supplier.side_dish_free === true ? (
          <h5>
            {sideOrder[0].dish_price_id.dish_id.dish_name} is free for first
            order
          </h5>
        ) : null}
      </div>
      <div className="modalFooter">
        <div className="leftFooter">
          <div className="total">
            <h5>Total Amount Due: ₱{total}</h5>
          </div>
        </div>
        <div className="rightFooter">
          <Button type="submit" className="btn" onClick={HandleOrder}>
            Confirm
          </Button>
          <span id="ws-id"></span>
        </div>
      </div>
    </div>
  );
};

export default Order;
