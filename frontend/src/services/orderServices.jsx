import axios from 'axios';

const getOrderByDate = (date) => {
	return axios.get(`${process.env.REACT_APP_API_ENDPOINT}/order/search/${date}/`)
}

// const getDishBySupplier = (supplierId) => {
// 	return axios.get(`${process.env.REACT_APP_API_ENDPOINT}/dish_menu/supplier/${supplierId}`)
// }

export {
    getOrderByDate
}