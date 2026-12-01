import {
  createPaymentsService,
  getMyPaymentsService,
} from "../services/payments.service.js";

const createPayment = async (infoPayment) => {
  try {
    return await createPaymentsService(infoPayment);
  } catch (error) {
    throw new Error("Error creating payment");
  }
};

export default createPayment;

export const getMyPaymentsController = async () => {
  try {
    return await getMyPaymentsService();
  } catch (error) {
    throw new Error("Error fetching payments");
  }
};