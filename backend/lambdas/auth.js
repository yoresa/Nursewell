const AWS = require("aws-sdk");
const cognito = new AWS.CognitoIdentityServiceProvider();

exports.handler = async (event) => {
  const { path, httpMethod, body } = event;
  const data = body ? JSON.parse(body) : {};

  if (path.endsWith("/register") && httpMethod === "POST") {
    return registerUser(data);
  }
  if (path.endsWith("/login") && httpMethod === "POST") {
    return loginUser(data);
  }
  if (path.endsWith("/verify") && httpMethod === "POST") {
    return verifyUser(data);
  }

  return { statusCode: 404, body: JSON.stringify({ error: "Not Found" }) };
};

async function registerUser({ email, password, userType }) {
  try {
    const params = {
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [
        { Name: "email", Value: email },
        { Name: "custom:user_type", Value: userType },
      ],
    };
    const result = await cognito.signUp(params).promise();
    return { statusCode: 200, body: JSON.stringify(result) };
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: err.message }) };
  }
}

async function loginUser({ email, password }) {
  try {
    const result = await cognito.initiateAuth({
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: process.env.COGNITO_CLIENT_ID,
      AuthParameters: { USERNAME: email, PASSWORD: password },
    }).promise();
    return { statusCode: 200, body: JSON.stringify(result.AuthenticationResult) };
  } catch (err) {
    return { statusCode: 401, body: JSON.stringify({ error: err.message }) };
  }
}

async function verifyUser({ email, code }) {
  try {
    const result = await cognito.confirmSignUp({
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
      ConfirmationCode: code,
    }).promise();
    return { statusCode: 200, body: JSON.stringify(result) };
  } catch (err) {
    return { statusCode: 400, body: JSON.stringify({ error: err.message }) };
  }
}
