const AWS = require("aws-sdk");
const s3 = new AWS.S3();

exports.handler = async (event) => {
  const { httpMethod, body } = event;
  if (httpMethod === "POST") return generateSignedUrl(JSON.parse(body));

  return { statusCode: 404, body: JSON.stringify({ error: "Not Found" }) };
};

async function generateSignedUrl({ filename, type }) {
  const key = `uploads/${Date.now()}-${filename}`;

  try {
    const uploadURL = s3.getSignedUrl("putObject", {
      Bucket: process.env.UPLOADS_BUCKET,
      Key: key,
      ContentType: type,
      Expires: 300, // 5 mins
    });

    return { statusCode: 200, body: JSON.stringify({ uploadURL, key }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
}
