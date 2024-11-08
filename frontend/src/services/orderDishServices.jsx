import axios from 'axios';

const getSummaryReports = (date) => {
    return axios.get(`${process.env.REACT_APP_API_ENDPOINT}/ordered_dish/${date}/summary_free`);
}

export {
    getSummaryReports
}