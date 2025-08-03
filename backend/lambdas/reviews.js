const AWS = require("aws-sdk");
const dynamo = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  const { path, httpMethod, body } = event;
  const data = body ? JSON.parse(body) : {};

  if (path.endsWith("/reviews") && httpMethod === "POST") return submitReview(data);
  if (path.includes("/reviews/employee/") && httpMethod === "GET") return listReviews(event);

  return { statusCode: 404, body: JSON.stringify({ error: "Not Found" }) };
};

async function submitReview({ employeeId, clientId, rating, comment, jobId }) {
  const review = {
    id: Date.now().toString(),
    employeeId,
    clientId,
    jobId,
    rating,
    comment,
    createdAt: new Date().toISOString(),
  };

  try {
    await dynamo.put({ TableName: process.env.REVIEWS_TABLE, Item: review }).promise();
    return { statusCode: 200, body: JSON.stringify({ message: "Review submitted", review }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}

async function listReviews(event) {
  const employeeId = event.pathParameters?.employeeId;
  try {
    const result = await dynamo.query({
      TableName: process.env.REVIEWS_TABLE,
      IndexName: "EmployeeIndex",
      KeyConditionExpression: "employeeId = :e",
      ExpressionAttributeValues: { ":e": employeeId },
    }).promise();

    return { statusCode: 200, body: JSON.stringify(result.Items || []) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
