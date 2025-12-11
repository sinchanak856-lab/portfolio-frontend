import axios from "axios";

const API_URL = "http://localhost:5000/api";

export const getPortfolio = async () => {
  const res = await axios.get(`${API_URL}/portfolio`);
  return res.data;
};

export const getLiveData = async (symbol) => {
  const res = await axios.get(`${API_URL}/live/${symbol}`);
  return res.data;
};
