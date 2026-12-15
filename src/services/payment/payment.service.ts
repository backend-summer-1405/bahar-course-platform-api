
import axios from "axios";
import { paymentConfig } from "../../config/payment.config.js";

interface PaymentRequestResponse {
  data: {
    code: number;
    authority: string;
    message: string;
  };
  errors: {
    code: number;
    message: string;
  }[];
}

interface PaymentVerifyResponse {
  data: {
    code: number;
    ref_id?: number;
    message: string;
  };
  errors: {
    code: number;
    message: string;
  }[];
}

export const requestPayment = async (
  amount: number,
  callbackUrl: string,
  description: string
) => {
  if (!paymentConfig.merchantId) {
    throw new Error("Zarinpal merchant ID is not configured.");
  }

  const response = await axios.post<PaymentRequestResponse>(
    paymentConfig.requestUrl,
    {
      merchant_id: paymentConfig.merchantId,
      amount,
      callback_url: callbackUrl,
      description,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    }
  );

  return response.data;
};

export const verifyPayment = async (
  amount: number,
  authority: string
) => {
  if (!paymentConfig.merchantId) {
    throw new Error("Zarinpal merchant ID is not configured.");
  }

  const response = await axios.post<PaymentVerifyResponse>(
    paymentConfig.verifyUrl,
    {
      merchant_id: paymentConfig.merchantId,
      amount,
      authority,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    }
  );

  return response.data;
};

export const getPaymentUrl = (authority: string) => {
  return `${paymentConfig.paymentUrl}${authority}`;
};
