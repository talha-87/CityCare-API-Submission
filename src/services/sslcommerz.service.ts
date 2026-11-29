import prisma from "../lib/prisma";

const getCredentials = () => {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;
  const baseUrl = process.env.SSLCOMMERZ_IS_LIVE === "true"
    ? "https://securepay.sslcommerz.com"
    : "https://sandbox.sslcommerz.com";

  if (!storeId || !storePassword) {
    throw new Error("SSLCommerz credentials are not configured");
  }

  return { storeId, storePassword, baseUrl };
};

export const initiateSslcommerzSession = async (paymentId: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: {
      user: true,
      application: true,
    },
  });

  if (!payment) {
    throw new Error("Payment not found");
  }

  const { storeId, storePassword, baseUrl } = getCredentials();
  const apiUrl = `${baseUrl}/gwprocess/v4/api.php`;
  const apiBaseUrl = process.env.API_BASE_URL;

  if (!apiBaseUrl) {
    throw new Error("API_BASE_URL is not configured");
  }

  const form = new URLSearchParams({
    store_id: storeId,
    store_passwd: storePassword,
    total_amount: payment.amount.toFixed(2),
    currency: "BDT",
    tran_id: payment.tranId,
    success_url: `${apiBaseUrl}/api/v1/payments/callback/success`,
    fail_url: `${apiBaseUrl}/api/v1/payments/callback/fail`,
    cancel_url: `${apiBaseUrl}/api/v1/payments/callback/cancel`,
    ipn_url: `${apiBaseUrl}/api/v1/payments/ipn`,
    cus_name: payment.user.name,
    cus_email: payment.user.email,
    cus_add1: payment.application.applicantAddress,
    cus_city: "Chattogram",
    cus_country: "Bangladesh",
    cus_phone: payment.application.applicantPhone,
    shipping_method: "NO",
    product_name: payment.application.serviceType,
    product_category: "Municipal Service",
    product_profile: "general",
  });

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });

  if (!response.ok) {
    throw new Error("SSLCommerz session request failed");
  }

  const result = await response.json() as {
    status?: string;
    failedreason?: string;
    sessionkey?: string;
    GatewayPageURL?: string;
  };

  if (result.status !== "SUCCESS" || !result.GatewayPageURL) {
    throw new Error(result.failedreason || "Unable to create SSLCommerz session");
  }

  await prisma.payment.update({
    where: { id: paymentId },
    data: {
      sessionKey: result.sessionkey,
      gatewayPageUrl: result.GatewayPageURL,
    },
  });

  return result;
};

export const validateSslcommerzPayment = async (valId: string) => {
  const { storeId, storePassword, baseUrl } = getCredentials();
  const url = new URL(`${baseUrl}/validator/api/validationserverAPI.php`);
  url.searchParams.set("val_id", valId);
  url.searchParams.set("store_id", storeId);
  url.searchParams.set("store_passwd", storePassword);
  url.searchParams.set("format", "json");

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("SSLCommerz validation request failed");
  }

  return await response.json() as {
    status?: string;
    tran_id?: string;
    val_id?: string;
    amount?: string;
    currency?: string;
    risk_level?: string;
    bank_tran_id?: string;
    card_type?: string;
    [key: string]: unknown;
  };
};
