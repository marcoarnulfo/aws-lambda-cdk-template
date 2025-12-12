import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda-nodejs';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import * as path from 'path';

export class ApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Lambda 1: Hello
    const helloLambda = new lambda.NodejsFunction(this, 'HelloLambda', {
      runtime: Runtime.NODEJS_20_X,
      entry: path.join(__dirname, '../lambda/hello/index.ts'),
      handler: 'handler',
      timeout: cdk.Duration.seconds(10),
      memorySize: 128,
    });

    // Lambda 2: Goodbye
    const goodbyeLambda = new lambda.NodejsFunction(this, 'GoodbyeLambda', {
      runtime: Runtime.NODEJS_20_X,
      entry: path.join(__dirname, '../lambda/goodbye/index.ts'),
      handler: 'handler',
      timeout: cdk.Duration.seconds(10),
      memorySize: 128,
    });

    // REST API Gateway con Rate Limiting
    const api = new apigateway.RestApi(this, 'Api', {
      restApiName: 'Lambda API',
      description: 'REST API with Lambda integration',
      deployOptions: {
        stageName: 'prod',
        throttlingRateLimit: 100,
        throttlingBurstLimit: 200,
      },
    });

    // GET /hello -> helloLambda
    const helloResource = api.root.addResource('hello');
    helloResource.addMethod('GET', new apigateway.LambdaIntegration(helloLambda));

    // GET /goodbye -> goodbyeLambda
    const goodbyeResource = api.root.addResource('goodbye');
    goodbyeResource.addMethod('GET', new apigateway.LambdaIntegration(goodbyeLambda));

    // Output: API URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });
  }
}
