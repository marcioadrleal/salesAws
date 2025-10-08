import * as cdk from 'aws-cdk-lib';
import * as lambdaNodeJs from 'aws-cdk-lib/aws-lambda-nodejs'
import { Construct } from 'constructs';
import * as cwLogs from 'aws-cdk-lib/aws-logs'
import * as apiGateway from 'aws-cdk-lib/aws-apigateway'


// import * as sqs from 'aws-cdk-lib/aws-sqs';

interface ECommerceApiStackProps extends cdk.StackProps{
  productsHandler : lambdaNodeJs.NodejsFunction;
  customersHandler : lambdaNodeJs.NodejsFunction;
  ordersHandler: lambdaNodeJs.NodejsFunction;
  consumerHandler: lambdaNodeJs.NodejsFunction;
}

export class EcommerceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ECommerceApiStackProps) {
    super(scope, id, props);
    const logGroup = new  cwLogs.LogGroup(this,"ECommerceApiGatewayLogs");
    const api = new apiGateway.RestApi(this,"ApiECommerce",{
       restApiName: "ecommerce" ,
       cloudWatchRole: true ,
       deployOptions: {
         accessLogDestination: new apiGateway.LogGroupLogDestination(logGroup) ,
         accessLogFormat: apiGateway.AccessLogFormat.jsonWithStandardFields({
           httpMethod: true ,
           ip: true ,
           protocol: true ,
           requestTime: true ,
           resourcePath: true ,
           responseLength: true ,
           status: true,
           caller: true ,
           user: true
         })
       }
    });

    this.productService(props,api);
    this.customerService(props,api);
    this.orderService(props,api);
  }

  private orderService( props : ECommerceApiStackProps , api: apiGateway.RestApi ){
    const orderIntegration = new apiGateway.LambdaIntegration(props.ordersHandler);
    const orderResource = api.root.addResource("order");
    
    
    // Defining product access without ID
    
    // method GET   /produtcs - find all products 
    orderResource.addMethod("GET",orderIntegration);

    // method POST /produts - add new product - You have to pass JSON body
    orderResource.addMethod("POST",orderIntegration);

    // Defining product access with ID
    const orderResourceId = orderResource.addResource("{id}");

    // method GET /products/879jj349 finding a unique product
    orderResourceId.addMethod("GET",orderIntegration);
   
    // method PUT /products/879jj349 Deleting product
    orderResourceId.addMethod("DELETE",orderIntegration);
  
  }

  private customerService( props : ECommerceApiStackProps , api: apiGateway.RestApi ){
    const customerIntegration = new apiGateway.LambdaIntegration(props.customersHandler);
    const customerResource = api.root.addResource("customer");
    
    // Defining product access without ID
    
    // method GET   /produtcs - find all products 
    customerResource.addMethod("GET",customerIntegration);

    // method POST /produts - add new product - You have to pass JSON body
    customerResource.addMethod("POST",customerIntegration);

    // Defining product access with ID
    const customerResourceId = customerResource.addResource("{id}");

    // method GET /products/879jj349 finding a unique product
    customerResourceId.addMethod("GET",customerIntegration);

    // method PUT /products/879jj349 Updating product, you have to pass JSON body
    customerResourceId.addMethod("PUT",customerIntegration);
   
    // method PUT /products/879jj349 Deleting product
    customerResourceId.addMethod("DELETE",customerIntegration);

  }

  private productService( props : ECommerceApiStackProps , api: apiGateway.RestApi ){
    const productIntegration = new apiGateway.LambdaIntegration(props.productsHandler);
    const productResource = api.root.addResource("product");
    
    // Defining product access without ID
    
    // method GET   /produtcs - find all products 
    productResource.addMethod("GET",productIntegration);

    // method POST /produts - add new product - You have to pass JSON body
    productResource.addMethod("POST",productIntegration);

    // Defining product access with ID
    const productResourceId = productResource.addResource("{id}");

    // method GET /products/879jj349 finding a unique product
    productResourceId.addMethod("GET",productIntegration);

    // method PUT /products/879jj349 Updating product, you have to pass JSON body
    productResourceId.addMethod("PUT",productIntegration);
   
    // method PUT /products/879jj349 Deleting product
    productResourceId.addMethod("DELETE",productIntegration);

  }

}
