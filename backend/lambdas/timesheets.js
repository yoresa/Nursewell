const AWS = require("aws-sdk");
const dynamo = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  const { path, httpMethod, body } = event;
  const data = body ? JSON.parse(body) : {};

  if (path.endsWith("/submit") && httpMethod === "POST") return submitTimesheet(data);
  if (path.includes("/approve") && httpMethod === "POST") return approveTimesheet(data);

  return { statusCode: 404, body: JSON.stringify({ error: "Not Found" }) };
};

async function submitTimesheet({ jobId, employeeId, hoursWorked, dates }) {
  const timesheet = {
    id: Date.now().toString(),
    jobId,
    employeeId,
    hoursWorked,
    dates,
    status: "submitted",
  };

  try {
    await dynamo.put({ TableName: process.env.TIMESHEETS_TABLE, Item: timesheet }).promise();
    return { statusCode: 200, body: JSON.stringify(timesheet) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}

async function approveTimesheet({ timesheetId }) {
  try {
    const result = await dynamo.get({ TableName: process.env.TIMESHEETS_TABLE, Key: { id: timesheetId } }).promise();
    const timesheet = result.Item;
    if (!timesheet) throw new Error("Timesheet not found");

    timesheet.status = "approved";
    await dynamo.put({ TableName: process.env.TIMESHEETS_TABLE, Item: timesheet }).promise();

    return { statusCode: 200, body: JSON.stringify({ message: "Timesheet approved" }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
