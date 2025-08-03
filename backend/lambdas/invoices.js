const AWS = require("aws-sdk");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const dynamo = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  const { path, httpMethod, body } = event;
  const data = body ? JSON.parse(body) : {};

  if (path.includes("/invoices") && httpMethod === "GET") return listInvoices(event);
  if (path.includes("/payments") && httpMethod === "POST") return processPayment(data);

  return { statusCode: 404, body: JSON.stringify({ error: "Not Found" }) };
};

async function listInvoices(event) {
  const userId = event.pathParameters?.userId;
  try {
    const result = await dynamo.query({
      TableName: process.env.INVOICES_TABLE,
      KeyConditionExpression: "userId = :u",
      ExpressionAttributeValues: { ":u": userId },
    }).promise();

    return { statusCode: 200, body: JSON.stringify(result.Items || []) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}

async function processPayment({ invoiceId, paymentMethodId }) {
  try {
    const invoice = await dynamo.get({
      TableName: process.env.INVOICES_TABLE,
      Key: { id: invoiceId },
    }).promise();

    if (!invoice.Item) throw new Error("Invoice not found");

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(invoice.Item.amount * 100), // in cents
      currency: "gbp",
      payment_method: paymentMethodId,
      confirm: true,
    });

    invoice.Item.status = "paid";
    await dynamo.put({ TableName: process.env.INVOICES_TABLE, Item: invoice.Item }).promise();

    return { statusCode: 200, body: JSON.stringify({ success: true, paymentIntent }) };
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: err.message }) };
  }
}
