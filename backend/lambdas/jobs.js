const AWS = require("aws-sdk");
const dynamo = new AWS.DynamoDB.DocumentClient();

exports.handler = async (event) => {
  const { path, httpMethod, body, queryStringParameters } = event;
  const data = body ? JSON.parse(body) : {};

  if (path.endsWith("/create") && httpMethod === "POST") return createJob(data);
  if (path.includes("/apply") && httpMethod === "POST") return applyForJob(data);
  if (httpMethod === "GET") return listJobs(queryStringParameters || {});

  return { statusCode: 404, body: JSON.stringify({ error: "Not Found" }) };
};

async function createJob(job) {
  job.id = Date.now().toString();
  job.status = "open";

  try {
    await dynamo.put({ TableName: process.env.JOBS_TABLE, Item: job }).promise();
    return { statusCode: 200, body: JSON.stringify({ message: "Job created", job }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}

async function listJobs(filters) {
  try {
    const result = await dynamo.scan({ TableName: process.env.JOBS_TABLE }).promise();
    const items = result.Items || [];

    // Apply simple filter by type or specialty if provided
    const filtered = items.filter((job) => {
      return (!filters.type || job.type === filters.type) &&
             (!filters.specialty || job.specialty === filters.specialty);
    });

    return { statusCode: 200, body: JSON.stringify(filtered) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}

async function applyForJob({ jobId, employeeId }) {
  try {
    // Mark job as proposed by staff
    const result = await dynamo.get({ TableName: process.env.JOBS_TABLE, Key: { id: jobId } }).promise();
    const job = result.Item;
    if (!job) throw new Error("Job not found");

    job.applicants = job.applicants || [];
    job.applicants.push(employeeId);

    await dynamo.put({ TableName: process.env.JOBS_TABLE, Item: job }).promise();
    return { statusCode: 200, body: JSON.stringify({ message: "Application submitted" }) };
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: err.message }) };
  }
}
