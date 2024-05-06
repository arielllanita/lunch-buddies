import axios from 'axios';

const getDishBySupplier = (supplierId) => {
	try{
		return axios.get(`${process.env.REACT_APP_API_ENDPOINT}/dish_menu/supplier/${supplierId}`)
	}catch(err){
		console.log(err);
	}
}

export {
	getDishBySupplier
}
