import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { success } from '../shared/responses';

export const handler = async (_event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  return success({
    message: 'Goodbye from Lambda!',
    timestamp: new Date().toISOString(),
  });
};
