// C:\Nursewell\backend\lambdas\dynamodbBackup.js
const AWS = require('aws-sdk');
const dynamo = new AWS.DynamoDB();

exports.handler = async () => {
    const date = new Date().toISOString().replace(/[:.]/g, "-");
    const tables = [process.env.JOBS_TABLE, process.env.TIMESHEETS_TABLE];
    const results = [];

    for (const table of tables) {
        const backupName = `${table}-backup-${date}`;
        try {
            const result = await dynamo.createBackup({
                TableName: table,
                BackupName: backupName
            }).promise();
            results.push({ table, backupArn: result.BackupDetails.BackupArn });
        } catch (err) {
            console.error(`Backup failed for ${table}:`, err);
        }
    }
    return results;
};
